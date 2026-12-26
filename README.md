# PrivacyOS (Android)

Scans the apps installed on your phone, shows which sensitive permissions each one has, and blocks the ones you choose.

## Get the APK
1. Put these files in your GitHub repository (include the `.github` folder) and push.
2. Open the repository's **Actions** tab, then **Build APK**, and wait for it to finish.
3. Download **PrivacyOS-apk**, unzip it and install the APK on your phone.

Or build locally with Android Studio installed: `npm install && npm run android`.

## Two modes
| | Guided (any phone) | Enforcement (Device Owner) |
|---|---|---|
| Scan installed apps and permissions | Yes | Yes |
| Block | You switch it off in Settings; the app checks | Android locks it, done by the app |

### Turn on enforcement
Try this on a spare or test phone first.
1. Back up the phone. Remove all accounts, work profiles and extra users.
2. Enable USB debugging and connect to a computer with Android platform-tools.
3. Run:
   `adb shell dpm set-device-owner com.privacyos.app/expo.modules.privacyguard.PrivacyAdminReceiver`

Some manufacturers need extra developer settings, or refuse the command.

**Before uninstalling**, open Setup and tap **Release control**.

## Limits
- Covers Android runtime permissions. Not covered: internet access, clipboard, overlay, accessibility, "all files access".
- Rules are re-applied when PrivacyOS is opened (for example after you reinstall an app).
- No iPhone version: iOS does not let an app list or control other apps.
- The APK is signed with a debug key, for your own testing. Publishing on Google Play needs your own key, and Play restricts the "see all apps" permission.
