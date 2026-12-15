# -*- coding: utf-8 -*-
"""
Revs Media Studio v5.0 Master Edition — Kapsamlı Son Kullanıcı Playwright E2E Test Paketi
Çalıştırmak için: python e2e_user_test.py  (veya py -3 e2e_user_test.py)

ZORUNLU İZOLASYON:
- Gerçek Revs_Vi_Library, AppData ayarları, çerez dosyaları ve kullanıcı verilerine dokunmaz.
- Tüm veri dosyaları ve geçici kütüphane tempfile.mkdtemp() altına yönlendirilir ve test sonunda temizlenir.
- main.py ve web/ dosyalarını değiştirmeden window.pywebview.api köprüsünü gerçek izole AppApi'ye bağlar.
"""

import os
import re
import sys
import json
import time
import shutil
import struct
import tempfile
import traceback
import subprocess
import urllib.parse
from html.parser import HTMLParser
from collections import Counter, defaultdict
from datetime import datetime

WORKSPACE_DIR = os.path.dirname(os.path.abspath(__file__))
if WORKSPACE_DIR not in sys.path:
    sys.path.insert(0, WORKSPACE_DIR)

REPORTS_DIR = os.path.join(WORKSPACE_DIR, "e2e_reports")
SCREENSHOTS_DIR = os.path.join(REPORTS_DIR, "screenshots")
REPORT_PATH = os.path.join(REPORTS_DIR, "report.md")


# ============================================================================
# 1. STATİK HTML YİNELENEN DOM ID TARAYICISI
# ============================================================================
class DuplicateIdScanner(HTMLParser):
    def __init__(self):
        super().__init__()
        self.id_occurrences = defaultdict(list)

    def handle_starttag(self, tag, attrs):
        attr_dict = dict(attrs)
        el_id = attr_dict.get("id")
        if el_id:
            line, col = self.getpos()
            cls = attr_dict.get("class", "")
            self.id_occurrences[el_id].append({
                "tag": tag,
                "line": line,
                "col": col,
                "class": cls,
            })


def scan_static_html_duplicate_ids():
    files = ["index.html", "mini.html", "popout.html", "obs.html"]
    results = {}
    for fname in files:
        fpath = os.path.join(WORKSPACE_DIR, "web", fname)
        if not os.path.isfile(fpath):
            results[fname] = {"error": "Dosya bulunamadı", "total_ids": 0, "duplicates": {}}
            continue
        with open(fpath, "r", encoding="utf-8", errors="replace") as f:
            content = f.read()
        scanner = DuplicateIdScanner()
        scanner.feed(content)
        dups = {k: v for k, v in scanner.id_occurrences.items() if len(v) > 1}
        results[fname] = {
            "total_ids": sum(len(v) for v in scanner.id_occurrences.values()),
            "unique_ids": len(scanner.id_occurrences),
            "duplicates": dups,
        }
    return results


# ============================================================================
# 2. GEÇİCİ OYNATILABİLİR MEDYA ÜRETİCİSİ (FFMPEG + YEDEK)
# ============================================================================
def _find_ffmpeg():
    cand = shutil.which("ffmpeg")
    if cand:
        return cand
    return None


def _write_minimal_fallback_mp3(path):
    # Minimal geçerli MPEG-1 Layer III sessiz çerçeve dizisi (44.1kHz, 128kbps)
    frame_hdr = b"\xff\xfb\x90\x00"
    frame_body = b"\x00" * 413
    with open(path, "wb") as f:
        for _ in range(80):
            f.write(frame_hdr + frame_body)


def _write_minimal_fallback_mp4(path):
    # Minimal MP4 ftyp + moov placeholder (ffmpeg yoksa yedek)
    with open(path, "wb") as f:
        f.write(b"\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom" + b"\x00" * 1024)


def generate_test_media(lib_dir):
    izlemelik = os.path.join(lib_dir, "İzlemelik")
    dizi_dir = os.path.join(lib_dir, "Dizi_Seri", "Test_Dizisi")
    muzik_dir = os.path.join(lib_dir, "Müzik")
    os.makedirs(izlemelik, exist_ok=True)
    os.makedirs(dizi_dir, exist_ok=True)
    os.makedirs(muzik_dir, exist_ok=True)

    video_path = os.path.join(izlemelik, "E2E_Test_Video.mp4")
    srt_path = os.path.join(izlemelik, "E2E_Test_Video.srt")
    episode_path = os.path.join(dizi_dir, "Bolum_01.mp4")
    song1_path = os.path.join(muzik_dir, "E2E_Test_Sarki_1.mp3")
    song2_path = os.path.join(muzik_dir, "E2E_Test_Sarki_2.mp3")

    # SRT altyazı dosyası
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write(
            "1\n"
            "00:00:00,100 --> 00:00:01,500\n"
            "Merhaba Revs Media Studio E2E Test Altyazısı!\n\n"
            "2\n"
            "00:00:01,600 --> 00:00:02,900\n"
            "İkinci satır senkronizasyon doğrulaması.\n"
        )

    ff = _find_ffmpeg()
    used_ffmpeg = False
    creationflags = 0x08000000 if sys.platform == "win32" else 0

    if ff:
        try:
            # 3 sn, 640x360 renkli bar + 440Hz sinüs ses (Chromium uyumlu H.264 yuv420p + AAC + faststart)
            subprocess.run(
                [
                    ff, "-y",
                    "-f", "lavfi", "-i", "smptebars=duration=3:size=640x360:rate=25",
                    "-f", "lavfi", "-i", "sine=frequency=440:duration=3",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "ultrafast",
                    "-c:a", "aac", "-b:a", "96k",
                    "-movflags", "+faststart",
                    "-shortest", video_path,
                ],
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                timeout=30, creationflags=creationflags,
            )
            shutil.copy2(video_path, episode_path)

            subprocess.run(
                [
                    ff, "-y",
                    "-f", "lavfi", "-i", "sine=frequency=440:duration=3",
                    "-c:a", "libmp3lame", "-b:a", "128k",
                    "-metadata", "title=E2E Test Şarkısı 1",
                    "-metadata", "artist=Revs E2E Sanatçı",
                    song1_path,
                ],
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                timeout=20, creationflags=creationflags,
            )
            subprocess.run(
                [
                    ff, "-y",
                    "-f", "lavfi", "-i", "sine=frequency=523:duration=3",
                    "-c:a", "libmp3lame", "-b:a", "128k",
                    "-metadata", "title=E2E Test Şarkısı 2",
                    "-metadata", "artist=Revs Synthwave",
                    song2_path,
                ],
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                timeout=20, creationflags=creationflags,
            )
            used_ffmpeg = True
        except Exception as e:
            print(f"[WARN] FFmpeg medya üretimi başarısız, yedek üretime geçiliyor: {e}")

    if not used_ffmpeg:
        _write_minimal_fallback_mp4(video_path)
        _write_minimal_fallback_mp4(episode_path)
        _write_minimal_fallback_mp3(song1_path)
        _write_minimal_fallback_mp3(song2_path)

    return {
        "used_ffmpeg": used_ffmpeg,
        "video": video_path,
        "srt": srt_path,
        "episode": episode_path,
        "song1": song1_path,
        "song2": song2_path,
    }


# ============================================================================
# 3. İZOLE BACKEND + DETERMINİSTİK AĞ MOCK SARMALAYICISI
# ============================================================================
class IsolatedTestBackend:
    def __init__(self):
        self.temp_root = tempfile.mkdtemp(prefix="revs_e2e_iso_")
        self.temp_appdata = os.path.join(self.temp_root, "AppData")
        self.temp_lib = os.path.join(self.temp_root, "Revs_Vi_Library")
        os.makedirs(self.temp_appdata, exist_ok=True)
        os.makedirs(self.temp_lib, exist_ok=True)

        self.revs_main = None
        self.api = None
        self.port = None
        self.media = None
        self.orig_attrs = {}
        self.api_errors = []

    def start(self):
        # main.py import edilirken bile gerçek USERPROFILE/APPDATA'ya dokunmaması için geçici env yönlendirmesi
        orig_userprofile = os.environ.get("USERPROFILE")
        orig_appdata = os.environ.get("APPDATA")
        os.environ["USERPROFILE"] = self.temp_root
        os.environ["APPDATA"] = self.temp_appdata
        try:
            import main as revs_main
            self.revs_main = revs_main
        finally:
            if orig_userprofile is not None:
                os.environ["USERPROFILE"] = orig_userprofile
            else:
                os.environ.pop("USERPROFILE", None)
            if orig_appdata is not None:
                os.environ["APPDATA"] = orig_appdata
            else:
                os.environ.pop("APPDATA", None)

        rm = self.revs_main
        redirect_map = {
            "USER_PROFILE": self.temp_root,
            "DEFAULT_DOWNLOAD_DIR": self.temp_lib,
            "LEGACY_TYPO_DIR": os.path.join(self.temp_root, "Revs_Vi_Libary"),
            "CONFIG_DIR": os.path.join(self.temp_appdata, "RevsMediaStudio"),
            "WEBVIEW_DATA_DIR": os.path.join(self.temp_appdata, "RevsMediaStudio", "WebView2_Data"),
            "INSTANCE_LOCK_FILE": os.path.join(self.temp_root, "instance.json"),
            "SETTINGS_FILE": os.path.join(self.temp_root, "settings.json"),
            "FAVORITES_FILE": os.path.join(self.temp_root, "favorites.json"),
            "PLAYLISTS_FILE": os.path.join(self.temp_root, "playlists.json"),
            "FOLLOWED_CHANNELS_FILE": os.path.join(self.temp_root, "followed_channels.json"),
            "LISTENING_HISTORY_FILE": os.path.join(self.temp_root, "listening_history.json"),
            "WATCH_HISTORY_FILE": os.path.join(self.temp_root, "watch_history.json"),
            "YOUTUBE_COOKIES_FILE": os.path.join(self.temp_root, "youtube_cookies.txt"),
        }
        os.makedirs(redirect_map["CONFIG_DIR"], exist_ok=True)
        os.makedirs(redirect_map["WEBVIEW_DATA_DIR"], exist_ok=True)

        for k, v in redirect_map.items():
            if hasattr(rm, k):
                self.orig_attrs[k] = getattr(rm, k)
                setattr(rm, k, v)

        # Önbellekleri temizle
        for cname in ("_STREAM_RESOLVE_CACHE", "_CHANNEL_FEED_CACHE", "_MUSIC_REC_CACHE", "_HOME_FEED_CACHE", "_YT_FEED_CONTINUATIONS"):
            c = getattr(rm, cname, None)
            if isinstance(c, dict):
                c.clear()

        rm.ensure_library_directories(self.temp_lib)
        self.media = generate_test_media(self.temp_lib)

        # Başlangıç ayarlarını izole yaz (Discord arka plan daemonunu kapat)
        with open(rm.SETTINGS_FILE, "w", encoding="utf-8") as f:
            json.dump({
                "download_dir": self.temp_lib,
                "discord_enabled": False,
                "youtube_browser_cookies": "none",
                "theme": "purple",
                "bg_style": "aurora",
            }, f, ensure_ascii=False, indent=2)

        self.port = rm.start_local_server()
        self.api = rm.AppApi()
        self.api._settings["download_dir"] = self.temp_lib
        self.api._settings["discord_enabled"] = False
        if hasattr(self.api, "_discord") and self.api._discord:
            self.api._discord.running = False

        # Kütüphane önbelleğini tazele
        if hasattr(rm, "invalidate_library_cache"):
            rm.invalidate_library_cache()

        self._install_network_and_dialog_mocks()
        return self

    def _local_media_url(self, file_path):
        tok = self.revs_main._LOCAL_SESSION_TOKEN
        return f"http://127.0.0.1:{self.port}/media?path={urllib.parse.quote(file_path)}&token={tok}"

    def _install_network_and_dialog_mocks(self):
        api = self.api
        base = f"http://127.0.0.1:{self.port}"
        thumbs = [
            f"{base}/web/app_icon.png",
            f"{base}/web/app_icon_cyan.png",
            f"{base}/web/app_icon_emerald.png",
            f"{base}/web/app_icon_crimson.png",
            f"{base}/web/app_icon_sakura.png",
            f"{base}/web/app_icon_amber.png",
            f"{base}/web/app_icon_blue.png",
        ]
        video_media_url = self._local_media_url(self.media["video"])
        song1_media_url = self._local_media_url(self.media["song1"])

        # --- Mock: YouTube Hesap Durumu ---
        def mock_get_youtube_account_status():
            pref = api._settings.get("youtube_browser_cookies", "auto")
            logged = pref != "none"
            return {
                "logged_in": logged,
                "session_expired": False,
                "browser": "Edge (Mock)" if logged else "Misafir Modu",
                "account_name": "E2E Test Hesabı" if logged else "Misafir Modu",
                "name": "E2E Test Hesabı" if logged else "Misafir Modu",
                "email": "e2e.test@revsmedia.local" if logged else "",
                "handle": "@revs_e2e" if logged else "",
                "avatar": thumbs[0],
                "preferred": pref,
                "detected_browsers": ["edge", "chrome"],
                "cookie_file": "",
                "status_detail": "E2E deterministik oturum aktif" if logged else "Misafir modu aktif",
            }

        def mock_get_youtube_account_info():
            st = mock_get_youtube_account_status()
            return {
                "logged_in": st["logged_in"],
                "name": st["name"],
                "email": st["email"],
                "handle": st["handle"],
                "avatar": st["avatar"],
                "browser": st["browser"],
                "preferred": st["preferred"],
                "status": st,
            }

        # --- Mock: Ana Sayfa YouTube Akışı ---
        def mock_get_youtube_home_feed(limit=24, force_refresh=False, category="all", offset=0):
            cat = str(category or "all").lower()
            cat_meta = {
                "all": ("🌟 Sana Özel", "Ana Akış"),
                "followed": ("⭐ Takip Edilen", "Takip Kanalı"),
                "music": ("🎵 Müzik & Klip", "Müzik Akışı"),
                "gaming": ("🎮 Oyun & Eğlence", "Oyun Akışı"),
            }
            reason, label = cat_meta.get(cat, ("🌟 Sana Özel", "Genel"))
            entries = []
            for idx in range(1, 13):
                vid = f"e2e{cat[:3]}{idx:05d}"[:11]
                entries.append({
                    "id": vid,
                    "title": f"[{label}] E2E Örnek Video #{idx} — Uzun Başlık Sıkışma Kontrolü",
                    "url": f"https://www.youtube.com/watch?v={vid}",
                    "duration_string": f"{3 + idx}:{10 + idx:02d}",
                    "channel": f"Revs {label} Kanalı {idx}",
                    "channel_id": f"UC_E2E_{cat.upper()}_{idx}",
                    "channel_url": f"https://www.youtube.com/channel/UC_E2E_{cat.upper()}_{idx}",
                    "thumbnail": thumbs[idx % len(thumbs)],
                    "reason": reason,
                    "views": f"{idx * 14}B görüntüleme",
                    "published": f"{idx} gün önce",
                })
            sliced = entries[offset:offset + int(limit or 24)]
            st = mock_get_youtube_account_status()
            return {
                "success": True,
                "is_logged_in": st["logged_in"],
                "session_expired": False,
                "browser_used": st["browser"],
                "account_status": st,
                "category": cat,
                "offset": offset,
                "has_more": (offset + len(sliced)) < len(entries),
                "entries": sliced,
                "total_loaded": len(entries),
            }

        # --- Mock: Kanal Arama & Kanal Videoları ---
        def mock_search_youtube_channels(query):
            q = str(query or "Revs").strip()
            raw = [
                ("UC_E2E_CH_1", f"{q} Stüdyo", f"@{q.lower().replace(' ', '')}_studio", "https://www.youtube.com/@e2estudio", thumbs[1], "420B abone", "Teknoloji ve medya içerikleri."),
                ("UC_E2E_CH_2", f"{q} Müzik TV", f"@{q.lower().replace(' ', '')}_muzik", "https://www.youtube.com/@e2emuzik", thumbs[2], "1.2Mn abone", "24 saat canlı müzik ve klipler."),
                ("UC_E2E_CH_3", f"{q} Oyun Merkezi", f"@{q.lower().replace(' ', '')}_oyun", "https://www.youtube.com/@e2eoyun", thumbs[3], "85B abone", "İnceleme ve oynanış serileri."),
            ]
            out = []
            for cid, name, handle, url, avatar, subs, desc in raw:
                out.append({
                    "id": cid,
                    "name": name,
                    "handle": handle,
                    "url": url,
                    "avatar": avatar,
                    "thumbnail": avatar,
                    "subscribers": subs,
                    "description": desc,
                    "is_followed": api.is_channel_followed(cid, url, name),
                })
            return out

        def mock_get_channel_videos(channel_target, limit=24, force_refresh=False):
            ch_id = "UC_E2E_CH_1"
            ch_name = "Revs Stüdyo"
            ch_url = "https://www.youtube.com/@e2estudio"
            if isinstance(channel_target, dict):
                ch_id = channel_target.get("id") or ch_id
                ch_name = channel_target.get("name") or ch_name
                ch_url = channel_target.get("url") or ch_url
            elif isinstance(channel_target, str) and channel_target.strip():
                ch_name = channel_target.strip()

            entries = []
            specs = [
                ("e2echvid001", f"{ch_name} — Yeni Bölüm İnceleme", "12:34", 754, "250B görüntüleme", 250000, "2 saat önce"),
                ("e2echvid002", f"{ch_name} — Derin Analiz Rehberi", "08:15", 495, "95B görüntüleme", 95000, "1 gün önce"),
                ("e2echvid003", f"{ch_name} — Akustik Performans", "04:20", 260, "510B görüntüleme", 510000, "3 gün önce"),
                ("e2echvid004", f"{ch_name} — Hızlı İpuçları #4", "02:45", 165, "18B görüntüleme", 18000, "1 hafta önce"),
                ("e2echvid005", f"{ch_name} — 4K Belgesel Özel", "24:10", 1450, "1.1Mn görüntüleme", 1100000, "2 hafta önce"),
                ("e2echvid006", f"{ch_name} — Canlı Yayın Tekrarı", "45:00", 2700, "42B görüntüleme", 42000, "1 ay önce"),
            ]
            for i, (vid, title, dur_s, dur_sec, views_str, views_num, pub) in enumerate(specs):
                entries.append({
                    "id": vid,
                    "title": title,
                    "url": f"https://www.youtube.com/watch?v={vid}",
                    "duration": dur_sec,
                    "duration_string": dur_s,
                    "channel": ch_name,
                    "channel_id": ch_id,
                    "channel_url": ch_url,
                    "thumbnail": thumbs[i % len(thumbs)],
                    "views": views_str,
                    "view_count": views_num,
                    "published": pub,
                })
            return {
                "success": True,
                "channel": {
                    "id": ch_id,
                    "name": ch_name,
                    "url": ch_url,
                    "avatar": thumbs[1],
                    "thumbnail": thumbs[1],
                    "subscribers": "420B abone",
                    "description": "E2E test kanalı açıklaması ve içerik arşivi.",
                    "is_followed": api.is_channel_followed(ch_id, ch_url, ch_name),
                },
                "entries": entries[:int(limit or 24)],
                "has_more": False,
            }

        # --- Mock: Probe URL (Arama + DiziSol) ---
        def mock_probe_url(url_or_query, limit=20):
            q = str(url_or_query or "").strip()
            if not q:
                return None
            if "dizisol" in q.lower():
                return {
                    "type": "single",
                    "id": q,
                    "title": "Test DiziSol Serisi 1. Sezon 1. Bölüm",
                    "url": q,
                    "stream_url": video_media_url,
                    "channel": "DiziSol",
                    "channel_url": "https://dizisol.com",
                    "duration_string": "44:15",
                    "thumbnail": thumbs[4],
                    "extractor": "DiziSol",
                    "platform": "DiziSol",
                    "available_audio": {
                        "sub": {"available": True, "url": video_media_url, "label": "Türkçe Altyazılı"},
                        "dub": {"available": True, "url": video_media_url, "label": "Türkçe Dublaj"},
                    },
                    "available_qualities": [
                        {"id": "1080p", "height": 1080, "label": "1080p Full HD"},
                        {"id": "720p", "height": 720, "label": "720p HD"},
                        {"id": "480p", "height": 480, "label": "480p SD"},
                    ],
                    "subtitles": {"tr": f"{base}/subtitle?path={urllib.parse.quote(self.media['srt'])}&token={self.revs_main._LOCAL_SESSION_TOKEN}"},
                    "series_name": "Test DiziSol Serisi",
                    "season": 1,
                    "episode": 1,
                    "entries": [{
                        "id": q,
                        "title": "Test DiziSol Serisi 1. Sezon 1. Bölüm",
                        "url": q,
                        "stream_url": video_media_url,
                        "thumbnail": thumbs[4],
                        "channel": "DiziSol",
                        "available_audio": {
                            "sub": {"available": True, "url": video_media_url},
                            "dub": {"available": True, "url": video_media_url},
                        },
                        "available_qualities": [
                            {"id": "1080p", "height": 1080, "label": "1080p Full HD"},
                            {"id": "720p", "height": 720, "label": "720p HD"},
                            {"id": "480p", "height": 480, "label": "480p SD"},
                        ],
                        "series_name": "Test DiziSol Serisi",
                        "season": 1,
                        "episode": 1,
                    }],
                }

            # Normal arama sonuçları
            entries = []
            for idx in range(1, 9):
                vid = f"e2esrch{idx:04d}"[:11]
                entries.append({
                    "id": vid,
                    "title": f"{q} — Arama Sonucu #{idx} (Full HD)",
                    "url": f"https://www.youtube.com/watch?v={vid}",
                    "duration": 180 + idx * 35,
                    "duration_string": f"{3 + idx}:{15 + idx:02d}",
                    "channel": f"E2E Yayıncı {idx}",
                    "channel_id": f"UC_SRCH_{idx}",
                    "channel_url": f"https://www.youtube.com/channel/UC_SRCH_{idx}",
                    "thumbnail": thumbs[idx % len(thumbs)],
                    "views": f"{idx * 22}B görüntüleme",
                })
            return {
                "type": "search_results",
                "title": f"Arama: {q}",
                "entries": entries[:int(limit or 20)],
            }

        # --- Mock: Müzik Önerileri & YT Music Akışı ---
        def mock_get_music_recommendations(seed_query="", seed_video_id="", force_refresh=False):
            seed_lbl = seed_query or "E2E Test Şarkısı 1"
            recs = []
            for idx in range(1, 7):
                vid = f"e2erec{idx:05d}"[:11]
                recs.append({
                    "id": vid,
                    "title": f"Önerilen Parça #{idx} ({seed_lbl})",
                    "artist": f"Revs Öneri Sanatçı {idx}",
                    "channel": f"Revs Öneri Sanatçı {idx}",
                    "duration": 205 + idx * 12,
                    "duration_string": f"3:{25 + idx:02d}",
                    "thumbnail": thumbs[idx % len(thumbs)],
                    "url": f"https://www.youtube.com/watch?v={vid}",
                    "reason": f"✨ '{seed_lbl[:20]}' tarzında",
                })
            return {
                "success": True,
                "seed_used": seed_lbl,
                "seed_artist": "Revs E2E Sanatçı",
                "seed_chips": [
                    {"label": "🎵 E2E Test Şarkısı 1", "query": "E2E Test Şarkısı 1", "video_id": ""},
                    {"label": "🎧 Revs Synthwave", "query": "Revs Synthwave", "video_id": ""},
                ],
                "recommendations": recs,
            }

        def mock_get_youtube_music_feed(query="", category="trends", limit=30, force_refresh=False):
            cat = str(category or "trends").lower()
            label = query.strip() if query else cat.upper()
            entries = []
            for idx in range(1, 9):
                vid = f"e2eytm{idx:05d}"[:11]
                entries.append({
                    "id": vid,
                    "title": f"YT Music [{label}] Hit #{idx}",
                    "artist": f"YT Artist {idx}",
                    "duration": 195 + idx * 10,
                    "duration_string": f"3:{15 + idx:02d}",
                    "thumbnail": thumbs[idx % len(thumbs)],
                    "url": f"https://www.youtube.com/watch?v={vid}",
                    "source": "ytmusic",
                })
            return {"success": True, "entries": entries, "category": cat, "title": f"YouTube Music — {label}"}

        def mock_prefetch_stream_media(url_or_query, mode="audio"):
            return {"ok": True, "cached": True}

        def mock_resolve_stream_media(url_or_query, mode="audio", title_hint="", channel_hint="", thumb_hint="", preferred_quality="1080p"):
            is_audio = str(mode or "").lower() == "audio"
            return {
                "success": True,
                "stream_url": song1_media_url if is_audio else video_media_url,
                "title": title_hint or "E2E Mock Akış",
                "channel": channel_hint or "Revs E2E",
                "thumbnail": thumb_hint or thumbs[0],
                "duration": 3,
                "mode": mode,
                "qualities": [{"id": "1080p", "height": 1080, "label": "1080p"}],
            }

        # --- Güvenlik: İndirme işçisini gerçek ağa çıkmayacak şekilde simüle et ---
        def mock_execute_download(task):
            task["status"] = "İndiriliyor"
            task["speed"] = "48.6 Mbps"
            task["progress"] = 0.45
            time.sleep(0.25)
            task["progress"] = 1.0
            task["status"] = "Tamamlandı"
            task["speed"] = "52.4 Mbps"

        # --- Masaüstü pencere / OS diyalog yan etkilerini koru ---
        api.get_youtube_account_status = mock_get_youtube_account_status
        api.get_youtube_account_info = mock_get_youtube_account_info
        api.get_youtube_home_feed = mock_get_youtube_home_feed
        api.search_youtube_channels = mock_search_youtube_channels
        api.get_channel_videos = mock_get_channel_videos
        api.probe_url = mock_probe_url
        api.get_music_recommendations = mock_get_music_recommendations
        api.get_youtube_music_feed = mock_get_youtube_music_feed
        api.prefetch_stream_media = mock_prefetch_stream_media
        api.resolve_stream_media = mock_resolve_stream_media
        api._execute_download = mock_execute_download

        # OS pencere/diyalog koruyucuları (gerçek Explorer/Tarayıcı/Duvar Kağıdı açılmasın)
        api.open_download_folder = lambda: True
        api.open_file_location = lambda file_path: True
        api.open_in_external_player = lambda file_path: True
        api.open_external_url = lambda url: True
        api.open_obs_in_browser = lambda: True
        api.open_youtube_login_window = lambda: {"success": True, "mocked": True}
        api.import_youtube_cookie_file = lambda: {"success": False, "cancelled": True}
        api.set_screenshot_as_wallpaper = lambda file_path: {"success": True, "mocked": True}
        api.update_discord = lambda *a, **kw: None
        api.test_discord = lambda cid="": {"success": False, "message": "E2E izole mod: Discord RPC devre dışı"}
        api.minimize_window = lambda: None
        api.maximize_window = lambda: None
        api.close_window = lambda: None
        api.resize_main_window = lambda w, h: None
        api.resize_and_move_main_window = lambda x, y, w, h: None
        api.resize_mini_window = lambda w, h: None
        api.resize_popout_window = lambda w, h: None
        api.resize_popout_window = lambda w, h: None
        api.toggle_mini_mode = lambda: {"mode": "mocked"}
        api.close_mini_window = lambda: None
        api.open_video_popout = lambda st=None: {"mode": "mocked"}
        api.close_video_popout = lambda sync=None: None
        api.close_video_popout_silent = lambda: None
        api.toggle_fullscreen = lambda: {"fullscreen": False}

    def get_public_method_names(self):
        return sorted([
            m for m in dir(self.api)
            if not m.startswith("_") and callable(getattr(self.api, m))
        ])

    def call_api(self, method_name, args):
        fn = getattr(self.api, method_name, None)
        if not callable(fn):
            err = f"Eksik AppApi metodu çağrıldı: {method_name}"
            self.api_errors.append({"method": method_name, "error": err})
            raise AttributeError(err)
        try:
            call_args = list(args) if isinstance(args, (list, tuple)) else []
            return fn(*call_args)
        except Exception as e:
            self.api_errors.append({
                "method": method_name,
                "args": repr(args)[:180],
                "error": f"{type(e).__name__}: {e}",
            })
            raise

    def stop(self):
        rm = self.revs_main
        if rm is not None:
            try:
                if self.api is not None:
                    self.api._is_queue_running = False
                    if hasattr(self.api, "_discord") and self.api._discord:
                        self.api._discord.running = False
                srv = getattr(rm, "_LOCAL_HTTP_SERVER", None)
                if srv is not None:
                    try:
                        srv.shutdown()
                        srv.server_close()
                    except Exception:
                        pass
                    rm._LOCAL_HTTP_SERVER = None
            except Exception:
                pass
            for k, v in self.orig_attrs.items():
                try:
                    setattr(rm, k, v)
                except Exception:
                    pass
        shutil.rmtree(self.temp_root, ignore_errors=True)


# ============================================================================
# 4. PLAYWRIGHT PYWEBVIEW KÖPRÜSÜ & HATA / ÖLÇÜM TOPLAYICILARI
# ============================================================================
class DiagnosticsCollector:
    def __init__(self):
        self.page_errors = []
        self.console_errors = []
        self.console_warnings = []
        self.request_failed = []
        self.http_errors = []
        self.native_dialogs = []
        self.current_scenario = "INIT"

    def attach(self, page, page_label="main"):
        def on_pageerror(err):
            self.page_errors.append({
                "scenario": self.current_scenario,
                "page": page_label,
                "message": str(err),
            })

        def on_console(msg):
            if msg.type == "error":
                self.console_errors.append({
                    "scenario": self.current_scenario,
                    "page": page_label,
                    "text": msg.text,
                })
            elif msg.type == "warning":
                self.console_warnings.append({
                    "scenario": self.current_scenario,
                    "page": page_label,
                    "text": msg.text,
                })

        def on_requestfailed(req):
            self.request_failed.append({
                "scenario": self.current_scenario,
                "page": page_label,
                "url": req.url,
                "method": req.method,
                "failure": str(req.failure),
            })

        def on_response(resp):
            if resp.status >= 400:
                self.http_errors.append({
                    "scenario": self.current_scenario,
                    "page": page_label,
                    "status": resp.status,
                    "url": resp.url,
                })

        def on_dialog(dialog):
            self.native_dialogs.append({
                "scenario": self.current_scenario,
                "page": page_label,
                "type": dialog.type,
                "message": dialog.message,
            })
            try:
                dialog.dismiss()
            except Exception:
                pass

        page.on("pageerror", on_pageerror)
        page.on("console", on_console)
        page.on("requestfailed", on_requestfailed)
        page.on("response", on_response)
        page.on("dialog", on_dialog)


def attach_pywebview_bridge(page, backend: IsolatedTestBackend):
    method_names = backend.get_public_method_names()

    def bridge_dispatch(method_name, args=None):
        return backend.call_api(method_name, args or [])

    page.expose_function("__pywebview_bridge_call__", bridge_dispatch)

    init_js = f"""
    (() => {{
        const methods = {json.dumps(method_names)};
        const rawApi = {{}};
        for (const m of methods) {{
            rawApi[m] = (...args) => window.__pywebview_bridge_call__(m, args);
        }}
        const apiProxy = new Proxy(rawApi, {{
            get(target, prop) {{
                if (typeof prop === 'symbol' || prop === 'then') return target[prop];
                if (prop in target) return target[prop];
                return (...args) => window.__pywebview_bridge_call__(String(prop), args);
            }}
        }});
        window.pywebview = {{
            api: apiProxy,
            token: {json.dumps(backend.revs_main._LOCAL_SESSION_TOKEN)}
        }};
        window.__e2eToastLog = [];
        window.__e2eMaxSimultaneousToasts = 0;

        const fireReady = () => {{
            setTimeout(() => {{
                window.dispatchEvent(new Event('pywebviewready'));
            }}, 15);
            // Toast yığılma / hız takipçisi
            const toastEl = document.getElementById('toast');
            if (toastEl && !window.__e2eToastObsAttached) {{
                window.__e2eToastObsAttached = true;
                const obs = new MutationObserver(() => {{
                    const visibleNodes = Array.from(document.querySelectorAll('#toast, .toast-notification, .toast'))
                        .filter(el => getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden');
                    if (visibleNodes.length > window.__e2eMaxSimultaneousToasts) {{
                        window.__e2eMaxSimultaneousToasts = visibleNodes.length;
                    }}
                    if (getComputedStyle(toastEl).display !== 'none' && toastEl.textContent) {{
                        window.__e2eToastLog.push({{ ts: Date.now(), text: toastEl.textContent }});
                    }}
                }});
                obs.observe(toastEl, {{ attributes: true, childList: true, characterData: true, subtree: true }});
            }}
        }};

        if (document.readyState === 'loading') {{
            document.addEventListener('DOMContentLoaded', fireReady, {{ once: true }});
        }} else {{
            fireReady();
        }}
    }})();
    """
    page.add_init_script(init_js)


# ============================================================================
# 5. DÜZEN / TAŞMA / HIT-TEST / UI ŞİŞKİNLİK ÖLÇÜM YARDIMCILARI
# ============================================================================
def measure_layout_health(page, label):
    return page.evaluate("""(label) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const docSw = document.documentElement.scrollWidth;
        const bodySw = document.body ? document.body.scrollWidth : 0;
        const horizOverflow = Math.max(docSw, bodySw) > vw + 1;

        const issues = [];
        if (horizOverflow) {
            issues.push(`Sayfa yatay taşması: scrollWidth=${Math.max(docSw, bodySw)} > innerWidth=${vw}`);
        }

        // Sidebar kesilme kontrolü
        const sidebar = document.querySelector('.sidebar, aside');
        let sidebarInfo = null;
        if (sidebar && getComputedStyle(sidebar).display !== 'none') {
            const sr = sidebar.getBoundingClientRect();
            sidebarInfo = {
                width: Math.round(sr.width),
                height: Math.round(sr.height),
                scrollWidth: sidebar.scrollWidth,
                clientWidth: sidebar.clientWidth,
                scrollHeight: sidebar.scrollHeight,
                clientHeight: sidebar.clientHeight,
                clippedX: sidebar.scrollWidth > sidebar.clientWidth + 2,
                clippedY: sidebar.scrollHeight > sidebar.clientHeight + 2,
            };
            if (sidebarInfo.clippedX) {
                issues.push(`Sidebar yatay taşma: scrollWidth=${sidebarInfo.scrollWidth} > clientWidth=${sidebarInfo.clientWidth}`);
            }
            const navItems = Array.from(sidebar.querySelectorAll('.nav-item, .btn-sidebar-action')).filter(el => getComputedStyle(el).display !== 'none');
            const clippedNav = navItems.filter(el => {
                const r = el.getBoundingClientRect();
                return r.right > sr.right + 2 || r.bottom > vh + 2;
            });
            if (clippedNav.length > 0) {
                issues.push(`Sidebar içinde ${clippedNav.length} menü öğesi kesiliyor veya pencere dışına taşıyor`);
            }
        }

        // Alt oynatıcı bar kesilme kontrolü
        const bar = document.querySelector('.now-playing-bar, footer.player-bar, footer');
        let barInfo = null;
        if (bar && getComputedStyle(bar).display !== 'none') {
            const br = bar.getBoundingClientRect();
            const children = Array.from(bar.querySelectorAll('button, input, .volume-box')).filter(el => getComputedStyle(el).display !== 'none');
            const clippedRight = children.filter(el => el.getBoundingClientRect().right > vw + 1);
            const clippedBottom = children.filter(el => el.getBoundingClientRect().bottom > vh + 2);
            barInfo = {
                width: Math.round(br.width),
                height: Math.round(br.height),
                bottom: Math.round(br.bottom),
                scrollWidth: bar.scrollWidth,
                clientWidth: bar.clientWidth,
                clippedRightCount: clippedRight.length,
                clippedBottomCount: clippedBottom.length,
            };
            if (bar.scrollWidth > bar.clientWidth + 2 || clippedRight.length > 0) {
                issues.push(`Alt oynatıcı bar yatay kesilme: scrollWidth=${bar.scrollWidth} > clientWidth=${bar.clientWidth}, taşan eleman=${clippedRight.length}`);
            }
            if (br.bottom > vh + 2 || clippedBottom.length > 0) {
                issues.push(`Alt oynatıcı bar dikey kesilme: bottom=${Math.round(br.bottom)} > vh=${vh}`);
            }
        }

        // Aktif tab içi yatay taşan konteynerler
        const activeTab = document.querySelector('.tab-pane.active');
        const overflowingEls = [];
        if (activeTab) {
            const candidates = activeTab.querySelectorAll('*');
            for (const el of candidates) {
                const st = getComputedStyle(el);
                if (st.display === 'none' || st.visibility === 'hidden') continue;
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) continue;
                if (r.right > vw + 4 && st.overflowX !== 'auto' && st.overflowX !== 'scroll' && !el.closest('[style*="overflow"]')) {
                    overflowingEls.push({
                        tag: el.tagName.toLowerCase(),
                        id: el.id || '',
                        cls: (typeof el.className === 'string' ? el.className : '').slice(0, 50),
                        right: Math.round(r.right),
                        vw,
                    });
                    if (overflowingEls.length >= 6) break;
                }
            }
        }
        if (overflowingEls.length > 0) {
            issues.push(`Aktif sekmede sağdan taşan elemanlar: ` + overflowingEls.map(e => `${e.tag}#${e.id}.${e.cls}(right=${e.right}>${vw})`).join(', '));
        }

        // Runtime yinelenen ID kontrolü
        const idCounts = {};
        document.querySelectorAll('[id]').forEach(el => {
            idCounts[el.id] = (idCounts[el.id] || 0) + 1;
        });
        const dupIds = Object.entries(idCounts).filter(([, c]) => c > 1).map(([k, c]) => `${k}(x${c})`);

        return {
            label,
            viewport: `${vw}x${vh}`,
            docScrollWidth: docSw,
            bodyScrollWidth: bodySw,
            horizOverflow,
            sidebarInfo,
            barInfo,
            overflowingEls,
            dupIds,
            issues,
        };
    }""", label)


def check_hit_test(page, selector):
    return page.evaluate("""(sel) => {
        const el = document.querySelector(sel);
        if (!el) return { ok: false, reason: 'Element DOM içinde yok', selector: sel };
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) {
            return { ok: false, reason: `Element görünür değil (display=${st.display}, vis=${st.visibility}, op=${st.opacity})`, selector: sel };
        }
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) {
            return { ok: false, reason: `Element boyutu sıfır/çok küçük (${Math.round(r.width)}x${Math.round(r.height)})`, selector: sel };
        }
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight) {
            return { ok: false, reason: `Element görünüm alanı dışında (center=${Math.round(cx)},${Math.round(cy)} vs ${window.innerWidth}x${window.innerHeight})`, selector: sel };
        }
        const hit = document.elementFromPoint(cx, cy);
        const isHit = hit === el || el.contains(hit) || (hit && hit.contains(el));
        return {
            ok: Boolean(isHit),
            selector: sel,
            rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
            hitTag: hit ? `${hit.tagName.toLowerCase()}#${hit.id || ''}.${(typeof hit.className === 'string' ? hit.className : '').slice(0, 40)}` : 'null',
            reason: isHit ? 'OK' : `Başka eleman örtüyor: ${hit ? hit.tagName + '#' + hit.id + '.' + hit.className : 'null'}`,
        };
    }""", selector)


def check_element_containment(page, child_sel, parent_sel):
    return page.evaluate("""([cSel, pSel]) => {
        const c = document.querySelector(cSel);
        const p = document.querySelector(pSel);
        if (!c || !p) return { ok: false, reason: 'Eleman bulunamadı' };
        const cr = c.getBoundingClientRect();
        const pr = p.getBoundingClientRect();
        const overflowRight = Math.round(cr.right - pr.right);
        const overflowLeft = Math.round(pr.left - cr.left);
        const overflowBottom = Math.round(cr.bottom - pr.bottom);
        const ok = overflowRight <= 2 && overflowLeft <= 2;
        return {
            ok,
            overflowRight,
            overflowLeft,
            overflowBottom,
            childRect: { x: Math.round(cr.left), y: Math.round(cr.top), w: Math.round(cr.width), h: Math.round(cr.height) },
            parentRect: { x: Math.round(pr.left), y: Math.round(pr.top), w: Math.round(pr.width), h: Math.round(pr.height) },
        };
    }""", [child_sel, parent_sel])


def audit_ui_density(page):
    """Mevcut sekmelerdeki arayüz şişkinliği, kalabalık üst çubuklar ve ölü/yinelenen kontrolleri ölçer."""
    return page.evaluate("""() => {
        const findings = [];
        // 1. Yinelenen setting-mini-theme kontrolü
        const miniThemeEls = document.querySelectorAll('#setting-mini-theme');
        if (miniThemeEls.length > 1) {
            findings.push({
                area: 'Ayarlar > Temalar (Mini Müzik Çalar)',
                issue: `Aynı kart içinde iki ayrı id="setting-mini-theme" <select> kutusu var (${miniThemeEls[0].options.length} seçenekli ve ${miniThemeEls[1].options.length} seçenekli). getElementById() yalnızca ilkini bağladığı için ikinci menü işlevsiz kalıyor ve gereksiz görsel tekrar oluşturuyor.`,
            });
        }
        // 2. Her sekmedeki buton ve kontrol yoğunluğu
        const tabs = Array.from(document.querySelectorAll('section.tab-pane'));
        const density = [];
        for (const t of tabs) {
            const btns = t.querySelectorAll('button').length;
            const inputs = t.querySelectorAll('input, select').length;
            const headerBtns = t.querySelectorAll('.pane-header button, .tab-header button, .home-header-actions button, .cinema-header-actions button').length;
            density.push({ id: t.id, buttons: btns, inputs, headerButtons: headerBtns });
            if (headerBtns >= 7) {
                findings.push({
                    area: `#${t.id} Üst Çubuk`,
                    issue: `Üst araç çubuğunda tek sırada ${headerBtns} buton bulunuyor; 1280px genişlikte sıkışma/satır taşması riski oluşturuyor.`,
                });
            }
        }
        // 3. Kanal sekmesinde çift navigasyon butonu kontrolü
        const chFollowedBtns = document.querySelectorAll('#ch-tab-btn-followed, #btn-goto-followed-screen, #btn-discover-open-followed-hub').length;
        if (chFollowedBtns >= 3) {
            findings.push({
                area: '#tab-kanallar',
                issue: `Takip Edilen Kanallar ekranına yönlendiren ${chFollowedBtns} ayrı buton aynı sekmede bir arada bulunuyor (#ch-tab-btn-followed, #btn-goto-followed-screen, #btn-discover-open-followed-hub).`,
            });
        }
        // 4. Sinema kontrol barı buton sayısı
        const cinemaCtrlBtns = document.querySelectorAll('#cinema-overlay-controls button').length;
        if (cinemaCtrlBtns >= 14) {
            findings.push({
                area: '#tab-sinema Kontrol Çubuğu',
                issue: `Video kontrol çubuğunda tek satırda ${cinemaCtrlBtns} buton/tetikleyici yer alıyor; 1280px altında sıkışma riski yüksek.`,
            });
        }
        // 5. Müzik sekmesinde gizli/legacy ytmusic-frame veya fazla üst kontrol
        const ytmFrame = document.getElementById('ytmusic-frame');
        if (ytmFrame) {
            findings.push({
                area: '#tab-muzik > YT Music',
                issue: `Yerel YT Music kart ızgarasının yanında eski #ytmusic-frame / #btn-ytm-home / #btn-ytm-explore kontrolleri DOM içinde tutuluyor (toplam 51 ID ile en kalabalık sekme).`,
            });
        }
        // 6. Alt oynatıcı bar buton sayısı
        const footerBtns = document.querySelectorAll('footer button').length;
        if (footerBtns >= 12) {
            findings.push({
                area: 'Alt Oynatıcı Çubuğu',
                issue: `Alt oynatıcı barında ${footerBtns} etkileşimli buton + 2 kaydırıcı yer alıyor; dar ekranlarda sağ grup sıkışabilir.`,
            });
        }
        // 7. Ana Sayfa hesap rozeti çift nokta (CSS .home-badge-dot + emoji) kontrolü
        const badgeText = document.getElementById('home-yt-account-text');
        const badgeWrap = document.getElementById('home-yt-account-badge');
        if (badgeText && badgeWrap && badgeWrap.querySelector('.home-badge-dot, .yt-dot, .status-dot') && /[🟢🟡🔴⚪]/.test(badgeText.textContent || '')) {
            findings.push({
                area: '#tab-anasayfa > #home-yt-account-badge',
                issue: `Hesap durumu rozetinde hem CSS nokta ikonu (.home-badge-dot) hem de metin içinde durum emojisi ('${badgeText.textContent.trim()}') birlikte basılıyor (çift nokta görsel tekrarı).`,
            });
        }
        // 8. Müzik sekmesinde sol sidebar + üst alt-sekme çubuğunda aynı navigasyonun tekrarlanması
        const sidebarItems = Array.from(document.querySelectorAll('.music-hub-sidebar .pl-sidebar-item')).map(e => (e.textContent || '').trim());
        const subtabItems = Array.from(document.querySelectorAll('#tab-muzik [id^="btn-music-subtab-"]')).map(e => (e.textContent || '').trim());
        const dupNav = ['Sana Özel Öneriler', 'YouTube Müzik'].filter(lbl =>
            sidebarItems.some(s => s.includes(lbl)) && subtabItems.some(t => t.includes(lbl))
        );
        if (dupNav.length > 0) {
            findings.push({
                area: '#tab-muzik Çift Navigasyon',
                issue: `'${dupNav.join("', '")}' görünümleri hem sol çalma listesi menüsünde (.music-hub-sidebar) hem de hemen yanındaki yatay alt-sekme çubuğunda tekrarlanıyor.`,
            });
        }
        // 9. #setting-obs-theme ile ana 8 tema uyumsuzluğu
        const mainThemes = Array.from(document.querySelectorAll('.theme-card[data-theme-id]')).map(e => e.getAttribute('data-theme-id'));
        const obsThemeVals = Array.from(document.querySelectorAll('#setting-obs-theme option')).map(e => e.value);
        const missingObsThemes = mainThemes.filter(t => !obsThemeVals.includes(t));
        if (missingObsThemes.length > 0) {
            findings.push({
                area: '#tab-obs > #setting-obs-theme',
                issue: `Ana uygulamada ${mainThemes.length} tema bulunmasına karşın OBS Tema seçicisinde ${missingObsThemes.length} tema eksik: ${missingObsThemes.join(', ')}.`,
            });
        }
        return { findings, density };
    }""")


# ============================================================================
# 6. 10 SON KULLANICI AKIŞ SENARYOSU
# ============================================================================
class E2ERunner:
    def __init__(self, backend: IsolatedTestBackend):
        self.backend = backend
        self.diag = DiagnosticsCollector()
        self.results = []
        self.layout_audits = []
        self.screenshots = []
        self.toast_metrics = {}
        self.ui_density = {}
        self.static_dup_ids = {}
        self.base_url = f"http://127.0.0.1:{backend.port}"
        self.token = backend.revs_main._LOCAL_SESSION_TOKEN

    def snap(self, page, filename):
        os.makedirs(SCREENSHOTS_DIR, exist_ok=True)
        out_path = os.path.join(SCREENSHOTS_DIR, filename)
        page.screenshot(path=out_path, full_page=False)
        self.screenshots.append(filename)
        return out_path

    def switch_tab_click(self, page, tab_id):
        if tab_id == "tab-ayarlar":
            page.locator("#btn-open-settings").click()
        elif tab_id == "tab-ekolayzer":
            page.locator("#btn-goto-eq").click()
        else:
            page.locator(f'.nav-item[data-tab="{tab_id}"]').click()
        page.wait_for_timeout(250)

    def run_scenario(self, name, fn):
        self.diag.current_scenario = name
        t0 = time.time()
        checks = []
        bugs = []
        status = "PASS"
        err_before = len(self.diag.page_errors) + len(self.diag.console_errors) + len(self.diag.request_failed) + len(self.diag.http_errors)
        try:
            fn(checks, bugs)
            if any(not c["ok"] for c in checks) or bugs:
                status = "FAIL"
        except Exception as e:
            status = "FAIL"
            bugs.append(f"Beklenmeyen istisna: {type(e).__name__}: {e}")
            traceback.print_exc()
        err_after = len(self.diag.page_errors) + len(self.diag.console_errors) + len(self.diag.request_failed) + len(self.diag.http_errors)
        if err_after > err_before:
            bugs.append(f"Bu senaryo sırasında {err_after - err_before} yeni JS/Console/Ağ/HTTP hatası oluştu.")
            status = "FAIL"

        dur = round(time.time() - t0, 2)
        self.results.append({
            "name": name,
            "status": status,
            "duration_s": dur,
            "checks": checks,
            "bugs": bugs,
        })
        print(f"  [{status}] {name} ({dur}s) — checks={len(checks)}, bugs={len(bugs)}")

    def run_all(self):
        from playwright.sync_api import sync_playwright

        if os.path.isdir(SCREENSHOTS_DIR):
            shutil.rmtree(SCREENSHOTS_DIR, ignore_errors=True)
        os.makedirs(SCREENSHOTS_DIR, exist_ok=True)
        self.static_dup_ids = scan_static_html_duplicate_ids()

        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                args=[
                    "--autoplay-policy=no-user-gesture-required",
                    "--mute-audio",
                ],
            )
            context = browser.new_context(viewport={"width": 1280, "height": 800})
            page = context.new_page()
            self.diag.attach(page, "index.html")
            attach_pywebview_bridge(page, self.backend)

            page.goto(f"{self.base_url}/web/index.html", wait_until="domcontentloaded")
            page.wait_for_timeout(900)

            self.ui_density = audit_ui_density(page)

            # ---- S1: Ana Sayfa ve Hesap Modalı ----
            def s1(checks, bugs):
                self.switch_tab_click(page, "tab-anasayfa")
                page.wait_for_selector("#home-feed-container .home-video-card, #home-feed-container .video-card, #home-feed-container > div", timeout=6000)
                card_count = page.locator("#home-feed-container > *").count()
                checks.append({"label": "Ana sayfa kartları yüklendi", "ok": card_count >= 4, "detail": f"{card_count} kart"})

                # Liste / Kart görünüm geçişi
                ht_list = check_hit_test(page, "#btn-home-view-list")
                checks.append({"label": "#btn-home-view-list hit-test", "ok": ht_list["ok"], "detail": ht_list["reason"]})
                page.locator("#btn-home-view-list").click()
                page.wait_for_timeout(200)
                list_active = page.locator("#btn-home-view-list").evaluate("el => el.classList.contains('active')")
                checks.append({"label": "Ana sayfa Liste görünümü aktif", "ok": list_active, "detail": f"active={list_active}"})

                page.locator("#btn-home-view-grid").click()
                page.wait_for_timeout(200)
                grid_active = page.locator("#btn-home-view-grid").evaluate("el => el.classList.contains('active')")
                checks.append({"label": "Ana sayfa Kart görünümü aktif", "ok": grid_active, "detail": f"active={grid_active}"})

                # 4 kategori çipi: all, followed, music, gaming
                for cat in ("followed", "music", "gaming", "all"):
                    chip = page.locator(f'.home-cat-chip[data-category="{cat}"]')
                    chip.click()
                    page.wait_for_timeout(250)
                    is_act = chip.evaluate("el => el.classList.contains('active')")
                    cnt = page.locator("#home-feed-container > *").count()
                    checks.append({"label": f"Kategori çipi '{cat}'", "ok": is_act and cnt > 0, "detail": f"active={is_act}, kart={cnt}"})

                # Hesap modalı aç/kapa
                ht_cookie = check_hit_test(page, "#btn-home-cookie-settings")
                checks.append({"label": "#btn-home-cookie-settings hit-test", "ok": ht_cookie["ok"], "detail": ht_cookie["reason"]})
                page.locator("#btn-home-cookie-settings").click()
                page.wait_for_timeout(300)
                modal_vis = page.locator("#modal-youtube-account").is_visible()
                checks.append({"label": "#modal-youtube-account açıldı", "ok": modal_vis, "detail": f"visible={modal_vis}"})
                ht_close = check_hit_test(page, "#btn-close-yt-account-modal")
                checks.append({"label": "#btn-close-yt-account-modal hit-test", "ok": ht_close["ok"], "detail": ht_close["reason"]})
                self.snap(page, "S1_home_account_modal_1280.png")
                if modal_vis:
                    page.locator("#btn-close-yt-account-modal").click()
                    page.wait_for_timeout(200)
                modal_closed = not page.locator("#modal-youtube-account").is_visible()
                checks.append({"label": "#modal-youtube-account kapandı", "ok": modal_closed, "detail": f"closed={modal_closed}"})

                # Ana sayfa hesap rozetinde çift nokta (CSS dot + emoji) olmamalı
                badge_check = page.evaluate("""() => {
                    const txt = (document.getElementById('home-yt-account-text') || {}).textContent || '';
                    const hasEmojiDot = /[🟢🟡🔴⚪]/.test(txt);
                    return { txt: txt.trim(), hasEmojiDot };
                }""")
                checks.append({
                    "label": "#home-yt-account-badge çift nokta yok (tek temiz CSS nokta)",
                    "ok": not badge_check["hasEmojiDot"],
                    "detail": str(badge_check),
                })

                la = measure_layout_health(page, "S1_Home_1280")
                self.layout_audits.append(la)
                if la["issues"]:
                    bugs.extend(la["issues"])
                self.snap(page, "S1_home_1280.png")

            self.run_scenario("S1_HomeAndAccount", s1)

            # ---- S2: Kanallar ----
            def s2(checks, bugs):
                self.switch_tab_click(page, "tab-kanallar")
                page.wait_for_timeout(300)

                # Önce Keşfet ekranında kanal ara
                if not page.locator("#input-channel-search").is_visible():
                    if page.locator("#ch-tab-btn-discover").is_visible():
                        page.locator("#ch-tab-btn-discover").click()
                        page.wait_for_timeout(200)

                page.locator("#input-channel-search").fill("Revs")
                page.locator("#btn-channel-search").click()
                page.wait_for_selector("#channel-search-results-grid .channel-result-card", timeout=5000)
                res_cnt = page.locator("#channel-search-results-grid .channel-result-card").count()
                checks.append({"label": "Kanal arama sonuçları yüklendi", "ok": res_cnt >= 2, "detail": f"{res_cnt} kanal"})

                # İlk kanalı takip et
                follow_btn = page.locator("#channel-search-results-grid .channel-result-card .btn-crc-follow").first
                follow_btn.click()
                page.wait_for_timeout(350)
                followed_cnt = len(self.backend.api.get_followed_channels())
                checks.append({"label": "Kanal takip edildi (AppApi)", "ok": followed_cnt >= 1, "detail": f"takip={followed_cnt}"})

                # Kanalın videolarına tıkla -> Takip Edilenler & Kanal Görünümü
                page.locator("#channel-search-results-grid .channel-result-card .btn-crc-view").first.click()
                page.wait_for_selector("#channel-videos-grid > *", timeout=5000)
                page.wait_for_timeout(300)

                # Sol #followed-channels-strip ve sağ #channel-videos-grid yerleşimi kontrolü
                layout_check = page.evaluate("""() => {
                    const strip = document.getElementById('followed-channels-strip');
                    const grid = document.getElementById('channel-videos-grid');
                    if (!strip || !grid) return { ok: false, reason: 'Eleman eksik' };
                    const sr = strip.getBoundingClientRect();
                    const gr = grid.getBoundingClientRect();
                    const visible = sr.width > 40 && gr.width > 200;
                    const sideBySide = sr.right <= gr.left + 24;
                    const stacked = sr.bottom <= gr.top + 24;
                    return {
                        ok: visible && (sideBySide || stacked),
                        visible,
                        sideBySide,
                        stacked,
                        stripRect: { x: Math.round(sr.left), y: Math.round(sr.top), w: Math.round(sr.width), h: Math.round(sr.height) },
                        gridRect: { x: Math.round(gr.left), y: Math.round(gr.top), w: Math.round(gr.width), h: Math.round(gr.height) },
                    };
                }""")
                checks.append({
                    "label": "#followed-channels-strip & #channel-videos-grid yerleşimi",
                    "ok": layout_check.get("ok", False),
                    "detail": f"sideBySide={layout_check.get('sideBySide')}, stacked={layout_check.get('stacked')}, strip={layout_check.get('stripRect')}, grid={layout_check.get('gridRect')}",
                })

                # Görünüm geçişi (Liste / Kart)
                page.locator("#btn-channel-view-list").click()
                page.wait_for_timeout(200)
                ch_list_ok = page.locator("#btn-channel-view-list").evaluate("el => el.classList.contains('active')")
                page.locator("#btn-channel-view-grid").click()
                page.wait_for_timeout(200)
                ch_grid_ok = page.locator("#btn-channel-view-grid").evaluate("el => el.classList.contains('active')")
                checks.append({"label": "Kanal video Liste/Kart geçişi", "ok": ch_list_ok and ch_grid_ok, "detail": f"list={ch_list_ok}, grid={ch_grid_ok}"})

                # Sıralama ve Filtreleme
                sort_opts = page.locator("#select-channel-video-sort option").evaluate_all("els => els.map(e => e.value)")
                if len(sort_opts) > 1:
                    page.locator("#select-channel-video-sort").select_option(sort_opts[1])
                    page.wait_for_timeout(200)
                before_filter = page.locator("#channel-videos-grid > *").count()
                page.locator("#input-channel-video-filter").fill("Akustik")
                page.wait_for_timeout(250)
                after_filter = page.locator("#channel-videos-grid > *").count()
                checks.append({"label": "Kanal video sıralama & filtreleme", "ok": before_filter >= 3 and after_filter == 1, "detail": f"önce={before_filter}, 'Akustik' sonrası={after_filter}"})
                page.locator("#input-channel-video-filter").fill("")
                page.wait_for_timeout(150)

                la = measure_layout_health(page, "S2_Channels_1280")
                self.layout_audits.append(la)
                if la["issues"]:
                    bugs.extend(la["issues"])
                self.snap(page, "S2_channels_1280.png")

            self.run_scenario("S2_Channels", s2)

            # ---- S3: Kütüphane ve Dizi/Seri ----
            def s3(checks, bugs):
                self.switch_tab_click(page, "tab-kutuphane")
                page.wait_for_timeout(400)

                # 5 filtre pili: all, series, video, screenshots, fav
                for flt in ("all", "series", "video", "screenshots", "fav"):
                    pill = page.locator(f'.filter-pill[data-filter="{flt}"]')
                    pill.click()
                    page.wait_for_timeout(200)
                    act = pill.evaluate("el => el.classList.contains('active')")
                    checks.append({"label": f"Kütüphane filtresi '{flt}'", "ok": act, "detail": f"active={act}"})

                page.locator('.filter-pill[data-filter="all"]').click()
                page.wait_for_timeout(200)

                # Arama & Sıralama
                page.locator("#input-lib-search").fill("E2E_Test_Video")
                page.wait_for_timeout(250)
                srch_cnt = page.locator("#library-container > *").count()
                checks.append({"label": "Kütüphane arama (#input-lib-search)", "ok": srch_cnt >= 1, "detail": f"eşleşen={srch_cnt}"})
                page.locator("#input-lib-search").fill("")
                page.wait_for_timeout(200)

                lib_sorts = page.locator("#select-lib-sort option").evaluate_all("els => els.map(e => e.value)")
                if len(lib_sorts) > 1:
                    page.locator("#select-lib-sort").select_option(lib_sorts[1])
                    page.wait_for_timeout(200)
                checks.append({"label": "Kütüphane sıralama (#select-lib-sort)", "ok": len(lib_sorts) >= 2, "detail": f"seçenekler={lib_sorts}"})

                # Yeni Dizi/Seri custom modalı (native prompt() tetiklenmemeli!)
                dialogs_before = len(self.diag.native_dialogs)
                page.locator("#btn-new-series-dialog").click()
                page.wait_for_timeout(300)
                custom_modal_vis = page.locator("#modal-custom-dialog").is_visible()
                no_native_prompt = len(self.diag.native_dialogs) == dialogs_before
                checks.append({"label": "Yeni Dizi özel modal açıldı (prompt() yok)", "ok": custom_modal_vis and no_native_prompt, "detail": f"modal={custom_modal_vis}, nativeDialogs={len(self.diag.native_dialogs) - dialogs_before}"})
                if custom_modal_vis:
                    page.locator("#custom-dialog-input").fill("E2E_Yeni_Dizi")
                    page.locator("#btn-custom-dialog-confirm").click()
                    page.wait_for_timeout(450)
                    created_dir = os.path.join(self.backend.temp_lib, "Dizi_Seri", "E2E_Yeni_Dizi")
                    checks.append({"label": "Yeni dizi klasörü izole kütüphanede oluşturuldu", "ok": os.path.isdir(created_dir), "detail": created_dir})

                # Dizi/Seri drilldown giriş ve çıkış
                page.locator('.filter-pill[data-filter="series"]').click()
                page.wait_for_timeout(350)
                series_card = page.locator("#library-container .series-card, #library-container .media-card").filter(has_text="Test_Dizisi").first
                if series_card.count() > 0:
                    series_card.click()
                    page.wait_for_timeout(350)
                    drill_vis = page.locator("#series-drilldown-view").is_visible()
                    ep_cnt = page.locator("#series-episodes-container > *").count()
                    checks.append({"label": "#series-drilldown-view açıldı", "ok": drill_vis and ep_cnt >= 1, "detail": f"visible={drill_vis}, bölüm={ep_cnt}"})
                    self.snap(page, "S3_series_drilldown_1280.png")
                    if drill_vis:
                        page.locator("#btn-back-to-library").click()
                        page.wait_for_timeout(250)
                    drill_closed = not page.locator("#series-drilldown-view").is_visible()
                    checks.append({"label": "#btn-back-to-library ile kütüphaneye dönüldü", "ok": drill_closed, "detail": f"closed={drill_closed}"})
                else:
                    checks.append({"label": "Test_Dizisi kartı bulundu", "ok": False, "detail": "Test_Dizisi kartı DOM'da yok"})

                la = measure_layout_health(page, "S3_Library_1280")
                self.layout_audits.append(la)
                if la["issues"]:
                    bugs.extend(la["issues"])
                self.snap(page, "S3_library_1280.png")

            self.run_scenario("S3_LibraryAndSeries", s3)

            # ---- S4: İndirici ve DiziSol ----
            def s4(checks, bugs):
                self.switch_tab_click(page, "tab-indirici")
                page.wait_for_timeout(300)

                # 1. Arama sonuçları Kart/Liste geçişi
                page.locator("#input-url").fill("synthwave mix")
                page.locator("#btn-probe").click()
                page.wait_for_selector("#search-results-container > *", timeout=5000)
                page.wait_for_timeout(250)
                sr_cnt = page.locator("#search-results-container > *").count()
                checks.append({"label": "İndirici arama sonuçları yüklendi", "ok": sr_cnt >= 4, "detail": f"{sr_cnt} sonuç"})

                page.locator("#btn-search-view-list").click()
                page.wait_for_timeout(200)
                s_list = page.locator("#btn-search-view-list").evaluate("el => el.classList.contains('active')")
                page.locator("#btn-search-view-grid").click()
                page.wait_for_timeout(200)
                s_grid = page.locator("#btn-search-view-grid").evaluate("el => el.classList.contains('active')")
                checks.append({"label": "Arama sonuçları Liste/Kart geçişi", "ok": s_list and s_grid, "detail": f"list={s_list}, grid={s_grid}"})

                # 2. Mock DiziSol probe -> #video-preview-box & #dizisol-preview-options
                page.evaluate("() => { window.__e2eToastLog = []; }")
                page.locator("#input-url").fill("https://dizisol.com/dizi/test-dizisi/sezon-1/bolum-1")
                page.locator("#btn-probe").click()
                page.wait_for_selector("#video-preview-box", state="visible", timeout=5000)
                page.wait_for_timeout(300)

                diz_toast_ok = page.evaluate("""() => {
                    const logs = (window.__e2eToastLog || []).map(x => x.text || '');
                    const hasDiz = logs.some(t => t.toLowerCase().includes('dizisol'));
                    const hasWrongYt = logs.some(t => t.toLowerCase().includes('youtube taranıyor'));
                    const pe = getComputedStyle(document.getElementById('toast')).pointerEvents;
                    return { hasDiz, hasWrongYt, pointerEvents: pe, logs };
                }""")
                checks.append({
                    "label": "DiziSol analiz toast metni & pointer-events:none",
                    "ok": diz_toast_ok["hasDiz"] and (not diz_toast_ok["hasWrongYt"]) and diz_toast_ok["pointerEvents"] == "none",
                    "detail": str(diz_toast_ok),
                })

                diz_vis = page.locator("#dizisol-preview-options").is_visible()
                checks.append({"label": "#video-preview-box & #dizisol-preview-options açıldı", "ok": diz_vis, "detail": f"dizisol_visible={diz_vis}"})

                # Altyazı / Dublaj geçişi ve kalite seçimi
                if diz_vis:
                    page.locator("#lbl-dizisol-audio-dub").click()
                    page.wait_for_timeout(150)
                    dub_checked = page.locator("#radio-dizisol-dub").is_checked()
                    page.locator("#lbl-dizisol-audio-sub").click()
                    page.wait_for_timeout(150)
                    sub_checked = page.locator("#radio-dizisol-sub").is_checked()
                    q_opts = page.locator("#select-dizisol-preview-quality option").evaluate_all("els => els.map(e => e.value)")
                    if "MP4_720" in q_opts:
                        page.locator("#select-dizisol-preview-quality").select_option("MP4_720")
                    checks.append({
                        "label": "DiziSol Altyazı/Dublaj & Kalite seçicisi",
                        "ok": dub_checked and sub_checked and len(q_opts) >= 2,
                        "detail": f"dub={dub_checked}, sub={sub_checked}, qualities={q_opts}",
                    })

                # 3. Format değişiminde (MP3_320 vs MP4_1080) otomatik #select-tag & DiziSol seri koruma kuralı
                page.locator("#select-format").select_option("MP3_320")
                page.wait_for_timeout(200)
                tag_after_mp3 = page.locator("#select-tag").input_value()
                series_after_mp3 = page.locator("#input-series").input_value()

                page.locator("#select-format").select_option("MP4_1080")
                page.wait_for_timeout(200)
                tag_after_mp4 = page.locator("#select-tag").input_value()
                series_after_mp4 = page.locator("#input-series").input_value()

                checks.append({
                    "label": "Format -> #select-tag kuralı & DiziSol seri/kategori koruması",
                    "ok": (tag_after_mp3 == "Müzik") and (tag_after_mp4 == "Dizi_Seri") and (series_after_mp3 == "Test DiziSol Serisi") and (series_after_mp4 == "Test DiziSol Serisi"),
                    "detail": f"MP3_320 => tag='{tag_after_mp3}', series='{series_after_mp3}'; MP4_1080 => tag='{tag_after_mp4}', series='{series_after_mp4}'",
                })

                la = measure_layout_health(page, "S4_Downloader_1280")
                self.layout_audits.append(la)
                if la["issues"]:
                    bugs.extend(la["issues"])
                self.snap(page, "S4_downloader_dizisol_1280.png")

            self.run_scenario("S4_DownloaderAndDizisol", s4)

            # ---- S5: İndirme Kuyruğu ----
            def s5(checks, bugs):
                # Simüle görevleri gerçek AppApi kuyruğuna ekle
                with self.backend.api._queue_lock:
                    self.backend.api._download_queue.clear()
                    self.backend.api._is_queue_running = False
                    self.backend.api._download_queue.extend([
                        {
                            "id": "e2e_task_active",
                            "url": "https://www.youtube.com/watch?v=e2eq0000001",
                            "title": "E2E Simüle İndirme Görevi (1080p)",
                            "format": "MP4_1080",
                            "resolution": "1080p",
                            "tag": "İzlemelik",
                            "series": "",
                            "status": "İndiriliyor",
                            "progress": 0.62,
                            "speed": "45.8 Mbps",
                        },
                        {
                            "id": "e2e_task_done",
                            "url": "https://www.youtube.com/watch?v=e2eq0000002",
                            "title": "E2E Tamamlanmış Görev",
                            "format": "MP3_320",
                            "resolution": "",
                            "tag": "Müzik",
                            "series": "",
                            "status": "Tamamlandı",
                            "progress": 1.0,
                            "speed": "18.2 Mbps",
                        },
                    ])

                self.switch_tab_click(page, "tab-kuyruk")
                page.wait_for_selector("#queue-list .queue-card", timeout=5000)
                page.wait_for_timeout(300)

                speed_txt = page.locator('.queue-card[data-task-id="e2e_task_active"] .queue-speed-span').inner_text()
                checks.append({"label": "Simüle görev satırında Mbps hız rozeti", "ok": "Mbps" in speed_txt, "detail": f"speed='{speed_txt}'"})

                # Kuyruk butonları hit-test
                ht_toggle = check_hit_test(page, "#btn-toggle-queue")
                ht_clear = check_hit_test(page, "#btn-clear-completed")
                ht_row_btn = check_hit_test(page, '.queue-card[data-task-id="e2e_task_active"] .queue-actions button')
                checks.append({
                    "label": "Kuyruk üst ve satır butonları hit-test",
                    "ok": ht_toggle["ok"] and ht_clear["ok"] and ht_row_btn["ok"],
                    "detail": f"toggle={ht_toggle['reason']}, clear={ht_clear['reason']}, rowBtn={ht_row_btn['reason']}",
                })

                # Kuyruğu Başlat / Duraklat — 'Bekliyor' görev yokken sahte 'Kuyruğu Duraklat' olmamalı, net bilgi toast'ı gösterilmeli
                page.evaluate("() => { window.__e2eToastLog = []; }")
                status_before = page.locator("#queue-status-text").inner_text()
                page.locator("#btn-toggle-queue").click()
                page.wait_for_timeout(300)
                status_no_waiting = page.locator("#queue-status-text").inner_text()
                empty_toast = page.evaluate("() => ((window.__e2eToastLog || []).slice(-1)[0] || {}).text || ''")
                checks.append({
                    "label": "Bekleyen görev yokken #btn-toggle-queue tutarlı kalır & bilgi toast'ı verir",
                    "ok": (status_no_waiting == "Kuyruğu Başlat") and ("bekleyen" in empty_toast.lower()),
                    "detail": f"buton='{status_no_waiting}', toast='{empty_toast}'",
                })

                # Şimdi bekleyen bir görev ekleyip toggle'ın duraklat/başlat davranışını doğrula
                with self.backend.api._queue_lock:
                    self.backend.api._is_queue_running = False
                    self.backend.api._download_queue.append({
                        "id": "e2e_task_wait",
                        "url": "https://www.youtube.com/watch?v=e2eq0000003",
                        "title": "E2E Bekleyen Görev",
                        "format": "MP4_720",
                        "resolution": "720p",
                        "tag": "İzlemelik",
                        "series": "",
                        "status": "Bekliyor",
                        "progress": 0.0,
                        "speed": "",
                    })
                page.wait_for_timeout(300)
                orig_exec = self.backend.api._execute_download
                def slow_mock_exec(task):
                    task["status"] = "İndiriliyor"
                    task["speed"] = "38.4 Mbps"
                    task["progress"] = 0.5
                    time.sleep(0.9)
                    task["progress"] = 1.0
                    task["status"] = "Tamamlandı"
                self.backend.api._execute_download = slow_mock_exec
                try:
                    page.locator("#btn-toggle-queue").click()
                    page.wait_for_timeout(200)
                    status_running = page.locator("#queue-status-text").inner_text()
                    page.locator("#btn-toggle-queue").click()
                    page.wait_for_timeout(200)
                    status_paused = page.locator("#queue-status-text").inner_text()
                finally:
                    self.backend.api._execute_download = orig_exec
                checks.append({
                    "label": "#btn-toggle-queue bekleyen görevle başlat/duraklat geçişi",
                    "ok": ("Duraklat" in status_running) and ("Başlat" in status_paused),
                    "detail": f"çalışırken='{status_running}', duraklatınca='{status_paused}'",
                })

                # Tamamlanan satırda 'Şimdi İndir' / '▲' / '▼' olmamalı
                done_bad_btns = page.locator(
                    '.queue-card[data-task-id="e2e_task_done"] .queue-actions button[title="Şimdi İndir"], '
                    '.queue-card[data-task-id="e2e_task_done"] .queue-actions button[title="Yukarı Taşı"], '
                    '.queue-card[data-task-id="e2e_task_done"] .queue-actions button[title="Aşağı Taşı"]'
                ).count()
                done_good_btns = page.locator(
                    '.queue-card[data-task-id="e2e_task_done"] .queue-actions button[title="Klasörde Göster"], '
                    '.queue-card[data-task-id="e2e_task_done"] .queue-actions button[title="Listeden Kaldır"]'
                ).count()
                checks.append({
                    "label": "Tamamlanan görev satırında Şimdi İndir/▲/▼ yok (sadece Klasörde Göster & Kaldır)",
                    "ok": done_bad_btns == 0 and done_good_btns == 2,
                    "detail": f"gereksiz_buton={done_bad_btns}, anlamlı_buton={done_good_btns}",
                })

                self.snap(page, "S5_queue_1280.png")

                # Tamamlananları temizle
                page.locator("#btn-clear-completed").click()
                page.wait_for_timeout(350)
                done_left = page.locator('.queue-card[data-task-id="e2e_task_done"]').count()
                checks.append({"label": "#btn-clear-completed tamamlanan görevi sildi", "ok": done_left == 0, "detail": f"kalan_tamamlanan={done_left}"})

                # Kuyruğu temiz bırak
                with self.backend.api._queue_lock:
                    self.backend.api._download_queue.clear()
                    self.backend.api._is_queue_running = False

                la = measure_layout_health(page, "S5_Queue_1280")
                self.layout_audits.append(la)
                if la["issues"]:
                    bugs.extend(la["issues"])

            self.run_scenario("S5_Queue", s5)

            # ---- S6: Müzik Çalar ----
            def s6(checks, bugs):
                self.switch_tab_click(page, "tab-muzik")
                page.wait_for_timeout(450)

                # #input-new-pl-name + #btn-create-pl taşma kontrolü
                pl_input_cont = check_element_containment(page, "#input-new-pl-name", ".music-hub-sidebar")
                pl_btn_cont = check_element_containment(page, "#btn-create-pl", ".music-hub-sidebar")
                checks.append({
                    "label": "#input-new-pl-name & #btn-create-pl sidebar taşma kontrolü",
                    "ok": pl_input_cont.get("ok", False) and pl_btn_cont.get("ok", False),
                    "detail": f"inputOverflowR={pl_input_cont.get('overflowRight')}px, btnOverflowR={pl_btn_cont.get('overflowRight')}px",
                })
                if not (pl_input_cont.get("ok") and pl_btn_cont.get("ok")):
                    bugs.append(f"Müzik sol panelde çalma listesi giriş/ekle butonu taşıyor: input={pl_input_cont}, btn={pl_btn_cont}")

                # Çalma listesi oluştur
                page.locator("#input-new-pl-name").fill("E2E Favori Mix")
                page.locator("#btn-create-pl").click()
                page.wait_for_timeout(350)
                pl_exists = "E2E Favori Mix" in self.backend.api.get_playlists()
                checks.append({"label": "Yeni çalma listesi oluşturuldu (AppApi)", "ok": pl_exists, "detail": f"playlists={list(self.backend.api.get_playlists().keys())}"})

                # Gerçek test parçasını oynat
                track_rows = page.locator("#music-tracks-list .track-row, #music-tracks-list .music-track-item, #music-tracks-list > div")
                track_cnt = track_rows.count()
                checks.append({"label": "Müzik kütüphanesinde test parçaları listelendi", "ok": track_cnt >= 2, "detail": f"{track_cnt} parça"})
                if track_cnt > 0:
                    track_rows.first.click()
                    page.wait_for_timeout(500)

                audio_state = page.evaluate("""() => {
                    const a = document.getElementById('global-audio-player');
                    return a ? { src: a.src, readyState: a.readyState, paused: a.paused, error: a.error ? a.error.code : null } : null;
                }""")
                checks.append({
                    "label": "Gerçek test MP3 oynatıldı",
                    "ok": bool(audio_state and audio_state.get("src") and not audio_state.get("error")),
                    "detail": str(audio_state),
                })

                # Banner Play/Pause, Arka Plan Modu (ikili senkronizasyon), Karışık Çal
                page.locator("#btn-music-banner-play").click()
                page.wait_for_timeout(200)
                page.locator("#btn-music-banner-play").click()
                page.wait_for_timeout(200)

                page.locator("#btn-music-bg-mode").click()
                page.wait_for_timeout(200)
                bg_music_act = page.locator("#btn-music-bg-mode").evaluate("el => el.classList.contains('active')")
                bg_bar_act = page.locator("#btn-bg-mode").evaluate("el => el.classList.contains('active')")
                checks.append({
                    "label": "#btn-music-bg-mode / #btn-bg-mode senkronizasyonu",
                    "ok": bg_music_act and bg_bar_act,
                    "detail": f"bannerBg={bg_music_act}, footerBg={bg_bar_act}",
                })
                page.locator("#btn-bg-mode").click()
                page.wait_for_timeout(150)

                page.locator("#btn-shuffle-all-music").click()
                page.wait_for_timeout(250)
                checks.append({"label": "#btn-shuffle-all-music tıklandı", "ok": True, "detail": "OK"})

                self.snap(page, "S6_music_library_1280.png")

                # 3 alt sekme: library, recs, ytmusic + YT Music kategori çipleri
                page.locator("#btn-music-subtab-recs").click()
                page.wait_for_timeout(450)
                recs_vis = page.locator("#music-subview-recs").is_visible()
                recs_cnt = page.locator("#music-recommendations-container > *").count()
                checks.append({"label": "Müzik alt sekmesi: Öneriler (#btn-music-subtab-recs)", "ok": recs_vis and recs_cnt >= 2, "detail": f"visible={recs_vis}, öneri={recs_cnt}"})

                page.locator("#btn-music-subtab-ytmusic").click()
                page.wait_for_timeout(450)
                ytm_vis = page.locator("#music-subview-ytmusic").is_visible()
                ytm_cnt = page.locator("#ytmusic-tracks-container > *").count()
                checks.append({"label": "Müzik alt sekmesi: YT Music (#btn-music-subtab-ytmusic)", "ok": ytm_vis and ytm_cnt >= 2, "detail": f"visible={ytm_vis}, parça={ytm_cnt}"})

                # YT Music kategori çipleri
                chip_ok = True
                for ycat in ("pop", "lofi", "rock"):
                    c_btn = page.locator(f'.ytmusic-cat-chip[data-cat="{ycat}"]')
                    c_btn.click()
                    page.wait_for_timeout(250)
                    if not c_btn.evaluate("el => el.classList.contains('active')"):
                        chip_ok = False
                checks.append({"label": "YT Music kategori çipleri (pop, lofi, rock)", "ok": chip_ok, "detail": f"ok={chip_ok}"})
                self.snap(page, "S6_music_ytmusic_1280.png")

                # Sol sidebar'da tekrarlayan __recs__ / __ytmusic__ öğeleri olmamalı
                dup_sidebar = page.locator('#music-playlists-list [data-pl="__recs__"], #music-playlists-list [data-pl="__ytmusic__"]').count()
                checks.append({
                    "label": "Müzik sol sidebar sadeleştirildi (yinelenen Önerilenler / YT Müzik yok)",
                    "ok": dup_sidebar == 0,
                    "detail": f"tekrarlayan_öğe={dup_sidebar}",
                })

                page.locator("#btn-music-subtab-library").click()
                page.wait_for_timeout(200)

                la = measure_layout_health(page, "S6_Music_1280")
                self.layout_audits.append(la)
                if la["issues"]:
                    bugs.extend(la["issues"])

            self.run_scenario("S6_MusicPlayer", s6)

            # ---- S7: Sinema Oynatıcı + Altyazı + Ekran Görüntüsü ----
            def s7(checks, bugs):
                # Kütüphaneden gerçek E2E_Test_Video.mp4 oynat
                self.switch_tab_click(page, "tab-kutuphane")
                page.wait_for_timeout(300)
                page.locator('.filter-pill[data-filter="video"]').click()
                page.wait_for_timeout(300)

                vid_card = page.locator("#library-container .media-card").filter(has_text="E2E_Test_Video").first
                if vid_card.count() > 0:
                    thumb_box = vid_card.locator(".media-thumb-box").first
                    if thumb_box.count() > 0:
                        thumb_box.click()
                    else:
                        vid_card.click()
                else:
                    self.switch_tab_click(page, "tab-sinema")

                page.wait_for_timeout(900)
                in_cinema = page.locator("#tab-sinema").evaluate("el => el.classList.contains('active')")
                checks.append({"label": "Sinema sekmesine geçildi", "ok": in_cinema, "detail": f"active={in_cinema}"})

                # Video readyState >= 2 bekle
                try:
                    page.wait_for_function(
                        "() => { const v = document.getElementById('cinema-video-player'); return v && v.readyState >= 2; }",
                        timeout=6000,
                    )
                except Exception:
                    pass

                vstate = page.evaluate("""() => {
                    const v = document.getElementById('cinema-video-player');
                    if (!v) return null;
                    return {
                        src: v.currentSrc || v.src,
                        readyState: v.readyState,
                        duration: v.duration,
                        videoWidth: v.videoWidth,
                        videoHeight: v.videoHeight,
                        textTracks: v.textTracks ? v.textTracks.length : 0,
                        error: v.error ? v.error.code : null,
                    };
                }""")
                checks.append({
                    "label": "Gerçek E2E_Test_Video.mp4 yüklendi (readyState >= 2)",
                    "ok": bool(vstate and vstate.get("readyState", 0) >= 2 and not vstate.get("error")),
                    "detail": str(vstate),
                })

                # Kontrol overlay'i görünür kılmak için stage üzerine hover
                page.locator("#cinema-stage").hover()
                page.wait_for_timeout(200)

                # Play/Pause, Fwd10, Rew10, Seek Slider
                page.locator("#cinema-btn-play").click()
                page.wait_for_timeout(200)
                page.locator("#cinema-btn-fwd10").click()
                page.wait_for_timeout(150)
                page.locator("#cinema-btn-rew10").click()
                page.wait_for_timeout(150)
                page.locator("#cinema-seek-slider").evaluate("el => { el.value = '50'; el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true})); }")
                page.wait_for_timeout(200)
                checks.append({"label": "Sinema play/fwd10/rew10/seek etkileşimleri", "ok": True, "detail": "OK"})

                # Ratio & Speed popover hit-test
                page.locator("#cinema-stage").hover()
                page.locator("#btn-ratio-dropdown").click()
                page.wait_for_timeout(200)
                ratio_menu_ht = check_hit_test(page, "#menu-ratio-popover button")
                checks.append({"label": "#btn-ratio-dropdown popover hit-test", "ok": ratio_menu_ht["ok"], "detail": ratio_menu_ht["reason"]})
                if ratio_menu_ht["ok"]:
                    page.locator("#menu-ratio-popover button").first.click()
                    page.wait_for_timeout(150)

                page.locator("#cinema-stage").hover()
                page.locator("#btn-speed-dropdown").click()
                page.wait_for_timeout(200)
                speed_menu_ht = check_hit_test(page, "#menu-speed-popover button")
                checks.append({"label": "#btn-speed-dropdown popover hit-test", "ok": speed_menu_ht["ok"], "detail": speed_menu_ht["reason"]})
                if speed_menu_ht["ok"]:
                    page.locator("#menu-speed-popover button").nth(1).click()
                    page.wait_for_timeout(150)

                # Altyazı aç/kapa ve gecikme +/-
                page.locator("#cinema-stage").hover()
                sub_btn_ht = check_hit_test(page, "#btn-toggle-subtitles")
                checks.append({"label": "#btn-toggle-subtitles hit-test", "ok": sub_btn_ht["ok"], "detail": sub_btn_ht["reason"]})
                if sub_btn_ht["ok"]:
                    page.locator("#btn-toggle-subtitles").click()
                    page.wait_for_timeout(150)

                delay_before = page.locator("#sub-delay-val").inner_text()
                page.locator("#btn-sub-plus").click()
                page.wait_for_timeout(150)
                delay_plus = page.locator("#sub-delay-val").inner_text()
                page.locator("#btn-sub-minus").click()
                page.wait_for_timeout(150)
                delay_back = page.locator("#sub-delay-val").inner_text()
                checks.append({
                    "label": "Altyazı gecikme (#btn-sub-plus / #btn-sub-minus)",
                    "ok": delay_before != delay_plus,
                    "detail": f"{delay_before} -> {delay_plus} -> {delay_back}",
                })

                # Yerel .mp4 oynatılırken kalite seçici gizli olmalı ve Müzik afişi video adıyla ezilmemeli
                qual_hidden = not page.locator("#wrapper-quality-dropdown").is_visible()
                music_banner_txt = page.locator("#music-banner-title").inner_text()
                checks.append({
                    "label": "Yerel .mp4 oynatılırken kalite seçici gizli & Müzik afişine .mp4 sızmadı",
                    "ok": qual_hidden and (".mp4" not in music_banner_txt.lower()),
                    "detail": f"qualityHidden={qual_hidden}, musicBanner='{music_banner_txt}'",
                })

                self.snap(page, "S7_cinema_player_1280.png")

                # Kare yakala (#btn-take-snapshot)
                ss_dir = os.path.join(self.backend.temp_lib, "Ekran_Goruntuleri")
                ss_before = len(os.listdir(ss_dir)) if os.path.isdir(ss_dir) else 0
                page.locator("#cinema-stage").hover()
                page.locator("#btn-take-snapshot").click()
                page.wait_for_timeout(600)
                ss_after = len(os.listdir(ss_dir)) if os.path.isdir(ss_dir) else 0
                checks.append({"label": "#btn-take-snapshot kare yakaladı ve kaydetti", "ok": ss_after > ss_before, "detail": f"önce={ss_before}, sonra={ss_after}"})

                # Kütüphane -> screenshots filtresi -> #modal-screenshot-viewer lightbox aç/kapa
                self.switch_tab_click(page, "tab-kutuphane")
                page.wait_for_timeout(350)
                page.locator("#btn-refresh-lib").click()
                page.wait_for_timeout(400)
                page.locator('.filter-pill[data-filter="screenshots"]').click()
                page.wait_for_timeout(350)
                ss_cards = page.locator("#library-container .media-card, #library-container .screenshot-card")
                ss_card_cnt = ss_cards.count()
                if ss_card_cnt > 0:
                    ss_cards.first.click()
                    page.wait_for_timeout(300)
                    lb_vis = page.locator("#modal-screenshot-viewer").is_visible()
                    checks.append({"label": "#modal-screenshot-viewer lightbox açıldı", "ok": lb_vis, "detail": f"visible={lb_vis}, kart={ss_card_cnt}"})
                    self.snap(page, "S7_screenshot_lightbox_1280.png")
                    if lb_vis:
                        page.locator("#btn-close-ss-modal").click()
                        page.wait_for_timeout(200)
                    lb_closed = not page.locator("#modal-screenshot-viewer").is_visible()
                    checks.append({"label": "#modal-screenshot-viewer kapandı", "ok": lb_closed, "detail": f"closed={lb_closed}"})
                else:
                    checks.append({"label": "Yakalanan kare Kütüphane screenshots sekmesinde göründü", "ok": False, "detail": f"kart sayısı={ss_card_cnt}"})

                la = measure_layout_health(page, "S7_Cinema_1280")
                self.layout_audits.append(la)
                if la["issues"]:
                    bugs.extend(la["issues"])

            self.run_scenario("S7_CinemaPlayer", s7)

            # ---- S8: Ekolayzer ve OBS (/obs canlı doğrulama) ----
            def s8(checks, bugs):
                # 1. #btn-goto-eq ile Ekolayzer
                page.locator("#btn-goto-eq").click()
                page.wait_for_timeout(300)
                eq_active = page.locator("#tab-ekolayzer").evaluate("el => el.classList.contains('active')")
                checks.append({"label": "#btn-goto-eq ile Ekolayzer sekmesi açıldı", "ok": eq_active, "detail": f"active={eq_active}"})

                # Hazır profiller: bass, rock, vocal, flat
                for preset in ("bass", "rock", "vocal", "flat"):
                    btn = page.locator(f'.btn-preset[data-preset="{preset}"]')
                    btn.click()
                    page.wait_for_timeout(150)
                    act = btn.evaluate("el => el.classList.contains('active')")
                    checks.append({"label": f"EQ profili '{preset}'", "ok": act, "detail": f"active={act}"})

                # #eq-bass-slider ve 10 bant
                page.locator("#eq-bass-slider").evaluate("el => { el.value = '65'; el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true})); }")
                page.wait_for_timeout(150)
                bass_lbl = page.locator("#eq-bass-val").inner_text()
                band_count = page.locator("#eq-sliders-container .eq-slider-vertical, #eq-sliders-container input[type='range']").count()
                checks.append({"label": "EQ bass kaydırıcı & 10 frekans bandı", "ok": "65" in bass_lbl and band_count == 10, "detail": f"bass='{bass_lbl}', bands={band_count}"})

                # #eq-power & #btn-eq-reset
                page.locator("#eq-power").evaluate("el => { el.checked = false; el.dispatchEvent(new Event('change', {bubbles:true})); }")
                page.wait_for_timeout(150)
                page.locator("#eq-power").evaluate("el => { el.checked = true; el.dispatchEvent(new Event('change', {bubbles:true})); }")
                page.wait_for_timeout(150)
                page.locator("#btn-eq-reset").click()
                page.wait_for_timeout(200)
                bass_after_reset = page.locator("#eq-bass-val").inner_text()
                checks.append({"label": "#eq-power & #btn-eq-reset sıfırlama", "ok": "0" in bass_after_reset, "detail": f"reset_sonrası='{bass_after_reset}'"})
                # EQ preset bar taşma/kırpılma ölçümü (1280x800)
                eq_preset_ov = page.evaluate("""() => {
                    const bar = document.querySelector('.eq-presets-bar');
                    if (!bar) return { overflow: false };
                    return {
                        overflow: bar.scrollWidth > bar.clientWidth + 2,
                        scrollWidth: bar.scrollWidth,
                        clientWidth: bar.clientWidth,
                        overflowPx: bar.scrollWidth - bar.clientWidth,
                    };
                }""")
                checks.append({
                    "label": "EQ hazır profiller satırı (.eq-presets-bar) 1280px kırpılma kontrolü",
                    "ok": not eq_preset_ov["overflow"],
                    "detail": str(eq_preset_ov),
                })
                if eq_preset_ov["overflow"]:
                    bugs.append(
                        f"Ekolayzer 1280x800 düzen hatası: .eq-presets-bar yatay taşıyor "
                        f"(scrollWidth={eq_preset_ov['scrollWidth']}px > clientWidth={eq_preset_ov['clientWidth']}px, "
                        f"+{eq_preset_ov['overflowPx']}px); sağdaki Jazz/Klasik/Canlı profilleri gizleniyor ve tıklanınca sol etiket kırpılıyor."
                    )

                self.snap(page, "S8_equalizer_1280.png")

                # 2. OBS Sekmesi: 4 stil (card, vinyl, pill, glass) ve #setting-obs-theme
                self.switch_tab_click(page, "tab-obs")
                page.wait_for_timeout(350)
                for st_name in ("vinyl", "pill", "glass", "card"):
                    st_card = page.locator(f'.obs-style-card[data-obs-style="{st_name}"]')
                    st_card.click()
                    page.wait_for_timeout(180)
                    act = st_card.evaluate("el => el.classList.contains('active')")
                    checks.append({"label": f"OBS stili '{st_name}'", "ok": act, "detail": f"active={act}"})

                obs_themes = page.locator("#setting-obs-theme option").evaluate_all("els => els.map(e => e.value)")
                expected_obs_themes = {"auto", "purple", "cyan", "oled", "emerald", "crimson", "sakura", "blue", "amber"}
                missing_obs = sorted(expected_obs_themes - set(obs_themes))
                if "cyan" in obs_themes:
                    page.locator("#setting-obs-theme").select_option("cyan")
                    page.wait_for_timeout(200)
                checks.append({
                    "label": "#setting-obs-theme içinde 8 ana tema + auto eksiksiz",
                    "ok": len(missing_obs) == 0,
                    "detail": f"toplam={len(obs_themes)}, eksik={missing_obs}",
                })
                self.snap(page, "S8_obs_tab_1280.png")

                # 3. Ayrı sekmede http://127.0.0.1:<port>/obs canlı .obs-widget doğrulaması
                self.backend.api.update_player_state({
                    "track": {
                        "name": "E2E Canlı OBS Şarkısı.mp3",
                        "series": "Revs Yayıncı Test",
                        "category": "Müzik",
                        "thumb_url": f"{self.base_url}/web/app_icon.png",
                    },
                    "isPlaying": True,
                    "currentTime": 42,
                    "duration": 180,
                })
                obs_page = context.new_page()
                obs_page.set_viewport_size({"width": 640, "height": 220})
                self.diag.attach(obs_page, "/obs")
                obs_page.goto(f"{self.base_url}/obs", wait_until="domcontentloaded")
                obs_page.wait_for_timeout(1200)

                obs_info = obs_page.evaluate("""() => {
                    const w = document.querySelector('.obs-widget');
                    const title = document.getElementById('obs-title');
                    const artist = document.getElementById('obs-artist');
                    return {
                        exists: Boolean(w),
                        visible: w ? getComputedStyle(w).display !== 'none' : false,
                        title: title ? title.textContent.trim() : '',
                        artist: artist ? artist.textContent.trim() : '',
                        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
                    };
                }""")
                checks.append({
                    "label": "Canlı /obs sayfası .obs-widget ve /api/obs_state verisi",
                    "ok": obs_info["exists"] and obs_info["visible"] and bool(obs_info["title"]) and ("Henüz medya" not in obs_info["title"]),
                    "detail": str(obs_info),
                })
                self.snap(obs_page, "S8_obs_live_overlay.png")
                obs_page.close()

                la = measure_layout_health(page, "S8_OBS_1280")
                self.layout_audits.append(la)
                if la["issues"]:
                    bugs.extend(la["issues"])

            self.run_scenario("S8_EqualizerAndOBS", s8)

            # ---- S9: Mini ve Popout Sayfaları ----
            def s9(checks, bugs):
                # Oyuncu durumunu gerçek broadcastPlayerState şemasıyla canlı doldur
                self.backend.api.update_player_state({
                    "theme": "cyan",
                    "mini_theme": "cyan",
                    "track": {
                        "name": "E2E Mini Test Parçası.mp3",
                        "series": "Revs Mini Sanatçı",
                        "category": "Müzik",
                        "thumb_url": f"{self.base_url}/web/app_icon.png",
                    },
                    "isPlaying": True,
                    "currentTime": 35,
                    "duration": 180,
                    "volume": 0.8,
                    "isBackgroundMode": False,
                    "playlists": ["E2E Favori Mix"],
                    "current_playlist": "__all__",
                    "playlist_tracks": [
                        {"index": 0, "name": "E2E_Test_Sarki_1.mp3", "series": "Revs E2E", "path": self.backend.media["song1"], "duration": 3, "thumb_url": ""},
                        {"index": 1, "name": "E2E_Test_Sarki_2.mp3", "series": "Revs Synthwave", "path": self.backend.media["song2"], "duration": 3, "thumb_url": ""},
                    ],
                })
                self.backend.api._popout_state = {
                    "src": self.backend._local_media_url(self.backend.media["video"]),
                    "title": "E2E Popout Video",
                    "currentTime": 0.5,
                    "paused": True,
                    "volume": 0.8,
                    "playbackRate": 1.0,
                }

                # 1. mini.html — 360x130 (İnce Bar) & 260x420 (Modern Kart)
                mini_page = context.new_page()
                self.diag.attach(mini_page, "mini.html")
                attach_pywebview_bridge(mini_page, self.backend)

                for vp_w, vp_h, tag in [(360, 130, "360x130"), (260, 420, "260x420")]:
                    mini_page.set_viewport_size({"width": vp_w, "height": vp_h})
                    mini_page.goto(f"{self.base_url}/web/mini.html?token={self.token}", wait_until="domcontentloaded")
                    mini_page.wait_for_timeout(700)

                    # #btn-mini-theme, #btn-mini-bg-mode, #h-seek-track
                    ht_th = check_hit_test(mini_page, "#btn-mini-theme")
                    ht_bg = check_hit_test(mini_page, "#btn-mini-bg-mode")
                    ht_pl = check_hit_test(mini_page, "#btn-mini-playlist-toggle")
                    ht_sk = check_hit_test(mini_page, "#h-seek-track")

                    if ht_th["ok"]:
                        mini_page.locator("#btn-mini-theme").click()
                        mini_page.wait_for_timeout(150)
                    if ht_bg["ok"]:
                        mini_page.locator("#btn-mini-bg-mode").click()
                        mini_page.wait_for_timeout(150)
                    if ht_sk["ok"]:
                        mini_page.locator("#h-seek-track").click()
                        mini_page.wait_for_timeout(150)

                    self.snap(mini_page, f"S9_mini_{tag}.png")

                    # Playlist drawer + #custom-pl-trigger -> #custom-pl-menu & OLED kontrast testi
                    drawer_open = False
                    menu_open = False
                    oled_contrast_ok = True
                    oled_contrast_detail = "skip"
                    if ht_pl["ok"]:
                        mini_page.locator("#btn-mini-playlist-toggle").click()
                        mini_page.wait_for_timeout(250)
                        drawer_open = mini_page.locator("#mini-playlist-drawer").is_visible()
                        if drawer_open and mini_page.locator("#custom-pl-trigger").is_visible():
                            mini_page.locator("#custom-pl-trigger").click()
                            mini_page.wait_for_timeout(200)
                            menu_open = mini_page.locator("#custom-pl-menu").is_visible()
                            # OLED/Obsidian temasında aktif menü öğesi kontrast kontrolü (beyaz üstüne beyaz olmamalı)
                            contrast = mini_page.evaluate("""() => {
                                const prev = document.documentElement.getAttribute('data-theme');
                                document.documentElement.setAttribute('data-theme', 'oled');
                                const sel = document.querySelector('#custom-pl-menu .glass-pl-opt.selected');
                                if (!sel) { document.documentElement.setAttribute('data-theme', prev || 'purple'); return { ok: false, reason: 'selected yok' }; }
                                const st = getComputedStyle(sel);
                                const parseRgb = (s) => {
                                    const m = (s || '').match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/);
                                    return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
                                };
                                const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
                                const bgL = lum(parseRgb(st.backgroundColor));
                                const fgL = lum(parseRgb(st.color));
                                const diff = Math.abs(bgL - fgL);
                                document.documentElement.setAttribute('data-theme', prev || 'purple');
                                return { ok: diff >= 120, bg: st.backgroundColor, fg: st.color, diff: Math.round(diff) };
                            }""")
                            oled_contrast_ok = contrast.get("ok", False)
                            oled_contrast_detail = str(contrast)
                            self.snap(mini_page, f"S9_mini_drawer_{tag}.png")

                    seek_w = (ht_sk.get("rect") or {}).get("w", 0)
                    seek_h = (ht_sk.get("rect") or {}).get("h", 0)
                    seek_size_ok = (seek_w > 120 and seek_h >= 4) if tag == "260x420" else (seek_w >= 40)

                    mini_ov = mini_page.evaluate("""() => ({
                        sw: document.documentElement.scrollWidth,
                        sh: document.documentElement.scrollHeight,
                        vw: window.innerWidth,
                        vh: window.innerHeight,
                        horizOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
                    })""")
                    checks.append({
                        "label": f"mini.html ({tag}) hit-test, seek boyutu, OLED kontrast & 0 taşma",
                        "ok": (not mini_ov["horizOverflow"]) and ht_th["ok"] and ht_bg["ok"] and ht_pl["ok"] and ht_sk["ok"] and seek_size_ok and drawer_open and menu_open and oled_contrast_ok,
                        "detail": f"overflow={mini_ov}, seek={seek_w}x{seek_h}px, hitTest=(theme:{ht_th['ok']},bg:{ht_bg['ok']},pl:{ht_pl['ok']},seek:{ht_sk['ok']}), oledContrast={oled_contrast_detail}",
                    })
                    if not ht_sk["ok"] or not seek_size_ok:
                        bugs.append(f"mini.html ({tag}) #h-seek-track boyutu/tıklanabilirliği yetersiz: {seek_w}x{seek_h} ({ht_sk['reason']})")
                    if not oled_contrast_ok:
                        bugs.append(f"mini.html ({tag}) OLED aktif menü kontrastı yetersiz: {oled_contrast_detail}")
                    if mini_ov["horizOverflow"]:
                        bugs.append(f"mini.html ({tag}) yatay taşma: scrollWidth={mini_ov['sw']} > {mini_ov['vw']}")

                mini_page.close()

                # 2. popout.html — 640x360
                pop_page = context.new_page()
                pop_page.set_viewport_size({"width": 640, "height": 360})
                self.diag.attach(pop_page, "popout.html")
                attach_pywebview_bridge(pop_page, self.backend)
                pop_page.goto(f"{self.base_url}/web/popout.html?token={self.token}", wait_until="domcontentloaded")
                pop_page.wait_for_timeout(800)

                pop_ov = pop_page.evaluate("""() => ({
                    sw: document.documentElement.scrollWidth,
                    sh: document.documentElement.scrollHeight,
                    vw: window.innerWidth,
                    vh: window.innerHeight,
                    horizOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
                    vertOverflow: document.documentElement.scrollHeight > window.innerHeight + 1,
                })""")
                # Ayar menüsü tıklama testi
                pop_page.locator("#btn-p-settings").click()
                page.wait_for_timeout(200)
                pop_settings_vis = pop_page.locator("#popout-settings-menu").evaluate("el => el.classList.contains('open') || getComputedStyle(el).display !== 'none'")
                self.snap(pop_page, "S9_popout_640x360.png")

                checks.append({
                    "label": "popout.html (640x360) 0 taşma & kontrol menüsü",
                    "ok": (not pop_ov["horizOverflow"]) and (not pop_ov["vertOverflow"]) and pop_settings_vis,
                    "detail": f"overflow={pop_ov}, settingsOpen={pop_settings_vis}",
                })
                if pop_ov["horizOverflow"] or pop_ov["vertOverflow"]:
                    bugs.append(f"popout.html (640x360) taşma: {pop_ov}")
                pop_page.close()

            self.run_scenario("S9_MiniAndPopoutPages", s9)

            # ---- S10: Ayarlar, Temalar, Hızlı Stres Testi & 2K (2560x1440) ----
            def s10(checks, bugs):
                self.switch_tab_click(page, "tab-ayarlar")
                page.wait_for_timeout(350)

                # 1. 5 Ayar alt sekmesi
                for sub_id in ("sub-genel", "sub-temalar", "sub-discord", "sub-kisayollar", "sub-bilesenler"):
                    btn = page.locator(f'.settings-nav-btn[data-settings-sub="{sub_id}"]')
                    btn.click()
                    page.wait_for_timeout(250)
                    vis = page.locator(f"#{sub_id}").is_visible()
                    checks.append({"label": f"Ayar alt sekmesi '{sub_id}'", "ok": vis, "detail": f"visible={vis}"})

                # 2. Temalar alt sekmesine geç — 8 tema + 4 ambiyans hızlı geçiş ve toast yığılması ölçümü
                page.locator('.settings-nav-btn[data-settings-sub="sub-temalar"]').click()
                page.wait_for_timeout(250)

                page.evaluate("() => { window.__e2eToastLog = []; window.__e2eMaxSimultaneousToasts = 0; }")

                themes = ["purple", "cyan", "oled", "emerald", "crimson", "sakura", "blue", "amber"]
                applied_themes = []
                for th in themes:
                    card = page.locator(f'.theme-card[data-theme-id="{th}"]')
                    card.click()
                    page.wait_for_timeout(55)
                    cur_th = page.evaluate("() => document.documentElement.getAttribute('data-theme')")
                    applied_themes.append(cur_th == th)
                checks.append({
                    "label": "8 tema hızlı geçiş (purple..amber)",
                    "ok": all(applied_themes),
                    "detail": f"başarılı={sum(applied_themes)}/8",
                })

                # 4 ambiyans hızlı geçişi
                ambient_cards = page.locator('#sub-temalar .bg-style-card[data-bg-style]')
                amb_cnt = ambient_cards.count()
                amb_applied = 0
                for idx in range(min(4, amb_cnt)):
                    c = ambient_cards.nth(idx)
                    val = c.get_attribute("data-bg-style")
                    c.click()
                    page.wait_for_timeout(55)
                    if page.evaluate("() => document.documentElement.getAttribute('data-bg-style')") == val:
                        amb_applied += 1
                checks.append({
                    "label": "4 ambiyans hızlı geçiş",
                    "ok": amb_cnt >= 4 and amb_applied >= 4,
                    "detail": f"kart={amb_cnt}, uygulanan={amb_applied}/4",
                })

                # Toast yığılma ölçümü
                toast_stats = page.evaluate("""() => ({
                    events: (window.__e2eToastLog || []).length,
                    maxSimultaneous: window.__e2eMaxSimultaneousToasts || 0,
                    domToastNodes: document.querySelectorAll('#toast, .toast-notification').length,
                    lastText: (document.getElementById('toast') || {}).textContent || '',
                })""")
                self.toast_metrics = toast_stats
                checks.append({
                    "label": "Hızlı geçişlerde toast yığılma ölçümü (tekil node, yığılma yok)",
                    "ok": toast_stats["maxSimultaneous"] <= 1 and toast_stats["domToastNodes"] == 1,
                    "detail": str(toast_stats),
                })

                # Varsayılan mor/aurora temasına geri dön ve Ayarlar ekran görüntüsü al
                page.locator('.theme-card[data-theme-id="purple"]').click()
                page.wait_for_timeout(150)
                self.snap(page, "S10_settings_themes_1280.png")

                # 3. 15x Hızlı sekme stres testi
                stress_tabs = [
                    "tab-anasayfa", "tab-kanallar", "tab-kutuphane", "tab-indirici", "tab-kuyruk",
                    "tab-muzik", "tab-sinema", "tab-ekolayzer", "tab-obs", "tab-ayarlar",
                    "tab-anasayfa", "tab-muzik", "tab-kutuphane", "tab-indirici", "tab-anasayfa",
                ]
                for tb in stress_tabs:
                    self.switch_tab_click(page, tb)
                    page.wait_for_timeout(45)
                active_tab_count = page.locator("section.tab-pane.active").count()
                checks.append({
                    "label": "15x hızlı sekme stres testi (tek aktif sekme kalmalı)",
                    "ok": active_tab_count == 1,
                    "detail": f"aktif_sekme_sayısı={active_tab_count}",
                })

                # 4. 2560x1440 (2K) Çözünürlük ölçümleri ve ekran görüntüleri
                page.set_viewport_size({"width": 2560, "height": 1440})
                page.wait_for_timeout(350)
                for tb, shot_name in [
                    ("tab-anasayfa", "S10_2K_home_2560x1440.png"),
                    ("tab-muzik", "S10_2K_music_2560x1440.png"),
                    ("tab-sinema", "S10_2K_cinema_2560x1440.png"),
                    ("tab-ayarlar", "S10_2K_settings_2560x1440.png"),
                ]:
                    self.switch_tab_click(page, tb)
                    page.wait_for_timeout(250)
                    la2k = measure_layout_health(page, f"S10_2K_{tb}")
                    self.layout_audits.append(la2k)
                    if la2k["issues"]:
                        bugs.extend([f"[2560x1440 {tb}] {x}" for x in la2k["issues"]])
                    self.snap(page, shot_name)

                # 0 yinelenen DOM ID ve tek birleşik 9 seçenekli #setting-mini-theme doğrulaması
                total_static_dups = sum(len(v.get("duplicates", {})) for v in self.static_dup_ids.values())
                mini_theme_info = page.evaluate("""() => {
                    const els = document.querySelectorAll('#setting-mini-theme');
                    const opts = els[0] ? Array.from(els[0].options).map(o => o.value) : [];
                    return { count: els.length, opts };
                }""")
                checks.append({
                    "label": "0 yinelenen DOM ID & birleşik 9 seçenekli #setting-mini-theme",
                    "ok": total_static_dups == 0 and mini_theme_info["count"] == 1 and len(mini_theme_info["opts"]) == 9,
                    "detail": f"staticDups={total_static_dups}, miniThemeSelect={mini_theme_info}",
                })

                # 2K Ayarlar sayfası dengeli ortalanma kontrolü
                settings_2k_center = page.evaluate("""() => {
                    const tab = document.getElementById('tab-ayarlar');
                    const sub = document.querySelector('#tab-ayarlar .settings-subpage.active');
                    if (!tab || !sub) return { ok: false };
                    const tr = tab.getBoundingClientRect();
                    const sr = sub.getBoundingClientRect();
                    const leftGap = Math.round(sr.left - tr.left);
                    const rightGap = Math.round(tr.right - sr.right);
                    return { ok: Math.abs(leftGap - rightGap) <= 40, leftGap, rightGap, width: Math.round(sr.width) };
                }""")
                checks.append({
                    "label": "2560x1440 (2K) Ayarlar kapsayıcısı dengeli ortalanmış",
                    "ok": settings_2k_center.get("ok", False),
                    "detail": str(settings_2k_center),
                })

                checks.append({
                    "label": "2560x1440 (2K) 4 ana sekme yatay taşma ve bar bütünlüğü",
                    "ok": not any(a["issues"] for a in self.layout_audits if a["label"].startswith("S10_2K_")),
                    "detail": f"ölçülen_2K_ekran=4",
                })

            self.run_scenario("S10_SettingsThemesStressAnd2K", s10)

            # ---- S11: İngilizce (EN) Dil Geçişi, 1280x800 & 2560x1440 Taşma ve Çeviri Denetimi ----
            def s11(checks, bugs):
                # 1. Ayarlar > Genel sekmesine geç ve dili anlık olarak 'en' seç
                page.set_viewport_size({"width": 1280, "height": 800})
                page.wait_for_timeout(250)
                self.switch_tab_click(page, "tab-ayarlar")
                page.locator('.settings-nav-btn[data-settings-sub="sub-genel"]').click()
                page.wait_for_timeout(250)

                lang_sel = page.locator("#setting-language")
                lang_sel_vis = lang_sel.is_visible()
                if lang_sel_vis:
                    lang_sel.select_option("en")
                    page.wait_for_timeout(400)

                en_state = page.evaluate("""() => ({
                    htmlLang: document.documentElement.getAttribute('lang'),
                    apiLang: window.RevsI18n ? window.RevsI18n.getLang() : '',
                    navHome: (document.querySelector('#nav-item-anasayfa span') || {}).textContent || '',
                })""")
                checks.append({
                    "label": "İngilizce (en) moda sayfa yenilemeden anlık geçiş",
                    "ok": lang_sel_vis and en_state["htmlLang"] == "en" and en_state["apiLang"] == "en" and en_state["navHome"].strip() == "Home",
                    "detail": str(en_state),
                })

                # Görünür UI içinde (Türkçe dil etiketi, medya dosya adları ve [data-i18n-skip] hariç) Türkçe karakter taraması
                audit_tr_js = """() => {
                    const trRe = /[ğĞşŞıİöÖüÜçÇ]/;
                    const leaks = [];
                    const isVisible = (el) => {
                        if (!el) return false;
                        const st = getComputedStyle(el);
                        if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) return false;
                        const r = el.getBoundingClientRect();
                        return r.width > 0 && r.height > 0;
                    };
                    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
                    let node;
                    while ((node = walker.nextNode())) {
                        const txt = (node.nodeValue || '').replace(/\\s+/g, ' ').trim();
                        if (!txt || !trRe.test(txt)) continue;
                        const el = node.parentElement;
                        if (!el) continue;
                        const tag = el.tagName;
                        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'OPTION') continue;
                        if (el.closest('[data-i18n-skip]')) continue;
                        if (el.closest('#toast')) continue;
                        if (txt.includes('Türkçe')) continue;
                        if (/\\.(mp4|mp3|wav|flac|mkv|webm|srt|vtt|png|jpg)$/i.test(txt)) continue;
                        if (/E2E_|Test_Dizisi|Bolum_|Sarki_|DiziSol|Barış Özcan|Örnek|Mock/i.test(txt)) continue;
                        if (!isVisible(el)) continue;
                        // Ensure ancestor tab/modal is actually visible
                        const tab = el.closest('.tab-pane');
                        if (tab && !tab.classList.contains('active')) continue;
                        const sub = el.closest('.settings-subpage');
                        if (sub && !sub.classList.contains('active')) continue;
                        const modal = el.closest('.modal-overlay, .modal');
                        if (modal && getComputedStyle(modal).display === 'none') continue;
                        leaks.push({
                            tag: el.tagName,
                            id: el.id || '',
                            cls: (typeof el.className === 'string' ? el.className : '').slice(0, 40),
                            text: txt.slice(0, 90)
                        });
                    }
                    return {
                        horizOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
                        sw: document.documentElement.scrollWidth,
                        vw: window.innerWidth,
                        leaks: leaks.slice(0, 25),
                    };
                }"""

                main_tabs = [
                    "tab-anasayfa", "tab-kanallar", "tab-kutuphane", "tab-indirici",
                    "tab-kuyruk", "tab-muzik", "tab-sinema", "tab-ekolayzer",
                    "tab-obs", "tab-ayarlar",
                ]
                settings_subs = ["sub-genel", "sub-temalar", "sub-discord", "sub-kisayollar", "sub-bilesenler"]

                for vp_w, vp_h, vp_tag in [(1280, 800, "1280x800"), (2560, 1440, "2560x1440")]:
                    page.set_viewport_size({"width": vp_w, "height": vp_h})
                    page.wait_for_timeout(250)
                    vp_overflows = []
                    vp_leaks = []

                    for tb in main_tabs:
                        self.switch_tab_click(page, tb)
                        page.wait_for_timeout(180)
                        if tb == "tab-ayarlar":
                            for sub_id in settings_subs:
                                page.locator(f'.settings-nav-btn[data-settings-sub="{sub_id}"]').click()
                                page.wait_for_timeout(200)
                                aud = page.evaluate(audit_tr_js)
                                if aud["horizOverflow"]:
                                    vp_overflows.append(f"{tb}/{sub_id} ({aud['sw']}>{aud['vw']})")
                                for lk in aud["leaks"]:
                                    vp_leaks.append(f"{tb}/{sub_id}: {lk['text']} (#{lk['id']} .{lk['cls']})")
                                if sub_id == "sub-genel":
                                    self.snap(page, f"S11_en_settings_{vp_tag}.png")
                        else:
                            aud = page.evaluate(audit_tr_js)
                            if aud["horizOverflow"]:
                                vp_overflows.append(f"{tb} ({aud['sw']}>{aud['vw']})")
                            for lk in aud["leaks"]:
                                vp_leaks.append(f"{tb}: {lk['text']} (#{lk['id']} .{lk['cls']})")

                    checks.append({
                        "label": f"EN modu ({vp_tag}) tüm sekmeler & ayar alt sayfaları 0px yatay taşma",
                        "ok": len(vp_overflows) == 0,
                        "detail": f"taşma={vp_overflows}",
                    })
                    checks.append({
                        "label": f"EN modu ({vp_tag}) görünür arayüzde 0 çevrilmemiş Türkçe karakter",
                        "ok": len(vp_leaks) == 0,
                        "detail": f"sızıntı={len(vp_leaks)} {vp_leaks[:5]}",
                    })
                    if vp_overflows:
                        bugs.append(f"EN ({vp_tag}) yatay taşma: {vp_overflows}")
                    if vp_leaks:
                        bugs.append(f"EN ({vp_tag}) çevrilmemiş Türkçe metinler: {vp_leaks[:8]}")

                # Temizlik: dili tekrar 'auto'ya döndür
                page.set_viewport_size({"width": 1280, "height": 800})
                self.switch_tab_click(page, "tab-ayarlar")
                page.locator('.settings-nav-btn[data-settings-sub="sub-genel"]').click()
                page.wait_for_timeout(150)
                page.locator("#setting-language").select_option("auto")
                page.wait_for_timeout(200)

            self.run_scenario("S11_EnglishModeAudit", s11)

            browser.close()

    # ========================================================================
    # 7. DETAYLI MARKDOWN RAPORU OLUŞTURMA (e2e_reports/report.md)
    # ========================================================================
    def write_report(self):
        os.makedirs(REPORTS_DIR, exist_ok=True)
        passed = sum(1 for r in self.results if r["status"] == "PASS")
        failed = sum(1 for r in self.results if r["status"] == "FAIL")

        lines = [
            "# Revs Media Studio v5.0 Master Edition — Playwright E2E Kullanıcı Test Raporu",
            "",
            f"- **Tarih:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
            f"- **Toplam Senaryo:** {len(self.results)} (`{passed}` GEÇTİ / `{failed}` KALDI)",
            f"- **İzolasyon:** `%TEMP%` altında izole geçici kütüphane & JSON ayarları (gerçek `Revs_Vi_Library` ve AppData'ya dokunulmadı)",
            f"- **Test Medyası (FFmpeg):** {'Evet (gerçek H.264/AAC MP4 + MP3 + SRT)' if self.backend.media.get('used_ffmpeg') else 'Hayır (minimal yedek)'}",
            f"- **Yerel HTTP Sunucusu:** `http://127.0.0.1:{self.backend.port}` (gerçek `AppApi` + gerçek `/media`, `/subtitle`, `/obs`, `/api/obs_state`, `/api/player_state`)",
            "",
            "---",
            "",
            "## 1. Senaryo Sonuç Özeti",
            "",
            "| Senaryo | Durum | Süre | Kontrol | Bulunan Hata |",
            "| :--- | :---: | :---: | :---: | :---: |",
        ]
        for r in self.results:
            ok_c = sum(1 for c in r["checks"] if c["ok"])
            tot_c = len(r["checks"])
            badge = "✅ GEÇTİ" if r["status"] == "PASS" else "❌ KALDI"
            lines.append(f"| `{r['name']}` | {badge} | {r['duration_s']}s | {ok_c}/{tot_c} | {len(r['bugs'])} |")

        lines.extend(["", "---", "", "## 2. Yinelenen DOM ID Taraması (`index.html`, `mini.html`, `popout.html`, `obs.html`)", ""])
        any_dup = False
        for fname, info in self.static_dup_ids.items():
            dups = info.get("duplicates", {})
            if dups:
                any_dup = True
                lines.append(f"### ❌ `web/{fname}` ({info['total_ids']} ID tarandı)")
                for dup_id, occs in dups.items():
                    loc_str = ", ".join(f"satır {o['line']} (`<{o['tag']} class=\"{o['class']}\">`)" for o in occs)
                    lines.append(f"- **`id=\"{dup_id}\"`** ({len(occs)} kez yineleniyor): {loc_str}")
            else:
                lines.append(f"- ✅ `web/{fname}`: Yinelenen ID yok ({info.get('total_ids', 0)} benzersiz ID).")
        if not any_dup:
            lines.append("- Tüm HTML dosyaları temiz.")

        lines.extend(["", "---", "", "## 3. Yakalanan JS / Console / Ağ / HTTP / AppApi Hataları", ""])
        lines.append(f"- **`pageerror` (Uncaught JS Exception):** {len(self.diag.page_errors)}")
        for e in self.diag.page_errors:
            lines.append(f"  - `[{e['scenario']}] ({e['page']})` {e['message']}")
        lines.append(f"- **`console.error`:** {len(self.diag.console_errors)}")
        for e in self.diag.console_errors:
            lines.append(f"  - `[{e['scenario']}] ({e['page']})` {e['text']}")
        lines.append(f"- **`requestfailed`:** {len(self.diag.request_failed)}")
        for e in self.diag.request_failed:
            lines.append(f"  - `[{e['scenario']}] ({e['page']})` {e['method']} `{e['url']}` — {e['failure']}")
        lines.append(f"- **HTTP 4xx/5xx Yanıtları:** {len(self.diag.http_errors)}")
        for e in self.diag.http_errors:
            lines.append(f"  - `[{e['scenario']}] ({e['page']})` HTTP `{e['status']}` — `{e['url']}`")
        lines.append(f"- **Python `AppApi` Köprü İstisnaları:** {len(self.backend.api_errors)}")
        for e in self.backend.api_errors:
            lines.append(f"  - `{e['method']}` — {e['error']}")
        lines.append(f"- **Beklenmeyen Tarayıcı Yerel Diyalogları (`prompt`/`alert`/`confirm`):** {len(self.diag.native_dialogs)}")
        for d in self.diag.native_dialogs:
            lines.append(f"  - `[{d['scenario']}]` `{d['type']}`: {d['message']}")

        lines.extend(["", "---", "", "## 4. Düzen, Taşma, Kesilme ve Toast Yığılma Ölçümleri (`1280x800` & `2560x1440`)", ""])
        lines.append(f"- **Toast Yığılma Testi (8 Tema + 4 Ambiyans Hızlı Geçiş):** `{self.toast_metrics}`")
        lines.append("")
        lines.append("| Ölçüm Noktası | Çözünürlük | Yatay Taşma | Sidebar | Alt Bar | Tespit Edilen Sorunlar |")
        lines.append("| :--- | :---: | :---: | :---: | :---: | :--- |")
        for la in self.layout_audits:
            ov = "❌ TAŞMA" if la["horizOverflow"] else "✅ OK"
            sb = la.get("sidebarInfo")
            sb_s = "Yok" if not sb else ("❌ Kesik" if sb.get("clippedX") else f"✅ {sb['width']}px")
            br = la.get("barInfo")
            br_s = "Yok" if not br else ("❌ Kesik" if (br.get("clippedRightCount", 0) > 0 or br.get("clippedBottomCount", 0) > 0) else f"✅ {br['height']}px")
            iss = "; ".join(la["issues"]) if la["issues"] else "Sorun yok"
            lines.append(f"| `{la['label']}` | `{la['viewport']}` | {ov} | {sb_s} | {br_s} | {iss} |")

        lines.extend(["", "---", "", "## 5. Senaryo Detayları", ""])
        for r in self.results:
            badge = "✅ GEÇTİ" if r["status"] == "PASS" else "❌ KALDI"
            lines.append(f"### {badge} `{r['name']}` ({r['duration_s']}s)")
            for c in r["checks"]:
                ic = "✅" if c["ok"] else "❌"
                lines.append(f"- {ic} **{c['label']}** — `{c['detail']}`")
            if r["bugs"]:
                lines.append("- **Tespit Edilen Hatalar:**")
                for b in r["bugs"]:
                    lines.append(f"  - ⚠️ {b}")
            lines.append("")

        lines.extend(["---", "", "## 6. Arayüz Şişkinliği ve Sadeleştirme Bulguları", ""])
        for f in self.ui_density.get("findings", []):
            lines.append(f"- **{f['area']}:** {f['issue']}")
        lines.append("")
        lines.append("### Sekme Kontrol Yoğunluğu Tablosu")
        lines.append("| Sekme | Toplam Buton | Girdi / Select | Üst Çubuk Butonu |")
        lines.append("| :--- | :---: | :---: | :---: |")
        for d in self.ui_density.get("density", []):
            lines.append(f"| `#{d['id']}` | {d['buttons']} | {d['inputs']} | {d['headerButtons']} |")

        lines.extend(["", "---", "", "## 7. Kaydedilen Ekran Görüntüleri (`e2e_reports/screenshots/`)", ""])
        for s in self.screenshots:
            lines.append(f"- `e2e_reports/screenshots/{s}`")

        with open(REPORT_PATH, "w", encoding="utf-8") as f:
            f.write("\n".join(lines) + "\n")
        return REPORT_PATH


def main():
    print("=" * 72)
    print("Revs Media Studio v5.0 — İzole Playwright E2E Kullanıcı Test Paketi")
    print("=" * 72)
    backend = IsolatedTestBackend()
    try:
        backend.start()
        print(f"[INFO] İzole kütüphane: {backend.temp_lib}")
        print(f"[INFO] Yerel sunucu: http://127.0.0.1:{backend.port}")
        runner = E2ERunner(backend)
        runner.run_all()
        rpt = runner.write_report()
        passed = sum(1 for r in runner.results if r["status"] == "PASS")
        failed = sum(1 for r in runner.results if r["status"] == "FAIL")
        print("=" * 72)
        print(f"TAMAMLANDI: {passed}/{len(runner.results)} senaryo geçti, {failed} senaryo kaldı.")
        print(f"Rapor: {rpt}")
        print(f"Ekran görüntüleri: {SCREENSHOTS_DIR}")
        print("=" * 72)
        return 0 if failed == 0 else 1
    finally:
        backend.stop()
        print("[INFO] Geçici test klasörü temizlendi.")


if __name__ == "__main__":
    sys.exit(main())
