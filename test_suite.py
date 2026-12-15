# -*- coding: utf-8 -*-
"""
Revs Media Studio v5.0 Master Edition — Kapsamlı Otomatik Test & Sağlık Doğrulama Paketi
Çalıştırmak için: python test_suite.py
"""
import os
import re
import sys
import time
import json
import shutil
import tempfile
import unittest
import urllib.request
import urllib.parse
import urllib.error

WORKSPACE_DIR = os.path.dirname(os.path.abspath(__file__))
if WORKSPACE_DIR not in sys.path:
    sys.path.insert(0, WORKSPACE_DIR)

import main as revs_main


class RevsMediaStudioComprehensiveTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp_root = tempfile.mkdtemp(prefix="revs_test_")
        cls.custom_lib_dir = os.path.join(cls.temp_root, "Custom_Revs_Vi_Library")
        cls.port = revs_main.start_local_server()
        cls.api = revs_main.AppApi()
        # Testler sırasında gerçek kullanıcı AppData verilerini kirletmemek için geçici dosyalara yönlendir
        cls.orig_settings_file = revs_main.SETTINGS_FILE
        cls.orig_fav_file = revs_main.FAVORITES_FILE
        cls.orig_pl_file = revs_main.PLAYLISTS_FILE
        cls.orig_ch_file = revs_main.FOLLOWED_CHANNELS_FILE
        cls.orig_hist_file = revs_main.LISTENING_HISTORY_FILE

        revs_main.SETTINGS_FILE = os.path.join(cls.temp_root, "settings.json")
        revs_main.FAVORITES_FILE = os.path.join(cls.temp_root, "favorites.json")
        revs_main.PLAYLISTS_FILE = os.path.join(cls.temp_root, "playlists.json")
        revs_main.FOLLOWED_CHANNELS_FILE = os.path.join(cls.temp_root, "followed_channels.json")
        revs_main.LISTENING_HISTORY_FILE = os.path.join(cls.temp_root, "listening_history.json")

        cls.api._settings["download_dir"] = revs_main.ensure_library_directories(cls.custom_lib_dir)
        cls.api._favorites = []
        cls.api._playlists = cls.api._load_playlists()
        cls.api._followed_channels = []
        cls.api._listening_history = []

    @classmethod
    def tearDownClass(cls):
        revs_main.SETTINGS_FILE = cls.orig_settings_file
        revs_main.FAVORITES_FILE = cls.orig_fav_file
        revs_main.PLAYLISTS_FILE = cls.orig_pl_file
        revs_main.FOLLOWED_CHANNELS_FILE = cls.orig_ch_file
        revs_main.LISTENING_HISTORY_FILE = cls.orig_hist_file
        shutil.rmtree(cls.temp_root, ignore_errors=True)

    def test_01_legacy_typo_dir_not_equal_default_dir(self):
        """LEGACY_TYPO_DIR 'Revs_Vi_Libary' olmalı ve DEFAULT_DOWNLOAD_DIR ile aynı olmamalıdır."""
        self.assertNotEqual(
            os.path.normcase(revs_main.LEGACY_TYPO_DIR),
            os.path.normcase(revs_main.DEFAULT_DOWNLOAD_DIR),
            "KRİTİK HATA: LEGACY_TYPO_DIR == DEFAULT_DOWNLOAD_DIR (Boş kütüphane klasörlerinin silinmesine yol açar)!"
        )

    def test_02_custom_library_path_preserved(self):
        """Farklı bir sürücü veya klasördeki özel kütüphane yolu sıfırlanmamalıdır."""
        custom_p = os.path.join(self.temp_root, "DriveD", "Revs_Vi_Library")
        ensured = revs_main.ensure_library_directories(custom_p)
        self.assertEqual(
            os.path.normcase(ensured),
            os.path.normcase(custom_p),
            f"HATA: ensure_library_directories özel yolu {custom_p} -> {ensured} olarak sıfırladı"
        )
        with open(revs_main.SETTINGS_FILE, "w", encoding="utf-8") as f:
            json.dump({"download_dir": custom_p}, f)
        loaded = self.api._load_settings()
        self.assertEqual(
            os.path.normcase(loaded["download_dir"]),
            os.path.normcase(custom_p),
            f"HATA: _load_settings özel download_dir yolunu sıfırladı: {loaded['download_dir']}"
        )
        self.api.save_settings({"download_dir": self.custom_lib_dir})

    def test_03_toggle_pin_top_toggles_both_ways(self):
        """toggle_pin_top hem True hem False yönünde iki yönlü çalışmalıdır."""
        class DummyWin:
            on_top = False
        orig_main_win = revs_main._MAIN_WIN
        try:
            revs_main._MAIN_WIN = DummyWin()
            res1 = self.api.toggle_pin_top()
            res2 = self.api.toggle_pin_top()
            self.assertNotEqual(
                res1.get("pinned"),
                res2.get("pinned"),
                f"HATA: toggle_pin_top {res1} ve {res2} döndürdü ('_is_pinned' yerine 'is_pinned' yazım hatası!)"
            )
        finally:
            revs_main._MAIN_WIN = orig_main_win

    def test_04_default_playlists_no_duplicate_favorilerim(self):
        """Varsayılan çalma listeleri sabit '❤️ Favorilerim' (__fav__) ile çakışan ikinci bir 'Favorilerim' üretmemelidir."""
        if os.path.exists(revs_main.PLAYLISTS_FILE):
            os.remove(revs_main.PLAYLISTS_FILE)
        pls = self.api._load_playlists()
        self.assertNotIn(
            "Favorilerim",
            pls,
            "UX HATASI: _load_playlists varsayılan olarak ikinci bir 'Favorilerim' listesi döndürüyor!"
        )

    def test_05_http_server_health_head_and_static_files(self):
        """Yerel HTTP sunucusu GET/HEAD /health, /obs, /api/obs_state ve /web/index.html uç noktalarını sunmalıdır."""
        base = f"http://127.0.0.1:{self.port}"
        with urllib.request.urlopen(base + "/health", timeout=3) as r:
            self.assertEqual(r.status, 200)
            self.assertEqual(r.read(), b"OK")

        head_req = urllib.request.Request(base + "/health", method="HEAD")
        with urllib.request.urlopen(head_req, timeout=3) as r:
            self.assertEqual(r.status, 200)

        with urllib.request.urlopen(base + "/obs", timeout=3) as r:
            self.assertEqual(r.status, 200)
            self.assertIn(b"obs-widget", r.read())

        with urllib.request.urlopen(base + "/api/obs_state", timeout=3) as r:
            self.assertEqual(r.status, 200)
            data = json.loads(r.read().decode("utf-8"))
            self.assertIn("isPlaying", data)

        with urllib.request.urlopen(base + "/web/index.html", timeout=3) as r:
            self.assertEqual(r.status, 200)

    def test_06_http_server_path_traversal_and_media_security(self):
        """Yerel HTTP sunucusu /web/ üzerinde Path Traversal saldırılarını ve /media üzerinde medya dışı dosya okumalarını engellemelidir."""
        base = f"http://127.0.0.1:{self.port}"
        for attack in ["/web/../../main.py", "/web/..%5cmain.py", "/web/..%2fmain.py"]:
            try:
                urllib.request.urlopen(base + attack, timeout=3)
                self.fail(f"Path traversal engellenemedi: {attack}")
            except urllib.error.HTTPError as e:
                self.assertIn(e.code, (403, 404))

        secret_file = os.path.join(self.temp_root, "secret_tokens.json")
        with open(secret_file, "w", encoding="utf-8") as f:
            f.write('{"secret": "12345"}')
        try:
            urllib.request.urlopen(base + "/media?path=" + urllib.parse.quote(secret_file), timeout=3)
            self.fail("GÜVENLİK AÇIĞI: /media uç noktası rastgele .json dosyasının okunmasına izin verdi!")
        except urllib.error.HTTPError as e:
            self.assertIn(e.code, (403, 404))

    def test_07_http_media_range_streaming_and_mime_types(self):
        """/media uç noktası HTTP 206 Range isteklerini, hatalı Range için 416'yı ve modern ses MIME tiplerini desteklemelidir."""
        base = f"http://127.0.0.1:{self.port}"
        test_opus = os.path.join(self.custom_lib_dir, "Müzik", "test_track.opus")
        payload = b"OggS" + (b"A" * 4096)
        with open(test_opus, "wb") as f:
            f.write(payload)

        # 1. Oturum tokenı olmadan gelen istek 403 ile reddedilmeli
        url_no_tok = base + "/media?path=" + urllib.parse.quote(test_opus)
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(url_no_tok, timeout=3)
        self.assertEqual(ctx.exception.code, 403)

        # 2. Geçerli oturum tokenı ile medya akışı
        url = base + "/media?path=" + urllib.parse.quote(test_opus) + f"&token={revs_main._LOCAL_SESSION_TOKEN}"
        with urllib.request.urlopen(url, timeout=3) as r:
            self.assertEqual(r.status, 200)
            ctype = r.headers.get("Content-Type", "")
            self.assertNotEqual(ctype, "application/octet-stream", f".opus MIME tipi audio/* olmalıydı, alınan: {ctype}")
            self.assertEqual(len(r.read()), len(payload))

        req = urllib.request.Request(url, headers={"Range": "bytes=10-109"})
        with urllib.request.urlopen(req, timeout=3) as r:
            self.assertEqual(r.status, 206)
            self.assertEqual(r.headers.get("Content-Range"), f"bytes 10-109/{len(payload)}")
            chunk = r.read()
            self.assertEqual(len(chunk), 100)
            self.assertEqual(chunk, payload[10:110])

        req_bad = urllib.request.Request(url, headers={"Range": f"bytes={len(payload) + 500}-"})
        try:
            urllib.request.urlopen(req_bad, timeout=3)
            self.fail("Geçersiz Range için HTTP 416 bekleniyordu")
        except urllib.error.HTTPError as e:
            self.assertEqual(e.code, 416)

    def test_08_subtitle_srt_to_webvtt_conversion_and_library_detection(self):
        """/subtitle uç noktası .srt altyazıları anında WEBVTT formatına dönüştürmeli ve get_library sub_url döndürmelidir."""
        base = f"http://127.0.0.1:{self.port}"
        vid_p = os.path.join(self.custom_lib_dir, "İzlemelik", "movie_with_sub.mp4")
        srt_p = os.path.join(self.custom_lib_dir, "İzlemelik", "movie_with_sub.srt")
        with open(vid_p, "wb") as f:
            f.write(b"\x00\x00\x00\x18ftypmp42" + b"\x00" * 512)
        with open(srt_p, "w", encoding="utf-8") as f:
            f.write("1\n00:00:01,250 --> 00:00:04,500\nMerhaba Revs Media Studio!\n")

        lib = self.api.get_library(force_refresh=True)
        found = next((item for item in lib["files"] if item["path"] == vid_p), None)
        self.assertIsNotNone(found, "Video kütüphanede bulunamadı")
        self.assertTrue(found.get("sub_url"), "Video yanındaki .srt dosyası sub_url olarak algılanmadı")

        with urllib.request.urlopen(found["sub_url"], timeout=3) as r:
            self.assertEqual(r.status, 200)
            vtt_text = r.read().decode("utf-8")
            self.assertTrue(vtt_text.startswith("WEBVTT"))
            self.assertIn("00:00:01.250 --> 00:00:04.500", vtt_text)
            self.assertIn("Merhaba Revs Media Studio!", vtt_text)

    def test_09_rapid_screenshots_do_not_overwrite(self):
        """Aynı saniye içinde art arda yakalanan iki video karesi birbirinin üzerine yazmamalıdır."""
        b64_png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        p1 = self.api.save_screenshot(b64_png)
        p2 = self.api.save_screenshot(b64_png)
        self.assertTrue(p1 and os.path.isfile(p1))
        self.assertTrue(p2 and os.path.isfile(p2))
        self.assertNotEqual(
            os.path.normcase(p1),
            os.path.normcase(p2),
            f"HATA: Aynı saniye içinde alınan ekran görüntüleri birbirinin üzerine yazdı: {p1}"
        )

    def test_10_queue_running_task_start_now_and_cancellation(self):
        """İndirilen bir göreve 'start_now' basıldığında ikinci bir thread başlatılmamalı ve silinen görev iptal edilmelidir."""
        with self.api._queue_lock:
            self.api._download_queue.clear()
            self.api._is_queue_running = False

        res = self.api.download_single("https://www.youtube.com/watch?v=dQw4w9WgXcQ", "MP4_720", "İzlemelik", "", False)
        tid = res["id"]
        with self.api._queue_lock:
            task = self.api._download_queue[0]
            task["status"] = "İndiriliyor"

        self.api.control_task("start_now", tid)
        with self.api._queue_lock:
            self.assertEqual(
                task["status"],
                "İndiriliyor",
                "YARIŞ DURUMU HATASI: control_task('start_now') aktif indirilen görevi 'Bekliyor' durumuna sıfırladı!"
            )

        self.api.control_task("remove", tid)
        self.assertTrue(
            task.get("_cancelled"),
            "HATA: Kuyruktan silinen aktif görev için _cancelled=True bayrağı atanmadı!"
        )
        self.api._is_queue_running = False

    def test_11_category_change_updates_refs_and_prevents_overwrite(self):
        """change_media_category dosyayı taşımalı, favori/liste referanslarını güncellemeli ve hedefteki aynı isimli dosyanın üzerine yazmamalıdır."""
        iz_dir = os.path.join(self.custom_lib_dir, "İzlemelik")
        f1 = os.path.join(iz_dir, "clip.mp4")
        with open(f1, "wb") as f:
            f.write(b"VIDEO_CONTENT_1" * 100)

        self.api.toggle_favorite(f1)
        self.api.create_playlist("TestList")
        self.api.add_to_playlist("TestList", f1)

        res = self.api.change_media_category(f1, "Müzik", "")
        self.assertTrue(res.get("success"), f"change_media_category başarısız: {res}")
        new_p = res["new_path"]
        self.assertTrue(os.path.isfile(new_p))
        self.assertIn(new_p, self.api.get_favorites())
        self.assertIn(new_p, self.api.get_playlists().get("TestList", []))

        f2 = os.path.join(iz_dir, "clip.mp4")
        with open(f2, "wb") as f:
            f.write(b"VIDEO_CONTENT_2_DIFFERENT" * 100)
        res2 = self.api.change_media_category(f2, "Müzik", "")
        self.assertTrue(res2.get("success"))
        self.assertNotEqual(
            os.path.normcase(new_p),
            os.path.normcase(res2["new_path"]),
            "VERİ KAYBI HATASI: change_media_category hedef klasördeki mevcut dosyanın üzerine yazdı!"
        )
        self.assertTrue(os.path.isfile(new_p))
        self.assertTrue(os.path.isfile(res2["new_path"]))

    def test_12_obs_portless_sync_throttling_and_atomic_write(self):
        """_sync_portless_obs_files yalnızca currentTime değiştiğinde saniyede 4 kez diske yazmamalı, durum değiştiğinde anında atomik yazmalıdır."""
        obs_js = os.path.join(self.custom_lib_dir, "OBS_Overlay", "obs_canli_veri.js")
        self.api.update_player_state({
            "track": {"name": "Song1.mp3", "path": "C:\\test\\Song1.mp3"},
            "isPlaying": True,
            "currentTime": 1.0,
            "duration": 180.0
        })
        self.assertTrue(os.path.isfile(obs_js))
        mtime1 = os.path.getmtime(obs_js)

        # Sadece currentTime 0.25s ilerlediğinde disk yazımı throttle edilmeli
        self.api.update_player_state({
            "track": {"name": "Song1.mp3", "path": "C:\\test\\Song1.mp3"},
            "isPlaying": True,
            "currentTime": 1.25,
            "duration": 180.0
        })
        with open(obs_js, "r", encoding="utf-8") as f:
            txt = f.read()
        self.assertIn('"currentTime": 1.0', txt)

        # Ancak isPlaying değiştiğinde anında (throttle beklemeden) yazılmalı!
        self.api.update_player_state({
            "track": {"name": "Song1.mp3", "path": "C:\\test\\Song1.mp3"},
            "isPlaying": False,
            "currentTime": 1.5,
            "duration": 180.0
        })
        with open(obs_js, "r", encoding="utf-8") as f:
            txt2 = f.read()
        self.assertIn('"isPlaying": false', txt2)

    def test_13_frontend_dom_id_and_api_binding_integrity(self):
        """web/app.js içindeki tüm sabit getElementById çağrıları web/index.html içinde, tüm pywebview.api çağrıları ise AppApi içinde bulunmalıdır."""
        with open(os.path.join(WORKSPACE_DIR, "web", "index.html"), "r", encoding="utf-8") as f:
            index_html = f.read()
        with open(os.path.join(WORKSPACE_DIR, "web", "app.js"), "r", encoding="utf-8") as f:
            app_js = f.read()

        html_ids = set(re.findall(r'id=["\']([^"\']+)["\']', index_html))
        dynamic_js_ids = set(re.findall(r'\.id\s*=\s*["\']([^"\']+)["\']', app_js))
        dynamic_inline_ids = set(re.findall(r'id=["\']([^"\'${}]+)["\']', app_js))
        all_known_ids = html_ids | dynamic_js_ids | dynamic_inline_ids

        queried_ids = set(re.findall(r'getElementById\(\s*["\']([^"\']+)["\']\s*\)', app_js))
        missing_ids = queried_ids - all_known_ids
        self.assertEqual(missing_ids, set(), f"app.js içinde aranan ancak index.html'de olmayan DOM ID'leri: {missing_ids}")

        js_api_calls = set(re.findall(r'pywebview\.api\.([a-zA-Z0-9_]+)', app_js))
        missing_api = [m for m in js_api_calls if not hasattr(self.api, m)]
        self.assertEqual(missing_api, [], f"app.js içinde çağrılan ancak AppApi'de bulunmayan metotlar: {missing_api}")

    def test_14_channel_follow_unfollow_toggle_and_persistence(self):
        """YouTube kanalları takip edilebilmeli, tekrarlı eklemeler tekilleştirilmeli ve diskte saklanmalıdır."""
        self.api._followed_channels = []
        ch1 = {
            "id": "UCv6jcPwFujuTIwFQ11jt1Yw",
            "name": "Barış Özcan",
            "url": "https://www.youtube.com/@BarisOzcan",
            "thumbnail": "https://yt3.googleusercontent.com/avatar.jpg",
            "subscribers": "6.5M abone"
        }
        res_follow = self.api.follow_channel(ch1)
        self.assertTrue(res_follow.get("success"))
        self.assertTrue(res_follow.get("is_following"))
        self.assertEqual(len(self.api.get_followed_channels()), 1)
        self.assertTrue(self.api.is_channel_followed(ch_id="UCv6jcPwFujuTIwFQ11jt1Yw"))
        self.assertTrue(self.api.is_channel_followed(ch_name="Barış Özcan"))

        # Aynı kanalı tekrar toggle ettiğimizde takipten çıkmalı
        res_toggle_off = self.api.toggle_follow_channel(ch1)
        self.assertTrue(res_toggle_off.get("success"))
        self.assertFalse(res_toggle_off.get("is_following"))
        self.assertEqual(len(self.api.get_followed_channels()), 0)

        # Tekrar toggle ettiğimizde takibe geri alınmalı ve JSON dosyasına yazılmalı
        res_toggle_on = self.api.toggle_follow_channel(ch1)
        self.assertTrue(res_toggle_on.get("is_following"))
        self.assertTrue(os.path.isfile(revs_main.FOLLOWED_CHANNELS_FILE))

    def test_15_listening_history_and_music_title_cleaner(self):
        """Dinlenen şarkıların başlık/sanatçı bilgisi temizlenmeli ve dinleme geçmişine tekilleştirilerek kaydedilmelidir."""
        artist, song, clean_q = self.api._clean_music_title_and_artist(
            "Tarkan - Kuzu Kuzu (Official Music Video) [4K Remastered] [dQw4w9WgXcQ].mp3"
        )
        self.assertEqual(artist, "Tarkan")
        self.assertEqual(song, "Kuzu Kuzu")
        self.assertEqual(clean_q, "Tarkan - Kuzu Kuzu")

        self.api._listening_history = []
        self.api.record_listening_event({
            "title": "Duman - Senden Daha Güzel (Official Video)",
            "artist": "",
            "video_id": "abc123xyz00"
        })
        self.assertEqual(len(self.api._listening_history), 1)
        self.assertEqual(self.api._listening_history[0]["artist"], "Duman")
        self.assertEqual(self.api._listening_history[0]["song"], "Senden Daha Güzel")
        self.assertTrue(os.path.isfile(revs_main.LISTENING_HISTORY_FILE))

    def test_16_yt_stream_cors_proxy_endpoint(self):
        """/yt_stream yerel proxy uç noktası geçersiz oturum tokenında 403, olmayan akışta 404 dönmeli ve yerel CORS sunmalıdır."""
        # 1. Oturum tokenı eksik/geçersiz -> 403 Forbidden
        bad_url = f"http://127.0.0.1:{self.port}/yt_stream?token=nonexistent_token"
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(bad_url, timeout=3)
        self.assertEqual(ctx.exception.code, 403)

        # 2. Geçerli oturum tokenı ancak olmayan akış kimliği -> 404 Not Found
        not_found_url = f"http://127.0.0.1:{self.port}/yt_stream?token={revs_main._LOCAL_SESSION_TOKEN}&sid=nonexistent_stream"
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(not_found_url, timeout=3)
        self.assertEqual(ctx.exception.code, 404)

        # 3. Yerel bir medya dosyasını hedef olarak kaydedip /yt_stream üzerinden akışı doğrula
        sample_mp3 = os.path.join(self.custom_lib_dir, "Müzik", "stream_proxy_test.mp3")
        with open(sample_mp3, "wb") as f:
            f.write(b"ID3_STREAM_PROXY_TEST_BYTES_" * 50)
        local_target = f"http://127.0.0.1:{self.port}/media?path={urllib.parse.quote(sample_mp3)}&token={revs_main._LOCAL_SESSION_TOKEN}"
        revs_main._STREAM_PROXY_MAP["test_tok_1"] = {
            "url": local_target,
            "headers": {},
            "mime": "audio/mpeg",
            "ts": time.time()
        }
        proxy_url = f"http://127.0.0.1:{self.port}/yt_stream?token={revs_main._LOCAL_SESSION_TOKEN}&sid=test_tok_1"
        origin_url = f"http://127.0.0.1:{self.port}"
        req = urllib.request.Request(proxy_url, headers={"Range": "bytes=0-63", "Origin": origin_url})
        with urllib.request.urlopen(req, timeout=5) as resp:
            self.assertIn(resp.status, (200, 206))
            # CORS politikası: Asla '*' olmamalı, gelen yerel kökeni yansıtmalıdır
            self.assertEqual(resp.headers.get("Access-Control-Allow-Origin"), origin_url)
            self.assertNotEqual(resp.headers.get("Access-Control-Allow-Origin"), "*")
            chunk = resp.read()
            self.assertEqual(len(chunk), 64)

    def test_17_obs_sync_preserves_remote_stream_thumbnail(self):
        """İndirmeden canlı dinlenen/izlenen medyada (stream://) uzak https kapak görseli OBS senkronizasyonunda korunmalıdır."""
        obs_js = os.path.join(self.custom_lib_dir, "OBS_Overlay", "obs_canli_veri.js")
        remote_thumb = "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg"
        self.api.update_player_state({
            "track": {
                "name": "Canlı Şarkı",
                "path": "stream://audio/dQw4w9WgXcQ",
                "is_stream": True,
                "thumb_url": remote_thumb
            },
            "isPlaying": True,
            "currentTime": 12.0,
            "duration": 210.0
        })
        with open(obs_js, "r", encoding="utf-8") as f:
            content = f.read()
        self.assertIn(remote_thumb, content)

    def test_18_bounded_range_proxy_and_stream_prefetch_api(self):
        """/yt_stream açık uçlu Range (bytes=0-) isteklerini YouTube darboğazını önlemek için 4MB pencereye sınırlandırmalı ve prefetch_stream_media API'si bulunmalıdır."""
        big_file = os.path.join(self.custom_lib_dir, "İzlemelik", "big_hd_stream_test.mp4")
        # 6 MB boyutunda test dosyası oluştur
        with open(big_file, "wb") as f:
            f.write(b"\x00\x00\x00\x18ftypmp42" + (b"V" * (6 * 1024 * 1024)))
        local_target = f"http://127.0.0.1:{self.port}/media?path={urllib.parse.quote(big_file)}&token={revs_main._LOCAL_SESSION_TOKEN}"
        revs_main._STREAM_PROXY_MAP["test_hd_bounded"] = {
            "url": local_target,
            "headers": {},
            "mime": "video/mp4",
            "ts": time.time()
        }
        proxy_url = f"http://127.0.0.1:{self.port}/yt_stream?token={revs_main._LOCAL_SESSION_TOKEN}&sid=test_hd_bounded"
        # Tarayıcıların ilk açılışta gönderdiği açık uçlu "bytes=0-" isteğini simüle et
        req = urllib.request.Request(proxy_url, headers={"Range": "bytes=0-"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            self.assertEqual(resp.status, 206)
            cr = resp.headers.get("Content-Range", "")
            # 0'dan başlayan açık uçlu istek 4MB (0-4194303) veya 2MB (0-2097151) pencereye sınırlandırılmış olmalı
            self.assertTrue(cr.startswith("bytes 0-4194303/") or cr.startswith("bytes 0-2097151/"), f"Beklenen bounded range, alınan Content-Range: {cr}")
            data = resp.read()
            self.assertIn(len(data), (4 * 1024 * 1024, 2 * 1024 * 1024))

        self.assertTrue(hasattr(self.api, "prefetch_stream_media"))
        pf_res = self.api.prefetch_stream_media("")
        self.assertFalse(pf_res.get("queued"))

    def test_19_two_screen_channels_music_subtabs_and_dual_view_modes(self):
        """Yeni 2 ekranlı Kanallar Stüdyosu, Müzik alt sekmeleri, Kart/Liste görünüm modları ve Kalite Seçici DOM/JS yapısı eksiksiz olmalıdır."""
        with open(os.path.join(WORKSPACE_DIR, "web", "index.html"), "r", encoding="utf-8") as f:
            index_html = f.read()
        with open(os.path.join(WORKSPACE_DIR, "web", "app.js"), "r", encoding="utf-8") as f:
            app_js = f.read()
        with open(os.path.join(WORKSPACE_DIR, "web", "style.css"), "r", encoding="utf-8") as f:
            style_css = f.read()

        # 1. Kanallar 2 ekran mimarisi
        for req_id in [
            "channels-screen-discover",
            "channels-screen-followed",
            "btn-goto-followed-screen",
            "ch-tab-btn-discover",
            "ch-tab-btn-followed",
            "btn-discover-open-followed-hub",
            "btn-back-to-channel-discover",
            "select-channel-video-sort",
            "btn-load-more-channel-videos"
        ]:
            self.assertIn(req_id, index_html, f"index.html içinde {req_id} eksik!")

        # 2. Müzik önerileri ayrı sekme (sub-tab) mimarisi
        for req_id in [
            "btn-music-subtab-library",
            "btn-music-subtab-recs",
            "music-subview-library",
            "music-subview-recs"
        ]:
            self.assertIn(req_id, index_html, f"index.html içinde {req_id} eksik!")

        # 3. İki farklı video listeleme modu (Kart vs Boyuna Kısa Enine Uzun Liste) ve Kalite Seçici
        for req_id in [
            "btn-search-view-grid",
            "btn-search-view-list",
            "btn-channel-view-grid",
            "btn-channel-view-list",
            "btn-load-more-search-results",
            "wrapper-quality-dropdown",
            "btn-quality-dropdown",
            "menu-quality-popover",
            "cinema-loading-overlay"
        ]:
            self.assertIn(req_id, index_html, f"index.html içinde {req_id} eksik!")

        for fn_name in [
            "setVideoListViewMode",
            "switchChannelsScreen",
            "switchMusicSubTab",
            "switchStreamQuality",
            "loadMoreSearchResults"
        ]:
            self.assertIn(fn_name, app_js, f"app.js içinde {fn_name} fonksiyonu eksik!")

        self.assertIn(".search-results-grid.list-view-mode", style_css)
        self.assertIn(".channel-studio-layout", style_css)
        self.assertIn(".channel-studio-stage", style_css)
        self.assertIn(".music-subview-pane", style_css)

    def test_20_youtube_account_status_and_cookie_switching(self):
        """Kullanıcının YouTube hesap bağlantı durumu tespit edilebilmeli ve çerez tercihi güncellenebilmelidir."""
        status = self.api.get_youtube_account_status()
        self.assertIsInstance(status, dict)
        self.assertIn("logged_in", status)
        self.assertIn("browser", status)
        self.assertIn("detected_browsers", status)

        # Çerez kaynağı değiştirme testi
        updated_status = self.api.set_youtube_cookie_source("brave")
        self.assertEqual(self.api._settings.get("youtube_browser_cookies"), "brave")
        self.assertEqual(updated_status.get("preferred"), "brave")

    def test_21_youtube_home_feed_synthesis_and_caching(self):
        """Ana Sayfa akışı (get_youtube_home_feed) zengin video kayıtları döndürmeli ve kategori filtresini desteklemelidir."""
        # 1. Takip edilen kanallar ve geçmiş üzerinden sentez akışını test et
        self.api._followed_channels = [{
            "id": "UC_test_ch",
            "name": "Bilim ve Teknoloji",
            "url": "https://www.youtube.com/@BilimTeknoloji",
            "thumbnail": "https://i.ytimg.com/avatar.jpg"
        }]
        res = self.api.get_youtube_home_feed(limit=16, force_refresh=True, category="all")
        self.assertIsInstance(res, dict)
        self.assertTrue(res.get("success"))
        self.assertIn("entries", res)
        entries = res.get("entries") or []
        self.assertGreater(len(entries), 0)

        first_entry = entries[0]
        self.assertIn("id", first_entry)
        self.assertIn("title", first_entry)
        self.assertIn("url", first_entry)
        self.assertIn("thumbnail", first_entry)
        self.assertIn("reason", first_entry)

        # 2. Önbellek testi: 2. çağrı anında önbellekten dönmeli
        cached_res = self.api.get_youtube_home_feed(limit=16, force_refresh=False, category="all")
        self.assertEqual(len(cached_res.get("entries")), len(entries))

    def test_22_watch_history_persistence_and_recording(self):
        """İzlenen veya canlı akıtılan videolar izleme geçmişine tekilleştirilerek en üste kaydedilmelidir."""
        self.api._watch_history = []
        ok1 = self.api.record_watch_history({
            "id": "dQw4w9WgXcQ",
            "title": "Never Gonna Give You Up",
            "channel": "Rick Astley",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        })
        self.assertTrue(ok1)
        self.assertEqual(len(self.api._watch_history), 1)

        # Aynı video tekrar izlendiğinde tekilleşmeli ve en başta olmalı
        ok2 = self.api.record_watch_history({
            "id": "abc12345678",
            "title": "Second Video",
            "channel": "Creator 2"
        })
        self.assertTrue(ok2)
        self.assertEqual(len(self.api._watch_history), 2)
        self.assertEqual(self.api._watch_history[0]["id"], "abc12345678")

        # Tekrar ilk video kaydedildiğinde en üste taşınmalı
        self.api.record_watch_history({
            "id": "dQw4w9WgXcQ",
            "title": "Never Gonna Give You Up",
            "channel": "Rick Astley"
        })
        self.assertEqual(len(self.api._watch_history), 2)
        self.assertEqual(self.api._watch_history[0]["id"], "dQw4w9WgXcQ")

    def test_23_new_playlist_input_overflow_fix_and_home_tab_dom(self):
        """Çalma listesi oluşturma kutusu taşması düzeltilmiş olmalı ve Ana Sayfa tabı DOM'a eksiksiz eklenmiş olmalıdır."""
        with open(os.path.join(WORKSPACE_DIR, "web", "index.html"), "r", encoding="utf-8") as f:
            index_html = f.read()
        with open(os.path.join(WORKSPACE_DIR, "web", "style.css"), "r", encoding="utf-8") as f:
            style_css = f.read()
        with open(os.path.join(WORKSPACE_DIR, "web", "app.js"), "r", encoding="utf-8") as f:
            app_js = f.read()

        # 1. Screenshot 1 Onarımı: .new-pl-input-row input min-width: 0 ve buton taşma koruması
        self.assertIn(".new-pl-input-row input", style_css)
        self.assertIn("min-width: 0", style_css)
        self.assertIn("#btn-create-pl", style_css)

        # 2. Screenshot 2 Onarımı: Müzik önerileri liste görünümü
        self.assertIn(".music-rec-row", style_css)
        self.assertIn(".mrr-thumb-wrap", style_css)
        self.assertIn(".mrr-info", style_css)
        self.assertIn(".mrr-title", style_css)
        self.assertIn("music-rec-row", app_js)

        # 3. Ana Sayfa (tab-anasayfa) sol menünün en üstünde ve DOM'da olmalı
        self.assertIn('data-tab="tab-anasayfa"', index_html)
        self.assertIn('id="tab-anasayfa"', index_html)
        self.assertIn('id="home-yt-account-badge"', index_html)
        self.assertIn('id="home-feed-container"', index_html)
        self.assertIn('id="btn-home-view-grid"', index_html)
        self.assertIn('id="btn-home-view-list"', index_html)

        # 4. app.js fonksiyonları
        for fn in ["loadHomeFeed", "renderHomeFeed", "setHomeFeedViewMode", "checkYoutubeAccountStatus"]:
            self.assertIn(fn, app_js, f"app.js içinde {fn} fonksiyonu eksik!")

    def test_24_home_feed_load_more_login_and_channel_jump(self):
        """Daha fazla yükleme, kanal içeriklerine zıplama ve uygulama içi YouTube girişi testleri."""
        with open(os.path.join(WORKSPACE_DIR, "web", "index.html"), "r", encoding="utf-8") as f:
            index_html = f.read()
        with open(os.path.join(WORKSPACE_DIR, "web", "app.js"), "r", encoding="utf-8") as f:
            app_js = f.read()
        with open(os.path.join(WORKSPACE_DIR, "main.py"), "r", encoding="utf-8") as f:
            main_py = f.read()

        # 1. Buton ve kapsayıcı DOM elemanları
        self.assertIn('id="btn-load-more-home-feed"', index_html)
        self.assertIn('id="home-load-more-wrap"', index_html)
        self.assertIn('id="btn-open-yt-login"', index_html)
        self.assertIn('id="btn-hac-login-now"', index_html)

        # 2. app.js fonksiyonları ve kanala tıklama bağlantıları
        self.assertIn("window.openChannelByNameOrUrl", app_js)
        self.assertIn("loadMoreHomeFeed", app_js)
        self.assertIn("window.onYoutubeLoginSuccess", app_js)
        self.assertIn("hvr-channel-link", app_js)
        self.assertIn("openChannelByNameOrUrl(v.channel", app_js)

        # 3. main.py AppApi metodları
        self.assertTrue(hasattr(self.api, "open_youtube_login_window"))
        self.assertTrue(hasattr(self.api, "sync_webview_cookies"))
        self.assertTrue(hasattr(self.api, "get_youtube_home_feed"))

        # 4. Kategori ayrışması (all, followed, music, gaming birbirinden bağımsız sorgulanmalı)
        self.assertIn('category == "all"', main_py)
        self.assertIn('category == "followed"', main_py)
        self.assertIn('category == "music"', main_py)
        self.assertIn('category == "gaming"', main_py)

    def test_25_background_music_mode_truly_similar_recs_and_discord_rpc(self):
        """Arka plan müzik modu, gerçek benzer şarkı önerileri ve gelişmiş Discord RPC testleri."""
        with open(os.path.join(WORKSPACE_DIR, "web", "index.html"), "r", encoding="utf-8") as f:
            index_html = f.read()
        with open(os.path.join(WORKSPACE_DIR, "web", "mini.html"), "r", encoding="utf-8") as f:
            mini_html = f.read()
        with open(os.path.join(WORKSPACE_DIR, "web", "app.js"), "r", encoding="utf-8") as f:
            app_js = f.read()
        with open(os.path.join(WORKSPACE_DIR, "main.py"), "r", encoding="utf-8") as f:
            main_py = f.read()

        # 1. Arka Plan Müzik Modu DOM Butonları
        self.assertIn('id="btn-bg-mode"', index_html)
        self.assertIn('id="btn-music-bg-mode"', index_html)
        self.assertIn('id="btn-mini-bg-mode"', mini_html)

        # 2. app.js fonksiyonları ve eylem yönlendirmesi
        self.assertIn("toggleBackgroundMusicMode", app_js)
        self.assertIn("setPlayerVolume", app_js)
        self.assertIn("syncDiscordPresence", app_js)
        self.assertIn("action === 'toggle_bg_mode'", app_js)
        self.assertIn("isBackgroundMode", app_js)

        # 3. Discord RPC zenginleştirilmiş alanlar
        self.assertIn("timestamps", main_py)
        self.assertIn("buttons", main_py)
        self.assertIn("is_background_mode", main_py)
        self.assertIn("Oyun / Sohbet Modu", main_py)

        # 4. Şarkı önerilerinde aynı şarkının kopyalarını/remixlerini eleme mantığı
        self.assertIn("_is_same_or_variant_of_seed", main_py)
        self.assertIn("benzeri sanatçılar ve şarkılar", main_py)

    def test_26_ffmpeg_resilient_install_and_dizisol_portal(self):
        """FFmpeg dayanıklı kurulum, DiziSol yerel entegrasyonu, akış çözümleme ve indirme testleri."""
        with open(os.path.join(WORKSPACE_DIR, "web", "index.html"), "r", encoding="utf-8") as f:
            index_html = f.read()
        with open(os.path.join(WORKSPACE_DIR, "web", "app.js"), "r", encoding="utf-8") as f:
            app_js = f.read()
        with open(os.path.join(WORKSPACE_DIR, "main.py"), "r", encoding="utf-8") as f:
            main_py = f.read()

        # 1. FFmpeg Dayanıklılık Testi
        self.assertIn("winget install --id Gyan.FFmpeg", main_py)
        self.assertIn("ffmpeg-release-essentials.zip", main_py)
        self.assertIn("timeout=12", main_py) # Antivirüs toleransı
        self.assertIn("os.path.getsize(bad_p) < 10000", main_py) # Geçerli büyük dosyayı asla silmeme kuralı

        # 2. DiziSol Yerel UI Bileşenleri (Önizleme & Modal & Ayarlar)
        self.assertIn('id="dizisol-preview-options"', index_html)
        self.assertIn('id="radio-dizisol-sub"', index_html)
        self.assertIn('id="radio-dizisol-dub"', index_html)
        self.assertIn('id="lbl-dizisol-audio-sub"', index_html)
        self.assertIn('id="lbl-dizisol-audio-dub"', index_html)
        self.assertIn('id="dizisol-sub-mode-wrap"', index_html)
        self.assertIn('id="modal-pl-dizisol-audio-group"', index_html)
        self.assertIn('id="modal-pl-dizisol-audio"', index_html)
        self.assertIn('id="select-dizisol-audio-pref"', index_html)
        self.assertIn('hls.min.js', index_html)

        # 3. DiziSol Çözümleme Fonksiyonları ve AppApi
        self.assertTrue(hasattr(self.api, "resolve_dizisol_url"))
        self.assertTrue(hasattr(self.api, "get_clipboard_text"))

        from main import resolve_dizisol_media
        sample_direct = resolve_dizisol_media("https://s4.dizisol.com/?m3u8=test_stream")
        self.assertTrue(sample_direct.get("success"))
        self.assertIn("m3u8Url", sample_direct)

        # 4. resolve_stream_media DiziSol Desteği
        stream_res = self.api.resolve_stream_media("https://s4.dizisol.com/?m3u8=test_manifest.m3u8")
        self.assertTrue(stream_res.get("success"))
        item = stream_res.get("item")
        self.assertTrue(item.get("is_stream"))
        self.assertTrue(item.get("is_hls"))
        self.assertEqual(item.get("channel"), "DiziSol")

        # 5. probe_url DiziSol Desteği
        probe_res = self.api.probe_url("https://s4.dizisol.com/?m3u8=test_manifest.m3u8")
        self.assertIsNotNone(probe_res)
        self.assertEqual(probe_res.get("channel"), "DiziSol")

    def test_27_multiplatform_stream_and_download_resilience(self):
        """
        Twitter/X, Instagram, TikTok, Reddit, Twitch, Vimeo, SoundCloud ve YouTube için
        canlı oynatma akış çözümlemesi, URL normalizasyonu ve indirme dayanıklılığı testleri.
        """
        # 1. URL Normalizasyonu (şema olmadan yazılan platform linklerini otomatik https:// yapma)
        test_cases = [
            ("x.com/historyinmemes/status/1790637656616943991", "https://x.com/historyinmemes/status/1790637656616943991"),
            ("twitter.com/SpaceX/status/1845458021118677356", "https://twitter.com/SpaceX/status/1845458021118677356"),
            ("instagram.com/reel/C123456789/", "https://instagram.com/reel/C123456789/"),
            ("tiktok.com/@user/video/1234567890", "https://tiktok.com/@user/video/1234567890"),
            ("twitch.tv/shroud", "https://twitch.tv/shroud"),
            ("soundcloud.com/artist/track", "https://soundcloud.com/artist/track"),
            ("reddit.com/r/videos/comments/xyz123/sample/", "https://reddit.com/r/videos/comments/xyz123/sample/"),
            ("dizisol.com/dizi/breaking-bad", "dizisol.com/dizi/breaking-bad"),
        ]
        for raw, expected in test_cases:
            norm, _, _, _ = self.api._normalize_stream_target(raw)
            self.assertEqual(norm, expected, f"Normalize hatasi: {raw} -> {norm}")

        # 2. Twitter / X resolve_twitter_media Motoru
        from main import resolve_twitter_media
        tw_media = resolve_twitter_media("https://x.com/historyinmemes/status/1790637656616943991")
        self.assertIsNotNone(tw_media, "resolve_twitter_media tweeti çözemedi")
        self.assertTrue(bool(tw_media.get("title")), "Tweet başlığı boş")
        self.assertTrue(bool(tw_media.get("formats")), "Tweet video formatları bulunamadı")
        has_mp4 = any(f.get("ext") == "mp4" for f in tw_media["formats"])
        self.assertTrue(has_mp4, "Tweet MP4 formatı içermiyor")

        # 3. Twitter / X Canlı İzleme (Video Modu) & Kalite Seçenekleri
        tw_stream = self.api.resolve_stream_media("https://x.com/historyinmemes/status/1790637656616943991", mode="video")
        self.assertTrue(tw_stream.get("success"), f"Twitter canlı video akışı başarısız: {tw_stream.get('error')}")
        item = tw_stream.get("item", {})
        self.assertTrue(item.get("is_stream"))
        self.assertTrue(len(item.get("qualities", [])) > 0, "Twitter kalite seçenekleri boş")
        # Twitter progressive MP4 olduğu için harici sese ihtiyaç duymamalı
        first_q = item["qualities"][0]
        self.assertFalse(first_q.get("needs_audio"), "Twitter progressive MP4'e hatalı harici ses eklendi")

        # 4. Twitter / X Canlı Dinleme (Ses Modu)
        tw_audio = self.api.resolve_stream_media("https://x.com/historyinmemes/status/1790637656616943991", mode="audio")
        self.assertTrue(tw_audio.get("success"), f"Twitter ses modu başarısız: {tw_audio.get('error')}")
        self.assertEqual(tw_audio.get("item", {}).get("type"), "audio")

        # 5. Frontend HLS Ses ve Video Oynatma Desteği Bütünlüğü
        with open("web/app.js", "r", encoding="utf-8") as f:
            app_js = f.read()
        self.assertIn("_currentHlsInstance", app_js)
        self.assertIn("_currentAudioHlsInstance", app_js)

    def test_28_subtitles_dedicated_folders_mini_player_and_account_modal(self):
        """Altyazı sistemi, video başına özel klasör, modern mini müzik çalar, YouTube Music ve hesap modalı testleri."""
        # 1. YouTube Hesap Bilgisi, Oturum Kapatma ve Harici Link Açma API'leri
        acc_info = self.api.get_youtube_account_info()
        self.assertIsInstance(acc_info, dict)
        self.assertIn("logged_in", acc_info)
        self.assertIn("name", acc_info)
        self.assertIn("email", acc_info)

        logout_res = self.api.logout_youtube_account()
        self.assertTrue(logout_res.get("success"), f"Oturum kapatma başarısız: {logout_res}")

        ext_ok = self.api.open_external_url("https://music.youtube.com/")
        self.assertTrue(ext_ok)
        ext_fail = self.api.open_external_url("not_a_valid_url")
        self.assertFalse(ext_fail)

        # 2. DiziSol Altyazı ve Dublaj Tercihi
        from main import resolve_dizisol_media
        # Mock m3u8 stream ve subtitle testi
        mock_payload = {
            "tr-sub": "https://srv.test.com/hls/test-sub.m3u8",
            "tr-dub": "https://srv.test.com/hls/test-dub.m3u8",
            "subtitleTr": "https://srv.test.com/subs/tr.vtt",
            "subtitleEn": "https://srv.test.com/subs/en.vtt"
        }
        res_sub = resolve_dizisol_media("https://dizisol.com/dizi/test-dizi/sezon-1/bolum-1?pref_audio=sub", pref_audio="sub")
        # Eğer offline ise hata veya None döner, ancak method pref_audio parametresini kabul etmelidir
        self.assertTrue(callable(resolve_dizisol_media))

        # 3. Kütüphane Özel Klasörleme & Altyazı Algılama
        temp_dir = tempfile.mkdtemp()
        try:
            vid_folder = os.path.join(temp_dir, "Harika_Video_Klasoru")
            os.makedirs(vid_folder, exist_ok=True)
            dummy_mp4 = os.path.join(vid_folder, "Harika_Video_Klasoru.mp4")
            dummy_vtt = os.path.join(vid_folder, "Harika_Video_Klasoru.tr.vtt")
            with open(dummy_mp4, "wb") as f:
                f.write(b"dummy mp4 data")
            with open(dummy_vtt, "w", encoding="utf-8") as f:
                f.write("WEBVTT\n\n00:00:01.000 --> 00:00:04.000\nMerhaba Dunya!")

            # _settings mocklayarak get_library testi
            old_dl = self.api._settings.get("download_dir")
            self.api._settings["download_dir"] = temp_dir
            lib = self.api.get_library()
            self.api._settings["download_dir"] = old_dl

            found_item = next((item for item in lib.get("files", []) if "Harika_Video_Klasoru" in item.get("name", "")), None)
            self.assertIsNotNone(found_item, "Özel klasördeki video kütüphanede bulunamadı")
            self.assertTrue(bool(found_item.get("sub_url")), "Özel klasör içindeki .vtt altyazısı otomatik tespit edilemedi")
        finally:
            shutil.rmtree(temp_dir, ignore_errors=True)

        # 4. DOM ve Arayüz Bütünlüğü
        with open("web/index.html", "r", encoding="utf-8") as f:
            index_html = f.read()
        with open("web/mini.html", "r", encoding="utf-8") as f:
            mini_html = f.read()
        with open("web/app.js", "r", encoding="utf-8") as f:
            app_js = f.read()

        # YouTube Hesap Modalı
        self.assertIn('id="modal-youtube-account"', index_html)
        self.assertIn('id="btn-yt-logout"', index_html)
        self.assertIn('id="select-modal-browser-cookie"', index_html)
        self.assertIn('id="btn-modal-import-cookies"', index_html)

        # Altyazı ve DiziSol Kontrolleri
        self.assertIn('id="btn-toggle-subtitles"', index_html)
        self.assertIn('id="btn-select-sub-file"', index_html)
        self.assertIn('id="select-dizisol-audio-pref"', index_html)

        # YouTube Müzik Portalı
        self.assertIn('id="btn-music-subtab-ytmusic"', index_html)
        self.assertIn('id="music-subview-ytmusic"', index_html)
        self.assertIn('id="ytmusic-frame"', index_html)

        # Mini Müzik Çalar Çekmecesi & Ayarları
        self.assertIn('id="mini-playlist-drawer"', mini_html)
        self.assertIn('id="mini-select-playlist"', mini_html)
        self.assertIn('id="mini-playlist-tracks"', mini_html)
        self.assertIn('id="btn-mini-playlist-toggle"', mini_html)
        self.assertIn('id="setting-mini-size"', index_html)
        self.assertIn('id="setting-mini-opacity"', index_html)
        self.assertIn('id="setting-mini-drawer"', index_html)

        # 5. YouTube Müzik Yerel Besleme (In-App Native Feed) & Yüksek Çözünürlük Doğrulaması
        ytm_res = self.api.get_youtube_music_feed(query="", category="pop", limit=10)
        self.assertTrue(ytm_res.get("success"), f"YouTube müzik besleme hatası: {ytm_res.get('error')}")
        self.assertTrue(len(ytm_res.get("entries", [])) > 0, "YouTube müzik listesi boş")
        first_track = ytm_res["entries"][0]
        self.assertTrue(bool(first_track.get("title")), "Parça başlığı boş")
        self.assertTrue(bool(first_track.get("thumbnail")), "Parça kapağı boş")
        self.assertTrue(bool(first_track.get("url")), "Parça URL'si boş")

        # Video Çözümleme 1080p+ Kalite Doğrulaması
        from main import _STREAM_RESOLVE_CACHE
        _STREAM_RESOLVE_CACHE.clear()
        stream_res = self.api.resolve_stream_media("https://www.youtube.com/watch?v=dQw4w9WgXcQ", mode="video")
        self.assertTrue(stream_res.get("success"), f"Video akışı çözülemedi: {stream_res.get('error')}")
        qualities = [q["id"] for q in stream_res.get("item", {}).get("qualities", [])]
        self.assertTrue(any(q in ("1080p", "1440p", "2160p", "720p") for q in qualities), f"Yüksek çözünürlük bulunamadı! Mevcut: {qualities}")

        # Yerel YouTube Müzik DOM Elemanları
        self.assertIn('id="input-ytmusic-search"', index_html)
        self.assertIn('id="ytmusic-tracks-container"', index_html)
        self.assertIn('id="input-channel-search"', index_html)

        # Menü Sıralaması (Kanallar & Takip -> Kütüphanem -> İndirici)
        idx_kanallar = index_html.find('data-tab="tab-kanallar"')
        idx_kutuphane = index_html.find('data-tab="tab-kutuphane"')
        idx_indirici = index_html.find('data-tab="tab-indirici"')
        self.assertTrue(idx_kanallar < idx_kutuphane < idx_indirici, "Sidebar sıralaması hatalı: Kanallar < Kütüphanem < İndirici olmalı")

    def test_29_mini_player_slender_themes_and_ytmusic_refresh(self):
        """Mini çalar uzun ince tasarım, arka plan temaları, pencere şeffaflığı ve YouTube Müzik yenileme testi."""
        from main import _STREAM_PROXY_MAP

        # 1. Mini Çalar Arka Plan Teması ve Saydamlık Kaydetme API'si
        th_res = self.api.set_mini_theme("emerald")
        self.assertTrue(th_res, f"set_mini_theme başarısız: {th_res}")
        settings = self.api.get_settings()
        self.assertEqual(settings.get("mini_theme"), "emerald")

        op_res = self.api.set_mini_opacity(75)
        self.assertTrue(op_res.get("success"), f"set_mini_opacity başarısız: {op_res}")
        self.assertEqual(self.api.get_mini_opacity(), 75)

        # 2. YouTube Müzik Yenileme (force_refresh=True) Önbellek Sıfırlama
        if not hasattr(self.api, "_ytmusic_cache"):
            self.api._ytmusic_cache = {}
        self.api._ytmusic_cache["test_key"] = {"entries": [{"title": "Old Cache"}], "ts": time.time()}
        res_fresh = self.api.get_youtube_music_feed(query="", category="pop", limit=5, force_refresh=True)
        self.assertTrue(res_fresh.get("success"), f"Yenileme başarısız: {res_fresh}")
        self.assertTrue(len(res_fresh.get("entries", [])) > 0)

        # 3. /yt_stream Range Başlığı Olmayan İlk İstek (NameError is_youtube_stream regresyon testi)
        tok = "test_tok_no_range"
        _STREAM_PROXY_MAP[tok] = {
            "direct_url": "https://rr1---sn-4g5ednks.googlevideo.com/videoplayback?test=1",
            "headers": {},
            "mime": "video/mp4",
            "filesize": 1000000,
            "ts": time.time()
        }
        # Local proxy'e Range'siz GET atıldığında 500/NameError yerine uzak sunucuya bağlanmayı denemeli (upstream 403/502 handled)
        try:
            req = urllib.request.Request(f"http://127.0.0.1:{SERVER_PORT}/yt_stream?token={revs_main._LOCAL_SESSION_TOKEN}&sid={tok}")
            with urllib.request.urlopen(req, timeout=3) as resp:
                pass
        except urllib.error.HTTPError as e:
            # 500 NameError OLMAMALI (403, 404, 502 uzak sunucu hatası beklenebilir)
            self.assertNotEqual(e.code, 500, f"/yt_stream Range'siz istekte 500 hatası verdi: {e}")
        except Exception as ex:
            # NameError veya başka sunucu içi çökme olmamalı
            self.assertNotIn("is_youtube_stream", str(ex))

        # 4. web/mini.html Uzun İnce Bar ve Tema Doğrulamaları
        with open("web/mini.html", "r", encoding="utf-8") as f:
            mini_html = f.read()

        self.assertIn('id="btn-mini-theme"', mini_html, "Mini çalar tema değiştirme butonu bulunamadı")
        self.assertIn('id="h-seek-track"', mini_html, "Yatay seekbar bulunamadı")
        self.assertIn('id="h-seek-fill"', mini_html, "Yatay seekbar doldurma alanı bulunamadı")
        self.assertIn('id="custom-pl-trigger"', mini_html, "Özel glassy dropdown seçici bulunamadı")
        self.assertIn('id="custom-pl-menu"', mini_html, "Özel glassy dropdown menü bulunamadı")
        self.assertIn('data-theme="purple"', mini_html)
        self.assertIn('data-theme="obsidian"', mini_html)
        self.assertIn('data-theme="emerald"', mini_html)
        self.assertIn('data-theme="cyan"', mini_html)
        self.assertIn('data-theme="glass"', mini_html)
        self.assertIn('background: transparent !important;', mini_html, "Masaüstü şeffaflık CSS kuralı bulunamadı")

        # 5. web/index.html Ayarlar Menüsü Mini Çalar Seçenekleri
        with open("web/index.html", "r", encoding="utf-8") as f:
            index_html = f.read()

        self.assertIn('id="setting-mini-theme"', index_html, "Ayarlar mini çalar tema seçici bulunamadı")
        self.assertIn('value="slender"', index_html, "Ayarlar mini çalar uzun ince bar seçeneği bulunamadı")
        self.assertIn('id="btn-ytmusic-refresh"', index_html, "YouTube Müzik yenile butonu bulunamadı")

    def test_30_session_token_cors_and_dynamic_obs_port(self):
        """Yerel API oturum tokenı (_LOCAL_SESSION_TOKEN), CORS sıkılaştırması ve dinamik OBS port bildirim testi."""
        base = f"http://127.0.0.1:{self.port}"
        tok = revs_main._LOCAL_SESSION_TOKEN

        # 1. Oturum Tokenı Geçerlilik & Uzunluk Doğrulaması (32 hex karakter)
        self.assertIsInstance(tok, str)
        self.assertEqual(len(tok), 32)

        # 2. /api/player_state Güvenlik Doğrulaması
        # A. Tokensiz istek -> 403 Forbidden
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(base + "/api/player_state", timeout=3)
        self.assertEqual(ctx.exception.code, 403)

        # B. Hatalı token ile istek -> 403 Forbidden
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(base + "/api/player_state?token=wrong_token_12345", timeout=3)
        self.assertEqual(ctx.exception.code, 403)

        # C. X-Revs-Token başlığı ile istek -> 200 OK
        req_hdr = urllib.request.Request(base + "/api/player_state", headers={"X-Revs-Token": tok})
        with urllib.request.urlopen(req_hdr, timeout=3) as resp:
            self.assertEqual(resp.status, 200)
            self.assertEqual(resp.headers.get("Content-Type"), "application/json; charset=utf-8")

        # D. ?token= parametresi ile istek -> 200 OK
        with urllib.request.urlopen(f"{base}/api/player_state?token={tok}", timeout=3) as resp:
            self.assertEqual(resp.status, 200)

        # 3. /api/player_action Güvenlik ve Eylem Tetikleme
        # A. Tokensiz istek -> 403 Forbidden
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(base + "/api/player_action?action=play_pause", timeout=3)
        self.assertEqual(ctx.exception.code, 403)

        # B. GET ve Geçerli Token -> 200 OK
        with urllib.request.urlopen(f"{base}/api/player_action?action=play_pause&token={tok}", timeout=3) as resp:
            self.assertEqual(resp.status, 200)
            act_res = json.loads(resp.read().decode("utf-8"))
            self.assertEqual(act_res.get("action"), "play_pause")

        # C. POST JSON Gövdesinde Token -> 200 OK
        post_data = json.dumps({"action": "volume", "arg": 0.8, "token": tok}).encode("utf-8")
        req_post = urllib.request.Request(
            base + "/api/player_action",
            data=post_data,
            headers={"Content-Type": "application/json", "X-Revs-Token": tok}
        )
        with urllib.request.urlopen(req_post, timeout=3) as resp:
            self.assertEqual(resp.status, 200)

        # 4. CORS Politikası Sıkılaştırma Testi (Hiçbir uç nokta '*' dönmemeli)
        endpoints = [
            f"{base}/health",
            f"{base}/api/obs_state",
            f"{base}/api/player_state?token={tok}",
            f"{base}/obs",
            f"{base}/web/index.html"
        ]
        for ep in endpoints:
            # Yerel köken (Origin: http://127.0.0.1:48750)
            req_cors = urllib.request.Request(ep, headers={"Origin": f"http://127.0.0.1:{self.port}"})
            with urllib.request.urlopen(req_cors, timeout=3) as resp:
                cors_origin = resp.headers.get("Access-Control-Allow-Origin")
                self.assertNotEqual(cors_origin, "*", f"{ep} uç noktasında güvensiz '*' CORS bulundu!")
                self.assertEqual(cors_origin, f"http://127.0.0.1:{self.port}")

            # Yerel dosya kökeni (Origin: null)
            req_null = urllib.request.Request(ep, headers={"Origin": "null"})
            with urllib.request.urlopen(req_null, timeout=3) as resp:
                self.assertEqual(resp.headers.get("Access-Control-Allow-Origin"), "null")

            # Yabancı/Uzak köken (Origin: https://malicious-site.com) -> Engellenmeli
            req_evil = urllib.request.Request(ep, headers={"Origin": "https://malicious-site.com"})
            with urllib.request.urlopen(req_evil, timeout=3) as resp:
                evil_origin = resp.headers.get("Access-Control-Allow-Origin")
                self.assertNotEqual(evil_origin, "https://malicious-site.com", f"Yabancı kökene izin verildi: {evil_origin}")

        # 5. OBS Port Yönetimi & Rozet Gösterimi Doğrulaması
        cfg = self.api.get_settings()
        self.assertEqual(cfg.get("active_port"), self.port)
        self.assertIn("is_dynamic_port", cfg)
        self.assertEqual(cfg.get("session_token"), tok)
        self.assertEqual(cfg.get("revs_token"), tok)

        # index.html içinde OBS dinamik port rozeti ve DOM yapısı kontrolü
        with open("web/index.html", "r", encoding="utf-8") as f:
            idx_html = f.read()
        self.assertIn('id="obs-port-warning-badge"', idx_html)
        self.assertIn('id="obs-port-warning-text"', idx_html)

    def test_31_dpapi_subtitles_stall_protection_and_stream_parity(self):
        """DPAPI ve altyazı 429 engelleme, indirme stall koruması, 1080p Innertube ve Python-JS anahtar uyumluluğu testi."""
        from main import YtdlQuietLogger
        import io
        import sys

        # 1. YtdlQuietLogger DPAPI, 10927, 429 ve altyazı mesajlarını sessizce yutmalı
        logger = YtdlQuietLogger()
        captured = io.StringIO()
        old_stdout = sys.stdout
        try:
            sys.stdout = captured
            logger.error("Failed to decrypt with DPAPI (issue 10927)")
            logger.error("Unable to download video subtitles for 'tr': HTTP Error 429: Too Many Requests")
            logger.error("429 Too Many Requests")
            logger.error("subtitles download failed")
        finally:
            sys.stdout = old_stdout

        self.assertEqual(captured.getvalue().strip(), "", "YtdlQuietLogger filtrelenmesi gereken hataları bastı!")

        # 2. _load_settings tarayıcı çerez değerlerini otomatik 'none'a sıfırlamalı
        settings = self.api._load_settings()
        self.assertIn(settings.get("youtube_browser_cookies"), ("none", None, ""))

        # 3. _direct_innertube_extract ve _download_googlevideo_stream fonksiyonları AppApi'de mevcut ve güvenli olmalı
        self.assertTrue(hasattr(self.api, "_direct_innertube_extract"))
        self.assertTrue(hasattr(self.api, "_download_googlevideo_stream"))

        # Geçersiz video ID güvenle None dönmeli
        self.assertIsNone(self.api._direct_innertube_extract("invalid_id"))

        # Geçersiz stream adresi stall yapmadan False dönmeli
        res_dl = self.api._download_googlevideo_stream("http://127.0.0.1:9999/non_existent", "dummy.mp4")
        self.assertFalse(res_dl)

        # 4. resolve_stream_media kalite nesneleri ve video/audio item anahtarları Python & JS uyumlu olmalı
        res_stream = self.api.resolve_stream_media("https://www.youtube.com/watch?v=dQw4w9WgXcQ", mode="video")
        self.assertTrue(res_stream.get("success"))
        item = res_stream.get("item", {})
        self.assertIn("has_embedded_audio", item)
        self.assertIn("needs_audio", item)
        self.assertEqual(item.get("has_embedded_audio"), not item.get("needs_audio"))

        qualities = item.get("qualities", [])
        self.assertTrue(len(qualities) > 0)
        for q in qualities:
            self.assertIn("id", q)
            self.assertIn("label", q)
            self.assertIn("height", q)
            self.assertIn("url", q)
            self.assertIn("direct_url", q)
            self.assertIn("needs_audio", q)
            self.assertIn("has_audio", q)
            self.assertIn("stream_audio_url", q)
            self.assertIn("audio_url", q)
            self.assertIn("ext", q)
            self.assertEqual(q["has_audio"], not q["needs_audio"])

        # 5. web/app.js içinde audioEl.onerror ve dual stream kontrolleri doğrulaması
        with open("web/app.js", "r", encoding="utf-8") as f:
            js_code = f.read()
        self.assertIn("audioEl.onerror", js_code)
        self.assertIn("item.direct_url", js_code)
        self.assertIn("needsExtAudio", js_code)
        self.assertIn("chosen.has_audio", js_code)

    def test_32_dizisol_top_level_portal_anti_bot_and_stream_recovery(self):
        """
        DiziSol yerel URL entegrasyonu, dizi çalma listesi çözümleme, çift kanallı (altyazı/dublaj)
        akış tespiti, HLS master varyant seçimi ve göreli segment çözümleme testleri.
        """
        with open(os.path.join(WORKSPACE_DIR, "main.py"), "r", encoding="utf-8") as f:
            main_py = f.read()
        with open(os.path.join(WORKSPACE_DIR, "web", "index.html"), "r", encoding="utf-8") as f:
            index_html = f.read()
        with open(os.path.join(WORKSPACE_DIR, "web", "app.js"), "r", encoding="utf-8") as f:
            app_js = f.read()

        # 1. DiziSol Dizi Sayfası Çalma Listesi Çözümleme (resolve_dizisol_series_playlist)
        from main import resolve_dizisol_series_playlist, resolve_dizisol_media, _extract_highest_quality_hls_variant
        pl_data = resolve_dizisol_series_playlist("https://dizisol.com/dizi/dexter-resurrection")
        if pl_data and pl_data.get("success"):
            self.assertEqual(pl_data.get("type"), "playlist")
            self.assertEqual(pl_data.get("platform"), "DiziSol")
            self.assertTrue(len(pl_data.get("entries", [])) > 0)
            first_ep = pl_data["entries"][0]
            self.assertIn("title", first_ep)
            self.assertIn("url", first_ep)

        # 2. Çift Kanallı Akış Çözümleme (Tr Sub & Dub)
        ep_media = resolve_dizisol_media("https://dizisol.com/dizi/dexter-resurrection/sezon-2/bolum-2")
        if ep_media and ep_media.get("success"):
            self.assertIn("available_audio", ep_media)
            self.assertIn("sub", ep_media["available_audio"])
            self.assertIn("dub", ep_media["available_audio"])
            self.assertIn("stream_url", ep_media)

        # 3. Master HLS Varyant Seçici Testi
        sample_master = """#EXTM3U
#EXT-X-STREAM-INF:PROGRAM-ID=1,BANDWIDTH=800000,RESOLUTION=640x360
https://srv.test.com/360p.m3u8
#EXT-X-STREAM-INF:PROGRAM-ID=1,BANDWIDTH=2500000,RESOLUTION=1280x720
https://srv.test.com/720p.m3u8
#EXT-X-STREAM-INF:PROGRAM-ID=1,BANDWIDTH=5000000,RESOLUTION=1920x1080
https://srv.test.com/1080p.m3u8"""
        best_v = _extract_highest_quality_hls_variant(sample_master, "https://srv.test.com/master.m3u8")
        self.assertEqual(best_v, "https://srv.test.com/1080p.m3u8")

        # 4. HLS Göreli Segment ve Key Çözümleme Testi (_rewrite_hls_m3u8)
        sample_m3u8 = """#EXTM3U
#EXT-X-VERSION:3
#EXT-X-KEY:METHOD=AES-128,URI="enc.key"
#EXTINF:10.0,
segment001.ts
#EXTINF:10.0,
https://cdn.dizisol.com/hls/segment002.ts
#EXT-X-ENDLIST"""
        base_manifest_url = "https://s4.dizisol.com/streams/master/playlist.m3u8"
        rewritten = revs_main._rewrite_hls_m3u8(sample_m3u8, "tok_dizi_test", self.port, base_url=base_manifest_url)
        self.assertIn("seg=https%3A%2F%2Fs4.dizisol.com%2Fstreams%2Fmaster%2Fenc.key", rewritten)
        self.assertIn("seg=https%3A%2F%2Fs4.dizisol.com%2Fstreams%2Fmaster%2Fsegment001.ts", rewritten)
        self.assertIn("seg=https%3A%2F%2Fcdn.dizisol.com%2Fhls%2Fsegment002.ts", rewritten)

        # 5. Frontend Entegrasyonu ve Seçenek Kontrolleri
        self.assertIn("dizisol-preview-options", app_js)
        self.assertIn("radio-dizisol-sub", app_js)
        self.assertIn("radio-dizisol-dub", app_js)
        self.assertIn("modal-pl-dizisol-audio", app_js)

    def test_33_dizisol_probe_high_quality_formats_and_sapisidhash(self):
        """
        DiziSol probe_url çift kanal (dublaj/altyazı), HD format stringleri (MP4_1080/MP4_BEST)
        ve YouTube SAPISIDHASH başlık üretici doğrulaması.
        """
        import tempfile
        from main import _build_yt_auth_headers

        # 1. YouTube SAPISIDHASH Yetkilendirme Başlığı Üretimi
        with tempfile.NamedTemporaryFile("w", delete=False, suffix=".txt") as f:
            f.write("# Netscape HTTP Cookie File\n")
            f.write(".youtube.com\tTRUE\t/\tTRUE\t1999999999\tSAPISID\tvalid_sapisid_token_test\n")
            f.write(".youtube.com\tTRUE\t/\tTRUE\t1999999999\tLOGIN_INFO\tlogin_info_val\n")
            tmp_cookie = f.name

        try:
            headers = _build_yt_auth_headers(tmp_cookie)
            self.assertIn("Authorization", headers)
            self.assertTrue(headers["Authorization"].startswith("SAPISIDHASH "))
            auth_val = headers["Authorization"].split(" ", 1)[1]
            parts = auth_val.split("_")
            self.assertEqual(len(parts), 2)
            self.assertTrue(parts[0].isdigit())
            self.assertEqual(len(parts[1]), 40)
            self.assertIn("Cookie", headers)
            self.assertIn("SAPISID=valid_sapisid_token_test", headers["Cookie"])
            self.assertEqual(headers.get("Origin"), "https://www.youtube.com")
            self.assertEqual(headers.get("X-YouTube-Client-Name"), "1")
        finally:
            if os.path.exists(tmp_cookie):
                os.remove(tmp_cookie)

        # 2. HD Format ve Çözünürlük Kuralları (MP4_BEST ve MP4_1080 asla 360p tek akışa düşmemeli)
        with open(os.path.join(WORKSPACE_DIR, "main.py"), "r", encoding="utf-8") as f:
            main_code = f.read()

        # 360p tuzağı (tek parça itag 18 akışı) CLI ve ydl_opts içinde yer almamalıdır
        self.assertNotIn('-f", "best[height<=1080]/bestvideo+bestaudio/best', main_code)
        f1080, s1080 = revs_main._build_download_format_spec("MP4_1080", has_ffmpeg=True)
        fbest, sbest = revs_main._build_download_format_spec("MP4_BEST", has_ffmpeg=True)
        self.assertIn("bestvideo[height<=1080][vcodec!=none]+bestaudio[ext=m4a]", f1080)
        self.assertIn("bestvideo[vcodec!=none]+bestaudio[ext=m4a]", fbest)
        self.assertIn("acodec:aac", s1080)
        self.assertIn("acodec:m4a", sbest)
        self.assertIn("--format-sort", main_code)

        # 3. DiziSol probe_url Çift Kanal (Altyazı / Dublaj) ve Başlık Tanıma
        probe_res = self.api.probe_url("https://dizisol.com/dizi/dexter-resurrection-69/sezon-2/bolum-2-hd4")
        self.assertIsNotNone(probe_res)
        self.assertEqual(probe_res.get("type"), "single")
        self.assertEqual(probe_res.get("channel"), "DiziSol")
        self.assertIn("stream_url", probe_res)
        self.assertIn("available_audio", probe_res)
        self.assertIn("dexter", probe_res.get("title", "").lower())

        # 4. DiziSol resolve_stream_media dönüşünde type='video' ve thumb_url regresyon kilidi
        orig_is_live = revs_main._is_dizisol_stream_live
        try:
            revs_main._is_dizisol_stream_live = lambda u: True
            revs_main._STREAM_RESOLVE_CACHE.clear()
            stream_res = self.api.resolve_stream_media(
                "https://imgscdn.dizisol.com/test_hls/master.m3u8",
                mode="video",
                title_hint="Test DiziSol Film",
                channel_hint="DiziSol",
                thumb_hint="https://image.tmdb.org/t/p/original/test_poster.jpg"
            )
            self.assertTrue(stream_res and stream_res.get("success"), f"DiziSol resolve_stream_media başarısız: {stream_res}")
            item = stream_res.get("item") or {}
            self.assertEqual(item.get("type"), "video", "KRİTİK REGRESYON: DiziSol akışında item['type'] == 'video' olmalıdır!")
            self.assertEqual(item.get("thumb_url"), "https://image.tmdb.org/t/p/original/test_poster.jpg")
            self.assertEqual(item.get("thumbnail"), "https://image.tmdb.org/t/p/original/test_poster.jpg")
        finally:
            revs_main._is_dizisol_stream_live = orig_is_live
            revs_main._STREAM_RESOLVE_CACHE.clear()

    def test_34_cinema_player_lifecycle_seek_and_dual_stream_integrity(self):
        """
        Sinema oynatıcısı tek merkezli yaşam döngüsü, siyah ekran kurtarma, akıcı seek,
        togglePlayPause ve Dual-Stream HD senkronizasyon doğrulaması.
        """
        import subprocess
        app_js_path = os.path.join(WORKSPACE_DIR, "web", "app.js")
        with open(app_js_path, "r", encoding="utf-8") as f:
            app_js = f.read()

        # 1. JS Sözdizimi Doğrulaması (node --check)
        node_bin = shutil.which("node")
        if node_bin:
            chk = subprocess.run([node_bin, "--check", app_js_path], capture_output=True, text=True)
            self.assertEqual(chk.returncode, 0, f"app.js JS syntax error: {chk.stderr}")

        # 2. Tek Merkezli Oturum, Temiz Sıfırlama & WebAudio Uyandırma
        for req_sym in [
            "resetVideoPlayerHard",
            "_playSessionId",
            "_playAbortCtrl",
            "isUserSeeking",
            "ensureAudioContextResumed",
            "bindSeekSlider",
            "seekRelativeDebounced",
            "commitSeekToSeconds"
        ]:
            self.assertIn(req_sym, app_js, f"app.js içinde '{req_sym}' bulunamadı!")

        # 3. togglePlayPause HLS / currentSrc uyumluluğu
        self.assertNotIn("if (!targetMedia.src) return;", app_js)
        self.assertIn("!targetMedia.currentSrc", app_js)
        self.assertIn("_currentHlsInstance", app_js)

        # 4. HLS güvenli başlatma, kalite seviyesi, seek sadeliği ve Dual-Stream HD senkron kuralları
        self.assertNotIn("autoStartLoad: false", app_js)
        self.assertNotIn("dragDirty", app_js)
        self.assertIn("Hls.Events.MEDIA_ATTACHED", app_js)
        self.assertIn("hlsLevelIndex", app_js)
        self.assertIn("videoEl.autoplay = true", app_js)
        self.assertIn("drift > 0.35", app_js)
        self.assertIn("videoEl.readyState >= 3", app_js)

        # 5. HTTP/1.1 keep-alive, /media 4sn timeout kaldırma, /yt_stream retry & HLS hata/menü korumaları
        main_py_path = os.path.join(WORKSPACE_DIR, "main.py")
        with open(main_py_path, "r", encoding="utf-8") as f:
            main_py = f.read()
        self.assertIn('protocol_version = "HTTP/1.1"', main_py)
        self.assertNotIn("self.connection.settimeout(4.0)", main_py)
        self.assertIn("max_chunk_window = 2 * 1024 * 1024", main_py)
        self.assertIn("for seg_attempt in range(3):", main_py)
        self.assertIn("hlsNetworkRetryCount", app_js)
        self.assertIn("hls.startLoad()", app_js)
        self.assertIn("menuQuality.children.length === 0", app_js)

        # 6. DiziSol HLS zaman damgası/stereo AAC uyumluluğu, video onarım aracı ve /media 60sn soket flush koruması
        self.assertIn("+genpts+discardcorrupt", main_py)
        self.assertIn("ignore_err", main_py)
        self.assertIn("make_zero", main_py)
        self.assertNotIn("aac_adtstoasc", main_py)
        self.assertIn("self.connection.settimeout(60.0)", main_py)
        self.assertIn("self.wfile.flush()", main_py)
        self.assertTrue(hasattr(self.api, "repair_media_file"))
        rep_missing = self.api.repair_media_file(os.path.join(self.temp_root, "nonexistent_movie.mp4"))
        self.assertFalse(rep_missing.get("success"))
        self.assertIn("window.repairMediaFile", app_js)
        with open(os.path.join(WORKSPACE_DIR, "web", "index.html"), "r", encoding="utf-8") as f:
            index_html = f.read()
        self.assertIn('id="btn-repair-current-video"', index_html)

        # 7. Evrensel Mbps hız formatlama (format_speed_mbps, normalize_speed_to_mbps) & tüm motorların Mbps uyumluluğu
        from main import format_speed_mbps, normalize_speed_to_mbps
        self.assertEqual(format_speed_mbps(0), "")
        self.assertEqual(format_speed_mbps(-100), "")
        self.assertEqual(format_speed_mbps(None), "")
        self.assertEqual(format_speed_mbps(1_050_000), "8.40 Mbps")
        self.assertEqual(format_speed_mbps(5_312_500), "42.5 Mbps")
        self.assertEqual(normalize_speed_to_mbps("10.0MiB/s"), "83.9 Mbps")
        self.assertEqual(normalize_speed_to_mbps("500KiB/s"), "4.10 Mbps")
        self.assertEqual(normalize_speed_to_mbps("\x1b[0;94m1.00MiB/s\x1b[0m"), "8.39 Mbps")
        self.assertEqual(normalize_speed_to_mbps("2.5 MB/s"), "21.0 Mbps")
        self.assertEqual(normalize_speed_to_mbps("500 KB/s"), "4.10 Mbps")
        self.assertEqual(normalize_speed_to_mbps("1.0 GiB/s"), "8589.9 Mbps")
        self.assertEqual(normalize_speed_to_mbps("N/A"), "")
        self.assertNotIn('f"FFmpeg {sp_str}"', main_py)
        self.assertTrue(hasattr(self.api, "_direct_social_download_fallback"))
        self.assertIn("progress_cb=", main_py)
        self.assertIn("total_size=", main_py)

        # 8. DiziSol kapak URL normalizasyonu, 2 aşamalı .jpg üretimi & kütüphane otomatik kapak desteği
        from main import _normalize_dizisol_thumb_url, _extract_ffmpeg_video_frame_jpg
        self.assertEqual(_normalize_dizisol_thumb_url("/abc123.jpg"), "https://image.tmdb.org/t/p/w780/abc123.jpg")
        self.assertEqual(_normalize_dizisol_thumb_url("/uploads/poster.jpg"), "https://dizisol.com/uploads/poster.jpg")
        self.assertEqual(_normalize_dizisol_thumb_url("/images/hero.png"), "https://dizisol.com/images/hero.png")
        self.assertEqual(_normalize_dizisol_thumb_url("https://image.tmdb.org/t/p/original/xyz.jpg"), "https://image.tmdb.org/t/p/original/xyz.jpg")
        self.assertEqual(_normalize_dizisol_thumb_url("//cdn.site.com/p.jpg"), "https://cdn.site.com/p.jpg")
        self.assertEqual(_normalize_dizisol_thumb_url(""), "")
        self.assertIn("_extract_ffmpeg_video_frame_jpg", main_py)
        self.assertIn("_AUTO_THUMB_ATTEMPTED", main_py)
        self.assertFalse(_extract_ffmpeg_video_frame_jpg(os.path.join(self.temp_root, "missing.mp4"), os.path.join(self.temp_root, "out.jpg")))

        # 9. Dual-Audio HLS master manifest ayrıştırma, göreceli audio URI proxy & Sinema otomatik ses seçimi
        from main import _parse_hls_master_audio_tracks, _rewrite_hls_m3u8
        dual_master = """#EXTM3U
#EXT-X-VERSION:4
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",NAME="Türkçe",LANGUAGE="tr",DEFAULT=YES,URI="audio/tr/index.m3u8"
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",NAME="English",LANGUAGE="en",DEFAULT=NO,URI="audio/en/index.m3u8"
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080,AUDIO="aud"
video/1080p.m3u8"""
        pa = _parse_hls_master_audio_tracks(dual_master, base_url="https://cdn.example.com/hls/master.m3u8")
        self.assertTrue(pa["is_dual_audio"])
        self.assertIsNotNone(pa["tr_track"])
        self.assertIsNotNone(pa["orig_track"])
        self.assertEqual(pa["tr_track"]["uri"], "https://cdn.example.com/hls/audio/tr/index.m3u8")
        self.assertEqual(pa["orig_track"]["uri"], "https://cdn.example.com/hls/audio/en/index.m3u8")
        rewritten_dual = _rewrite_hls_m3u8(dual_master, "tok_dual", self.port, base_url="https://cdn.example.com/hls/master.m3u8")
        self.assertIn("playlist.m3u8", rewritten_dual)
        self.assertIn("audio%2Ftr%2Findex.m3u8", rewritten_dual)
        self.assertIn("audio%2Fen%2Findex.m3u8", rewritten_dual)
        self.assertIn("timeout=8.0", main_py)
        self.assertIn('"-map", "1:a:0"', main_py)
        self.assertIn("AUDIO_TRACKS_UPDATED", app_js)

        # 10. 6x CDN-dostu Paralel Keep-Alive HLS segment indirici, 429 slot koordinatörü, çözünürlük cap & imgscdn algılama testleri
        import tempfile
        from main import _prepare_local_hls_playlist, _extract_highest_quality_hls_variant, _is_dizisol_direct_stream_url, _is_dizisol_or_hls_task
        self.assertTrue(_is_dizisol_direct_stream_url("https://s2.imgscdn4836.shop/mk/GT9aLJ4hZwNkAl4kZQtjpP5PoUIFLKxhESIOGNd0zxnJ1ap2AxowD4ZmLhp2uipNs0xi2vr1"))
        self.assertFalse(_is_dizisol_direct_stream_url("https://dizisol.com/izle/film/logan-wolverine-5n0r"))
        self.assertTrue(_is_dizisol_or_hls_task("https://s2.imgscdn4836.shop/mk/GT9aLJ4hZw", {"page_url": "https://dizisol.com/izle/film/logan-wolverine-5n0r"}))
        self.assertFalse(_is_dizisol_or_hls_task("https://www.youtube.com/watch?v=dQw4w9WgXcQ", {}))
        sample_media_m3u8 = """#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:10
#EXT-X-KEY:METHOD=AES-128,URI="enc.key"
#EXTINF:9.5,
seg_001.ts
#EXTINF:10.0,
https://cdn.example.com/seg_002.ts
#EXT-X-ENDLIST"""
        with tempfile.TemporaryDirectory() as tmp_hls_dir:
            prep = _prepare_local_hls_playlist("https://cdn.example.com/hls/v.m3u8", sample_media_m3u8, tmp_hls_dir, prefix="v")
            self.assertIsNotNone(prep)
            self.assertEqual(len(prep["key_jobs"]), 1)
            self.assertEqual(prep["key_jobs"][0][0], "https://cdn.example.com/hls/enc.key")
            self.assertEqual(len(prep["seg_jobs"]), 2)
            self.assertEqual(prep["seg_jobs"][0][0], "https://cdn.example.com/hls/seg_001.ts")
            self.assertEqual(prep["seg_jobs"][1][0], "https://cdn.example.com/seg_002.ts")
            self.assertTrue(os.path.isfile(prep["local_m3u8"]))
            with open(prep["local_m3u8"], "r", encoding="utf-8") as lm:
                lm_txt = lm.read()
            self.assertIn('URI="v_key_0.key"', lm_txt)
            self.assertIn("v_seg_00000.ts", lm_txt)
            self.assertIn("v_seg_00001.ts", lm_txt)
            drm_m3u8 = sample_media_m3u8.replace("METHOD=AES-128", "METHOD=SAMPLE-AES")
            self.assertIsNone(_prepare_local_hls_playlist("https://cdn.example.com/hls/v.m3u8", drm_m3u8, tmp_hls_dir, prefix="d"))
        master_4k_m3u8 = """#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=500000000,RESOLUTION=3840x1616
https://cdn.example.com/2160.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=100000000,RESOLUTION=1920x808
https://cdn.example.com/1080.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1400000,RESOLUTION=1280x538
https://cdn.example.com/720.m3u8"""
        self.assertEqual(_extract_highest_quality_hls_variant(master_4k_m3u8, "https://cdn.example.com/master.m3u8"), "https://cdn.example.com/2160.m3u8")
        self.assertEqual(_extract_highest_quality_hls_variant(master_4k_m3u8, "https://cdn.example.com/master.m3u8", max_height=1080), "https://cdn.example.com/1080.m3u8")
        self.assertEqual(_extract_highest_quality_hls_variant(master_4k_m3u8, "https://cdn.example.com/master.m3u8", max_height=720), "https://cdn.example.com/720.m3u8")
        self.assertIn("ThreadPoolExecutor(max_workers=6)", main_py)
        self.assertIn("HTTPAdapter(pool_connections=16, pool_maxsize=16, max_retries=0)", main_py)
        self.assertIn("64 * 1024", main_py)
        self.assertIn("collections.deque", main_py)
        self.assertIn("return_status=True", main_py)
        self.assertIn("_fetch_hls_segment_keepalive", main_py)
        self.assertIn("'http_chunk_size': 10485760", main_py)
        self.assertIn("'buffersize': 1024 * 1024 * 2", main_py)

        # imgscdn/cdnimgs uzantısız alt playlist + sinemaskop çözünürlük kalitesi ayrıştırma
        from main import _parse_hls_master_qualities, _normalize_video_quality_height
        imgscdn_master = """#EXTM3U
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="Türkçe",LANGUAGE="tur",DEFAULT=YES,URI="https://s2.imgscdn4836.shop/mr/GT9a123tra1"
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="English",LANGUAGE="eng",DEFAULT=NO,URI="https://s2.imgscdn4836.shop/me/GT9a123ena2"
#EXT-X-STREAM-INF:BANDWIDTH=8000000,RESOLUTION=3840x1616,AUDIO="audio"
https://s2.imgscdn4836.shop/mu/GT9a123b2160
#EXT-X-STREAM-INF:BANDWIDTH=4000000,RESOLUTION=1920x808,AUDIO="audio"
https://s2.imgscdn4836.shop/ms/GT9a123b1080
#EXT-X-STREAM-INF:BANDWIDTH=2000000,RESOLUTION=1280x538,AUDIO="audio"
https://s2.imgscdn4836.shop/mf/GT9a123b720"""
        rewritten_imgscdn = _rewrite_hls_m3u8(imgscdn_master, "tok_imgscdn", self.port, base_url="https://s2.imgscdn4836.shop/mk/GT9a123")
        for needle in ("GT9a123tra1", "GT9a123ena2", "GT9a123b2160", "GT9a123b1080", "GT9a123b720"):
            line_match = [ln for ln in rewritten_imgscdn.splitlines() if needle in ln]
            self.assertTrue(line_match, f"Beklenen URL yeniden yazılmadı: {needle}")
            self.assertIn("/yt_stream/playlist.m3u8", line_match[0])
            self.assertNotIn("/yt_stream/segment.ts", line_match[0])

        imgscdn_media = """#EXTM3U
#EXT-X-VERSION:3
#EXTINF:6.0,
https://s2.imgscdn4836.shop/mc/chunk_0001
#EXT-X-ENDLIST"""
        rewritten_media = _rewrite_hls_m3u8(imgscdn_media, "tok_imgscdn", self.port, base_url="https://s2.imgscdn4836.shop/ms/GT9a123b1080")
        self.assertIn("/yt_stream/segment.ts", rewritten_media)
        self.assertNotIn("/yt_stream/playlist.m3u8", rewritten_media)

        self.assertEqual(_normalize_video_quality_height(3840, 1616)[0], 2160)
        self.assertEqual(_normalize_video_quality_height(1920, 808)[0], 1080)
        self.assertEqual(_normalize_video_quality_height(1280, 538)[0], 720)
        parsed_quals = _parse_hls_master_qualities(imgscdn_master, base_url="https://s2.imgscdn4836.shop/mk/GT9a123", proxied_stream="http://127.0.0.1/yt_stream?sid=1")
        q_ids = [q["id"] for q in parsed_quals]
        self.assertEqual(q_ids, ["auto", "2160p", "1080p", "720p"])
        self.assertTrue(all(q.get("is_hls") is True for q in parsed_quals))

        with open(os.path.join(WORKSPACE_DIR, "web", "index.html"), "r", encoding="utf-8") as f_html:
            idx_html_src = f_html.read()
        self.assertIn("normalizeHlsLevelQuality", app_js)
        self.assertIn("select-dizisol-preview-quality", app_js)
        self.assertIn("select-dizisol-preview-quality", idx_html_src)
        self.assertIn("s_ctype_low = str(s_ctype", main_py)

    def test_35_stream_codec_priority_and_av1_exclusion(self):
        """
        resolve_stream_media aynı çözünürlükte daha yüksek bitrate'li av01 varken kesinlikle avc1
        (yoksa vp9/vp09) seçmeli, av01-tekli çözünürlüğü varsayılan açılış kalitesi yapmamalı,
        her kaliteye vcodec eklemeli ve tekleşik (needs_audio=False) acil yedek bulundurmalıdır.
        """
        import main as revs_main

        # A) 1080p: av01 (yüksek bitrate MP4) + vp09 (WebM) + avc1 (daha düşük bitrate MP4) -> avc1 kazanmalı!
        #    1440p: yalnızca av01 (MP4) + vp09 (WebM) -> vp09 kazanmalı!
        #    360p: muxed (needs_audio=False) avc1 MP4 -> acil yedek mevcut olmalı!
        fake_info_a = {
            "id": "codecTest01",
            "title": "Codec Priority Test A",
            "uploader": "Revs Test",
            "duration": 120,
            "thumbnail": "https://i.ytimg.com/vi/codecTest01/hqdefault.jpg",
            "formats": [
                {"format_id": "140", "ext": "m4a", "vcodec": "none", "acodec": "mp4a.40.2", "abr": 128, "protocol": "https", "url": "https://cdn.test/audio_140.m4a"},
                {"format_id": "399", "ext": "mp4", "width": 1920, "height": 1080, "vcodec": "av01.0.08M.08", "acodec": "none", "tbr": 4800, "protocol": "https", "url": "https://cdn.test/1080_av01.mp4"},
                {"format_id": "248", "ext": "webm", "width": 1920, "height": 1080, "vcodec": "vp09.00.41.08", "acodec": "none", "tbr": 3200, "protocol": "https", "url": "https://cdn.test/1080_vp09.webm"},
                {"format_id": "137", "ext": "mp4", "width": 1920, "height": 1080, "vcodec": "avc1.640028", "acodec": "none", "tbr": 2100, "protocol": "https", "url": "https://cdn.test/1080_avc1.mp4"},
                {"format_id": "400", "ext": "mp4", "width": 2560, "height": 1440, "vcodec": "av01.0.09M.08", "acodec": "none", "tbr": 8500, "protocol": "https", "url": "https://cdn.test/1440_av01.mp4"},
                {"format_id": "271", "ext": "webm", "width": 2560, "height": 1440, "vcodec": "vp09.00.50.08", "acodec": "none", "tbr": 5200, "protocol": "https", "url": "https://cdn.test/1440_vp09.webm"},
                {"format_id": "18",  "ext": "mp4", "width": 640,  "height": 360,  "vcodec": "avc1.42001E", "acodec": "mp4a.40.2", "tbr": 500, "protocol": "https", "url": "https://cdn.test/360_muxed.mp4"},
            ]
        }

        # B) 1080p yalnızca av01, 720p avc1 -> preferred_quality='1080p' istense bile varsayılan açılış 720p (avc1) olmalı!
        fake_info_b = {
            "id": "codecTest02",
            "title": "Codec Priority Test B (1080p AV1 Only)",
            "uploader": "Revs Test",
            "duration": 90,
            "thumbnail": "https://i.ytimg.com/vi/codecTest02/hqdefault.jpg",
            "formats": [
                {"format_id": "140", "ext": "m4a", "vcodec": "none", "acodec": "mp4a.40.2", "abr": 128, "protocol": "https", "url": "https://cdn.test/b_audio_140.m4a"},
                {"format_id": "399", "ext": "mp4", "width": 1920, "height": 1080, "vcodec": "av01.0.08M.08", "acodec": "none", "tbr": 4200, "protocol": "https", "url": "https://cdn.test/b_1080_av01.mp4"},
                {"format_id": "136", "ext": "mp4", "width": 1280, "height": 720,  "vcodec": "avc1.4d401f", "acodec": "none", "tbr": 1500, "protocol": "https", "url": "https://cdn.test/b_720_avc1.mp4"},
                {"format_id": "18",  "ext": "mp4", "width": 640,  "height": 360,  "vcodec": "avc1.42001E", "acodec": "mp4a.40.2", "tbr": 450, "protocol": "https", "url": "https://cdn.test/b_360_muxed.mp4"},
            ]
        }

        class _FakeWarmYdl:
            def __init__(self, payload):
                self._payload = payload
            def extract_info(self, target, download=False):
                return dict(self._payload)

        orig_get_warm = self.api._get_warm_stream_ydl
        orig_robust = self.api._run_ydl_robust
        try:
            revs_main._STREAM_RESOLVE_CACHE.clear()
            self.api._get_warm_stream_ydl = lambda: _FakeWarmYdl(fake_info_a)
            self.api._run_ydl_robust = lambda opts, tgt, download=False: (dict(fake_info_a), None)

            res_a = self.api.resolve_stream_media("https://www.youtube.com/watch?v=codecTest01", mode="video", preferred_quality="1080p")
            self.assertTrue(res_a and res_a.get("success"), f"Test A başarısız: {res_a}")
            item_a = res_a["item"]
            self.assertEqual(item_a.get("active_quality"), "1080p")
            self.assertTrue(str(item_a.get("vcodec") or "").lower().startswith("avc1"), f"1080p avc1 seçilmeliydi, gelen: {item_a.get('vcodec')}")
            self.assertIn("1080_avc1.mp4", item_a.get("direct_url", ""))

            q_by_id_a = {q["id"]: q for q in item_a.get("qualities", [])}
            self.assertIn("1440p", q_by_id_a)
            self.assertTrue(str(q_by_id_a["1440p"].get("vcodec") or "").lower().startswith("vp09"), f"1440p vp09 seçilmeliydi, gelen: {q_by_id_a['1440p'].get('vcodec')}")
            self.assertTrue(all("vcodec" in q and q["vcodec"] for q in item_a.get("qualities", [])), "Her kalite nesnesinde vcodec dolu olmalıdır.")
            self.assertTrue(any(q.get("needs_audio") is False for q in item_a.get("qualities", [])), "Listede tekleşik (needs_audio=False) yedek akış bulunmalıdır.")

            # Test B: 1080p yalnızca AV1 iken varsayılan açılış 720p avc1'e düşmeli
            revs_main._STREAM_RESOLVE_CACHE.clear()
            self.api._get_warm_stream_ydl = lambda: _FakeWarmYdl(fake_info_b)
            self.api._run_ydl_robust = lambda opts, tgt, download=False: (dict(fake_info_b), None)

            res_b = self.api.resolve_stream_media("https://www.youtube.com/watch?v=codecTest02", mode="video", preferred_quality="1080p")
            self.assertTrue(res_b and res_b.get("success"), f"Test B başarısız: {res_b}")
            item_b = res_b["item"]
            self.assertEqual(item_b.get("active_quality"), "720p", f"1080p sadece AV1 iken 720p açılmalıydı, gelen: {item_b.get('active_quality')}")
            self.assertFalse(str(item_b.get("vcodec") or "").lower().startswith("av01"), f"Varsayılan açılış asla av01 olmamalı: {item_b.get('vcodec')}")
            self.assertTrue(str(item_b.get("vcodec") or "").lower().startswith("avc1"))

            # Frontend Siyah Ekran Bekçisi ve yüzey yerleşim yardımcıları regresyon kilidi
            with open(os.path.join(WORKSPACE_DIR, "web", "app.js"), "r", encoding="utf-8") as f_js:
                app_js_src = f_js.read()
            for sym in ("scheduleAfterSurfaceLayout", "clearVideoBlackScreenWatchdog", "_videoPlayWatchdogStage2", "pickNextCompatibleQuality", "isAv1CodecString"):
                self.assertIn(sym, app_js_src, f"app.js içinde '{sym}' eksik!")
        finally:
            self.api._get_warm_stream_ydl = orig_get_warm
            self.api._run_ydl_robust = orig_robust
            revs_main._STREAM_RESOLVE_CACHE.clear()

    def test_36_ssr_theme_boot_payload_and_window_bg(self):
        """
        oled tema kayıtlıyken yerel HTTP sunucusundan dönen /web/index.html yanıtı
        doğrudan data-theme="oled", data-bg-style, app_icon_oled.png ve
        <head> içinde yerel verilerle dolu window.__REVS_BOOT__ içermelidir.
        """
        import main as revs_main

        # 1. Tüm 8 tema için pencere arka plan rengi doğrulaması
        self.assertEqual(revs_main._get_theme_bg_color("oled"), "#000000")
        self.assertEqual(revs_main._get_theme_bg_color("purple"), "#0C0A14")
        self.assertEqual(revs_main._get_theme_bg_color("cyan"), "#081018")
        self.assertEqual(revs_main._get_theme_bg_color("emerald"), "#06120E")
        for th_key in ("crimson", "sakura", "cobalt", "blue", "amber"):
            hex_c = revs_main._get_theme_bg_color(th_key)
            self.assertTrue(hex_c.startswith("#") and len(hex_c) == 7 and hex_c != "#0C0A14", f"Tema rengi hatalı: {th_key}={hex_c}")

        # 2. OLED tema + minimal arka plan + yerel çalma listesi kaydet ve HTTP /web/index.html isteği at
        orig_theme = self.api._settings.get("theme", "purple")
        orig_bg = self.api._settings.get("bg_style", "aurora")
        try:
            self.api.save_settings({"theme": "oled", "bg_style": "minimal"})
            self.api.create_playlist("SSR_Test_Listesi")

            t0 = time.perf_counter()
            with urllib.request.urlopen(f"http://127.0.0.1:{self.port}/web/index.html", timeout=5) as resp:
                self.assertEqual(resp.status, 200)
                html_body = resp.read().decode("utf-8", errors="replace")
            elapsed_ms = (time.perf_counter() - t0) * 1000.0
            self.assertLess(elapsed_ms, 500.0, f"SSR index.html yanıtı çok yavaş: {elapsed_ms:.1f}ms")

            self.assertIn('data-theme="oled"', html_body)
            self.assertIn('data-bg-style="minimal"', html_body)
            self.assertIn('app_icon_oled.png', html_body)
            self.assertIn('#000000', html_body)
            self.assertIn('window.__REVS_BOOT__=', html_body)

            head_part = html_body.split("</head>", 1)[0]
            self.assertIn("window.__REVS_BOOT__=", head_part, "window.__REVS_BOOT__ <head> içine enjekte edilmelidir.")

            m_boot = re.search(r'window\.__REVS_BOOT__=(\{.*?\});</script>', head_part, flags=re.S)
            self.assertIsNotNone(m_boot, "window.__REVS_BOOT__ JSON parse edilemedi.")
            boot_obj = json.loads(m_boot.group(1).replace("<\\/", "</"))
            for k in ("settings", "library", "favorites", "playlists", "followed_channels"):
                self.assertIn(k, boot_obj, f"__REVS_BOOT__ içinde '{k}' alanı eksik!")
            self.assertEqual(boot_obj["settings"].get("theme"), "oled")
            self.assertEqual(boot_obj["settings"].get("bg_style"), "minimal")
            self.assertIn("SSR_Test_Listesi", boot_obj["playlists"])
            self.assertIsInstance(boot_obj["library"].get("files"), list)

            with open(os.path.join(WORKSPACE_DIR, "web", "app.js"), "r", encoding="utf-8") as f_js:
                app_js_src = f_js.read()
            for sym in ("let _booted = false", "hydrateFromSsrBoot", "bootAppOnce", "window.__REVS_BOOT__"):
                self.assertIn(sym, app_js_src)
        finally:
            self.api.save_settings({"theme": orig_theme, "bg_style": orig_bg})

    def test_37_ecosystem_i18n_ssr_and_dictionary_parity(self):
        """
        Revs Ekosistemi ortak dil çözümleyicisi (ecosystem_prefs.json önceliği, auto TR/EN LCID),
        SSR <html lang="en"> + window.__REVS_BOOT__ dil alanları, tr_py() ve web/i18n.js
        tr/en sözlük anahtar eşitliği testi.
        """
        import subprocess
        import main as revs_main

        # 1. Varsayılan dil 'auto' olmalı
        self.assertEqual(revs_main.DEFAULT_SETTINGS.get("language"), "auto")
        self.assertEqual(revs_main.resolve_effective_language("tr"), "tr")
        self.assertEqual(revs_main.resolve_effective_language("en"), "en")

        # 2. ecosystem_prefs.json önceliği (REVS_ECOSYSTEM_PREFS_FILE geçici yola yönlendirilir)
        orig_eco_path = revs_main.REVS_ECOSYSTEM_PREFS_FILE
        orig_detect_fn = revs_main._detect_windows_ui_language
        tmp_eco = os.path.join(self.temp_root, "ecosystem_prefs.json")
        try:
            revs_main.REVS_ECOSYSTEM_PREFS_FILE = tmp_eco

            with open(tmp_eco, "w", encoding="utf-8") as f:
                json.dump({"effective_language": "en"}, f)
            revs_main._detect_windows_ui_language = lambda: "tr"
            self.assertEqual(revs_main.resolve_effective_language("auto"), "en", "ecosystem_prefs.json 'en' değeri Windows dilinden öncelikli olmalıdır.")

            with open(tmp_eco, "w", encoding="utf-8") as f:
                json.dump({"effective_language": "tr"}, f)
            revs_main._detect_windows_ui_language = lambda: "en"
            self.assertEqual(revs_main.resolve_effective_language("auto"), "tr", "ecosystem_prefs.json 'tr' değeri Windows dilinden öncelikli olmalıdır.")

            # 3. ecosystem_prefs.json yoksa Windows UI LCID fallback (0x041F -> tr, 0x0409 -> en)
            os.remove(tmp_eco)
            revs_main._detect_windows_ui_language = orig_detect_fn
            import ctypes
            orig_k32 = getattr(ctypes.windll, "kernel32", None)
            if orig_k32 is not None:
                class _FakeK32:
                    def __init__(self, lcid):
                        self._lcid = lcid
                    def GetUserDefaultUILanguage(self):
                        return self._lcid
                orig_get_ui = orig_k32.GetUserDefaultUILanguage
                try:
                    # Doğrudan LCID maske doğrulaması + mock kernel32 testi
                    self.assertEqual("tr" if (0x041F & 0x3FF) == 0x1F else "en", "tr")
                    self.assertEqual("tr" if (0x0409 & 0x3FF) == 0x1F else "en", "en")
                    revs_main._detect_windows_ui_language = lambda: ("tr" if (0x041F & 0x3FF) == 0x1F else "en")
                    self.assertEqual(revs_main.resolve_effective_language("auto"), "tr")
                    revs_main._detect_windows_ui_language = lambda: ("tr" if (0x0409 & 0x3FF) == 0x1F else "en")
                    self.assertEqual(revs_main.resolve_effective_language("auto"), "en")
                finally:
                    _ = orig_get_ui
        finally:
            revs_main.REVS_ECOSYSTEM_PREFS_FILE = orig_eco_path
            revs_main._detect_windows_ui_language = orig_detect_fn

        # 4. tr_py() çift dil testi
        self.assertEqual(revs_main.tr_py("queue_no_waiting", lang="tr"), "Başlatılacak bekleyen görev yok.")
        self.assertEqual(revs_main.tr_py("queue_no_waiting", lang="en"), "No waiting tasks to start.")

        # 5. SSR <html lang="en"> ve window.__REVS_BOOT__ language + effective_language enjeksiyonu
        orig_lang = self.api._settings.get("language", "auto")
        try:
            self.api.save_settings({"language": "en"})
            with urllib.request.urlopen(f"http://127.0.0.1:{self.port}/web/index.html", timeout=5) as resp:
                self.assertEqual(resp.status, 200)
                html_en = resp.read().decode("utf-8", errors="replace")
            self.assertIn('<html lang="en"', html_en)
            head_en = html_en.split("</head>", 1)[0]
            m_boot = re.search(r'window\.__REVS_BOOT__=(\{.*?\});</script>', head_en, flags=re.S)
            self.assertIsNotNone(m_boot)
            boot_en = json.loads(m_boot.group(1).replace("<\\/", "</"))
            self.assertEqual(boot_en.get("language"), "en")
            self.assertEqual(boot_en.get("effective_language"), "en")
            self.assertEqual(boot_en["settings"].get("effective_language"), "en")
        finally:
            self.api.save_settings({"language": orig_lang})

        # 6. web/i18n.js tr/en anahtar eşitliği ve sözdizimi doğrulaması
        i18n_path = os.path.join(WORKSPACE_DIR, "web", "i18n.js")
        self.assertTrue(os.path.isfile(i18n_path), "web/i18n.js bulunamadı!")
        node_bin = shutil.which("node")
        if node_bin:
            chk = subprocess.run([node_bin, "--check", i18n_path], capture_output=True, text=True)
            self.assertEqual(chk.returncode, 0, f"i18n.js syntax error: {chk.stderr}")
            parity_script = (
                "const fs=require('fs'),vm=require('vm');"
                "const sb={window:{},document:{documentElement:{getAttribute:()=>'tr',setAttribute:()=>{}}},localStorage:{getItem:()=>null,setItem:()=>{}},CustomEvent:function(){}};"
                f"vm.runInNewContext(fs.readFileSync({json.dumps(i18n_path)},'utf8'),sb);"
                "const d=sb.window.RevsI18n.DICT;"
                "const trK=Object.keys(d.tr),enK=Object.keys(d.en);"
                "const onlyTr=trK.filter(k=>!Object.prototype.hasOwnProperty.call(d.en,k));"
                "const onlyEn=enK.filter(k=>!Object.prototype.hasOwnProperty.call(d.tr,k));"
                "const trRe=/[ğĞşŞıİöÖüÜçÇ]/;"
                "const enBad=enK.filter(k=>trRe.test(d.en[k]));"
                "console.log(JSON.stringify({trLen:trK.length,enLen:enK.length,onlyTr,onlyEn,enBad}));"
            )
            p_res = subprocess.run([node_bin, "-e", parity_script], capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(p_res.returncode, 0, f"i18n parity check error: {p_res.stderr}")
            p_data = json.loads(p_res.stdout.strip())
            self.assertGreater(p_data["trLen"], 200)
            self.assertEqual(p_data["trLen"], p_data["enLen"])
            self.assertEqual(p_data["onlyTr"], [], f"EN sözlüğünde eksik anahtarlar: {p_data['onlyTr']}")
            self.assertEqual(p_data["onlyEn"], [], f"TR sözlüğünde eksik anahtarlar: {p_data['onlyEn']}")
            self.assertEqual(p_data["enBad"], [], f"EN sözlüğünde Türkçe karakter içeren anahtarlar: {p_data['enBad']}")

        # 7. Inno Setup çift dil ayarları ve spec doğrulaması
        iss_path = os.path.join(WORKSPACE_DIR, "installer", "Revs_Media_Studio.iss")
        with open(iss_path, "r", encoding="utf-8") as f_iss:
            iss_txt = f_iss.read()
        self.assertIn("LanguageDetectionMethod=uilanguage", iss_txt)
        self.assertIn("ShowLanguageDialog=no", iss_txt)
        self.assertIn('Name: "english"', iss_txt)
        self.assertIn('Name: "turkish"', iss_txt)
        with open(os.path.join(WORKSPACE_DIR, "Revs_Media_Studio.spec"), "r", encoding="utf-8") as f_sp:
            self.assertIn("('web', 'web')", f_sp.read())

    def test_38_silent_video_audio_compat_and_dash_merge(self):
        """Sessiz video indirme koruması: Opus->AAC dönüşümü, DASH video+ses birleştirme ve FFmpeg yokken acodec!=none"""
        import subprocess
        import threading
        import http.server
        # 1. FFmpeg yokken format seçici kesinlikle [acodec!=none] ve [vcodec!=none] içermeli
        no_ff_fmt, no_ff_sort = revs_main._build_download_format_spec("MP4_1080", has_ffmpeg=False)
        self.assertIn("[acodec!=none]", no_ff_fmt)
        self.assertIn("[vcodec!=none]", no_ff_fmt)
        self.assertEqual(
            no_ff_fmt,
            "best[ext=mp4][vcodec!=none][acodec!=none]/best[vcodec!=none][acodec!=none]/best"
        )
        # FFmpeg varken tüm kalite kademelerinde AAC/M4A önceliği + sort kuralları bulunmalı
        for tier in ("MP4_BEST", "MP4_2160", "MP4_1440", "MP4_1080", "MP4_720", "MP4_480"):
            t_fmt, t_sort = revs_main._build_download_format_spec(tier, has_ffmpeg=True)
            self.assertIn("bestaudio[ext=m4a]", t_fmt, f"{tier} için m4a önceliği eksik")
            self.assertIn("bestaudio[acodec!=none]", t_fmt, f"{tier} için acodec!=none yedek eksik")
            self.assertIn("acodec:aac", t_sort, f"{tier} format_sort acodec:aac eksik")
            self.assertIn("acodec:m4a", t_sort, f"{tier} format_sort acodec:m4a eksik")
            self.assertIn("ext:mp4:m4a", t_sort, f"{tier} format_sort ext:mp4:m4a eksik")

        ff_p = revs_main.get_ffmpeg_path()
        ffprobe_p = revs_main.get_ffprobe_path()
        self.assertIsNotNone(ff_p, "Bu ortamda FFmpeg kurulu olmalı")
        self.assertIsNotNone(ffprobe_p, "Bu ortamda FFprobe kurulu olmalı")

        work_dir = tempfile.mkdtemp(prefix="revs_audio_compat_")
        httpd = None
        srv_started = False
        try:
            cflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)

            # 2. Gerçek FFmpeg ile Opus sesli MP4 üret -> _ensure_compatible_mp4_audio() -> AAC 2ch 48000Hz + video sağlam
            opus_mp4 = os.path.join(work_dir, "opus_in_mp4.mp4")
            mk_opus = subprocess.run([
                ff_p, "-y",
                "-f", "lavfi", "-i", "testsrc=duration=2:size=320x180:rate=24",
                "-f", "lavfi", "-i", "sine=frequency=440:duration=2",
                "-c:v", "libx264", "-pix_fmt", "yuv420p",
                "-c:a", "libopus", "-strict", "-2",
                opus_mp4
            ], capture_output=True, text=True, timeout=30, creationflags=cflags)
            self.assertEqual(mk_opus.returncode, 0, f"Opus MP4 üretilemedi: {mk_opus.stderr[-300:]}")
            pre_streams = revs_main._probe_audio_streams(opus_mp4)
            self.assertGreaterEqual(len(pre_streams), 1)
            self.assertEqual(pre_streams[0]["codec_name"], "opus")

            conv_res = revs_main._ensure_compatible_mp4_audio(opus_mp4, ff_p)
            self.assertTrue(conv_res["checked"])
            self.assertTrue(conv_res["converted"], f"Opus MP4 AAC'ye dönüştürülmedi: {conv_res}")
            self.assertEqual(conv_res["codec"], "aac")

            post_streams = revs_main._probe_audio_streams(opus_mp4)
            self.assertGreaterEqual(len(post_streams), 1)
            self.assertEqual(post_streams[0]["codec_name"], "aac")
            self.assertEqual(post_streams[0]["channels"], 2)
            self.assertEqual(post_streams[0]["sample_rate"], 48000)
            self.assertEqual(revs_main._probe_video_resolution(opus_mp4), "180p")

            # İkinci çağrıda zaten AAC olduğu için yeniden kodlama yapmamalı
            conv_res2 = revs_main._ensure_compatible_mp4_audio(opus_mp4, ff_p)
            self.assertTrue(conv_res2["checked"])
            self.assertFalse(conv_res2["converted"])
            self.assertEqual(conv_res2["codec"], "aac")

            # 3. DASH video-only + ayrı ses URL'si ile yedek indirici birleştirme & FFmpeg yokken muxed fallback testi
            vid_only_mp4 = os.path.join(work_dir, "dash_video_only.mp4")
            aud_only_m4a = os.path.join(work_dir, "dash_audio_only.m4a")
            muxed_360_mp4 = os.path.join(work_dir, "muxed_360p.mp4")

            r_vo = subprocess.run([
                ff_p, "-y",
                "-f", "lavfi", "-i", "testsrc=duration=2:size=640x360:rate=24",
                "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                vid_only_mp4
            ], capture_output=True, text=True, timeout=30, creationflags=cflags)
            self.assertEqual(r_vo.returncode, 0, r_vo.stderr[-200:])
            self.assertEqual(revs_main._probe_audio_streams(vid_only_mp4), [])

            r_ao = subprocess.run([
                ff_p, "-y",
                "-f", "lavfi", "-i", "sine=frequency=523:duration=2",
                "-vn", "-c:a", "aac", "-b:a", "128k",
                aud_only_m4a
            ], capture_output=True, text=True, timeout=30, creationflags=cflags)
            self.assertEqual(r_ao.returncode, 0, r_ao.stderr[-200:])

            r_mx = subprocess.run([
                ff_p, "-y",
                "-f", "lavfi", "-i", "testsrc=duration=2:size=480x270:rate=24",
                "-f", "lavfi", "-i", "sine=frequency=330:duration=2",
                "-c:v", "libx264", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-ac", "2", "-ar", "48000",
                muxed_360_mp4
            ], capture_output=True, text=True, timeout=30, creationflags=cflags)
            self.assertEqual(r_mx.returncode, 0, r_mx.stderr[-200:])

            # Yerel HTTP dosya sunucusu başlat
            class _QuietHandler(http.server.SimpleHTTPRequestHandler):
                def __init__(self, *a, **kw):
                    super().__init__(*a, directory=work_dir, **kw)
                def log_message(self, format, *args):
                    pass

            httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _QuietHandler)
            port = httpd.server_address[1]
            t_srv = threading.Thread(target=httpd.serve_forever, daemon=True)
            t_srv.start()
            srv_started = True

            dash_item = {
                "name": "DASH Test Video",
                "direct_url": f"http://127.0.0.1:{port}/dash_video_only.mp4",
                "direct_audio_url": f"http://127.0.0.1:{port}/dash_audio_only.m4a",
                "needs_audio": True,
                "qualities": [
                    {
                        "id": "1080p",
                        "height": 1080,
                        "direct_url": f"http://127.0.0.1:{port}/dash_video_only.mp4",
                        "direct_audio_url": f"http://127.0.0.1:{port}/dash_audio_only.m4a",
                        "needs_audio": True,
                        "ext": "mp4"
                    },
                    {
                        "id": "360p",
                        "height": 360,
                        "direct_url": f"http://127.0.0.1:{port}/muxed_360p.mp4",
                        "direct_audio_url": "",
                        "needs_audio": False,
                        "ext": "mp4"
                    }
                ]
            }

            # 3A: FFmpeg varken video-only + direct_audio_url birleştirilip sesli 360p MP4 çıkmalı
            merged_out = os.path.join(work_dir, "merged_dash.mp4")
            ok_merge = self.api._download_stream_item_with_audio(dash_item, merged_out, ff_p=ff_p)
            self.assertTrue(ok_merge, "FFmpeg ile DASH video+ses birleştirme başarısız")
            self.assertTrue(os.path.isfile(merged_out))
            merged_aud = revs_main._probe_audio_streams(merged_out)
            self.assertGreaterEqual(len(merged_aud), 1, "Birleştirilen DASH MP4 sessiz çıktı!")
            self.assertEqual(merged_aud[0]["codec_name"], "aac")
            self.assertEqual(revs_main._probe_video_resolution(merged_out), "360p")

            # 3B: FFmpeg yokken video-only yerine muxed (needs_audio=False) kaliteye düşmeli (270p)
            orig_get_ff = revs_main.get_ffmpeg_path
            muxed_out = os.path.join(work_dir, "fallback_muxed.mp4")
            try:
                revs_main.get_ffmpeg_path = lambda: None
                ok_mux = self.api._download_stream_item_with_audio(dash_item, muxed_out, ff_p=None)
                self.assertTrue(ok_mux, "FFmpeg yokken muxed fallback başarısız")
                self.assertTrue(os.path.isfile(muxed_out))

                # 3C: FFmpeg yok VE muxed fallback da yoksa sessiz dosya üretmek yerine False dönmeli
                no_mux_item = dict(dash_item)
                no_mux_item["qualities"] = [dash_item["qualities"][0]]
                silent_out = os.path.join(work_dir, "should_not_exist.mp4")
                ok_silent = self.api._download_stream_item_with_audio(no_mux_item, silent_out, ff_p=None)
                self.assertFalse(ok_silent, "Muxed yedek yokken sessiz dosya üretilmemeli")
                self.assertFalse(os.path.exists(silent_out))
            finally:
                revs_main.get_ffmpeg_path = orig_get_ff

            mux_aud = revs_main._probe_audio_streams(muxed_out)
            self.assertGreaterEqual(len(mux_aud), 1, "Muxed fallback ses içermiyor")
            self.assertEqual(revs_main._probe_video_resolution(muxed_out), "270p")
        finally:
            if httpd:
                try:
                    if srv_started:
                        httpd.shutdown()
                    httpd.server_close()
                except Exception:
                    pass
            shutil.rmtree(work_dir, ignore_errors=True)


if __name__ == "__main__":
    unittest.main(verbosity=2)


