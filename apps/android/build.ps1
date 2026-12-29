# 안드로이드 앱(APK) 만들기. Gradle 없이 Android SDK와 JDK만 씁니다.
# 예: powershell -ExecutionPolicy Bypass -File build.ps1 -Key C:\서명키폴더 -Out daily-android.apk
param([Parameter(Mandatory)][string]$Key, [string]$Out = 'daily-android.apk', [int]$Code = 1, [string]$Name = '1.0')
$ErrorActionPreference = 'Stop'
$sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
$bt = (Get-ChildItem "$sdk\build-tools" | Sort-Object { [version]$_.Name } | Select-Object -Last 1).FullName
$jar = "$sdk\platforms\android-34\android.jar"
$w = Join-Path ([IO.Path]::GetTempPath()) ("daily-apk-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$null = New-Item -ItemType Directory "$w\gen", "$w\cls"
function Step($what) { if ($LASTEXITCODE) { throw "$what failed" } }
try {
  & "$bt\aapt2.exe" compile --dir "$PSScriptRoot\res" -o "$w\res.zip"; Step 'aapt2 compile'
  & "$bt\aapt2.exe" link -o "$w\base.apk" -I $jar --manifest "$PSScriptRoot\AndroidManifest.xml" --java "$w\gen" --min-sdk-version 26 --target-sdk-version 34 --version-code $Code --version-name $Name "$w\res.zip"; Step 'aapt2 link'
  $src = Get-ChildItem "$PSScriptRoot\src", "$w\gen" -Recurse -Filter *.java | ForEach-Object FullName
  & javac -encoding UTF-8 -source 11 -target 11 -Xlint:-options -classpath $jar -d "$w\cls" $src; Step 'javac'
  & jar cf "$w\classes.jar" -C "$w\cls" .; Step 'jar'
  & "$bt\d8.bat" --release --min-api 26 --lib $jar --output $w "$w\classes.jar"; Step 'd8'
  & jar uf "$w\base.apk" -C $w classes.dex; Step 'add dex'
  & "$bt\zipalign.exe" -f -p 4 "$w\base.apk" "$w\aligned.apk"; Step 'zipalign'
  & "$bt\apksigner.bat" sign --ks "$Key\release.keystore" --ks-pass "file:$Key\password.txt" --out $Out "$w\aligned.apk"; Step 'apksigner'
  & "$bt\apksigner.bat" verify --min-sdk-version 26 $Out; Step 'verify'
  "OK $Out $((Get-Item $Out).Length) bytes"
} finally { Remove-Item -Recurse -Force $w; Remove-Item "$Out.idsig" -ErrorAction SilentlyContinue }
