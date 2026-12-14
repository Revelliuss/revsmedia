# -*- coding: utf-8 -*-
"""
Revs Media Studio v5.0 Master Edition — Mock'suz Canlı İşkence & Stres Test Paketi
Çalıştırmak için: py -3 live_stress_test.py

ZORUNLU İZOLASYON & CANLI TEST KURALLARI:
- Gerçek Revs_Vi_Library, AppData ayarları ve kullanıcı verilerine DOKUNMAZ (tempfile.mkdtemp() izolasyonu).
- main.py ve web/ dosyalarını DEĞİŞTİRMEZ.
- Dış servisleri MOCK'LAMAZ: Gerçek YouTube, gerçek DiziSol, gerçek yt-dlp, gerçek ffmpeg,
  gerçek hls.js, gerçek /yt_stream proxy'si ve gerçek AppApi kullanılır.
- Playwright async_api + asyncio.to_thread ile eşzamanlı PyWebView köprüsü sağlanır (gerçek yarış durumları!).
"""

import os
import re
import sys
import json
import time
import ssl
import shutil
import asyncio
import tempfile
import traceback
import subprocess
import urllib.request
import urllib.parse
import urllib.error
from datetime import datetime

WORKSPACE_DIR = os.path.dirname(os.path.abspath(__file__))
if WORKSPACE_DIR not in sys.path:
    sys.path.insert(0, WORKSPACE_DIR)

REPORTS_DIR = os.path.join(WORKSPACE_DIR, "e2e_reports")
SCREENSHOTS_DIR = os.path.join(REPORTS_DIR, "live_screenshots")
REPORT_PATH = os.path.join(REPORTS_DIR, "live_stress_report.md")

ANSI_RE = re.compile(r"\x1b\[[0-9;]*[a-zA-Z]")


# ============================================================================
# 1. YEREL KISA MEDYA ÜRETİCİSİ (L5/L6 YEREL GEÇİŞ TESTLERİ İÇİN)
# ============================================================================
def generate_local_seed_media(lib_dir):
    izlemelik = os.path.join(lib_dir, "İzlemelik")
    muzik = os.path.join(lib_dir, "Müzik")
    os.makedirs(izlemelik, exist_ok=True)
    os.makedirs(muzik, exist_ok=True)

    mp4_path = os.path.join(izlemelik, "Local_Race_Video.mp4")
    srt_path = os.path.join(izlemelik, "Local_Race_Video.srt")
    mp3_path = os.path.join(muzik, "Local_Race_Track.mp3")

    with open(srt_path, "w", encoding="utf-8") as f:
        f.write(
            "1\n00:00:00,200 --> 00:00:06,000\n"
            "Canlı İşkence Testi Yerel Altyazı Satırı 1\n\n"
            "2\n00:00:06,200 --> 00:00:14,000\n"
            "Canlı İşkence Testi Yerel Altyazı Satırı 2\n"
        )

    ff = shutil.which("ffmpeg")
    creationflags = 0x08000000 if sys.platform == "win32" else 0
    if ff:
        subprocess.run(
            [
                ff, "-y",
                "-f", "lavfi", "-i", "smptebars=duration=15:size=640x360:rate=25",
                "-f", "lavfi", "-i", "sine=frequency=440:duration=15",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "ultrafast",
                "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", "-shortest",
                mp4_path,
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            timeout=30, creationflags=creationflags,
        )
        subprocess.run(
            [
                ff, "-y",
                "-f", "lavfi", "-i", "sine=frequency=523:duration=8",
                "-c:a", "libmp3lame", "-b:a", "128k",
                "-metadata", "title=Local Race Track",
                "-metadata", "artist=Revs Live Stress",
                mp3_path,
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            timeout=20, creationflags=creationflags,
        )
    return {"mp4": mp4_path, "srt": srt_path, "mp3": mp3_path}


def check_url_status(url, timeout=8):
    if not url or not str(url).startswith(("http://", "https://")):
        return {"ok": False, "status": 0, "error": "Geçersiz URL"}
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, headers=headers, method=method)
            with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
                return {"ok": 200 <= resp.status < 400, "status": resp.status, "error": ""}
        except urllib.error.HTTPError as e:
            if method == "HEAD" and e.code in (403, 405):
                continue
            return {"ok": False, "status": e.code, "error": str(e)}
        except Exception as e:
            return {"ok": False, "status": 0, "error": str(e)[:120]}
    return {"ok": False, "status": 0, "error": "İstek başarısız"}


def discover_live_dizisol_urls():
    """DiziSol ana sayfasından güncel 1 film + 1 dizi/bölüm linki çeker (varsayılan linkler değişirse yedek)."""
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36"}
    films, series = [], []
    try:
        req = urllib.request.Request("https://dizisol.com/", headers=headers)
        with urllib.request.urlopen(req, timeout=12, context=ctx) as resp:
            html = resp.read().decode("utf-8", errors="replace")
        for m in re.findall(r'href=["\'](https?://dizisol\.com/izle/film/[^"\'#?]+|/izle/film/[^"\'#?]+)["\']', html):
            u = m if m.startswith("http") else ("https://dizisol.com" + m)
            if u not in films:
                films.append(u)
        for m in re.findall(r'href=["\'](https?://dizisol\.com/(?:dizi|izle)/[^"\'#?]+|/(?:dizi|izle)/[^"\'#?]+)["\']', html):
            u = m if m.startswith("http") else ("https://dizisol.com" + m)
            if "/film/" not in u and u not in series:
                series.append(u)
    except Exception:
        pass
    return films[:4], series[:4]


# ============================================================================
# 2. İZOLE AMA %100 GERÇEK (MOCK'SUZ) CANLI BACKEND
# ============================================================================
class IsolatedLiveBackend:
    def __init__(self):
        self.temp_root = tempfile.mkdtemp(prefix="revs_live_stress_")
        self.temp_appdata = os.path.join(self.temp_root, "AppData")
        self.temp_lib = os.path.join(self.temp_root, "Revs_Vi_Library")
        os.makedirs(self.temp_appdata, exist_ok=True)
        os.makedirs(self.temp_lib, exist_ok=True)

        self.revs_main = None
        self.api = None
        self.port = None
        self.seed_media = None
        self.orig_attrs = {}
        self.api_errors = []

    def start(self):
        orig_up = os.environ.get("USERPROFILE")
        orig_ad = os.environ.get("APPDATA")
        os.environ["USERPROFILE"] = self.temp_root
        os.environ["APPDATA"] = self.temp_appdata
        try:
            import main as revs_main
            self.revs_main = revs_main
        finally:
            if orig_up is not None:
                os.environ["USERPROFILE"] = orig_up
            else:
                os.environ.pop("USERPROFILE", None)
            if orig_ad is not None:
                os.environ["APPDATA"] = orig_ad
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

        for cname in ("_STREAM_RESOLVE_CACHE", "_CHANNEL_FEED_CACHE", "_MUSIC_REC_CACHE", "_HOME_FEED_CACHE", "_YT_FEED_CONTINUATIONS"):
            c = getattr(rm, cname, None)
            if isinstance(c, dict):
                c.clear()

        rm.ensure_library_directories(self.temp_lib)
        self.seed_media = generate_local_seed_media(self.temp_lib)

        with open(rm.SETTINGS_FILE, "w", encoding="utf-8") as f:
            json.dump({
                "download_dir": self.temp_lib,
                "discord_enabled": False,
                "youtube_browser_cookies": "none",
                "preferred_stream_quality": "1080p",
                "theme": "purple",
                "bg_style": "aurora",
            }, f, ensure_ascii=False, indent=2)

        self.port = rm.start_local_server()
        self.api = rm.AppApi()
        self.api._settings["download_dir"] = self.temp_lib
        self.api._settings["discord_enabled"] = False
        if hasattr(self.api, "_discord") and self.api._discord:
            self.api._discord.running = False
        if hasattr(rm, "invalidate_library_cache"):
            rm.invalidate_library_cache()

        # YALNIZCA OS pencere/Explorer/Tarayıcı açma yan etkilerini sustur — AĞ VE MEDYA METOTLARINA ASLA DOKUNMA!
        self.api.open_download_folder = lambda: True
        self.api.open_file_location = lambda file_path: True
        self.api.open_in_external_player = lambda file_path: True
        self.api.open_external_url = lambda url: True
        self.api.open_obs_in_browser = lambda: True
        self.api.open_youtube_login_window = lambda: {"success": False, "headless": True}
        self.api.update_discord = lambda *a, **kw: None
        self.api.minimize_window = lambda: None
        self.api.maximize_window = lambda: None
        self.api.close_window = lambda: None
        self.api.resize_main_window = lambda w, h: None
        self.api.resize_and_move_main_window = lambda x, y, w, h: None
        self.api.toggle_mini_mode = lambda: {"mode": "headless"}
        self.api.open_video_popout = lambda st=None: {"mode": "headless"}
        self.api.close_video_popout = lambda sync=None: None
        self.api.close_video_popout_silent = lambda: None
        return self

    def get_public_method_names(self):
        return sorted([
            m for m in dir(self.api)
            if not m.startswith("_") and callable(getattr(self.api, m))
        ])

    def call_api(self, method_name, args):
        fn = getattr(self.api, method_name, None)
        if not callable(fn):
            err = f"Eksik AppApi metodu: {method_name}"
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

    def kill_active_subprocesses(self):
        rm = self.revs_main
        if rm is None:
            return 0
        killed = 0
        procs = list(getattr(rm, "_ACTIVE_SUBPROCESSES", set()))
        for p in procs:
            try:
                if p.poll() is None:
                    p.kill()
                    killed += 1
            except Exception:
                pass
            try:
                rm._ACTIVE_SUBPROCESSES.discard(p)
            except Exception:
                pass
        return killed

    def live_subprocess_count(self):
        rm = self.revs_main
        if rm is None:
            return 0
        alive = []
        for p in list(getattr(rm, "_ACTIVE_SUBPROCESSES", set())):
            try:
                if p.poll() is None:
                    alive.append(p)
            except Exception:
                pass
        return len(alive)

    def stop(self):
        rm = self.revs_main
        if rm is not None:
            try:
                if self.api is not None:
                    with self.api._queue_lock:
                        self.api._is_queue_running = False
                        for t in self.api._download_queue:
                            t["_cancelled"] = True
                    if hasattr(self.api, "_discord") and self.api._discord:
                        self.api._discord.running = False
                self.kill_active_subprocesses()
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
# 3. HATA TOPLAYICI & ASENKRON PYWEBVIEW KÖPRÜSÜ
# ============================================================================
class LiveDiagnostics:
    def __init__(self):
        self.page_errors = []
        self.console_errors = []
        self.request_failed = []
        self.http_errors = []
        self.current_scenario = "INIT"

    def attach(self, page, label="index.html"):
        page.on("pageerror", lambda err: self.page_errors.append({
            "scenario": self.current_scenario, "page": label, "message": str(err)
        }))
        page.on("console", lambda msg: self.console_errors.append({
            "scenario": self.current_scenario, "page": label, "text": msg.text
        }) if msg.type == "error" else None)
        page.on("requestfailed", lambda req: self.request_failed.append({
            "scenario": self.current_scenario, "page": label,
            "url": req.url[:180], "method": req.method, "failure": str(req.failure),
        }))
        page.on("response", lambda resp: self.http_errors.append({
            "scenario": self.current_scenario, "page": label,
            "status": resp.status, "url": resp.url[:180],
        }) if resp.status >= 400 else None)


async def attach_async_pywebview_bridge(page, backend: IsolatedLiveBackend):
    method_names = backend.get_public_method_names()

    async def bridge_dispatch(method_name, args=None):
        return await asyncio.to_thread(backend.call_api, method_name, args or [])

    await page.expose_function("__pywebview_bridge_call__", bridge_dispatch)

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
        window.__liveToastLog = [];
        const fireReady = () => {{
            setTimeout(() => window.dispatchEvent(new Event('pywebviewready')), 20);
            const toastEl = document.getElementById('toast');
            if (toastEl && !window.__liveToastObs) {{
                window.__liveToastObs = true;
                const obs = new MutationObserver(() => {{
                    if (getComputedStyle(toastEl).display !== 'none' && toastEl.textContent) {{
                        window.__liveToastLog.push({{ ts: Date.now(), text: toastEl.textContent.trim() }});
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
    await page.add_init_script(init_js)


# ============================================================================
# 4. 7 CANLI İŞKENCE SENARYOSU
# ============================================================================
class LiveStressRunner:
    def __init__(self, backend: IsolatedLiveBackend):
        self.backend = backend
        self.diag = LiveDiagnostics()
        self.results = []
        self.screenshots = []
        self.metrics = {}
        self.base_url = f"http://127.0.0.1:{backend.port}"
        self.token = backend.revs_main._LOCAL_SESSION_TOKEN

    async def snap(self, page, filename):
        os.makedirs(SCREENSHOTS_DIR, exist_ok=True)
        out = os.path.join(SCREENSHOTS_DIR, filename)
        await page.screenshot(path=out, full_page=False)
        self.screenshots.append(filename)
        return out

    async def switch_tab(self, page, tab_id):
        if tab_id == "tab-ayarlar":
            await page.locator("#btn-open-settings").click()
        elif tab_id == "tab-ekolayzer":
            await page.locator("#btn-goto-eq").click()
        else:
            await page.locator(f'.nav-item[data-tab="{tab_id}"]').click()
        await page.wait_for_timeout(250)

    async def run_scenario(self, name, coro_fn):
        self.diag.current_scenario = name
        t0 = time.time()
        checks = []
        warnings = []
        bugs = []
        pe_before = len(self.diag.page_errors)
        ce_before = len(self.diag.console_errors)
        http_before = len(self.diag.http_errors)
        try:
            await coro_fn(checks, warnings, bugs)
        except Exception as e:
            bugs.append(f"Beklenmeyen istisna: {type(e).__name__}: {e}")
            traceback.print_exc()

        pe_delta = len(self.diag.page_errors) - pe_before
        ce_delta = len(self.diag.console_errors) - ce_before
        http_delta = len(self.diag.http_errors) - http_before
        if pe_delta > 0:
            bugs.append(f"Bu senaryoda {pe_delta} adet yakalanmamış JS pageerror oluştu.")
        if ce_delta > 0:
            warnings.append(f"Bu senaryoda {ce_delta} adet console.error kaydedildi.")
        if http_delta > 0:
            warnings.append(f"Bu senaryoda {http_delta} adet HTTP 4xx/5xx yanıtı oluştu.")

        status = "FAIL" if (bugs or any(not c["ok"] for c in checks)) else ("WARN" if warnings else "PASS")
        dur = round(time.time() - t0, 2)
        self.results.append({
            "name": name,
            "status": status,
            "duration_s": dur,
            "checks": checks,
            "warnings": warnings,
            "bugs": bugs,
        })
        print(f"  [{status}] {name} ({dur}s) — checks={sum(1 for c in checks if c['ok'])}/{len(checks)}, bugs={len(bugs)}, warnings={len(warnings)}")

    async def run_all(self):
        from playwright.async_api import async_playwright

        if os.path.isdir(SCREENSHOTS_DIR):
            shutil.rmtree(SCREENSHOTS_DIR, ignore_errors=True)
        os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

        async with async_playwright() as p:
            browser = await p.chromium.launch(
                headless=True,
                args=[
                    "--autoplay-policy=no-user-gesture-required",
                    "--mute-audio",
                ],
            )
            context = await browser.new_context(viewport={"width": 1280, "height": 800})
            page = await context.new_page()
            self.diag.attach(page, "index.html")
            await attach_async_pywebview_bridge(page, self.backend)

            # ---- L1: Mock'suz Canlı YouTube API / Scraping ----
            async def l1(checks, warnings, bugs):
                api = self.backend.api
                timings = {}

                # 1. Home feed
                t0 = time.time()
                home_res = await asyncio.to_thread(api.get_youtube_home_feed, 12, True, "all", 0)
                timings["home_feed_s"] = round(time.time() - t0, 2)
                home_entries = (home_res or {}).get("entries") or []
                home_err = str((home_res or {}).get("error") or "")
                checks.append({
                    "label": "get_youtube_home_feed(limit=12, all)",
                    "ok": len(home_entries) >= 4,
                    "detail": f"süre={timings['home_feed_s']}s, kayıt={len(home_entries)}, logged_in={(home_res or {}).get('is_logged_in')}, err='{home_err}'",
                })
                if timings["home_feed_s"] > 20:
                    warnings.append(f"get_youtube_home_feed aşırı yavaş: {timings['home_feed_s']}s (>20s)")

                # 2. Search YouTube ("Me at the zoo") via probe_url
                t0 = time.time()
                srch_res = await asyncio.to_thread(api.probe_url, "Me at the zoo", 10)
                timings["search_youtube_s"] = round(time.time() - t0, 2)
                srch_entries = (srch_res or {}).get("entries") or []
                has_zoo = any("zoo" in str(e.get("title", "")).lower() for e in srch_entries)
                checks.append({
                    "label": "probe_url('Me at the zoo') canlı arama",
                    "ok": len(srch_entries) >= 3 and has_zoo,
                    "detail": f"süre={timings['search_youtube_s']}s, kayıt={len(srch_entries)}, zooEşleşti={has_zoo}, ilk='{srch_entries[0].get('title', '')[:45] if srch_entries else ''}'",
                })
                if timings["search_youtube_s"] > 20:
                    warnings.append(f"probe_url('Me at the zoo') aşırı yavaş: {timings['search_youtube_s']}s (>20s)")

                # 3. Search Channels ("Barış Özcan") + Channel Videos
                t0 = time.time()
                ch_list = await asyncio.to_thread(api.search_youtube_channels, "Barış Özcan")
                timings["search_channels_s"] = round(time.time() - t0, 2)
                ch_list = ch_list if isinstance(ch_list, list) else []
                checks.append({
                    "label": "search_youtube_channels('Barış Özcan')",
                    "ok": len(ch_list) >= 1,
                    "detail": f"süre={timings['search_channels_s']}s, kanal={len(ch_list)}, ilk='{ch_list[0].get('name', '') if ch_list else ''}'",
                })
                if timings["search_channels_s"] > 20:
                    warnings.append(f"search_youtube_channels aşırı yavaş: {timings['search_channels_s']}s (>20s)")

                ch_vids = []
                if ch_list:
                    t0 = time.time()
                    cv_res = await asyncio.to_thread(api.get_channel_videos, ch_list[0], 10, True)
                    timings["channel_videos_s"] = round(time.time() - t0, 2)
                    ch_vids = (cv_res or {}).get("entries") or []
                    checks.append({
                        "label": f"get_channel_videos('{ch_list[0].get('name', '')}')",
                        "ok": len(ch_vids) >= 3,
                        "detail": f"süre={timings['channel_videos_s']}s, video={len(ch_vids)}",
                    })
                    if timings["channel_videos_s"] > 20:
                        warnings.append(f"get_channel_videos aşırı yavaş: {timings['channel_videos_s']}s (>20s)")
                else:
                    checks.append({"label": "get_channel_videos", "ok": False, "detail": "Kanal bulunamadığı için atlandı"})

                # 4. YouTube Music Feed
                t0 = time.time()
                ytm_res = await asyncio.to_thread(api.get_youtube_music_feed, "", "pop", 8, True)
                timings["ytmusic_feed_s"] = round(time.time() - t0, 2)
                ytm_entries = (ytm_res or {}).get("entries") or []
                checks.append({
                    "label": "get_youtube_music_feed(category='pop', limit=8)",
                    "ok": len(ytm_entries) >= 3,
                    "detail": f"süre={timings['ytmusic_feed_s']}s, parça={len(ytm_entries)}, err='{(ytm_res or {}).get('error', '')}'",
                })
                if timings["ytmusic_feed_s"] > 20:
                    warnings.append(f"get_youtube_music_feed aşırı yavaş: {timings['ytmusic_feed_s']}s (>20s)")

                # 5. Kapak URL erişilebilirlik örneklemesi
                sample_thumbs = []
                for lst in (home_entries[:2], srch_entries[:2], ch_vids[:1], ytm_entries[:2]):
                    for item in lst:
                        th = item.get("thumbnail")
                        if th:
                            sample_thumbs.append(th)
                broken_thumbs = []
                for th in sample_thumbs:
                    st = await asyncio.to_thread(check_url_status, th, 6)
                    if not st["ok"]:
                        broken_thumbs.append(f"{th} ({st['status']} {st['error']})")
                checks.append({
                    "label": "Canlı kapak (thumbnail) URL erişilebilirliği",
                    "ok": len(sample_thumbs) > 0 and len(broken_thumbs) == 0,
                    "detail": f"kontrol={len(sample_thumbs)}, kırık={len(broken_thumbs)}",
                })
                if broken_thumbs:
                    warnings.append(f"Kırık kapak URL'leri: {broken_thumbs[:3]}")

                self.metrics["L1_timings"] = timings

            await self.run_scenario("L1_LiveYouTubeDiscovery", l1)

            # Sayfayı aç (L2..L7 gerçek arayüz üzerinden akacak)
            await page.goto(f"{self.base_url}/web/index.html", wait_until="domcontentloaded")
            await page.wait_for_timeout(1200)

            # ---- L2: Gerçek Canlı 1080p+ Dual-Stream İlk Açılış (AV1 Dışlama & 0 Siyah Ekran) + Kalite Değişimi ----
            async def l2(checks, warnings, bugs):
                async def verify_first_open_playback(label_prefix, snap_name):
                    # resolve_stream_media tamamlanıp videoEl.src atandığı andan itibaren 8 sn içinde elle müdahale olmadan kare gelmeli
                    t_click = time.time()
                    t_src_ready = None
                    loaded = False
                    st_snap = {}
                    for _ in range(70):
                        await page.wait_for_timeout(400)
                        st_snap = await page.evaluate("""() => {
                            const v = document.getElementById('cinema-video-player');
                            const a = document.getElementById('global-audio-player');
                            const ov = document.getElementById('cinema-loading-overlay');
                            const tr = (typeof state !== 'undefined' && state.currentTrack) ? state.currentTrack : null;
                            return {
                                hasSrc: Boolean(v && (v.getAttribute('src') || v.currentSrc || window._currentHlsInstance)),
                                readyState: v ? v.readyState : 0,
                                vw: v ? v.videoWidth : 0,
                                vh: v ? v.videoHeight : 0,
                                cur: v ? v.currentTime : 0,
                                paused: v ? v.paused : true,
                                vErr: v && v.error ? v.error.code : null,
                                aSrc: a ? a.src : '',
                                aCur: a ? a.currentTime : 0,
                                aPaused: a ? a.paused : true,
                                aErr: a && a.error ? a.error.code : null,
                                loadingVis: ov ? getComputedStyle(ov).display !== 'none' : false,
                                isDual: typeof state !== 'undefined' ? Boolean(state.isDualStreamHD) : false,
                                vcodec: tr ? (tr.vcodec || '') : '',
                                activeQ: tr ? (tr.active_quality || '') : '',
                                qualities: (tr && Array.isArray(tr.qualities))
                                    ? tr.qualities.map(q => ({ id: q.id, height: q.height, label: q.label, vcodec: q.vcodec || '', needs_audio: Boolean(q.needs_audio) })) : [],
                            };
                        }""")
                        if st_snap["hasSrc"] and t_src_ready is None:
                            t_src_ready = time.time()
                        if st_snap["readyState"] >= 2 and st_snap["vw"] >= 640 and not st_snap["loadingVis"]:
                            loaded = True
                            break
                        if t_src_ready is not None and (time.time() - t_src_ready) > 10.0:
                            break
                    render_after_src_s = round((time.time() - t_src_ready), 2) if t_src_ready else round((time.time() - t_click), 2)
                    total_open_s = round(time.time() - t_click, 2)

                    vcodec_low = str(st_snap.get("vcodec") or "").lower()
                    not_av1 = not (vcodec_low.startswith("av01") or "av01" in vcodec_low or vcodec_low == "av1")
                    checks.append({
                        "label": f"{label_prefix}: Başlangıç akışı AV1 (av01) değil",
                        "ok": bool(st_snap.get("activeQ")) and not_av1,
                        "detail": f"activeQ={st_snap.get('activeQ')}, vcodec='{st_snap.get('vcodec')}', kaliteler={[(q.get('id'), q.get('vcodec')) for q in st_snap.get('qualities', [])]}",
                    })
                    checks.append({
                        "label": f"{label_prefix}: Elle müdahalesiz <=8 sn içinde kare + overlay kapalı",
                        "ok": loaded and render_after_src_s <= 8.0 and st_snap["vw"] >= 640 and st_snap["vh"] >= 360 and (not st_snap["loadingVis"]) and st_snap["vErr"] is None,
                        "detail": f"src->kare={render_after_src_s}s (toplam={total_open_s}s), readyState={st_snap['readyState']}, {st_snap['vw']}x{st_snap['vh']}, loadingVis={st_snap['loadingVis']}, vErr={st_snap['vErr']}",
                    })

                    t_before = st_snap.get("cur", 0)
                    await page.wait_for_timeout(3200)
                    st_after = await page.evaluate("""() => {
                        const v = document.getElementById('cinema-video-player');
                        const a = document.getElementById('global-audio-player');
                        const ov = document.getElementById('cinema-loading-overlay');
                        return {
                            vCur: v ? v.currentTime : 0,
                            vPaused: v ? v.paused : true,
                            aCur: a ? a.currentTime : 0,
                            aPaused: a ? a.paused : true,
                            aErr: a && a.error ? a.error.code : null,
                            loadingVis: ov ? getComputedStyle(ov).display !== 'none' : false,
                            isDual: typeof state !== 'undefined' ? Boolean(state.isDualStreamHD) : false,
                        };
                    }""")
                    delta_t = round(st_after["vCur"] - t_before, 2)
                    checks.append({
                        "label": f"{label_prefix}: 3 sn içinde currentTime >= 1.0 sn ilerledi",
                        "ok": delta_t >= 1.0 and not st_after["loadingVis"],
                        "detail": f"önce={round(t_before,2)}s -> sonra={round(st_after['vCur'],2)}s (delta={delta_t}s, paused={st_after['vPaused']}, loadingVis={st_after['loadingVis']})",
                    })
                    if st_after["isDual"]:
                        sync_diff = round(abs(st_after["vCur"] - st_after["aCur"]), 3)
                        checks.append({
                            "label": f"{label_prefix}: Dual-Stream yardımcı <audio> senkron (|v - a| < 1.0s)",
                            "ok": sync_diff < 1.0 and st_after["aErr"] is None and not st_after["aPaused"],
                            "detail": f"video={round(st_after['vCur'],2)}s, audio={round(st_after['aCur'],2)}s, fark={sync_diff}s, aPaused={st_after['aPaused']}, aErr={st_after['aErr']}",
                        })
                    await self.snap(page, snap_name)
                    return st_snap, total_open_s

                # 1) Big Buck Bunny — İndirici sekmesinden ilk açılış (elle kalite değiştirmeden)
                hd_url = "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
                await self.switch_tab(page, "tab-indirici")
                await page.evaluate("() => { window.__liveToastLog = []; }")
                await page.locator("#input-url").fill(hd_url)
                t0 = time.time()
                await page.locator("#btn-probe").click()
                await page.wait_for_selector("#video-preview-box", state="visible", timeout=25000)
                probe_s = round(time.time() - t0, 2)
                checks.append({"label": "HD YouTube URL (Big Buck Bunny) canlı probe", "ok": True, "detail": f"süre={probe_s}s, başlık='{await page.locator('#preview-title').inner_text()}'"})

                await page.locator("#btn-preview-watch-now").click()
                st_initial, stream_s = await verify_first_open_playback("BigBuckBunny", "L2_youtube_hd_live.png")

                has_1080 = any((q.get("height") or 0) >= 1080 or "1080" in str(q.get("id", "")) for q in st_initial["qualities"])
                checks.append({
                    "label": "BigBuckBunny: Çözümlenen kalitelerde 1080p+ mevcut",
                    "ok": has_1080,
                    "detail": f"süre={stream_s}s, active={st_initial['activeQ']}, dual={st_initial['isDual']}, kaliteler={[q.get('id') for q in st_initial['qualities']]}",
                })

                # Kalite değiştirme (ör. 720p) + Seek
                await page.locator("#cinema-stage").hover()
                await page.wait_for_timeout(200)
                q_btn_vis = await page.locator("#btn-quality-dropdown").is_visible()
                switched_q = False
                target_q_label = ""
                if q_btn_vis:
                    await page.locator("#btn-quality-dropdown").click()
                    await page.wait_for_timeout(250)
                    q_items = page.locator("#menu-quality-popover button")
                    q_cnt = await q_items.count()
                    for idx in range(q_cnt):
                        txt = (await q_items.nth(idx).inner_text()).strip()
                        if "720" in txt:
                            target_q_label = txt
                            await q_items.nth(idx).click()
                            switched_q = True
                            break
                    if not switched_q and q_cnt >= 2:
                        target_q_label = (await q_items.nth(1).inner_text()).strip()
                        await q_items.nth(1).click()
                        switched_q = True

                if switched_q:
                    await page.wait_for_timeout(3500)
                    # Seek ileri sar (%35)
                    await page.locator("#cinema-stage").hover()
                    await page.locator("#cinema-seek-slider").evaluate(
                        "el => { el.value = '35'; el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true})); }"
                    )
                    await page.wait_for_timeout(2500)

                post_sw = await page.evaluate("""() => {
                    const v = document.getElementById('cinema-video-player');
                    const toasts = (window.__liveToastLog || []).map(x => x.text);
                    const hasFailToast = toasts.some(t => t.toLowerCase().includes('stream yüklenemedi') || t.toLowerCase().includes('oynatılamadı'));
                    return {
                        readyState: v ? v.readyState : 0,
                        vw: v ? v.videoWidth : 0,
                        vh: v ? v.videoHeight : 0,
                        cur: v ? v.currentTime : 0,
                        paused: v ? v.paused : true,
                        hasFailToast,
                        toasts: toasts.slice(-6),
                    };
                }""")
                checks.append({
                    "label": f"Kalite değişimi ('{target_q_label}') + ileri sarma sonrası kesintisiz oynatma",
                    "ok": switched_q and post_sw["readyState"] >= 2 and post_sw["vw"] > 0 and (not post_sw["hasFailToast"]),
                    "detail": str(post_sw),
                })
                await self.snap(page, "L2_youtube_after_switch_seek.png")

                # 2) Gerçek AV1/VP9/AVC1 barındıran 4K YouTube videosunu (#tab-anasayfa / İndirici ilk açılışla, elle kalite değiştirmeden) test et
                av1_rich_url = "https://www.youtube.com/watch?v=LXb3EKWsInQ"
                await self.switch_tab(page, "tab-anasayfa")
                await page.wait_for_timeout(400)
                await page.evaluate("""() => {
                    if (typeof resetVideoPlayerHard === 'function') resetVideoPlayerHard();
                    const v = document.getElementById('cinema-video-player');
                    if (v) { v.removeAttribute('src'); try { v.load(); } catch(e) {} }
                    if (typeof state !== 'undefined') state.currentTrack = null;
                    window.__liveToastLog = [];
                }""")
                await self.switch_tab(page, "tab-indirici")
                await page.locator("#input-url").fill(av1_rich_url)
                await page.locator("#btn-probe").click()
                await page.wait_for_selector("#video-preview-box", state="visible", timeout=25000)
                await page.locator("#btn-preview-watch-now").click()
                st_av1_vid, av1_open_s = await verify_first_open_playback("AV1Rich4KVideo", "L2_youtube_av1rich_first_open.png")

                self.metrics["L2_stream"] = {
                    "probe_s": probe_s,
                    "stream_s": stream_s,
                    "initial": st_initial,
                    "post_switch": post_sw,
                    "av1_rich_first_open": st_av1_vid,
                    "av1_rich_open_s": av1_open_s,
                }

            await self.run_scenario("L2_LiveYouTubeStreamAndQualitySwitch", l2)

            # ---- L3: Gerçek İndirme, Mbps Göstergesi & Yarıda İptal ----
            async def l3(checks, warnings, bugs):
                short_url = "https://www.youtube.com/watch?v=jNQXAC9IVRw"  # Me at the zoo (19 sn)
                large_url = "https://www.youtube.com/watch?v=aqz-KE-bpKQ"  # Big Buck Bunny (10 dk)

                # Önce mevcut kuyruğu temizle
                with self.backend.api._queue_lock:
                    self.backend.api._download_queue.clear()
                    self.backend.api._is_queue_running = False

                # --- TEST A: Gerçek kısa video indirme ---
                await self.switch_tab(page, "tab-indirici")
                await page.locator("#input-url").fill(short_url)
                await page.locator("#select-format").select_option("MP4_720")
                await page.locator("#select-tag").select_option("İzlemelik")
                await page.locator("#btn-probe").click()
                await page.wait_for_selector("#video-preview-box", state="visible", timeout=25000)

                t_dl_a = time.time()
                await page.locator("#btn-preview-download-now").click()
                await page.wait_for_timeout(400)
                await self.switch_tab(page, "tab-kuyruk")

                seen_progress = False
                seen_mbps = False
                seen_ansi = False
                dl_a_done = False
                dl_a_status_hist = []

                for _ in range(300):  # max 60s (200ms örnekleme — hızlı 4sn indirmede Mbps rozetini yakalar)
                    await page.wait_for_timeout(200)
                    q_snap = await page.evaluate("""() => {
                        return Array.from(document.querySelectorAll('#queue-list .queue-card')).map(c => ({
                            id: c.dataset.taskId,
                            status: (c.querySelector('.queue-status-span') || {}).textContent || '',
                            speed: (c.querySelector('.queue-speed-span') || {}).textContent || '',
                        }));
                    }""")
                    for item in q_snap:
                        txt = f"{item['status']} | {item['speed']}"
                        if ANSI_RE.search(txt):
                            seen_ansi = True
                        if "Mbps" in item["speed"]:
                            seen_mbps = True
                        if any(p in item["status"] for p in ("%", "İndiriliyor", "Birleştir")):
                            seen_progress = True
                        if "Tamamlandı" in item["status"]:
                            dl_a_done = True
                        if "Hata" in item["status"]:
                            dl_a_status_hist.append(txt)
                    if dl_a_done or dl_a_status_hist:
                        break

                dl_a_s = round(time.time() - t_dl_a, 2)
                izl_dir = os.path.join(self.backend.temp_lib, "İzlemelik")
                dl_mp4s = []
                for root_d, _, files_d in os.walk(izl_dir):
                    for fn in files_d:
                        if fn.lower().endswith((".mp4", ".mkv", ".webm")) and "Local_Race_Video" not in fn:
                            dl_mp4s.append(os.path.join(root_d, fn))
                dl_size = os.path.getsize(dl_mp4s[0]) if dl_mp4s else 0
                dl_thumbs = []
                for root_d, _, files_d in os.walk(izl_dir):
                    for fn in files_d:
                        if fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
                            dl_thumbs.append(os.path.join(root_d, fn))
                checks.append({
                    "label": "Test A: Kısa video 60sn içinde indi (>50 KB) + progress/Mbps/0 ANSI",
                    "ok": dl_a_done and dl_size > 50 * 1024 and (not seen_ansi),
                    "detail": f"süre={dl_a_s}s, done={dl_a_done}, dosya={os.path.relpath(dl_mp4s[0], izl_dir) if dl_mp4s else 'YOK'} ({dl_size} B), kapak={len(dl_thumbs)}, progress={seen_progress}, mbps={seen_mbps}, ansiSızdı={seen_ansi}, hata={dl_a_status_hist[:2]}",
                })
                if dl_a_done and not seen_mbps:
                    warnings.append("Test A: İndirme çok hızlı bittiği veya hız metni boş kaldığı için Mbps rozeti örneklenemedi.")

                # Kütüphane yenile ve indirilen videoyu Sinema'da aç
                if dl_mp4s:
                    dl_base = os.path.splitext(os.path.basename(dl_mp4s[0]))[0]
                    await self.switch_tab(page, "tab-kutuphane")
                    await page.locator("#btn-refresh-lib").click()
                    await page.wait_for_timeout(700)
                    await page.locator('.filter-pill[data-filter="video"]').click()
                    await page.wait_for_timeout(300)
                    card = page.locator("#library-container .media-card").filter(has_text=dl_base[:14]).first
                    in_lib = (await card.count()) > 0
                    played_ok = False
                    if in_lib:
                        await card.locator(".media-thumb-box").first.click()
                        for _ in range(16):
                            await page.wait_for_timeout(300)
                            rs = await page.evaluate("() => { const v = document.getElementById('cinema-video-player'); return v ? {rs: v.readyState, w: v.videoWidth} : {rs:0, w:0}; }")
                            if rs["rs"] >= 2 and rs["w"] > 0:
                                played_ok = True
                                break
                    checks.append({
                        "label": "Test A: İndirilen video Kütüphane'de görünüp Sinema'da oynatıldı",
                        "ok": in_lib and played_ok,
                        "detail": f"kütüphanede={in_lib}, sinemadaOynadı={played_ok}",
                    })

                # --- TEST B: Gerçek MP3_192 indirme ---
                await self.switch_tab(page, "tab-indirici")
                await page.locator("#input-url").fill(short_url)
                await page.locator("#select-format").select_option("MP3_192")
                await page.locator("#select-tag").select_option("Müzik")
                await page.locator("#btn-probe").click()
                await page.wait_for_selector("#video-preview-box", state="visible", timeout=25000)
                t_dl_b = time.time()
                await page.locator("#btn-preview-download-now").click()
                await page.wait_for_timeout(300)
                await self.switch_tab(page, "tab-kuyruk")

                mp3_done = False
                for _ in range(120):
                    await page.wait_for_timeout(500)
                    q_list = self.backend.api.get_queue()
                    mp3_task = next((t for t in q_list if t.get("format") == "MP3_192"), None)
                    if mp3_task and mp3_task.get("status") in ("Tamamlandı", "Tamamlandi"):
                        mp3_done = True
                        break
                    if mp3_task and mp3_task.get("status") == "Hata":
                        break
                dl_b_s = round(time.time() - t_dl_b, 2)
                muz_dir = os.path.join(self.backend.temp_lib, "Müzik")
                dl_mp3s = [
                    os.path.join(muz_dir, f) for f in os.listdir(muz_dir)
                    if f.lower().endswith(".mp3") and "Local_Race_Track" not in f
                ]
                mp3_sz = os.path.getsize(dl_mp3s[0]) if dl_mp3s else 0
                await self.switch_tab(page, "tab-muzik")
                await page.wait_for_timeout(600)
                music_rows = await page.locator("#music-tracks-list .track-row, #music-tracks-list > div").count()
                checks.append({
                    "label": "Test B: MP3_192 indirme tamamlandı ve Müzik Çalar'da listelendi",
                    "ok": mp3_done and mp3_sz > 20 * 1024 and music_rows >= 2,
                    "detail": f"süre={dl_b_s}s, done={mp3_done}, boyut={mp3_sz} B, müzikSatır={music_rows}",
                })

                # --- TEST C: Büyük 1080p indirmeyi 3.5 sn sonra iptal et & yetim süreç kontrolü ---
                await self.switch_tab(page, "tab-kuyruk")
                await page.locator("#btn-clear-completed").click()
                await page.wait_for_timeout(300)

                dl_c_res = await asyncio.to_thread(
                    self.backend.api.download_single, large_url, "MP4_1080", "İzlemelik", "", True
                )
                dl_c_id = (dl_c_res or {}).get("id", "")
                await page.wait_for_timeout(3500)
                await self.snap(page, "L3_queue_before_cancel.png")

                # Kuyruktaki Sil / İptal butonuna tıkla
                cancel_btn = page.locator(f'.queue-card[data-task-id="{dl_c_id}"] .queue-actions button[title="Sil"], .queue-card[data-task-id="{dl_c_id}"] .queue-actions button[title="Listeden Kaldır"]').first
                clicked_cancel = False
                if await cancel_btn.count() > 0:
                    await cancel_btn.click()
                    clicked_cancel = True
                else:
                    await asyncio.to_thread(self.backend.api.control_task, "remove", dl_c_id)
                    clicked_cancel = True

                await page.wait_for_timeout(5200)
                still_in_q = any(t.get("id") == dl_c_id for t in self.backend.api.get_queue())
                orphan_procs = self.backend.live_subprocess_count()
                checks.append({
                    "label": "Test C: 1080p yarıda iptal edildi & 5sn sonra 0 yetim yt-dlp/ffmpeg süreci",
                    "ok": clicked_cancel and (not still_in_q) and orphan_procs == 0,
                    "detail": f"tıklandı={clicked_cancel}, kuyruktaKaldı={still_in_q}, aktifAltSüreç={orphan_procs}",
                })
                if orphan_procs > 0:
                    bugs.append(f"Yetim alt süreç sızıntısı: İptalden 5 sn sonra _ACTIVE_SUBPROCESSES içinde {orphan_procs} çalışan süreç kaldı!")
                    self.backend.kill_active_subprocesses()

            await self.run_scenario("L3_LiveDownloadMergeAndCancel", l3)

            # ---- L4: Canlı DiziSol Probe + Gerçek hls.js + Altyazı/Dublaj ----
            async def l4(checks, warnings, bugs):
                api = self.backend.api
                film_candidates = ["https://dizisol.com/izle/film/logan-wolverine-5n0r"]
                series_candidates = ["https://dizisol.com/dizi/dexter-resurrection"]
                live_films, live_series = await asyncio.to_thread(discover_live_dizisol_urls)
                film_candidates.extend([u for u in live_films if u not in film_candidates])
                series_candidates.extend([u for u in live_series if u not in series_candidates])

                probed_film = None
                used_film_url = ""
                for u in film_candidates[:3]:
                    t0 = time.time()
                    res = await asyncio.to_thread(api.probe_url, u, 10)
                    dt = round(time.time() - t0, 2)
                    if res and (res.get("stream_url") or res.get("entries") or res.get("available_audio")):
                        probed_film = res
                        used_film_url = u
                        self.metrics["L4_film_probe_s"] = dt
                        break

                probed_series = None
                used_series_url = ""
                for u in series_candidates[:3]:
                    t0 = time.time()
                    res = await asyncio.to_thread(api.probe_url, u, 10)
                    dt = round(time.time() - t0, 2)
                    if res and (res.get("entries") or res.get("stream_url") or res.get("available_audio")):
                        probed_series = res
                        used_series_url = u
                        self.metrics["L4_series_probe_s"] = dt
                        break

                # Film veya bölüm seçimi
                target_play_url = used_film_url
                target_probe = probed_film
                if not target_probe and probed_series:
                    if probed_series.get("type") == "playlist" and probed_series.get("entries"):
                        first_ep_url = probed_series["entries"][0].get("url")
                        if first_ep_url:
                            target_play_url = first_ep_url
                            target_probe = await asyncio.to_thread(api.probe_url, first_ep_url, 10)
                    else:
                        target_play_url = used_series_url
                        target_probe = probed_series

                checks.append({
                    "label": "Canlı DiziSol film/dizi probe_url başarılı",
                    "ok": bool(target_probe),
                    "detail": f"filmUrl='{used_film_url}', diziUrl='{used_series_url}', başlık='{(target_probe or {}).get('title', '')[:50]}'",
                })

                if not target_probe:
                    bugs.append("DiziSol canlı probe_url hiçbir güncel film/dizi linkini çözümleyemedi (anti-bot/403/yapı değişikliği olabilir).")
                    return

                # Kapak URL 200 OK, available_audio (sub/dub) & altyazı kontrolü
                thumb_u = target_probe.get("thumbnail") or ""
                thumb_st = await asyncio.to_thread(check_url_status, thumb_u, 8) if thumb_u else {"ok": False, "status": 0, "error": "Boş"}
                av_audio = target_probe.get("available_audio") or {}
                sub_avail = bool((av_audio.get("sub") or {}).get("available"))
                dub_avail = bool((av_audio.get("dub") or {}).get("available"))
                subs_dict = target_probe.get("subtitles") or {}
                checks.append({
                    "label": "DiziSol kapak (200 OK), available_audio (sub/dub) ve altyazı",
                    "ok": thumb_st["ok"] and (sub_avail or dub_avail),
                    "detail": f"thumb={thumb_st['status']} ({thumb_u[:60]}), sub={sub_avail}, dub={dub_avail}, subtitles={list(subs_dict.keys())}",
                })
                if not thumb_st["ok"]:
                    warnings.append(f"DiziSol kapak URL erişilemedi: {thumb_u} ({thumb_st})")

                # Arayüzden DiziSol önizleme kartını aç ve HLS oynatmayı doğrula
                await self.switch_tab(page, "tab-indirici")
                await page.evaluate("() => { window.__liveToastLog = []; }")
                await page.locator("#input-url").fill(target_play_url)
                await page.locator("#btn-probe").click()
                await page.wait_for_selector("#video-preview-box", state="visible", timeout=25000)
                await page.wait_for_timeout(400)

                diz_opts_vis = await page.locator("#dizisol-preview-options").is_visible()
                checks.append({"label": "Arayüzde #dizisol-preview-options görünür", "ok": diz_opts_vis, "detail": f"visible={diz_opts_vis}"})

                # Önce Altyazılı (sub) veya mevcut kanalı seçip İzle'ye bas
                if sub_avail and not await page.locator("#radio-dizisol-sub").is_disabled():
                    await page.locator("#lbl-dizisol-audio-sub").click()
                    await page.wait_for_timeout(150)

                await page.locator("#btn-preview-watch-now").click()
                hls_loaded = False
                for _ in range(60):  # max 30s
                    await page.wait_for_timeout(500)
                    vst = await page.evaluate("""() => {
                        const v = document.getElementById('cinema-video-player');
                        return {
                            rs: v ? v.readyState : 0,
                            vw: v ? v.videoWidth : 0,
                            vh: v ? v.videoHeight : 0,
                            cur: v ? v.currentTime : 0,
                            err: v && v.error ? v.error.code : null,
                        };
                    }""")
                    if vst["rs"] >= 2 and vst["vw"] > 0:
                        hls_loaded = True
                        break

                t_hls_0 = await page.evaluate("() => (document.getElementById('cinema-video-player') || {}).currentTime || 0")
                await page.wait_for_timeout(3200)
                hls_after = await page.evaluate("""() => {
                    const v = document.getElementById('cinema-video-player');
                    const a = document.getElementById('global-audio-player');
                    const idle = document.getElementById('cinema-idle-overlay');
                    const toasts = (window.__liveToastLog || []).map(x => x.text);
                    const hasFail = toasts.some(t => t.toLowerCase().includes('stream yüklenemedi') || t.toLowerCase().includes('oynatılamadı'));
                    return {
                        rs: v ? v.readyState : 0,
                        vw: v ? v.videoWidth : 0,
                        vh: v ? v.videoHeight : 0,
                        cur: v ? v.currentTime : 0,
                        vDur: v ? v.duration : 0,
                        paused: v ? v.paused : true,
                        err: v && v.error ? v.error.code : null,
                        aPaused: a ? a.paused : true,
                        aCur: a ? a.currentTime : 0,
                        aDur: a ? a.duration : 0,
                        idleOverlayVis: idle ? getComputedStyle(idle).display !== 'none' : false,
                        trackType: (typeof state !== 'undefined' && state.currentTrack) ? (state.currentTrack.type || 'UNDEFINED') : 'NONE',
                        hasFail,
                        toasts: toasts.slice(-5),
                    };
                }""")
                hls_adv = round(hls_after["cur"] - t_hls_0, 2)
                checks.append({
                    "label": "DiziSol hls.js canlı oynatma (Altyazılı: videoEl readyState>=2, vw>0, 3sn ilerleme)",
                    "ok": hls_loaded and hls_adv >= 1.0 and (not hls_after["hasFail"]) and (not hls_after["idleOverlayVis"]),
                    "detail": f"trackType={hls_after['trackType']}, videoCur={round(hls_after['cur'],2)}s/{round(hls_after['vDur'] or 0,1)}s (delta={hls_adv}s), audioCur={round(hls_after['aCur'],2)}s/{round(hls_after['aDur'] or 0,1)}s (aPaused={hls_after['aPaused']}), idleOverlay={hls_after['idleOverlayVis']}, failToast={hls_after['hasFail']}",
                })
                if hls_after["trackType"] == "UNDEFINED" or (not hls_after["aPaused"] and hls_adv == 0):
                    bugs.append(
                        f"KRİTİK DİZİSOL OYNATMA HATASI: resolve_stream_media() DiziSol dönüşünde 'type: \"video\"' alanı eksik! "
                        f"Bu yüzden DiziSol filmi <video> yerine görünmez <audio> öğesinde ses-only oynatılıyor "
                        f"(audio={round(hls_after['aCur'],1)}s/{round(hls_after['aDur'] or 0,1)}s, video donuk delta={hls_adv}s, idleOverlay={hls_after['idleOverlayVis']})."
                    )
                await self.snap(page, "L4_dizisol_hls_sub.png")

                # Dublaj da varsa ikinci geçişi test et
                if dub_avail:
                    await self.switch_tab(page, "tab-indirici")
                    await page.wait_for_timeout(250)
                    if not await page.locator("#radio-dizisol-dub").is_disabled():
                        await page.evaluate("() => { window.__liveToastLog = []; }")
                        await page.locator("#lbl-dizisol-audio-dub").click()
                        await page.wait_for_timeout(150)
                        await page.locator("#btn-preview-watch-now").click()
                        await page.wait_for_timeout(3500)
                        dub_t0 = await page.evaluate("() => (document.getElementById('cinema-video-player') || {}).currentTime || 0")
                        await page.wait_for_timeout(3000)
                        dub_st = await page.evaluate("""() => {
                            const v = document.getElementById('cinema-video-player');
                            const a = document.getElementById('global-audio-player');
                            return {
                                rs: v ? v.readyState : 0,
                                vw: v ? v.videoWidth : 0,
                                vCur: v ? v.currentTime : 0,
                                aCur: a ? a.currentTime : 0,
                                aPaused: a ? a.paused : true,
                                trackType: (typeof state !== 'undefined' && state.currentTrack) ? (state.currentTrack.type || 'UNDEFINED') : 'NONE',
                                failToast: (window.__liveToastLog || []).some(x => x.text.toLowerCase().includes('stream yüklenemedi')),
                            };
                        }""")
                        dub_adv = round(dub_st["vCur"] - dub_t0, 2)
                        checks.append({
                            "label": "DiziSol Dublaj (dub) kanal seçimi ve hls.js video oynatma",
                            "ok": dub_st["trackType"] == "video" and dub_st["rs"] >= 2 and dub_st["vw"] > 0 and dub_adv >= 1.0 and (not dub_st["failToast"]),
                            "detail": f"trackType={dub_st['trackType']}, videoDelta={dub_adv}s, audioCur={round(dub_st['aCur'],2)}s (aPaused={dub_st['aPaused']}), failToast={dub_st['failToast']}",
                        })
                        await self.snap(page, "L4_dizisol_hls_dub.png")

            await self.run_scenario("L4_LiveDizisolProbeAndHLSPlayback", l4)

            # ---- L5: Hayalet Ses & Sabırsız Kullanıcı Stres Testi ----
            async def l5(checks, warnings, bugs):
                pe_start = len(self.diag.page_errors)
                # 1. Canlı YouTube akış 1 başlat (tam yüklenmeden 600ms bekle!)
                await page.evaluate("""() => {
                    if (typeof playStreamDirect === 'function') {
                        playStreamDirect('https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'video', 'Race Stream 1', 'Blender', '');
                    }
                }""")
                await page.wait_for_timeout(600)

                # 2. 600ms sonra ikinci canlı YouTube akışına geç!
                await page.evaluate("""() => {
                    if (typeof playStreamDirect === 'function') {
                        playStreamDirect('https://www.youtube.com/watch?v=jNQXAC9IVRw', 'video', 'Race Stream 2', 'jawed', '');
                    }
                }""")
                await page.wait_for_timeout(600)

                # 3. 600ms sonra yerel MP3 başlat!
                await self.switch_tab(page, "tab-muzik")
                await page.wait_for_timeout(200)
                mp3_row = page.locator("#music-tracks-list .track-row, #music-tracks-list > div").filter(has_text="Local_Race_Track").first
                if await mp3_row.count() > 0:
                    await mp3_row.click()
                await page.wait_for_timeout(1000)

                # 4. 1 sn sonra yerel MP4 videoya geç!
                await self.switch_tab(page, "tab-kutuphane")
                await page.locator('.filter-pill[data-filter="video"]').click()
                await page.wait_for_timeout(250)
                mp4_card = page.locator("#library-container .media-card").filter(has_text="Local_Race_Video").first
                if await mp4_card.count() > 0:
                    await mp4_card.locator(".media-thumb-box").first.click()

                # 5. Geç kalan arka plan resolve_stream_media dönüşlerinin hayalet ses / kaçırma yapıp yapmadığını 4 sn gözlemle!
                await page.wait_for_timeout(4000)
                media_audit = await page.evaluate("""() => {
                    const els = Array.from(document.querySelectorAll('video, audio')).map(el => ({
                        tag: el.tagName.toLowerCase(),
                        id: el.id || '',
                        paused: el.paused,
                        ended: el.ended,
                        muted: el.muted,
                        readyState: el.readyState,
                        currentTime: Math.round((el.currentTime || 0) * 100) / 100,
                        src: (el.currentSrc || el.src || ''),
                    }));
                    const playing = els.filter(e => !e.paused && !e.ended && e.src);
                    const curTitle = (document.getElementById('cinema-video-title') || {}).textContent || '';
                    return { els, playingCount: playing.length, playing, curTitle };
                }""")
                new_pe = self.diag.page_errors[pe_start:]
                abort_errs = [e for e in new_pe if "AbortError" in e["message"] or "NotAllowedError" in e["message"]]

                no_ghost = media_audit["playingCount"] <= 1
                final_is_local = ("Local_Race_Video" in media_audit["curTitle"]) and all(
                    "Local_Race_Video" in p["src"] for p in media_audit["playing"]
                )
                checks.append({
                    "label": "Hayalet ses yok (aynı anda en fazla 1 aktif video/audio)",
                    "ok": no_ghost,
                    "detail": f"aktifÇalan={media_audit['playingCount']}, detay={media_audit['playing']}",
                })
                checks.append({
                    "label": "Geç dönen YouTube akışı son seçilen yerel MP4'ü ezmedi (yarış koruması)",
                    "ok": final_is_local and media_audit["playingCount"] == 1,
                    "detail": f"başlık='{media_audit['curTitle']}', çalan={[p['src'] for p in media_audit['playing']]}",
                })
                checks.append({
                    "label": "Yakalanmamış AbortError / NotAllowedError pageerror yok",
                    "ok": len(abort_errs) == 0,
                    "detail": f"hata={abort_errs}",
                })
                if not final_is_local:
                    bugs.append(f"Yarış durumu (race condition): Önceden başlatılan canlı YouTube akışı geç dönerek son seçilen Local_Race_Video.mp4 oynatımını ezdi veya durdurdu! ({media_audit})")
                await self.snap(page, "L5_race_final_state.png")

            await self.run_scenario("L5_GhostAudioAndImpatientUserRace", l5)

            # ---- L6: Hover Menü Kaybolma & 10 sn Stabilite + Popout Sync ----
            async def l6(checks, warnings, bugs):
                # Yerel 15sn videoyu oynatarak temiz başlangıç yap
                await self.switch_tab(page, "tab-kutuphane")
                await page.locator('.filter-pill[data-filter="video"]').click()
                await page.wait_for_timeout(200)
                mp4_card = page.locator("#library-container .media-card").filter(has_text="Local_Race_Video").first
                if await mp4_card.count() > 0:
                    await mp4_card.locator(".media-thumb-box").first.click()
                await page.wait_for_timeout(800)

                # Fareyi stage üzerine getir -> kontroller görünür olmalı
                stage_box = await page.locator("#cinema-stage").bounding_box()
                await page.mouse.move(stage_box["x"] + stage_box["width"] * 0.5, stage_box["y"] + stage_box["height"] * 0.5)
                await page.wait_for_timeout(250)
                ctrl_vis = await page.evaluate("() => document.getElementById('cinema-overlay-controls').classList.contains('visible')")

                # Ratio & Speed popover'larını aç, menü öğesi üzerinde 2.5 sn bekle -> erken kapanmamalı!
                hover_results = {}
                for btn_sel, menu_sel in [("#btn-ratio-dropdown", "#menu-ratio-popover"), ("#btn-speed-dropdown", "#menu-speed-popover")]:
                    await page.locator(btn_sel).click()
                    await page.wait_for_timeout(200)
                    first_opt = page.locator(f"{menu_sel} button").first
                    opt_box = await first_opt.bounding_box()
                    if opt_box:
                        await page.mouse.move(opt_box["x"] + opt_box["width"] / 2, opt_box["y"] + opt_box["height"] / 2)
                    await page.wait_for_timeout(2600)
                    still_open = await page.evaluate(f"() => document.querySelector('{menu_sel}').classList.contains('open')")
                    ctrl_still_vis = await page.evaluate("() => document.getElementById('cinema-overlay-controls').classList.contains('visible')")
                    if still_open:
                        await first_opt.click()
                        await page.wait_for_timeout(150)
                    hover_results[btn_sel] = {"still_open_2_5s": still_open, "ctrl_still_vis": ctrl_still_vis}

                checks.append({
                    "label": "Hover menüleri (#btn-ratio-dropdown / #btn-speed-dropdown) 2.5sn beklemede kaybolmadı",
                    "ok": ctrl_vis and all(v["still_open_2_5s"] and v["ctrl_still_vis"] for v in hover_results.values()),
                    "detail": f"ctrlVis={ctrl_vis}, menüler={hover_results}",
                })

                # 10 sn stabilite döngüsü: play/pause, fwd10, rew10, mute/unmute, CC aç/kapa
                t_start_loop = time.time()
                await page.locator("#cinema-btn-play").click()  # pause
                await page.wait_for_timeout(300)
                await page.locator("#cinema-btn-play").click()  # play
                await page.wait_for_timeout(1500)
                await page.locator("#cinema-btn-fwd10").click()
                await page.wait_for_timeout(1000)
                await page.locator("#cinema-btn-rew10").click()
                await page.wait_for_timeout(1500)
                await page.locator("#cinema-btn-mute").click()
                await page.wait_for_timeout(500)
                await page.locator("#cinema-btn-mute").click()
                await page.wait_for_timeout(500)
                await page.locator("#btn-toggle-subtitles").click()
                await page.wait_for_timeout(500)
                await page.locator("#btn-toggle-subtitles").click()

                # Kalan süreyi 10 saniyeye tamamla ve donma olmadığını doğrula
                t_chk_a = await page.evaluate("() => document.getElementById('cinema-video-player').currentTime")
                rem = max(2.0, 10.0 - (time.time() - t_start_loop))
                await page.wait_for_timeout(int(rem * 1000))
                t_chk_b = await page.evaluate("() => { const v = document.getElementById('cinema-video-player'); return { cur: v.currentTime, paused: v.paused, err: v.error ? v.error.code : null }; }")

                # /api/player_state canlı HTTP doğrulaması + popout.html senkronu
                ps_url = f"{self.base_url}/api/player_state?token={urllib.parse.quote(self.token)}"
                ps_data = await asyncio.to_thread(lambda: json.loads(urllib.request.urlopen(ps_url, timeout=5).read().decode("utf-8")))
                pop_page = await context.new_page()
                await pop_page.set_viewport_size({"width": 640, "height": 360})
                self.diag.attach(pop_page, "popout.html")
                await attach_async_pywebview_bridge(pop_page, self.backend)
                await pop_page.goto(f"{self.base_url}/web/popout.html?token={self.token}", wait_until="domcontentloaded")
                await pop_page.wait_for_timeout(700)
                pop_title = await pop_page.evaluate("() => (document.getElementById('popout-title') || document.querySelector('.top-title') || {}).textContent || ''")
                await pop_page.close()

                checks.append({
                    "label": "10 sn oynatma stabilitesi + kontroller + /api/player_state & popout.html senkronu",
                    "ok": (t_chk_b["cur"] > t_chk_a or not t_chk_b["paused"]) and t_chk_b["err"] is None and isinstance(ps_data, dict),
                    "detail": f"tA={round(t_chk_a,2)}s -> tB={round(t_chk_b['cur'],2)}s, err={t_chk_b['err']}, apiTrack={(ps_data.get('track') or {}).get('name', '')}, popTitle='{pop_title.strip()[:35]}'",
                })
                await self.snap(page, "L6_cinema_hover_stability.png")

            await self.run_scenario("L6_CinemaHoverMenusAndStability", l6)

            # ---- L7: Bozuk Link & Çökme Dayanıklılığı ----
            async def l7(checks, warnings, bugs):
                await self.switch_tab(page, "tab-indirici")
                bad_inputs = [
                    ("Geçersiz YouTube ID", "https://youtube.com/watch?v=INVALID0000"),
                    ("Olmayan DiziSol sayfası", "https://dizisol.com/olmayan-sayfa-99999"),
                    ("Rastgele anlamsız metin", "zxqwy_nonexistent_gibberish_99887766"),
                ]
                for lbl, inp in bad_inputs:
                    # Arka plandaki video bitip otomatik sonraki videoya geçerek aktif sekmeyi kaçırdı mı kontrol et!
                    if not await page.locator("#input-url").is_visible():
                        bugs.append(
                            f"Sekme kaçırma (auto-next tab hijack) UX hatası: '{lbl}' testinde #tab-indirici açıkken arka planda biten video "
                            f"playNext() -> switchTab('tab-sinema') tetikleyip kullanıcıyı #tab-indirici sekmesinden kopardı!"
                        )
                        await self.switch_tab(page, "tab-indirici")
                    await page.evaluate("() => { window.__liveToastLog = []; }")
                    await page.locator("#input-url").fill(inp)
                    t0 = time.time()
                    await page.locator("#btn-probe").click()
                    # Butonun kilitlenmeyip tekrar aktif olmasını bekle (max 25s)
                    unlocked = False
                    for _ in range(50):
                        await page.wait_for_timeout(500)
                        if not await page.locator("#btn-probe").is_disabled():
                            unlocked = True
                            break
                    dt = round(time.time() - t0, 2)
                    loading_stuck = await page.evaluate("() => { const el = document.getElementById('cinema-loading-overlay'); return el ? getComputedStyle(el).display !== 'none' : false; }")
                    toasts = await page.evaluate("() => (window.__liveToastLog || []).map(x => x.text)")
                    checks.append({
                        "label": f"Bozuk girdi dayanıklılığı: {lbl}",
                        "ok": unlocked and (not loading_stuck),
                        "detail": f"süre={dt}s, butonAçıldı={unlocked}, spinnerTakılı={loading_stuck}, sonToast='{toasts[-1] if toasts else ''}'",
                    })
                    if not unlocked:
                        bugs.append(f"'{lbl}' sorgusunda #btn-probe 25sn içinde serbest kalmadı (süre={dt}s, UI kilitli kaldı).")

                # Ayrıca doğrudan bozuk URL ile canlı akış dene -> #cinema-loading-overlay takılı kalmamalı!
                await page.evaluate("""() => {
                    window.__liveToastLog = [];
                    if (typeof playStreamDirect === 'function') {
                        playStreamDirect('https://youtube.com/watch?v=INVALID0000', 'video', 'Bozuk Video', 'Test', '');
                    }
                }""")
                spinner_cleared = False
                for _ in range(45):
                    await page.wait_for_timeout(500)
                    vis = await page.evaluate("() => { const el = document.getElementById('cinema-loading-overlay'); return el ? getComputedStyle(el).display !== 'none' : false; }")
                    if not vis:
                        spinner_cleared = True
                        break
                err_toasts = await page.evaluate("() => (window.__liveToastLog || []).map(x => x.text)")
                checks.append({
                    "label": "Bozuk canlı akış URL'si -> #cinema-loading-overlay kilitlenmeden kapandı",
                    "ok": spinner_cleared,
                    "detail": f"spinnerKapandı={spinner_cleared}, toasts={err_toasts[-3:]}",
                })
                await self.snap(page, "L7_error_resilience.png")

            await self.run_scenario("L7_ErrorResilience", l7)

            await browser.close()

    # ========================================================================
    # 5. CANLI İŞKENCE RAPORU YAZIMI (e2e_reports/live_stress_report.md)
    # ========================================================================
    def write_report(self):
        os.makedirs(REPORTS_DIR, exist_ok=True)
        passed = sum(1 for r in self.results if r["status"] == "PASS")
        warned = sum(1 for r in self.results if r["status"] == "WARN")
        failed = sum(1 for r in self.results if r["status"] == "FAIL")

        lines = [
            "# Revs Media Studio v5.0 — Mock'suz Canlı İşkence & Stres Test Raporu",
            "",
            f"- **Tarih:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
            f"- **Özet:** {len(self.results)} senaryo — `{passed}` GEÇTİ, `{warned}` UYARI, `{failed}` KALDI",
            f"- **Mod:** %100 GERÇEK (Mock yok: canlı YouTube, canlı DiziSol, gerçek `yt-dlp`, `ffmpeg`, `hls.js`, `/yt_stream`)",
            f"- **İzolasyon:** `%TEMP%` altında geçici kütüphane/ayarlar (gerçek `Revs_Vi_Library` & AppData dokunulmadı)",
            "",
            "---",
            "",
            "## 1. Senaryo Özeti",
            "",
            "| Senaryo | Durum | Süre | Kontroller | Hata | Uyarı |",
            "| :--- | :---: | :---: | :---: | :---: | :---: |",
        ]
        for r in self.results:
            ic = {"PASS": "✅ GEÇTİ", "WARN": "⚠️ UYARI", "FAIL": "❌ KALDI"}[r["status"]]
            ok_c = sum(1 for c in r["checks"] if c["ok"])
            lines.append(f"| `{r['name']}` | {ic} | {r['duration_s']}s | {ok_c}/{len(r['checks'])} | {len(r['bugs'])} | {len(r['warnings'])} |")

        lines.extend(["", "---", "", "## 2. Senaryo Detayları & Gerçek Ölçümler", ""])
        for r in self.results:
            ic = {"PASS": "✅ GEÇTİ", "WARN": "⚠️ UYARI", "FAIL": "❌ KALDI"}[r["status"]]
            lines.append(f"### {ic} `{r['name']}` ({r['duration_s']}s)")
            for c in r["checks"]:
                lines.append(f"- {'✅' if c['ok'] else '❌'} **{c['label']}** — `{c['detail']}`")
            for w in r["warnings"]:
                lines.append(f"- ⚠️ **Uyarı:** {w}")
            for b in r["bugs"]:
                lines.append(f"- 🚨 **Hata:** {b}")
            lines.append("")

        lines.extend(["---", "", "## 3. Yakalanan Canlı JS / Console / Ağ / Proxy / AppApi Hataları", ""])
        lines.append(f"- **`pageerror`:** {len(self.diag.page_errors)}")
        for e in self.diag.page_errors:
            lines.append(f"  - `[{e['scenario']}] ({e['page']})` {e['message']}")
        lines.append(f"- **`console.error`:** {len(self.diag.console_errors)}")
        for e in self.diag.console_errors[:25]:
            lines.append(f"  - `[{e['scenario']}] ({e['page']})` {e['text'][:220]}")
        lines.append(f"- **`requestfailed`:** {len(self.diag.request_failed)}")
        for e in self.diag.request_failed[:25]:
            lines.append(f"  - `[{e['scenario']}] ({e['page']})` {e['method']} `{e['url']}` — {e['failure']}")
        lines.append(f"- **HTTP 4xx/5xx Yanıtları:** {len(self.diag.http_errors)}")
        for e in self.diag.http_errors[:25]:
            lines.append(f"  - `[{e['scenario']}] ({e['page']})` HTTP `{e['status']}` — `{e['url']}`")
        lines.append(f"- **Python `AppApi` İstisnaları:** {len(self.backend.api_errors)}")
        for e in self.backend.api_errors[:20]:
            lines.append(f"  - `{e['method']}` — {e['error']}")

        lines.extend(["", "---", "", "## 4. Kaydedilen Canlı Ekran Görüntüleri (`e2e_reports/live_screenshots/`)", ""])
        for s in self.screenshots:
            lines.append(f"- `e2e_reports/live_screenshots/{s}`")

        with open(REPORT_PATH, "w", encoding="utf-8") as f:
            f.write("\n".join(lines) + "\n")
        return REPORT_PATH


async def async_main():
    print("=" * 76)
    print("Revs Media Studio v5.0 — Mock'suz Canlı İşkence & Stres Test Paketi")
    print("=" * 76)
    backend = IsolatedLiveBackend()
    try:
        backend.start()
        print(f"[INFO] İzole kütüphane: {backend.temp_lib}")
        print(f"[INFO] Canlı yerel sunucu: http://127.0.0.1:{backend.port}")
        runner = LiveStressRunner(backend)
        await runner.run_all()
        rpt = runner.write_report()
        passed = sum(1 for r in runner.results if r["status"] == "PASS")
        warned = sum(1 for r in runner.results if r["status"] == "WARN")
        failed = sum(1 for r in runner.results if r["status"] == "FAIL")
        print("=" * 76)
        print(f"TAMAMLANDI: {passed} GEÇTİ, {warned} UYARI, {failed} KALDI (toplam {len(runner.results)})")
        print(f"Rapor: {rpt}")
        print("=" * 76)
        return 0 if failed == 0 else 1
    finally:
        backend.stop()
        print("[INFO] Geçici klasör ve tüm alt süreçler temizlendi.")


if __name__ == "__main__":
    sys.exit(asyncio.run(async_main()))
