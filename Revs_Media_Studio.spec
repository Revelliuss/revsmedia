# -*- mode: python ; coding: utf-8 -*-
"""
Revs Media Studio v5.0 Master Edition — PyInstaller --onedir (COLLECT) Spec
Hızlı açılış (<1 sn) ve Inno Setup 6 kurulum paketi dağıtımı için optimize edilmiştir.
Kişisel veriler, e2e_reports, settings.json ve test dosyaları kesinlikle paketlenmez.
"""
import glob
import os
from PyInstaller.utils.hooks import collect_data_files, collect_dynamic_libs

datas = [
    ('web', 'web'),
    ('app_icon.ico', '.'),
    ('app_icon.png', '.'),
]
for icon_f in sorted(glob.glob('app_icon_*.png')):
    if os.path.isfile(icon_f):
        datas.append((icon_f, '.'))

binaries = []
datas += collect_data_files('webview')
binaries += collect_dynamic_libs('webview')

a = Analysis(
    ['main.py'],
    pathex=[],
    binaries=binaries,
    datas=datas,
    hiddenimports=[
        'webview.platforms.winforms',
        'webview.platforms.edgechromium',
        'yt_dlp',
        'mutagen',
        'Cryptodome',
        'PIL',
        'certifi',
        'websockets',
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[
        'webview.platforms.android',
        'webview.platforms.cocoa',
        'webview.platforms.gtk',
        'webview.platforms.qt',
        'Cryptodome.SelfTest',
        'certifi.tests',
        'tkinter',
        'playwright',
        'pytest',
        'unittest',
    ],
    noarchive=False,
    optimize=0,
)

pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='Revs_Media_Studio',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=['app_icon.ico'],
)

coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=False,
    upx_exclude=[],
    name='Revs_Media_Studio',
)
