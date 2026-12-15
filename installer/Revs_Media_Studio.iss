; =============================================================================
; Revs Media Studio v5.0 Master Edition — Inno Setup 6 Kurulum & İndirici
; Kurulum Dizini : C:\Program Files\Revs\Revs_Media_Studio
; Merkezi Veri   : C:\ProgramData\Revs\MediaStudio
; Ortak Araçlar  : C:\Program Files\Revs\Shared\bin (yt-dlp + ffmpeg + ffprobe)
; Hub Manifest   : C:\ProgramData\Revs\installed\revs_media_studio.json
; =============================================================================

#define MyAppName "Revs Media Studio"
#define MyAppVersion "5.0.1"
#define MyAppPublisher "Revs Studio"
#define MyAppExeName "Revs_Media_Studio.exe"
#define MyAppId "{{8E4A6F12-9B3C-4D7E-A512-7C8F9012B401}"

[Setup]
AppId={#MyAppId}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} v{#MyAppVersion}
AppPublisher={#MyAppPublisher}
DefaultDirName={commonpf64}\Revs\Revs_Media_Studio
DisableProgramGroupPage=yes
DefaultGroupName={#MyAppName}
OutputDir=..\release
OutputBaseFilename=Revs_Media_Studio_Setup
SetupIconFile=..\app_icon.ico
UninstallDisplayIcon={app}\{#MyAppExeName}
UninstallDisplayName={#MyAppName} v{#MyAppVersion}
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=admin
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
RestartApplications=no
LanguageDetectionMethod=uilanguage
ShowLanguageDialog=no

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "turkish"; MessagesFile: "compiler:Languages\Turkish.isl"

[CustomMessages]
english.UninstallApp=Uninstall {#MyAppName}
turkish.UninstallApp={#MyAppName} Kaldır
english.LaunchApp=Launch {#MyAppName}
turkish.LaunchApp={#MyAppName} uygulamasını başlat
english.LibPageTitle=Media Library Folder
turkish.LibPageTitle=Medya Kütüphanesi Klasörü
english.LibPageSub=Choose where downloaded videos, music, and series will be stored.
turkish.LibPageSub=İndirilen video, müzik ve dizilerin saklanacağı klasörü seçin.
english.LibPageDesc=The default folder is set to C:\Revs_Library\Media. You may choose another drive (e.g. D:\Revs_Library\Media) if preferred.
turkish.LibPageDesc=Varsayılan klasör C:\Revs_Library\Media olarak ayarlanmıştır. İsterseniz başka bir sürücü (ör. D:\Revs_Library\Media) seçebilirsiniz.
english.LibPagePrompt=Library Folder:
turkish.LibPagePrompt=Kütüphane Klasörü:
english.DlPageTitle=Downloading Required Components
turkish.DlPageTitle=Gerekli Bileşenler İndiriliyor
english.DlPageSub=Missing system components (WebView2, yt-dlp, FFmpeg) are being downloaded automatically...
turkish.DlPageSub=Eksik sistem bileşenleri (WebView2, yt-dlp, FFmpeg) otomatik olarak indiriliyor...
english.OfflineWarn1=Some missing components could not be downloaded (offline environment or network block):
turkish.OfflineWarn1=Eksik bileşenlerden bazıları indirilemedi (çevrimdışı ortam veya ağ engeli):
english.OfflineWarn2=Do you want to continue installation without these components? (They can be installed later from Settings > Components.)
turkish.OfflineWarn2=Kuruluma bu bileşenler olmadan devam etmek ister misiniz? (Uygulama içi Ayarlar > Bileşenler sekmesinden daha sonra kurulabilir.)
english.KeepDataPrompt=Do you want to keep your downloaded media library and application settings?%n%nYES: Your library and settings remain safe (Recommended).%nNO: Settings/cache under C:\ProgramData\Revs\MediaStudio will be removed (your downloaded media files are never deleted).
turkish.KeepDataPrompt=İndirilen medya kütüphaneniz ve uygulama ayarlarınız korunsun mu?%n%nEVET: Kütüphaneniz ve ayarlarınız güvende kalır (Önerilen).%nHAYIR: C:\ProgramData\Revs\MediaStudio içindeki ayar/önbellek verileri silinir (indirilen medya dosyalarınız silinmez).
english.RemoveSharedPrompt=No other Revs application was detected. Do you also want to remove shared media tools (C:\Program Files\Revs\Shared\bin — yt-dlp & FFmpeg)?
turkish.RemoveSharedPrompt=Başka bir Revs uygulaması tespit edilmedi. Ortak medya araçları (C:\Program Files\Revs\Shared\bin — yt-dlp & FFmpeg) de kaldırılsın mı?

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Dirs]
Name: "{commonappdata}\Revs"; Permissions: users-modify
Name: "{commonappdata}\Revs\MediaStudio"; Permissions: users-modify
Name: "{commonappdata}\Revs\MediaStudio\WebView2_Data"; Permissions: users-modify
Name: "{commonappdata}\Revs\installed"; Permissions: users-modify
Name: "{commonpf64}\Revs\Shared"; Permissions: users-readexec
Name: "{commonpf64}\Revs\Shared\bin"; Permissions: users-readexec
Name: "{code:GetLibraryDir}"; Permissions: users-modify
Name: "{code:GetLibraryDir}\Dizi_Seri"; Permissions: users-modify
Name: "{code:GetLibraryDir}\Müzik"; Permissions: users-modify
Name: "{code:GetLibraryDir}\İzlemelik"; Permissions: users-modify
Name: "{code:GetLibraryDir}\Ekran_Goruntuleri"; Permissions: users-modify
Name: "{code:GetLibraryDir}\OBS_Overlay"; Permissions: users-modify
Name: "{code:GetLibraryDir}\Tools"; Permissions: users-modify

[Files]
Source: "..\dist\Revs_Media_Studio\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"
Name: "{group}\{cm:UninstallApp}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchApp}"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: files; Name: "{app}\installed_mode.flag"

[Code]
var
  LibraryDirPage: TInputDirWizardPage;
  DownloadPage: TDownloadWizardPage;
  NeedWebView2: Boolean;
  NeedYtDlp: Boolean;
  NeedFFmpeg: Boolean;

function EscapeJsonStr(const S: String): String;
var
  Res: String;
begin
  Res := S;
  StringChangeEx(Res, '\', '\\', True);
  StringChangeEx(Res, '"', '\"', True);
  Result := Res;
end;

function GetLibraryDir(Param: String): String;
begin
  if Assigned(LibraryDirPage) and (Trim(LibraryDirPage.Values[0]) <> '') then
    Result := RemoveBackslashUnlessRoot(Trim(LibraryDirPage.Values[0]))
  else
    Result := 'C:\Revs_Library\Media';
end;

function GetSharedBinDir(): String;
begin
  Result := ExpandConstant('{commonpf64}\Revs\Shared\bin');
end;

function GetDataDir(): String;
begin
  Result := ExpandConstant('{commonappdata}\Revs\MediaStudio');
end;

function GetManifestPath(): String;
begin
  Result := ExpandConstant('{commonappdata}\Revs\installed\revs_media_studio.json');
end;

function IsWebView2Installed(): Boolean;
var
  Version: String;
  ClientKey: String;
begin
  ClientKey := 'SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';
  if RegQueryStringValue(HKLM, ClientKey, 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0') then
  begin
    Result := True;
    Exit;
  end;
  ClientKey := 'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';
  if RegQueryStringValue(HKLM, ClientKey, 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0') then
  begin
    Result := True;
    Exit;
  end;
  if RegQueryStringValue(HKCU, 'Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0') then
  begin
    Result := True;
    Exit;
  end;
  Result := False;
end;

function OnDownloadProgress(const Url, FileName: String; const Progress, ProgressMax: Int64): Boolean;
begin
  Result := True;
end;

procedure InitializeWizard();
begin
  LibraryDirPage := CreateInputDirPage(
    wpSelectDir,
    CustomMessage('LibPageTitle'),
    CustomMessage('LibPageSub'),
    CustomMessage('LibPageDesc'),
    False,
    'Media'
  );
  LibraryDirPage.Add(CustomMessage('LibPagePrompt'));
  LibraryDirPage.Values[0] := 'C:\Revs_Library\Media';

  DownloadPage := CreateDownloadPage(
    CustomMessage('DlPageTitle'),
    CustomMessage('DlPageSub'),
    @OnDownloadProgress
  );
end;

function NextButtonClick(CurPageID: Integer): Boolean;
var
  SharedBin: String;
  Answer: Integer;
begin
  Result := True;
  if CurPageID = wpReady then
  begin
    SharedBin := GetSharedBinDir();
    NeedWebView2 := not IsWebView2Installed();
    NeedYtDlp := not FileExists(AddBackslash(SharedBin) + 'yt-dlp.exe');
    NeedFFmpeg := (not FileExists(AddBackslash(SharedBin) + 'ffmpeg.exe')) or (not FileExists(AddBackslash(SharedBin) + 'ffprobe.exe'));

    if NeedWebView2 or NeedYtDlp or NeedFFmpeg then
    begin
      DownloadPage.Clear;
      if NeedWebView2 then
        DownloadPage.Add('https://go.microsoft.com/fwlink/p/?LinkId=2124703', 'MicrosoftEdgeWebview2Setup.exe', '');
      if NeedYtDlp then
        DownloadPage.Add('https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe', 'yt-dlp.exe', '');
      if NeedFFmpeg then
        DownloadPage.Add('https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip', 'ffmpeg-release-essentials.zip', '');

      DownloadPage.Show;
      try
        try
          DownloadPage.Download;
        except
          if DownloadPage.AbortedByUser then
          begin
            Result := False;
            Exit;
          end;
          if not WizardSilent then
          begin
            Answer := MsgBox(
              CustomMessage('OfflineWarn1') + #13#10 +
              GetExceptionMessage + #13#10#13#10 +
              CustomMessage('OfflineWarn2'),
              mbConfirmation,
              MB_YESNO
            );
            Result := (Answer = IDYES);
          end
          else
          begin
            { Sessiz kurulumda çevrimdışı hatada kurulumu çökertme, devam et }
            Result := True;
          end;
        end;
      finally
        DownloadPage.Hide;
      end;
    end;
  end;
end;

procedure InstallDownloadedDependencies();
var
  SharedBin, TmpDir, Wv2Path, YtSrc, FfZip, PsCmd: String;
  ResultCode: Integer;
begin
  SharedBin := GetSharedBinDir();
  ForceDirectories(SharedBin);
  TmpDir := ExpandConstant('{tmp}');

  { 1. WebView2 Runtime sessiz kurulumu }
  Wv2Path := AddBackslash(TmpDir) + 'MicrosoftEdgeWebview2Setup.exe';
  if NeedWebView2 and FileExists(Wv2Path) then
  begin
    Exec(Wv2Path, '/silent /install', '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
  end;

  { 2. yt-dlp.exe -> C:\Program Files\Revs\Shared\bin\yt-dlp.exe }
  YtSrc := AddBackslash(TmpDir) + 'yt-dlp.exe';
  if NeedYtDlp and FileExists(YtSrc) then
  begin
    CopyFile(YtSrc, AddBackslash(SharedBin) + 'yt-dlp.exe', False);
  end;

  { 3. FFmpeg + FFprobe essentials ZIP -> yalnızca ffmpeg.exe ve ffprobe.exe çıkar, zip'i temizle }
  FfZip := AddBackslash(TmpDir) + 'ffmpeg-release-essentials.zip';
  if NeedFFmpeg and FileExists(FfZip) then
  begin
    PsCmd :=
      '-NoProfile -ExecutionPolicy Bypass -Command "' +
      '$z=''' + FfZip + '''; $ext=''' + AddBackslash(TmpDir) + 'ff_ext''; $dst=''' + SharedBin + '''; ' +
      'if (Test-Path $ext) { Remove-Item -Recurse -Force $ext }; ' +
      'Expand-Archive -Path $z -DestinationPath $ext -Force; ' +
      'Get-ChildItem -Path $ext -Recurse -Include ffmpeg.exe,ffprobe.exe | ForEach-Object { Copy-Item -Path $_.FullName -Destination (Join-Path $dst $_.Name) -Force }; ' +
      'Remove-Item -Recurse -Force $ext -ErrorAction SilentlyContinue; ' +
      'Remove-Item -Force $z -ErrorAction SilentlyContinue"';
    Exec('powershell.exe', PsCmd, '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
  end;
end;

function SaveUtf8NoBom(const FilePath, Content: String): Boolean;
begin
  Result := SaveStringToFile(FilePath, Utf8Encode(Content), False);
end;

procedure WriteInitialSettingsAndManifest();
var
  DataDir, SettingsPath, ManifestDir, ManifestPath, FlagPath: String;
  LibDir, SharedBin, InstallDir, ExePath, UninstPath, TimestampStr: String;
  SettingsJson, ManifestJson: String;
begin
  DataDir := GetDataDir();
  LibDir := GetLibraryDir('');
  SharedBin := GetSharedBinDir();
  InstallDir := RemoveBackslashUnlessRoot(ExpandConstant('{app}'));
  ExePath := AddBackslash(InstallDir) + '{#MyAppExeName}';
  UninstPath := ExpandConstant('{uninstallexe}');
  TimestampStr := GetDateTimeString('yyyy-mm-dd"T"hh:nn:ss', '-', ':');

  ForceDirectories(DataDir);
  ForceDirectories(LibDir);

  { Kurulu mod işaretçisi }
  FlagPath := AddBackslash(InstallDir) + 'installed_mode.flag';
  SaveUtf8NoBom(FlagPath, 'installed=1' + #13#10 + 'version={#MyAppVersion}' + #13#10);

  { İlk settings.json yazımı — mevcut settings.json varsa ASLA üzerine yazma }
  SettingsPath := AddBackslash(DataDir) + 'settings.json';
  if not FileExists(SettingsPath) then
  begin
    SettingsJson :=
      '{' + #13#10 +
      '  "download_dir": "' + EscapeJsonStr(LibDir) + '",' + #13#10 +
      '  "theme": "purple",' + #13#10 +
      '  "bg_style": "aurora",' + #13#10 +
      '  "preferred_stream_quality": "1080p",' + #13#10 +
      '  "youtube_browser_cookies": "none"' + #13#10 +
      '}' + #13#10;
    SaveUtf8NoBom(SettingsPath, SettingsJson);
  end;

  { Revs Hub Manifest Kaydı: C:\ProgramData\Revs\installed\revs_media_studio.json }
  ManifestDir := ExpandConstant('{commonappdata}\Revs\installed');
  ForceDirectories(ManifestDir);
  ManifestPath := GetManifestPath();
  ManifestJson :=
    '{' + #13#10 +
    '  "id": "revs_media_studio",' + #13#10 +
    '  "name": "{#MyAppName}",' + #13#10 +
    '  "version": "{#MyAppVersion}",' + #13#10 +
    '  "install_dir": "' + EscapeJsonStr(InstallDir) + '",' + #13#10 +
    '  "exe_path": "' + EscapeJsonStr(ExePath) + '",' + #13#10 +
    '  "uninstaller_path": "' + EscapeJsonStr(UninstPath) + '",' + #13#10 +
    '  "silent_uninstall_args": "/VERYSILENT /SUPPRESSMSGBOXES /NORESTART",' + #13#10 +
    '  "data_dir": "' + EscapeJsonStr(DataDir) + '",' + #13#10 +
    '  "library_dir": "' + EscapeJsonStr(LibDir) + '",' + #13#10 +
    '  "shared_bin_dir": "' + EscapeJsonStr(SharedBin) + '",' + #13#10 +
    '  "installed_at": "' + TimestampStr + '"' + #13#10 +
    '}' + #13#10;
  SaveUtf8NoBom(ManifestPath, ManifestJson);
end;

function HasOtherRevsAppsInstalled(): Boolean;
var
  FindRec: TFindRec;
  InstalledDir: String;
begin
  Result := False;
  InstalledDir := ExpandConstant('{commonappdata}\Revs\installed');
  if FindFirst(AddBackslash(InstalledDir) + '*.json', FindRec) then
  begin
    try
      repeat
        if CompareText(FindRec.Name, 'revs_media_studio.json') <> 0 then
        begin
          Result := True;
          Break;
        end;
      until not FindNext(FindRec);
    finally
      FindClose(FindRec);
    end;
  end;
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then
  begin
    InstallDownloadedDependencies();
    WriteInitialSettingsAndManifest();
  end;
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  ManifestPath, DataDir, SharedDir: String;
  KeepDataAnswer: Integer;
begin
  if CurUninstallStep = usPostUninstall then
  begin
    { 1. Revs Hub manifest dosyasını kaldır }
    ManifestPath := GetManifestPath();
    if FileExists(ManifestPath) then
      DeleteFile(ManifestPath);

    { 2. Kullanıcı verileri (ayarlar & kütüphane) — sessiz kaldırmada varsayılan olarak KORUNUR }
    DataDir := GetDataDir();
    if not UninstallSilent then
    begin
      KeepDataAnswer := MsgBox(
        CustomMessage('KeepDataPrompt'),
        mbConfirmation,
        MB_YESNO
      );
      if KeepDataAnswer = IDNO then
      begin
        DelTree(DataDir, True, True, True);
      end;
    end;

    { 3. Başka Revs uygulaması kurulu DEĞİLSE ve kullanıcı etkileşimli onay verirse Shared temizlenebilir; aksi halde Shared/bin korunur }
    SharedDir := ExpandConstant('{commonpf64}\Revs\Shared');
    if (not HasOtherRevsAppsInstalled()) and (not UninstallSilent) then
    begin
      if MsgBox(
        CustomMessage('RemoveSharedPrompt'),
        mbConfirmation,
        MB_YESNO
      ) = IDYES then
      begin
        DelTree(SharedDir, True, True, True);
      end;
    end;
  end;
end;
