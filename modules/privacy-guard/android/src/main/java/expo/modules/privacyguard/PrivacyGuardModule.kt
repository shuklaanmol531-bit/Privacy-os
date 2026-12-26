package expo.modules.privacyguard

import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PrivacyGuardModule : Module() {
  private val engine by lazy {
    PrivacyEngine(appContext.reactContext ?: throw Exceptions.ReactContextLost())
  }

  override fun definition() = ModuleDefinition {
    Name("PrivacyGuard")

    AsyncFunction("getStatus") { -> engine.status() }
    AsyncFunction("listApps") { -> engine.listApps() }
    AsyncFunction("getIcon") { packageName: String -> engine.icon(packageName) }
    AsyncFunction("setBlocked") { packageName: String, permissions: List<String>, blocked: Boolean ->
      engine.setBlocked(packageName, permissions, blocked)
    }
    AsyncFunction("openAppSettings") { packageName: String -> engine.openAppSettings(packageName) }
    AsyncFunction("release") { -> engine.release() }
  }
}
