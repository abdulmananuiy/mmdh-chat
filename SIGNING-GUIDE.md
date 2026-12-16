# MMDH Chat — Signed Release Guide (Play Store)

## Keystore kahan hai
- Keystore file: `~/workspace/mmdh-chat-signing/mmdh-chat-release.p12` (PKCS12, alias `mmdhchat`, 27 saal valid)
- Password: `~/workspace/mmdh-chat-signing/SIGNING-SECRET.txt` mein hai (chmod 600)
- ⚠️ Ye dono GitHub repo mein KABHI upload na karein. Password chat/email mein na bhejein.
- ⚠️ Keystore kho gayi to Play Store par app update nahi ho sakegi — is ki copy mehfooz jagah (USB/Google Drive private) par bhi rakhein.

## GitHub Actions signed build ke liye secrets
Repo abdulmananuiy/mmdh-chat > Settings > Secrets and variables > Actions mein ye 4 secrets owner khud add kare:
1. `MMDH_KEYSTORE_B64` — keystore file ka base64 (command: `base64 -w0 mmdh-chat-release.p12`)
2. `MMDH_KEYSTORE_PASSWORD` — SIGNING-SECRET.txt wala password
3. `MMDH_KEY_ALIAS` — `mmdhchat`
4. `MMDH_KEY_PASSWORD` — wahi password

## Flutter android/app/build.gradle signing config (secrets ke baad)
```gradle
def keystoreProperties = new Properties()
def keystorePropertiesFile = rootProject.file("key.properties")
if (keystorePropertiesFile.exists()) keystoreProperties.load(new FileInputStream(keystorePropertiesFile))

android {
    signingConfigs {
        release {
            keyAlias keystoreProperties['keyAlias']
            keyPassword keystoreProperties['keyPassword']
            storeFile keystoreProperties['storeFile'] ? file(keystoreProperties['storeFile']) : null
            storePassword keystoreProperties['storePassword']
            storeType "PKCS12"
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
```
Workflow mein build se pehle secrets se `android/key.properties` + keystore file banayein, build ke baad delete — repo mein commit na karein.

## Play Store ke liye build
- AAB banayein: `flutter build appbundle --release`
- Version code har upload par barhayein (pubspec.yaml `version: 2.9.0+6` jaisa)
- Pehle closed testing (12 testers / 14 din naye accounts par), phir production

## Abhi ki haalat (sach)
- Keystore tayyar hai ✅
- GitHub secrets owner ko khud add karne hain (password sirf owner ke paas jaye)
- Secrets add honay ke baad signed AAB/APK build ho sakega; tab tak maujooda APK debug-signed hai
