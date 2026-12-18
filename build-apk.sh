#!/usr/bin/env bash
# بناء ملف APK لمَسار من غير Android Studio.
#
# المطلوب قبل التشغيل:
#   - JDK 17  (مش 11)            مثال: export JAVA_HOME=/path/to/jdk-17
#   - Android SDK فيه:
#       platforms;android-34
#       build-tools;34.0.0
#     مثال: export ANDROID_HOME=/path/to/android-sdk
#   - Node.js 18+ و npm
#
# التشغيل:  ./build-apk.sh
# الناتج:   android/app/build/outputs/apk/release/app-release.apk
set -euo pipefail
cd "$(dirname "$0")"

: "${JAVA_HOME:?لازم تحدد JAVA_HOME لجافا 17}"
: "${ANDROID_HOME:?لازم تحدد ANDROID_HOME لمجلد الأندرويد SDK}"

echo "==> تثبيت حزم الويب"
npm install --no-audit --no-fund

echo "==> بناء نسخة الويب"
npm run build

echo "==> تحديث مشروع الأندرويد"
npx cap sync android

echo "==> بناء الـ APK"
echo "sdk.dir=$ANDROID_HOME" > android/local.properties
cd android
./gradlew assembleRelease --no-daemon --console=plain

echo "==> خلص: android/app/build/outputs/apk/release/app-release.apk"
