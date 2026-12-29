; 윈도우 설치 파일. 관리자 권한 없이 내 계정에만 설치합니다.
Unicode true
!include "MUI2.nsh"
Name "나만의 데일리"
OutFile "daily-windows-setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\MyDaily"
SetCompressor /SOLID lzma
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\MyDaily"
!define MUI_ICON "app.ico"
!define MUI_UNICON "app.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\MyDaily.exe"
!define MUI_FINISHPAGE_RUN_TEXT "나만의 데일리 열기"
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "나만의 데일리"
VIAddVersionKey "FileDescription" "나만의 데일리 설치"
VIAddVersionKey "FileVersion" "1.0.0.0"
VIAddVersionKey "LegalCopyright" ""
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Korean"

Section
  SetOutPath "$INSTDIR"
  File "out\MyDaily.exe"
  File "out\MyDaily.exe.config"
  File "out\Microsoft.Web.WebView2.Core.dll"
  File "out\Microsoft.Web.WebView2.WinForms.dll"
  File "out\WebView2Loader.dll"
  WriteUninstaller "$INSTDIR\uninstall.exe"
  CreateShortcut "$DESKTOP\나만의 데일리.lnk" "$INSTDIR\MyDaily.exe"
  CreateShortcut "$SMPROGRAMS\나만의 데일리.lnk" "$INSTDIR\MyDaily.exe"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "나만의 데일리"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "1.0"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\MyDaily.exe"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\나만의 데일리.lnk"
  Delete "$SMPROGRAMS\나만의 데일리.lnk"
  Delete "$INSTDIR\MyDaily.exe"
  Delete "$INSTDIR\MyDaily.exe.config"
  Delete "$INSTDIR\Microsoft.Web.WebView2.Core.dll"
  Delete "$INSTDIR\Microsoft.Web.WebView2.WinForms.dll"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
  RMDir /r "$LOCALAPPDATA\MyDaily\EBWebView"
  RMDir "$LOCALAPPDATA\MyDaily"
  DeleteRegKey HKCU "${UNKEY}"
SectionEnd
