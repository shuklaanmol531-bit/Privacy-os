package expo.modules.privacyguard

import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.content.pm.PermissionInfo
import android.graphics.Bitmap
import android.graphics.Canvas
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.util.Base64
import java.io.ByteArrayOutputStream

/** All Android logic. Plain framework APIs only. */
class PrivacyEngine(private val context: Context) {
  private val pm: PackageManager = context.packageManager
  private val dpm = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
  private val admin = ComponentName(context, PrivacyAdminReceiver::class.java)
  private val dangerousCache = HashMap<String, Boolean>()

  fun isDeviceOwner(): Boolean = dpm.isDeviceOwnerApp(context.packageName)

  fun status(): Map<String, Any> = mapOf(
    "isDeviceOwner" to isDeviceOwner(),
    "sdk" to Build.VERSION.SDK_INT,
    "adminComponent" to admin.flattenToString()
  )

  private fun isDangerous(permission: String): Boolean = dangerousCache.getOrPut(permission) {
    try {
      @Suppress("DEPRECATION")
      val level = pm.getPermissionInfo(permission, 0).protectionLevel
      (level and PermissionInfo.PROTECTION_MASK_BASE) == PermissionInfo.PROTECTION_DANGEROUS
    } catch (e: PackageManager.NameNotFoundException) {
      false
    }
  }

  @Suppress("DEPRECATION")
  private fun installedPackages(): List<PackageInfo> =
    pm.getInstalledPackages(PackageManager.GET_PERMISSIONS)

  private fun grantState(packageName: String, permission: String): String {
    if (!isDeviceOwner()) return "default"
    return when (dpm.getPermissionGrantState(admin, packageName, permission)) {
      DevicePolicyManager.PERMISSION_GRANT_STATE_DENIED -> "denied"
      DevicePolicyManager.PERMISSION_GRANT_STATE_GRANTED -> "granted"
      else -> "default"
    }
  }

  private fun describe(info: PackageInfo): Map<String, Any>? {
    val app = info.applicationInfo ?: return null
    val requested = info.requestedPermissions ?: emptyArray()
    val flags = info.requestedPermissionsFlags ?: IntArray(0)
    val permissions = requested.indices
      .filter { isDangerous(requested[it]) }
      .map {
        mapOf(
          "name" to requested[it],
          "granted" to (it < flags.size && (flags[it] and PackageInfo.REQUESTED_PERMISSION_GRANTED) != 0),
          "state" to grantState(info.packageName, requested[it])
        )
      }
    // Pre-installed apps the user can open (Chrome, YouTube...) are not treated as system
    val preinstalled = (app.flags and ApplicationInfo.FLAG_SYSTEM) != 0
    val isSystem = preinstalled && pm.getLaunchIntentForPackage(info.packageName) == null
    return mapOf(
      "packageName" to info.packageName,
      "label" to pm.getApplicationLabel(app).toString(),
      "version" to (info.versionName ?: ""),
      "isSystem" to isSystem,
      "targetSdk" to app.targetSdkVersion,
      "permissions" to permissions
    )
  }

  fun listApps(): List<Map<String, Any>> = installedPackages()
    .filter { it.packageName != context.packageName }
    .mapNotNull { describe(it) }

  fun icon(packageName: String): String? = try {
    val drawable = pm.getApplicationIcon(packageName)
    val bitmap = Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    drawable.setBounds(0, 0, 96, 96)
    drawable.draw(canvas)
    val out = ByteArrayOutputStream()
    bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
    "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
  } catch (e: PackageManager.NameNotFoundException) {
    null
  }

  /**
   * Deny (or hand back to the user) runtime permissions of another app.
   * Returns the permissions Android refused to change.
   */
  fun setBlocked(packageName: String, permissions: List<String>, blocked: Boolean): List<String> {
    check(isDeviceOwner()) { "PrivacyOS is not the device owner" }
    require(packageName != context.packageName) { "PrivacyOS cannot manage itself" }
    val state = if (blocked) DevicePolicyManager.PERMISSION_GRANT_STATE_DENIED
      else DevicePolicyManager.PERMISSION_GRANT_STATE_DEFAULT
    return permissions.filterNot {
      try {
        dpm.setPermissionGrantState(admin, packageName, it, state)
      } catch (e: SecurityException) {
        false
      }
    }
  }

  /** Lift every block, then stop being device owner so the app can be uninstalled. */
  fun release() {
    if (!isDeviceOwner()) return
    for (info in installedPackages()) {
      if (info.packageName == context.packageName) continue
      val locked = (info.requestedPermissions ?: emptyArray())
        .filter { isDangerous(it) && grantState(info.packageName, it) != "default" }
      if (locked.isNotEmpty()) setBlocked(info.packageName, locked, false)
    }
    @Suppress("DEPRECATION")
    dpm.clearDeviceOwnerApp(context.packageName)
  }

  fun openAppSettings(packageName: String) {
    context.startActivity(
      Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", packageName, null))
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    )
  }
}
