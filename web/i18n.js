/* ==========================================================================
   Revs Media Studio v5.0 Master Edition — Revs Ecosystem i18n Engine (TR/EN)
   window.RevsI18n = { t, applyTranslations, getLang, setLang }
   ========================================================================== */
(function () {
  'use strict';

  const DICT = {
    tr: {
      // ---- Uygulama & Pencere ----
      'app.title': 'Revs Media Studio v5.0 Master Edition',
      'win.resize_w': 'Genişlet',
      'win.resize_h': 'Yükselt',
      'win.resize_both': 'Boyutlandır',
      'win.minimize': 'Simge Durumuna Küçült',
      'win.minimize_aria': 'Küçült',
      'win.maximize': 'Ekranı Kapla / Geri Yükle',
      'win.maximize_aria': 'Ekranı Kapla',
      'win.close': 'Kapat',
      'win.settings_aria': 'Ayarlar',

      // ---- Sol Menü (Sidebar) ----
      'nav.home': 'Ana Sayfa',
      'nav.channels': 'Kanallar & Takip',
      'nav.library': 'Kütüphanem & Diziler',
      'nav.downloader': 'İndirici & Arama',
      'nav.queue': 'İndirme Kuyruğu',
      'nav.music': 'Müzik Çalar',
      'nav.cinema': 'Video Oynatıcı',
      'nav.obs': 'OBS Overlay',
      'nav.downloads_folder': 'İndirilenler',
      'nav.mini_player': 'Mini Çalar',

      // ---- Eksik Servisler Bandı ----
      'banner.missing_title': 'Eksik Sistem Servisleri Tespit Edildi',
      'banner.missing_desc': 'Bazı medya servisleri henüz yüklü değil. Tam performans için Ayarlar > Bileşenler sekmesinden indirebilirsiniz.',
      'banner.missing_desc_list': 'Eksik araçlar: {items}. Hızlı kurulum veya Ayarlar > Bileşenler sekmesinden tek tıkla indirebilirsiniz.',
      'banner.goto_settings': '⚙️ Ayarlara Git & İndir',
      'banner.install_now': '⚡ Şimdi Otomatik Kur',
      'banner.dismiss_title': 'Bu oturum için gizle',

      // ---- Ana Sayfa ----
      'home.heading': '🏠 Ana Sayfa',
      'home.checking_account': 'YouTube Hesabı Kontrol Ediliyor...',
      'home.badge_title': 'YouTube Hesabı Bağlantı Durumu',
      'home.view_grid': 'Kart',
      'home.view_list': 'Liste',
      'home.view_grid_title': 'Kart (Grid) Görünümü',
      'home.view_list_title': 'Kompakt Liste Görünümü (Daha Fazla Video)',
      'home.refresh': 'Yenile',
      'home.yt_login': '🔑 YouTube Girişi',
      'home.yt_login_title': 'Uygulama İçinde Doğrudan YouTube / Google Hesabına Giriş Yap',
      'home.account_btn': '⚙️ Hesap',
      'home.account_btn_title': 'Çerez ve Hesap Durumu Ayarları',
      'home.account_ready_title': 'Kişiselleştirilmiş Akış Hazır',
      'home.account_ready_desc': 'Uygulama içinden giriş yapabilir, tarayıcı oturumunuzu seçebilir veya cookies.txt aktarabilirsiniz.',
      'home.sign_in': '🔑 Giriş Yap',
      'home.auto_browser': '🌐 Otomatik',
      'home.cookie_file': 'Çerez Dosyası',
      'home.hide_title': 'Gizle',
      'home.cat_all': '🌟 Tümü (Sana Özel)',
      'home.cat_followed': '⭐ Takip Ettiklerim',
      'home.cat_music': '🎵 Müzik & Klipler',
      'home.cat_gaming': '🎮 Oyun & Eğlence',
      'home.loading_videos': 'Videolar yükleniyor...',
      'home.empty_videos': 'Bu kategoride henüz video bulunamadı. Yenile butonuna tıklayarak tekrar deneyebilirsiniz.',
      'home.load_more': '⬇️ Daha Fazla Video Yükle',
      'home.badge_connected': 'YouTube: {name} Bağlı',
      'home.title_connected': 'YouTube Hesabınız Bağlandı ({name})',
      'home.desc_connected': 'Önerilen video ve abonelik akışınız doğrudan hesabınızdan yükleniyor.',
      'home.badge_expired': 'YouTube Oturumu Süresi Doldu',
      'home.title_expired': 'YouTube Oturum Süresi Doldu',
      'home.desc_expired': 'YouTube çerezlerinizin süresi dolmuş. Yenilemek için lütfen tekrar giriş yapın.',
      'home.btn_renew_session': '⚠️ Oturum Yenile',
      'home.badge_personalized': 'Kişiselleştirilmiş Akış',
      'home.title_personalized': 'Kişiselleştirilmiş Akış Modu',
      'home.desc_personalized': 'Takip edilen kanallar, izleme geçmişi ve popüler trendler akıllıca birleştirildi.',

      // ---- İndirici & Arama ----
      'dl.heading': 'YouTube Arama & Medya İndirici',
      'dl.search_placeholder': "YouTube'da video/şarkı ara veya bağlantı yapıştır...",
      'dl.search_btn': 'Ara',
      'dl.format_label': 'Format & Kalite',
      'dl.fmt_best': '🎬 MP4 - En Yüksek Kalite (4K / 2K / 1080p)',
      'dl.fmt_2160': '🎬 MP4 - 2160p 4K Ultra HD',
      'dl.fmt_1440': '🎬 MP4 - 1440p 2K Quad HD',
      'dl.fmt_1080': '🎬 MP4 - 1080p Full HD',
      'dl.fmt_720': '🎬 MP4 - 720p HD',
      'dl.fmt_480': '🎬 MP4 - 480p SD',
      'dl.fmt_mp3_320': '🎵 MP3 - 320 kbps',
      'dl.fmt_mp3_192': '🎵 MP3 - 192 kbps',
      'dl.fmt_flac': '🎧 FLAC - Kayıpsız',
      'dl.fmt_wav': '🎧 WAV - Ham Ses',
      'dl.cat_label': 'Kategori',
      'dl.cat_series': '📺 Dizi / Seri',
      'dl.cat_music': '🎵 Müzik',
      'dl.cat_watch': '🎬 İzlemelik',
      'dl.cat_general': '📁 Genel',
      'dl.series_label': 'Klasör / Seri Adı (İsteğe Bağlı)',
      'dl.series_placeholder': 'Örn: Favoriler, Sezon 1...',
      'dl.followed_strip': '⭐ Takip Edilen Kanallar',
      'dl.all_channels_btn': 'Tüm Kanallar ➔',
      'dl.preview_title_default': 'Video Başlığı',
      'dl.preview_channel_default': 'Kanal Adı',
      'dl.preview_channel_title': 'Kanal videolarını görüntüle',
      'dl.follow_btn': '➕ Takip Et',
      'dl.following_btn': '⭐ Takipte',
      'dl.audio_opts_title': '🎙️ Dil & Altyazı Seçenekleri',
      'dl.audio_sub': '📝 Türkçe Altyazılı (Orijinal Ses)',
      'dl.audio_dub': '🎙️ Türkçe Dublaj',
      'dl.sub_label': 'Altyazı:',
      'dl.sub_embedded': '📦 Videoya Gömülü (Soft-Sub) + .srt Dosyası',
      'dl.sub_external': '📄 Sadece Harici .srt Dosyası',
      'dl.quality_label': '🎬 Kalite:',
      'dl.q_best': 'En Yüksek Kalite (4K / 1080p)',
      'dl.q_2160': '2160p 4K Ultra HD',
      'dl.q_1440': '1440p 2K Quad HD',
      'dl.q_1080': '1080p Full HD',
      'dl.q_720': '720p HD',
      'dl.q_480': '480p SD',
      'dl.watch_btn': 'İzle',
      'dl.listen_btn': '🎧 Dinle',
      'dl.download_now_btn': '⚡ İndir',
      'dl.add_queue_btn': '➕ Kuyruk',
      'dl.results_heading': 'Arama Sonuçları',
      'dl.zero_videos': '0 Video',
      'dl.view_aria': 'Görünüm',
      'dl.card_btn': '⊞ Kart',
      'dl.list_btn': '☰ Liste',
      'dl.load_more': '➕ Daha Fazla Yükle',
      'dl.watch_tooltip': 'İndirmeden İzle',
      'dl.listen_tooltip': 'İndirmeden Dinle',

      // ---- Kanallar & Takip ----
      'ch.heading': '📺 Kanallar & Takip',
      'ch.discover': '🔍 Kanal Keşfet',
      'ch.followed': '⭐ Takip Edilenler',
      'ch.search_placeholder': 'YouTube kanalı ara (örn: Barış Özcan, Netd Müzik, @kanal)...',
      'ch.search_btn': 'Kanal Ara',
      'ch.suggested_label': 'Önerilen:',
      'ch.chip_1': 'Barış Özcan',
      'ch.chip_2': 'Netd Müzik',
      'ch.chip_3': 'Evrim Ağacı',
      'ch.chip_4': 'NatGeo TR',
      'ch.chip_5': 'Spor',
      'ch.my_channels': '⭐ Kanallarım',
      'ch.no_followed': 'Henüz takip edilen kanal yok.',
      'ch.found_channels': 'Bulunan Kanallar',
      'ch.clear': '✕ Temizle',
      'ch.select_channel': 'Kanal Seçin',
      'ch.badge': 'KANAL',
      'ch.filter_placeholder': '🔍 Videolarda ara...',
      'ch.sort_title': 'Sırala',
      'ch.sort_newest': '🕒 En Yeni',
      'ch.sort_popular': '🔥 Popüler',
      'ch.sort_duration': '⏱️ Süre',
      'ch.sort_az': '🔤 A-Z',
      'ch.grid_title': 'Kart Görünümü',
      'ch.list_title': 'Liste Görünümü',
      'ch.watch_all': '▶ Tümünü İzle',
      'ch.watch_all_title': 'Tümünü Sırayla İzle',
      'ch.empty_stage': '📺 Görüntülemek için sol listeden bir kanal seçin.',
      'ch.load_more': '➕ Daha Fazla Video Yükle',
      'ch.followed_count': '{count} takip edilen kanal',

      // ---- İndirme Kuyruğu ----
      'queue.start': 'Kuyruğu Başlat',
      'queue.pause': 'Kuyruğu Duraklat',
      'queue.clear': 'Temizle',
      'queue.empty': 'İndirme kuyruğu şu an boş. İndirici sekmesinden video veya müzik ekleyebilirsiniz.',
      'queue.status_waiting': 'Bekliyor',
      'queue.status_downloading': 'İndiriliyor',
      'queue.status_done': 'Tamamlandı',
      'queue.status_error': 'Hata',
      'queue.status_paused': 'Duraklatıldı',
      'queue.show_folder': 'Klasörde Göster',
      'queue.remove': 'Listeden Kaldır',
      'queue.start_now': 'Şimdi İndir',
      'queue.move_up': 'Yukarı Taşı',
      'queue.move_down': 'Aşağı Taşı',
      'queue.no_waiting_msg': 'Başlatılacak bekleyen görev yok.',

      // ---- Kütüphane & Diziler ----
      'lib.heading': 'Medya Kütüphanem',
      'lib.new_folder': '➕ Yeni Klasör',
      'lib.refresh': '🔄 Yenile',
      'lib.search_placeholder': '🔍 Kütüphanede ara...',
      'lib.filter_all': 'Tümü (',
      'lib.filter_series': '📺 Diziler (',
      'lib.filter_videos': '🎬 Videolar (',
      'lib.filter_screenshots': '📸 Kareler (',
      'lib.filter_fav': '❤️ Favoriler (',
      'lib.sort_title': 'Sıralama Ölçütü',
      'lib.sort_az': '⇅ A-Z',
      'lib.sort_size': '📦 Boyut',
      'lib.back': '⬅️ Geri',
      'lib.series_default': '📁 Dizi Adı',
      'lib.zero_episodes': '0 Bölüm',
      'lib.episodes_count': '{count} Bölüm',
      'lib.play_all': '▶ Tümünü Oynat',
      'lib.delete': '🗑️ Sil',
      'lib.folder': 'Klasör',
      'lib.view_episodes': 'Bölümleri Gör',
      'lib.empty_screenshots': "Henüz yakalanmış bir video karesi bulunmuyor. Video Oynatıcıda '📸 Kare Yakala' tuşuna bastığınızda fotoğraflar otomatik olarak buraya kaydedilir.",
      'lib.empty_series': "Henüz oluşturulmuş bir dizi veya seri bulunmuyor. '➕ Yeni Klasör' butonunu kullanabilirsiniz.",
      'lib.empty_videos': 'Bu filtrede henüz video bulunmuyor.',
      'lib.ss_zoom': 'Tam Boyutlu Görüntüle',
      'lib.ss_preview': 'Büyüt / Önizle',
      'lib.ss_set_bg': 'Uygulama Arka Planı Yap',
      'lib.ss_delete': 'Görseli Sil',
      'lib.fav_add': 'Favorilere Ekle',
      'lib.fav_remove': 'Favorilerden Çıkar',
      'lib.change_cat': "Kategori / Etiket Değiştir (Müzik, Dizi veya İzlemelik'e Taşı)",
      'lib.open_vlc': 'Harici Oynatıcıda (VLC) Aç',
      'lib.delete_file': 'Dosyayı Sil',
      'lib.new_series_title': 'Yeni Dizi / Seri Klasörü',
      'lib.new_series_msg': 'Oluşturmak istediğiniz dizi veya seri klasörünün adını girin:',
      'lib.new_series_placeholder': 'Örn: Dizi Adı, Kurs Adı...',

      // ---- Müzik Çalar ----
      'music.playlists_heading': 'Çalma Listelerim',
      'music.all_music': '🎵 Tüm Müzikler',
      'music.favorites': '❤️ Favorilerim',
      'music.new_pl_placeholder': 'Yeni liste adı...',
      'music.create_title': 'Oluştur',
      'music.banner_tag': 'MÜZİK ÇALAR',
      'music.banner_tag_live': '🔴 CANLI MÜZİK AKIŞI (İNDİRMEDEN)',
      'music.none_selected': 'Henüz müzik seçilmedi',
      'music.play_pause_title': 'Oynat / Duraklat',
      'music.bg_mode': '🎧 Arka Plan Modu',
      'music.bg_mode_title': 'Arka Plan / Oyun Müzik Modu (Sohbet ve oyun seslerini bastırmayan hafif ses: %18)',
      'music.mini_btn': '🗗 Mini Çalar',
      'music.download_btn': '📥 İndir',
      'music.subtab_library': '🎵 Müzik Kütüphanem',
      'music.subtab_recs': '✨ Sana Özel Öneriler',
      'music.badge_discover': 'Keşfet',
      'music.subtab_ytmusic': '🔴 YouTube Müzik',
      'music.badge_live': 'Canlı',
      'music.search_placeholder': '🔍 Müziklerde ara...',
      'music.play_all': '▶ Tümünü Çal',
      'music.shuffle': '🔀 Karıştır',
      'music.recs_heading': '✨ Önerilen Şarkılar',
      'music.smart_discover': 'Akıllı Keşif',
      'music.rec_search_placeholder': '🎸 Sanatçı veya tarz ara...',
      'music.auto_radio_on': '📻 Otomatik Radyo: Açık',
      'music.auto_radio_off': '📻 Otomatik Radyo: Kapalı',
      'music.recs_empty': '🎵 Bir şarkı çaldığınızda veya yukarıdan bir tarz seçtiğinizde öneriler burada listelenir.',
      'music.ytm_search_placeholder': "YouTube Müzik'te ara (şarkı adı, sanatçı, albüm veya oynatma listesi linki)...",
      'music.ytm_search_btn': '🔍 Müzik Ara',
      'music.ytm_paste_btn': '📋 Link Yapıştır',
      'music.ytm_paste_title': 'Panodan YouTube Playlist / Müzik Linki Yapıştır',
      'music.ytm_cat_trending': '🔥 Trendler & Zirve',
      'music.ytm_cat_pop': '🇹🇷 Türkçe Pop Hit',
      'music.ytm_cat_rap': '🎧 Türkçe Rap & Trap',
      'music.ytm_cat_acoustic': '☕ Akustik & Sakin',
      'music.ytm_cat_rock': '🎸 Rock & Alternatif',
      'music.ytm_cat_lofi': '🌙 Lo-Fi & Chill',
      'music.ytm_cat_global': '🌍 Global Top Hits',
      'music.ytm_cat_edm': '⚡ Elektronik & Dans',
      'music.ytm_title_default': '🔴 YouTube Müzik: Trend Hit Şarkılar',
      'music.zero_tracks': '0 Parça',
      'music.tracks_count': '{count} Parça',
      'music.listen_all': '▶ Tümünü Dinle',
      'music.listen_all_title': 'Tüm Şarkıları Sırayla Çal',
      'music.refresh_list_title': 'Listeyi Yenile',
      'music.web_btn': '🌐 Web',
      'music.open_browser_title': 'Tarayıcıda Aç',
      'music.ytm_loading': '⏳ YouTube Müzik parçaları yükleniyor...',
      'music.empty_library': 'Bu çalma listesinde henüz müzik bulunmuyor.',

      // ---- Video / Sinema Oynatıcı ----
      'cinema.badge': 'VİDEO OYNATICI',
      'cinema.badge_live': '🔴 CANLI AKIŞ ({quality})',
      'cinema.none_selected': 'Henüz video seçilmedi',
      'cinema.dl_video': '📥 Bu Videoyu İndir',
      'cinema.dual_off': '📺 Ana Pencerede de Oynat: Kapalı',
      'cinema.dual_on': '📺 Ana Pencerede de Oynat: Açık',
      'cinema.watch_link': "🌐 Linkten / YouTube'dan İzle",
      'cinema.repair': '🔧 Videoyu Onar',
      'cinema.open_file': 'Dosya Aç',
      'cinema.unsupported': 'Tarayıcınız video oynatmayı desteklemiyor.',
      'cinema.idle_hint': 'Oynatmak için Kütüphaneden bir video seçin veya dosya açın.',
      'cinema.loading_badge': '⚡ YÜKSEK KALİTELİ CANLI AKIŞ BAĞLANIYOR',
      'cinema.loading_title': 'Video Hazırlanıyor...',
      'cinema.loading_sub': '1080p Full HD görüntü ve stüdyo ses akışı senkronize ediliyor...',
      'cinema.popout_badge': '🗗 AYRILABİLİR VİDEO OYNATICI AKTİF',
      'cinema.popout_title': 'Video Küçük Oynatıcıya Taşındı',
      'cinema.popout_desc_1': 'İsterseniz videoyu ana pencerede de eşzamanlı ve',
      'cinema.popout_desc_strong': '%100 senkronize',
      'cinema.popout_desc_2': 'şekilde oynatmaya devam edebilirsiniz.',
      'cinema.popout_dual_btn': '📺 Ana Pencerede de Eşzamanlı Oynat',
      'cinema.popout_return_btn': '🗖 Ayrılabilir Oynatıcıyı Kapat & Buraya Al',
      'cinema.ratio_default': 'Varsayılan',
      'cinema.ratio_default_full': 'Varsayılan (Orijinal)',
      'cinema.ratio_169': '16:9 Geniş Ekran',
      'cinema.ratio_219': '21:9 Sinema (Ultrawide)',
      'cinema.ratio_43': '4:3 Klasik TV',
      'cinema.ratio_fill': 'Ekranı Doldur (Tam Esnet)',
      'cinema.ratio_zoom': 'Sinema Yakınlaştır (Kırp)',
      'cinema.speed_05': '0.5x Yavaş',
      'cinema.speed_10': '1.0x Normal',
      'cinema.speed_20': '2.0x Hızlı',
      'cinema.sub_select_title': 'Harici Altyazı Dosyası (.vtt, .srt) Seç',

      // ---- Ekolayzer ----
      'eq.heading': '10 Bant Stüdyo Ekolayzerı',
      'eq.subtitle': 'Donanım hızlandırmalı Web Audio API ile sıfır gecikmeli profesyonel ses işleme.',
      'eq.reset': '🔄 Sıfırla',
      'eq.power_on': 'Ekolayzer Açık',
      'eq.presets_label': 'Hazır Ses Profilleri:',
      'eq.preset_flat': '⚖️ Doğal (Düz)',
      'eq.preset_bass': '🔥 Yoğun Bas (Subwoofer)',
      'eq.preset_rock': '🎸 Rock & Metal',
      'eq.preset_pop': '🎤 Pop & Netlik',
      'eq.preset_electronic': '🎧 Elektronik / Club',
      'eq.preset_vocal': '🗣️ Vokal & Diyalog',
      'eq.preset_jazz': '🎷 Akustik & Jazz',
      'eq.preset_classical': '🎻 Klasik & Sinematik',
      'eq.preset_live': '🏟️ Canlı Konser',
      'eq.bass_label': 'Ekstra Subwoofer Bas Güçlendirici (Derin Vuruş & Titreşim):',
      'eq.zone_left_title': 'SOL BÖLGE (Baslar):',
      'eq.zone_left_desc': 'Derin sarsıntı, davul vuruşu ve ses dolgunluğu',
      'eq.zone_mid_title': 'ORTA BÖLGE (Gövde & Vokal):',
      'eq.zone_mid_desc': 'Enstrüman sıcaklığı ve insan sesi netliği',
      'eq.zone_right_title': 'SAĞ BÖLGE (Tizler):',
      'eq.zone_right_desc': 'Zil detayları, keskinlik ve kristal ferahlık',
      'eq.band_0_title': 'Derin Bas', 'eq.band_0_sub': 'Alt Titreşim', 'eq.band_0_tip': 'Subwoofer derin sarsıntı ve uğultu frekansı (32 Hz)',
      'eq.band_1_title': 'Güçlü Bas', 'eq.band_1_sub': 'Davul & Kick', 'eq.band_1_tip': 'Ana bas vuruşları ve davul tok sesi (64 Hz)',
      'eq.band_2_title': 'Üst Bas', 'eq.band_2_sub': 'Dolgunluk', 'eq.band_2_tip': 'Bas gitar ve sesin alt gövde dolgunluğu (125 Hz)',
      'eq.band_3_title': 'Alt Gövde', 'eq.band_3_sub': 'Sıcaklık', 'eq.band_3_tip': 'Müziğin sıcaklığı ve akustik dolgunluğu (250 Hz)',
      'eq.band_4_title': 'Orta Ses', 'eq.band_4_sub': 'Enstrüman', 'eq.band_4_tip': 'Gitar, piyano ve ana enstrüman gövdesi (500 Hz)',
      'eq.band_5_title': 'Ana Vokal', 'eq.band_5_sub': 'İnsan Sesi', 'eq.band_5_tip': 'Şarkıcı ve konuşma sesinin merkez frekansı (1 kHz)',
      'eq.band_6_title': 'Ön Vokal', 'eq.band_6_sub': 'Netlik', 'eq.band_6_tip': 'Vokal anlaşılırlığı ve solo enstrüman öne çıkışı (2 kHz)',
      'eq.band_7_title': 'Detay & Zil', 'eq.band_7_sub': 'Parlaklık', 'eq.band_7_tip': 'Zil vuruşları, pena ve ses netliği (4 kHz)',
      'eq.band_8_title': 'Tiz Sesler', 'eq.band_8_sub': 'Keskinlik', 'eq.band_8_tip': 'Üst tiz parlaklığı ve akustik detaylar (8 kHz)',
      'eq.band_9_title': 'Kristal Hava', 'eq.band_9_sub': 'Ferahlık', 'eq.band_9_tip': 'Stüdyo ferahlığı ve en ince kristal tizler (16 kHz)',

      // ---- OBS Overlay ----
      'obs.heading': '📡 OBS Studio Yayıncı Overlay Merkezi (v5.0)',
      'obs.subtitle': 'Yayınlarınızda ve videolarınızda çalan şarkıyı/medyayı gerçek zamanlı, şeffaf ve animasyonlu olarak OBS ekranınıza yansıtın.',
      'obs.copy_link': '📋 OBS Linkini Kopyala',
      'obs.test_browser': '🌐 Tarayıcıda Test Et',
      'obs.conn_title': '🛡️ OBS Studio Bağlantı Seçenekleri (%100 Yerel & Dış Ağa Kapalı)',
      'obs.conn_p1': 'İsterseniz',
      'obs.conn_p2': 'hiçbir port kullanmadan doğrudan yerel dosya (`obs_yerel_overlay.html`)',
      'obs.conn_p3': 'ile, isterseniz yalnızca bu bilgisayarın içinden erişilebilen (`127.0.0.1` Loopback korumalı) yerel adres ile kullanabilirsiniz. Her iki yöntemde de dış ağdan veya internetten erişim',
      'obs.conn_p4': 'fiziksel ve yazılımsal olarak imkansızdır',
      'obs.method1_label': '📁 YÖNTEM 1 (ÖNERİLEN - PORTSUZ YEREL DOSYA MODU): OBS\'de "Yerel Dosya (Local File)" kutusunu işaretleyip bu dosyayı seçin:',
      'obs.copy_path': '📋 Dosya Yolunu Kopyala',
      'obs.show_folder': '📂 Klasörde Göster',
      'obs.method2_label': '🔒 YÖNTEM 2 (YEREL LOOPBACK URL - Sadece 127.0.0.1 İç Soket): OBS\'de "Yerel Dosya" işaretlemeden URL olarak yapıştırın:',
      'obs.copy_url': '📋 URL Kopyala',
      'obs.port_warning': 'Varsayılan port meşgul olduğundan dinamik port tahsis edildi, OBS linkini güncelleyiniz',
      'obs.port_warning_dyn': 'Varsayılan port meşgul olduğundan dinamik port ({port}) tahsis edildi, OBS linkini güncelleyiniz',
      'obs.live_preview': '🔴 CANLI OBS ÖNİZLEMESİ (ŞEFFAF KATMAN SİMÜLASYONU)',
      'obs.preview_title': 'OBS Overlay Önizleme',
      'obs.style_title': '🎨 OBS Overlay Tasarım Stili',
      'obs.style_desc': 'Yayın ekranınıza en uygun kart tasarımını seçin. Seçiminiz OBS Studio\'ya sayfayı yenilemeye gerek kalmadan anında yansır.',
      'obs.style_card': 'Cyber Neon Kart',
      'obs.style_card_sub': 'Buzlu cam, neon çerçeve ve bar',
      'obs.style_vinyl': 'Dönen Plak (Vinyl)',
      'obs.style_vinyl_sub': 'Canlı dönen plak kapağı & kapsül',
      'obs.style_pill': 'Kompakt Yayıncı Hapı',
      'obs.style_pill_sub': 'Oyunlar için az yer kaplayan bar',
      'obs.style_glass': 'Tam Şeffaf Cam',
      'obs.style_glass_sub': 'Çerçevesiz minimal yayıncı katmanı',
      'obs.behavior_title': '⚙️ OBS Katman Davranışı & Tema Senkronizasyonu',
      'obs.behavior_desc': 'Overlay\'in yayında ne zaman görüneceğini ve renk paletini özelleştirin.',
      'obs.theme_label': 'OBS Overlay Tema Rengi:',
      'obs.theme_auto': '🔄 Uygulama Temasıyla Senkron (Otomatik)',
      'obs.theme_purple': '🟣 Neon Mor (Cyber Midnight)',
      'obs.theme_cyan': '🔵 Siber Camgöbeği (Cyber Cyan)',
      'obs.theme_oled': '⚪ OLED Siyah & Beyaz',
      'obs.theme_emerald': '🟢 Zümrüt Yeşili (Spotify Green)',
      'obs.theme_crimson': '🔴 Yakut Kırmızısı (Ruby Crimson)',
      'obs.theme_sakura': '🌸 Sakura Pembesi (Blossom Pink)',
      'obs.theme_blue': '🌊 Okyanus Mavisi (Electric Ocean)',
      'obs.theme_amber': '🟠 Kehribar Ateşi (Sunset Amber)',
      'obs.hide_paused': 'Şarkı / Medya Duraklatıldığında OBS Ekranından Otomatik Gizle',
      'obs.popup_only': 'Sadece Yeni Şarkı Başladığında 8 Saniye Göster (Bildirim Modu)',
      'obs.show_eq': 'Canlı Ses Dalgası (Ekolayzer) Animasyonunu Göster',
      'obs.show_progress': 'Alt Süre ve İlerleme Çubuğunu Göster',

      // ---- Ayarlar ----
      'settings.heading': '⚙️ Ayarlar & Tercihler',
      'settings.subtitle': 'Uygulama ayarlarını kategorilere ayrılmış alt sayfalardan yapılandırın.',
      'settings.sub_general': '📁 Genel & Klasör',
      'settings.sub_themes': '🎨 Temalar & Görünüm',
      'settings.sub_discord': '🎮 Discord RPC',
      'settings.sub_shortcuts': '⌨️ Tuş Atamaları',
      'settings.sub_components': '🛠️ Bileşenler & Araçlar',
      'settings.lang_title': '🌐 Uygulama Dili / Language',
      'settings.lang_desc': 'Arayüz dilini seçin. Otomatik modda Revs Ekosistemi ortak dil tercihi veya Windows sistem dili kullanılır.',
      'settings.lang_label': 'Arayüz Dili:',
      'settings.lang_auto': '🌐 Otomatik (Sistem)',
      'settings.folder_title': '📁 İndirme ve Kütüphane Dizini',
      'settings.folder_desc': 'Tüm dizi serileri ve indirilen dosyaların depolandığı ana klasör.',
      'settings.change_btn': 'Değiştir',
      'settings.reset_folder': 'Varsayılana Sıfırla',
      'settings.reset_folder_title': 'Varsayılan Revs_Media_Library klasörüne sıfırla',
      'settings.concurrency_label': 'Eşzamanlı İndirme Sayısı:',
      'settings.task_1': '1 Görev (Önerilen)',
      'settings.task_2': '2 Görev',
      'settings.task_3': '3 Görev',
      'settings.yt_bot_title': '🛡️ YouTube Bot Koruması & Çerez Yönetimi',
      'settings.yt_bot_desc': 'YouTube\'un "Sign in to confirm you\'re not a bot" engelini aşmak için mobil istemci emülasyonu (Android/iOS) ve otomatik tarayıcı çerezleri kullanılır.',
      'settings.cookie_label': 'Çerez / İstemci Seçimi:',
      'settings.cookie_auto': '⚡ Otomatik (Android/iOS İstemci + Edge/Chrome Fallback)',
      'settings.cookie_edge': '🌐 Microsoft Edge Çerezleri (Önerilen)',
      'settings.cookie_chrome': '🌐 Google Chrome Çerezleri',
      'settings.cookie_firefox': '🦊 Mozilla Firefox Çerezleri',
      'settings.cookie_brave': '🦁 Brave Browser Çerezleri',
      'settings.cookie_none': '📱 Sadece Mobil İstemci (Çerezsiz)',
      'settings.cookie_hint': "Aramalarda veya indirmelerde bot engeli oluşursa, YouTube'a giriş yaptığınız tarayıcınızı seçebilirsiniz.",

      // ---- Ayarlar > Temalar ----
      'themes.heading': '🎨 Arayüz Tasarım Teması',
      'themes.desc': 'Uygulamanın renk paletini ve görsel temasını seçin. Seçilen tema tüm sayfalara ve oynatıcıya anında uygulanır.',
      'themes.purple': 'Neon Mor',
      'themes.cyan': 'Siber Camgöbeği',
      'themes.oled': 'OLED Siyah',
      'themes.emerald': 'Zümrüt Yeşili',
      'themes.crimson': 'Yakut Kırmızısı',
      'themes.sakura': 'Sakura Pembesi',
      'themes.blue': 'Okyanus Mavisi',
      'themes.amber': 'Kehribar Ateşi',
      'bg.heading': '🌌 Menü Arka Plan Ambiyansı & Dokusu',
      'bg.desc': 'Menülerdeki boş alanların görünümünü seçin. İsterseniz şu anki sade boş görünümü, siber aurora ışıltısını, hologram su damgasını, siber ızgarayı veya kendi bilgisayarınızdaki bir görseli kullanabilirsiniz.',
      'bg.minimal': 'Sade / Boş (Klasik)',
      'bg.minimal_sub': 'Efektsiz düz koyu arka plan',
      'bg.aurora': 'Siber Aurora Işıltısı',
      'bg.aurora_sub': 'Temaya duyarlı neon parıltı',
      'bg.hologram': 'Siber Dalga & Hologram',
      'bg.hologram_sub': 'Ses dalgası ve plak su damgası',
      'bg.grid': 'Siber Geometri & Izgara',
      'bg.grid_sub': 'Teknolojik matris kılavuz dokusu',
      'bg.custom': 'Özel Duvar Kağıdı',
      'bg.custom_sub': 'Bilgisayardan seçilen görsel',
      'bg.custom_label': '🖼️ Özel Arka Plan Görseli:',
      'bg.no_custom': 'Henüz özel görsel seçilmedi',
      'bg.custom_active': 'Özel görsel aktif',
      'bg.select_img': '📁 Bilgisayardan Görsel Seç',
      'bg.clear_img': '🗑️ Görseli Kaldır',
      'bg.opacity_label': 'Ambiyans / Görsel Yoğunluğu (Opaklık):',
      'bg.blur_label': 'Özel Görsel Bulanıklığı (Blur):',

      // ---- Ayarlar > Mini Çalar ----
      'mini.heading': '🗗 Mini Müzik Çalar Özelleştirmeleri',
      'mini.desc': 'Kayan bağımsız mini müzik çaların temasını, pencere boyutunu, saydamlığını ve çalma listesi görünümünü özelleştirin.',
      'mini.theme_label': 'Mini Çalar Teması / Renk Paleti:',
      'mini.theme_auto': '🔄 Otomatik (Ana Uygulama Teması)',
      'mini.theme_purple': '🟣 Mor Neon (Cyber Purple)',
      'mini.theme_obsidian': '⚪ Obsidyen Siyah (OLED Dark)',
      'mini.theme_emerald': '🟢 Zümrüt Yeşili (Emerald Glow)',
      'mini.theme_cyan': '🔵 Siber Camgöbeği (Cyan Wave)',
      'mini.theme_crimson': '🔴 Kızıl Gül (Crimson Red)',
      'mini.theme_sakura': '🌸 Sakura Pembe (Sakura Blossom)',
      'mini.theme_nebula': '🌌 Nebula Çivit (Deep Indigo)',
      'mini.theme_glass': '✨ Buzlu Cam / Amber (Aero Glass)',
      'mini.size_label': 'Pencere Boyutu:',
      'mini.size_slender': '🚀 Uzun İnce Bar (360x130) - Önerilen',
      'mini.size_card': '🗗 Modern Kart (260x420)',
      'mini.size_compact': '📱 Kompakt Dikey (160x420)',
      'mini.size_wide': '🖥️ Geniş Panel (320x460)',
      'mini.opacity_label': 'Pencere Saydamlığı (Glassmorphism):',
      'mini.op_100': '%100 (Opak - Klasik)',
      'mini.op_88': '%88 (Hafif Saydam Siber Cam - Önerilen)',
      'mini.op_72': '%72 (Yarı Saydam Oyun Modu)',
      'mini.op_55': '%55 (Yüksek Transparan)',
      'mini.op_40': '%40 (Maksimum Şeffaf Masaüstü)',
      'mini.drawer_label': 'Şarkı Listesi Çekmecesi:',
      'mini.drawer_closed': 'Kapak Odaklı (İsteğe Bağlı Liste)',
      'mini.drawer_open': 'Açılışta Çalma Listesini Göster',

      // ---- Ayarlar > Discord, Kısayollar, Bileşenler ----
      'discord.heading': '🎮 Discord Canlı Durum (Rich Presence)',
      'discord.desc': 'Çalan şarkı ve videoları Discord profilinizde canlı durum olarak görüntüler.',
      'discord.enable': 'Discord Entegrasyonunu Etkinleştir',
      'discord.cid_label': 'Discord Uygulama Kimliği (ID):',
      'discord.save_test': 'Kaydet & Test Et',
      'discord.default_id': 'Varsayılan ID:',
      'discord.official_note': '(Revs Media Studio Resmi Discord Uygulaması)',
      'sc.heading': '⌨️ Klavye Tuş Atamaları',
      'sc.desc_1': 'Varsayılan olarak sadece Oynat/Durdur',
      'sc.desc_2': 'olarak tanımlıdır; diğer tuşları istediğiniz gibi atayabilirsiniz.',
      'sc.reset': 'Varsayılanlara Sıfırla (Sadece Space)',
      'sc.click_assign': 'Tıklayıp yeni tuşa basın',
      'sc.press_key': '👉 Tuşa basın...',
      'sc.empty_assign': 'Boş / Tuş Ata',
      'sc.remove_title': 'Kısayolu Kaldır',
      'sc.play_pause_name': 'Oynat / Durdur',
      'sc.play_pause_desc': 'Aktif video veya müziği başlatır/duraklatır',
      'sc.seek_back_name': '5 sn Geri Sar',
      'sc.seek_back_desc': 'Medyayı 5 saniye geriye alır',
      'sc.seek_fwd_name': '5 sn İleri Sar',
      'sc.seek_fwd_desc': 'Medyayı 5 saniye ileriye alır',
      'sc.prev_name': 'Önceki Parça / Bölüm',
      'sc.prev_desc': 'Önceki medyaya geçer',
      'sc.next_name': 'Sonraki Parça / Bölüm',
      'sc.next_desc': 'Sonraki medyaya geçer',
      'sc.vol_up_name': 'Sesi Artır (+%5)',
      'sc.vol_up_desc': 'Oynatıcı ses seviyesini yükseltir',
      'sc.vol_down_name': 'Sesi Azalt (-%5)',
      'sc.vol_down_desc': 'Oynatıcı ses seviyesini düşürür',
      'sc.mute_name': 'Sessize Al / Aç',
      'sc.mute_desc': 'Sesi anında kapatıp açar',
      'sc.fs_name': 'Tam Ekran',
      'sc.fs_desc': 'Sinema oynatıcısını tam ekran yapar',
      'sc.snap_name': 'Kare Yakala (Fotoğraf)',
      'sc.snap_desc': 'Videonun mevcut karesini yüksek kalitede kaydeder',
      'comp.heading': '🛠️ Sistem Gereksinimleri & Araç Tarayıcısı',
      'comp.desc': "Revs Studio'nun tam donanım yeteneklerini denetleyin ve eksik araçları tek tıkla kurun.",
      'comp.install_all': '⚡ Eksik Servislerin Tümünü Kur',
      'comp.rescan': '🔄 Bileşenleri Yeniden Tara',
      'comp.scanning': '🔍 Sistem bileşenleri taranıyor...',
      'comp.installed': 'Kurulu & Aktif',
      'comp.missing': 'Eksik',
      'comp.location': 'Konum:',
      'comp.not_installed': 'Kurulu Değil',
      'comp.starting': 'İşlem başlatılıyor...',
      'comp.name_ffmpeg': 'FFmpeg & FFprobe (1080p/4K Birleştirici)',
      'comp.desc_ffmpeg': '1080p/4K video birleştirme, MP3/FLAC dönüştürme ve kayıpsız onarım motoru.',
      'comp.act_ffmpeg': '⚡ Otomatik İndir & Kur',
      'comp.name_vlc': 'VLC Media Player (Harici Sinema)',
      'comp.desc_vlc': 'Harici sinema oynatıcı entegrasyonu (isteğe bağlı).',
      'comp.act_vlc': '⚡ Tek Tıkla Sessiz Kur',
      'comp.name_ytdlp': 'yt-dlp Medya Motoru',
      'comp.desc_ytdlp': 'YouTube ve çoklu platform video/ses çözümleme ve indirme çekirdeği.',
      'comp.act_ytdlp': '🔄 Motoru Kur / Güncelle',
      'comp.name_mutagen': 'Mutagen ID3 & Albüm Kapağı Servisi',
      'comp.desc_mutagen': 'MP3/FLAC/M4A etiket ve albüm kapağı gömme kütüphanesi.',
      'comp.act_mutagen': '⚡ Mutagen Kur / Onar',
      'comp.name_cryptodome': 'PyCryptodomex Çerez & 4K Kilit Çözücü',
      'comp.desc_cryptodome': 'Tarayıcı çerez çözümleme ve güvenli akış desteği.',
      'comp.act_cryptodome': '⚡ Şifre Çözücü Kur',
      'comp.name_pillow': 'Pillow (PIL) Görsel & Duvar Kağıdı Motoru',
      'comp.desc_pillow': 'Kapak görseli işleme, küçük resim ve ekran görüntüsü dönüşümü.',
      'comp.act_pillow': '⚡ Pillow Yükle / Onar',
      'comp.name_webview2': 'Edge Chromium WebView2 (120 FPS)',
      'comp.desc_webview2': 'Donanım hızlandırmalı uygulama arayüzü ve modern video oynatıcı motoru.',
      'comp.act_webview2': '⚡ WebView2 İndir & Onar',

      // ---- Alt Oynatıcı Barı ----
      'player.none_selected': 'Henüz medya seçilmedi',
      'player.fav_title': 'Favorilere Ekle/Çıkar',
      'player.shuffle_title': 'Karışık Çal',
      'player.prev_title': 'Önceki Parça',
      'player.rew10_title': '10 sn Geri Sar',
      'player.fwd10_title': '10 sn İleri Sar',
      'player.next_title': 'Sonraki Parça',
      'player.repeat_title': 'Tekrar Çal',
      'player.cinema_title': 'Video Oynatıcı',
      'player.eq_title': 'Ekolayzer',
      'player.bg_title': 'Arka Plan Müzik Modu',
      'player.mini_title': 'Dikey Mini Çalar',
      'player.mute_title': 'Sessize Al',

      // ---- Modallar ----
      'modal.pl_title': 'Oynatma Listesi Analizi',
      'modal.pl_zero': '0 video bulundu',
      'modal.pl_search': 'Liste içinde video ara...',
      'modal.pl_select_all': 'Tümünü Seç',
      'modal.pl_deselect_all': 'Seçimi Kaldır',
      'modal.format': 'Format:',
      'modal.fmt_best': '🎬 MP4 En Yüksek Kalite',
      'modal.fmt_2160': '🎬 MP4 2160p 4K',
      'modal.fmt_1440': '🎬 MP4 1440p 2K',
      'modal.fmt_1080': '🎬 MP4 1080p Full HD',
      'modal.fmt_720': '🎬 MP4 720p HD',
      'modal.fmt_mp3': '🎵 MP3 320k',
      'modal.tag': 'Etiket:',
      'modal.tag_none': '📁 Etiketsiz',
      'modal.all_episodes': '🎙️ Tüm Bölümler İçin:',
      'modal.tr_sub': '📝 Türkçe Altyazılı',
      'modal.series_name': 'Dizi/Klasör Adı:',
      'modal.list_title_placeholder': 'Liste Başlığı',
      'modal.selected_zero': 'Seçilen: 0 video',
      'modal.selected_count': 'Seçilen: {count} video',
      'modal.queue_selected': '➕ Seçilenleri Kuyruğa Al (Beklet)',
      'modal.dl_selected': '⚡ Seçilenleri İndir',
      'modal.confirm_title': 'İşlem Onayı',
      'modal.confirm_msg': 'Bu işlemi gerçekleştirmek istediğinize emin misiniz?',
      'modal.confirm_yes': 'Evet, Onayla',
      'modal.cancel': 'İptal',
      'modal.ok': 'Tamam',
      'modal.input_placeholder': 'Değer girin...',
      'modal.ss_title': 'Yakalanan Kare Önizlemesi',
      'modal.ss_folder': '📁 Klasörde Göster',
      'modal.ss_bg': '🖼️ Uygulama Arka Planı Yap',
      'modal.yt_title': 'YouTube Hesap & Oturum Ayarları',
      'modal.yt_sub': 'Bağlı hesabınızı görüntüleyin, oturumu kapatın veya tarayıcı çerezi seçin',
      'modal.yt_connected': '🟢 Bağlı',
      'modal.yt_account': 'Google / YouTube Hesabı',
      'modal.yt_email_placeholder': 'hesap@gmail.com',
      'modal.yt_source': 'Oturum Kaynağı: Microsoft Edge',
      'modal.yt_logout': '🚪 Çıkış Yap',
      'modal.yt_logout_title': 'Bağlı YouTube Oturumunu Kapat',
      'modal.yt_cookie_source': 'Tarayıcı Çerez Kaynağı:',
      'modal.yt_cookie_auto': '🌐 Otomatik (Tüm Tarayıcıları Algıla)',
      'modal.yt_cookie_edge': 'Edge Çerezleri',
      'modal.yt_cookie_chrome': 'Chrome Çerezleri',
      'modal.yt_cookie_brave': 'Brave Çerezleri',
      'modal.yt_cookie_firefox': 'Firefox Çerezleri',
      'modal.yt_cookie_file': 'Özel cookies.txt Dosyası',
      'modal.yt_cookie_none': 'Sadece Mobil İstemci (Çerezsiz)',
      'modal.yt_import': '📁 cookies.txt Aktar',
      'modal.yt_hint': 'Tarayıcınızda açtığınız YouTube oturumunu algılayarak Ana Sayfa akışını, aboneliklerinizi ve YouTube Music kitaplığınızı kişiselleştirir.',

      // ---- Toast & Dinamik Mesajlar ----
      'toast.lang_changed': '🌐 Dil güncellendi: {lang}',
      'toast.theme_applied': '🎨 Tema tüm uygulamaya uygulandı: {name}',
      'toast.folder_updated': 'İndirme klasörü güncellendi.',
      'toast.queue_started': '▶️ Kuyruk başlatıldı',
      'toast.queue_paused': '⏸️ Kuyruk duraklatıldı',
      'toast.shortcut_removed': 'Kısayol kaldırıldı.',
      'toast.shortcuts_reset': '⌨️ Kısayollar varsayılana sıfırlandı (Yalnızca Space aktif).',
      'toast.bg_style': '🌌 Arka plan görünümü: {name}',
      'toast.eq_preset': '🎚️ Ses Profili Uygulandı: {name}',
      'toast.eq_reset': '🔄 Ekolayzer ve Bas Güçlendirici varsayılana sıfırlandı.',
      'toast.eq_on': '🎚️ Stüdyo Ekolayzerı Etkinleştirildi',
      'toast.eq_off': '🎚️ Ekolayzer Devre Dışı (Orijinal Ses)',
      'toast.stream_optimized': '⚡ Görüntü akışı optimize edildi: {quality}',
      'toast.comp_installing': '🚀 {name} arka planda kuruluyor, lütfen bekleyin...',
      'toast.comp_done': '✅ {name} kurulum işlemi tamamlandı!',

      // ---- Araç İpuçları (data-tooltip) ----
      'tip.open_lib_folder': 'Revs Media Kütüphane Klasörünü Aç',
      'tip.mini_window': 'Kayan Mini Müzik Çalar (Pencere Modu)',
      'tip.probe_search': 'Ara veya Bağlantıyı Analiz Et',
      'tip.dl_live_video': 'Şu An Canlı İzlediğiniz Videoyu Bilgisayara İndir',
      'tip.dual_video': 'Ayrılabilir Oynatıcı Açıkken Ana Pencerede de Eşzamanlı Oynat / Gizle',
      'tip.watch_link': 'YouTube Linki veya Video Adı Yazarak İndirmeden Hemen İzle',
      'tip.launch_vlc': 'VLC Oynatıcısında Başlat',
      'tip.repair_video': 'İndirilmiş Videodaki Zaman Damgası ve Ses Kodeği Sorunlarını FFmpeg ile Kayıpsız Onar',
      'tip.pick_file': 'Bilgisayardan Dosya Seç',
      'tip.prev_media': 'Önceki Medya',
      'tip.fwd_10s': '10 Saniye İleri Sar',
      'tip.mute_toggle': 'Sesi Kapat / Aç (M)',
      'tip.switch_quality': 'Canlı Video Kalitesini Değiştir (4K / 2K / 1080p / 720p)',
      'tip.aspect_ratio': 'En-Boy Oranını Değiştir',
      'tip.playback_speed': 'Oynatma Hızını Değiştir',
      'tip.sub_toggle': 'Altyazı Aç / Kapat (C)',
      'tip.sub_minus': 'Altyazıyı 50ms Geri Al',
      'tip.sub_plus': 'Altyazıyı 50ms İleri Al',
      'tip.snapshot': 'Kare Yakala (Kütüphaneye Kaydet)',
      'tip.popout_open': 'Sabitlenebilir Ayrılabilir Oynatıcıda Aç',
      'tip.eq_reset': 'Tüm Frekansları ve Bas Güçlendiriciyi Sıfırla',
      'tip.eq_flat': 'Hiçbir frekansı değiştirmeden orijinal stüdyo sesini verir',
      'tip.eq_bass': 'Derin basları ve davul vuruşlarını maksimuma çıkarır',
      'tip.eq_rock': 'Elektro gitarları, basları ve zil seslerini güçlendirir',
      'tip.eq_pop': 'Şarkıcı sesini ve parlak ritimleri öne çıkarır',
      'tip.eq_elec': 'Derin alt basları ve keskin elektronik tizleri vurgular',
      'tip.eq_vocal': 'Konuşma ve şarkıcı sesini en net hale getirir, uğultuyu kısar',
      'tip.eq_jazz': 'Akustik enstrümanlara sıcak ve doğal bir gövde kazandırır',
      'tip.eq_classical': 'Yaylıları ve orkestra derinliğini genişletir',
      'tip.eq_live': 'Konser alanı ferahlığı ve sahne atmosferi verir',
      'tip.fav_toggle': 'Favorilere Ekle / Çıkar',
      'tip.shuffle_toggle': 'Karışık Çal (Açık / Kapalı)',
      'tip.fwd_10s_l': '10 sn İleri Sar (L)',
      'tip.bg_music': 'Arka Plan Müzik Modu (Sohbet & Oyun Seslerini Bastırmaz)',
      'tip.mini_vertical': 'Dikey Kayan Mini Müzik Çalar',
      // ---- v5.1.0 Çalma Listesi & Otomatik Radyo ----
      'pl.add_to_playlist': 'Çalma Listesine Ekle',
      'pl.new_and_add_placeholder': 'Yeni liste oluştur ve ekle...',
      'pl.create_and_add_title': 'Oluştur ve Ekle',
      'pl.rename': 'Yeniden Adlandır',
      'pl.tracks_unit': 'parça',
      'pl.empty_pop': 'Henüz liste yok. Aşağıdan hemen oluşturun.',
      'pl.batch_add': '➕ Listeye Ekle',
      'pl.batch_remove': '➖ Listeden Çıkar',
      'pl.batch_clear': '✕ Temizle',
      'pl.batch_selected': '{count} parça seçildi',
      'pl.ctx_play_now': '▶ Şimdi Çal',
      'pl.ctx_play_next': '⏭ Sıradaki Olarak Çal',
      'pl.ctx_add_queue': '➕ Kuyruğa Ekle',
      'pl.ctx_add_playlist': '📋 Listeye Ekle',
      'pl.ctx_remove_playlist': '➖ Listeden Çıkar',
      'pl.drag_reorder_tip': 'Sıralamak için sürükle',
      'radio.up_next': 'Sıradaki:',
      'radio.skip': 'Geç',
      'radio.skip_tip': 'Sıradaki öneriyi değiştir',
    },

    en: {
      // ---- App & Window ----
      'app.title': 'Revs Media Studio v5.0 Master Edition',
      'win.resize_w': 'Resize width',
      'win.resize_h': 'Resize height',
      'win.resize_both': 'Resize',
      'win.minimize': 'Minimize',
      'win.minimize_aria': 'Minimize',
      'win.maximize': 'Maximize / Restore',
      'win.maximize_aria': 'Maximize',
      'win.close': 'Close',
      'win.settings_aria': 'Settings',

      // ---- Sidebar ----
      'nav.home': 'Home',
      'nav.channels': 'Channels & Following',
      'nav.library': 'Library & Series',
      'nav.downloader': 'Downloader & Search',
      'nav.queue': 'Download Queue',
      'nav.music': 'Music Player',
      'nav.cinema': 'Video Player',
      'nav.obs': 'OBS Overlay',
      'nav.downloads_folder': 'Downloads',
      'nav.mini_player': 'Mini Player',

      // ---- Missing Services Banner ----
      'banner.missing_title': 'Missing System Services Detected',
      'banner.missing_desc': 'Some media services are not installed yet. For full performance, install them from Settings > Components.',
      'banner.missing_desc_list': 'Missing tools: {items}. Install them in one click from Settings > Components.',
      'banner.goto_settings': '⚙️ Go to Settings & Install',
      'banner.install_now': '⚡ Auto-Install Now',
      'banner.dismiss_title': 'Hide for this session',

      // ---- Home ----
      'home.heading': '🏠 Home',
      'home.checking_account': 'Checking YouTube Account...',
      'home.badge_title': 'YouTube Account Connection Status',
      'home.view_grid': 'Grid',
      'home.view_list': 'List',
      'home.view_grid_title': 'Grid View',
      'home.view_list_title': 'Compact List View (More Videos)',
      'home.refresh': 'Refresh',
      'home.yt_login': '🔑 YouTube Sign In',
      'home.yt_login_title': 'Sign in directly to your YouTube / Google account in-app',
      'home.account_btn': '⚙️ Account',
      'home.account_btn_title': 'Cookie & Account Status Settings',
      'home.account_ready_title': 'Personalized Feed Ready',
      'home.account_ready_desc': 'Sign in within the app, pick a browser session, or import cookies.txt.',
      'home.sign_in': '🔑 Sign In',
      'home.auto_browser': '🌐 Auto',
      'home.cookie_file': 'Cookie File',
      'home.hide_title': 'Hide',
      'home.cat_all': '🌟 All (For You)',
      'home.cat_followed': '⭐ Following',
      'home.cat_music': '🎵 Music & Videos',
      'home.cat_gaming': '🎮 Gaming & Fun',
      'home.loading_videos': 'Loading videos...',
      'home.empty_videos': 'No videos found in this category yet. Click Refresh to try again.',
      'home.load_more': '⬇️ Load More Videos',
      'home.badge_connected': 'YouTube: {name} Connected',
      'home.title_connected': 'YouTube Account Connected ({name})',
      'home.desc_connected': 'Your recommended videos and subscriptions are loading directly from your account.',
      'home.badge_expired': 'YouTube Session Expired',
      'home.title_expired': 'YouTube Session Expired',
      'home.desc_expired': 'Your YouTube cookies have expired. Please sign in again to refresh.',
      'home.btn_renew_session': '⚠️ Refresh Session',
      'home.badge_personalized': 'Personalized Feed',
      'home.title_personalized': 'Personalized Feed Mode',
      'home.desc_personalized': 'Followed channels, watch history, and trending videos are smartly combined.',

      // ---- Downloader & Search ----
      'dl.heading': 'YouTube Search & Media Downloader',
      'dl.search_placeholder': 'Search videos/songs on YouTube or paste a link...',
      'dl.search_btn': 'Search',
      'dl.format_label': 'Format & Quality',
      'dl.fmt_best': '🎬 MP4 - Best Quality (4K / 2K / 1080p)',
      'dl.fmt_2160': '🎬 MP4 - 2160p 4K Ultra HD',
      'dl.fmt_1440': '🎬 MP4 - 1440p 2K Quad HD',
      'dl.fmt_1080': '🎬 MP4 - 1080p Full HD',
      'dl.fmt_720': '🎬 MP4 - 720p HD',
      'dl.fmt_480': '🎬 MP4 - 480p SD',
      'dl.fmt_mp3_320': '🎵 MP3 - 320 kbps',
      'dl.fmt_mp3_192': '🎵 MP3 - 192 kbps',
      'dl.fmt_flac': '🎧 FLAC - Lossless',
      'dl.fmt_wav': '🎧 WAV - Raw Audio',
      'dl.cat_label': 'Category',
      'dl.cat_series': '📺 Series / Show',
      'dl.cat_music': '🎵 Music',
      'dl.cat_watch': '🎬 Watchlist',
      'dl.cat_general': '📁 General',
      'dl.series_label': 'Folder / Series Name (Optional)',
      'dl.series_placeholder': 'e.g. Favorites, Season 1...',
      'dl.followed_strip': '⭐ Followed Channels',
      'dl.all_channels_btn': 'All Channels ➔',
      'dl.preview_title_default': 'Video Title',
      'dl.preview_channel_default': 'Channel Name',
      'dl.preview_channel_title': 'View channel videos',
      'dl.follow_btn': '➕ Follow',
      'dl.following_btn': '⭐ Following',
      'dl.audio_opts_title': '🎙️ Audio & Subtitle Options',
      'dl.audio_sub': '📝 Subtitled (Original Audio)',
      'dl.audio_dub': '🎙️ Dubbed Audio',
      'dl.sub_label': 'Subtitles:',
      'dl.sub_embedded': '📦 Embedded (Soft-Sub) + .srt File',
      'dl.sub_external': '📄 External .srt File Only',
      'dl.quality_label': '🎬 Quality:',
      'dl.q_best': 'Best Quality (4K / 1080p)',
      'dl.q_2160': '2160p 4K Ultra HD',
      'dl.q_1440': '1440p 2K Quad HD',
      'dl.q_1080': '1080p Full HD',
      'dl.q_720': '720p HD',
      'dl.q_480': '480p SD',
      'dl.watch_btn': 'Watch',
      'dl.listen_btn': '🎧 Listen',
      'dl.download_now_btn': '⚡ Download',
      'dl.add_queue_btn': '➕ Queue',
      'dl.results_heading': 'Search Results',
      'dl.zero_videos': '0 Videos',
      'dl.view_aria': 'View',
      'dl.card_btn': '⊞ Grid',
      'dl.list_btn': '☰ List',
      'dl.load_more': '➕ Load More',
      'dl.watch_tooltip': 'Watch Without Downloading',
      'dl.listen_tooltip': 'Listen Without Downloading',

      // ---- Channels & Following ----
      'ch.heading': '📺 Channels & Following',
      'ch.discover': '🔍 Discover Channels',
      'ch.followed': '⭐ Following',
      'ch.search_placeholder': 'Search YouTube channels (e.g. Veritasium, Lofi Girl, @handle)...',
      'ch.search_btn': 'Search Channels',
      'ch.suggested_label': 'Suggested:',
      'ch.chip_1': 'Veritasium',
      'ch.chip_2': 'NoCopyrightSounds',
      'ch.chip_3': 'Kurzgesagt',
      'ch.chip_4': 'NatGeo',
      'ch.chip_5': 'Sports',
      'ch.my_channels': '⭐ My Channels',
      'ch.no_followed': 'No followed channels yet.',
      'ch.found_channels': 'Found Channels',
      'ch.clear': '✕ Clear',
      'ch.select_channel': 'Select a Channel',
      'ch.badge': 'CHANNEL',
      'ch.filter_placeholder': '🔍 Filter videos...',
      'ch.sort_title': 'Sort',
      'ch.sort_newest': '🕒 Newest',
      'ch.sort_popular': '🔥 Popular',
      'ch.sort_duration': '⏱️ Duration',
      'ch.sort_az': '🔤 A-Z',
      'ch.grid_title': 'Grid View',
      'ch.list_title': 'List View',
      'ch.watch_all': '▶ Watch All',
      'ch.watch_all_title': 'Watch All Sequentially',
      'ch.empty_stage': '📺 Select a channel from the left list to view videos.',
      'ch.load_more': '➕ Load More Videos',
      'ch.followed_count': '{count} followed channels',

      // ---- Download Queue ----
      'queue.start': 'Start Queue',
      'queue.pause': 'Pause Queue',
      'queue.clear': 'Clear',
      'queue.empty': 'Download queue is currently empty. Add videos or music from the Downloader tab.',
      'queue.status_waiting': 'Waiting',
      'queue.status_downloading': 'Downloading',
      'queue.status_done': 'Completed',
      'queue.status_error': 'Error',
      'queue.status_paused': 'Paused',
      'queue.show_folder': 'Show in Folder',
      'queue.remove': 'Remove from List',
      'queue.start_now': 'Download Now',
      'queue.move_up': 'Move Up',
      'queue.move_down': 'Move Down',
      'queue.no_waiting_msg': 'No waiting tasks to start.',

      // ---- Library & Series ----
      'lib.heading': 'Media Library',
      'lib.new_folder': '➕ New Folder',
      'lib.refresh': '🔄 Refresh',
      'lib.search_placeholder': '🔍 Search library...',
      'lib.filter_all': 'All (',
      'lib.filter_series': '📺 Series (',
      'lib.filter_videos': '🎬 Videos (',
      'lib.filter_screenshots': '📸 Snapshots (',
      'lib.filter_fav': '❤️ Favorites (',
      'lib.sort_title': 'Sort Order',
      'lib.sort_az': '⇅ A-Z',
      'lib.sort_size': '📦 Size',
      'lib.back': '⬅️ Back',
      'lib.series_default': '📁 Series Name',
      'lib.zero_episodes': '0 Episodes',
      'lib.episodes_count': '{count} Episodes',
      'lib.play_all': '▶ Play All',
      'lib.delete': '🗑️ Delete',
      'lib.folder': 'Folder',
      'lib.view_episodes': 'View Episodes',
      'lib.empty_screenshots': "No snapshots captured yet. Press '📸 Snapshot' in the Video Player to save frames here automatically.",
      'lib.empty_series': "No series folders created yet. Use the '➕ New Folder' button to create one.",
      'lib.empty_videos': 'No videos found for this filter.',
      'lib.ss_zoom': 'View Full Size',
      'lib.ss_preview': 'Zoom / Preview',
      'lib.ss_set_bg': 'Set as App Background',
      'lib.ss_delete': 'Delete Image',
      'lib.fav_add': 'Add to Favorites',
      'lib.fav_remove': 'Remove from Favorites',
      'lib.change_cat': 'Change Category / Tag (Move to Music, Series, or Watchlist)',
      'lib.open_vlc': 'Open in External Player (VLC)',
      'lib.delete_file': 'Delete File',
      'lib.new_series_title': 'New Series Folder',
      'lib.new_series_msg': 'Enter the name of the series folder to create:',
      'lib.new_series_placeholder': 'e.g. Series Name, Course Name...',

      // ---- Music Player ----
      'music.playlists_heading': 'My Playlists',
      'music.all_music': '🎵 All Music',
      'music.favorites': '❤️ Favorites',
      'music.new_pl_placeholder': 'New playlist name...',
      'music.create_title': 'Create',
      'music.banner_tag': 'MUSIC PLAYER',
      'music.banner_tag_live': '🔴 LIVE MUSIC STREAM (NO DOWNLOAD)',
      'music.none_selected': 'No music selected yet',
      'music.play_pause_title': 'Play / Pause',
      'music.bg_mode': '🎧 Background Mode',
      'music.bg_mode_title': 'Background / Gaming Music Mode (Soft 18% volume for chat & games)',
      'music.mini_btn': '🗗 Mini Player',
      'music.download_btn': '📥 Download',
      'music.subtab_library': '🎵 My Music Library',
      'music.subtab_recs': '✨ Recommended for You',
      'music.badge_discover': 'Discover',
      'music.subtab_ytmusic': '🔴 YouTube Music',
      'music.badge_live': 'Live',
      'music.search_placeholder': '🔍 Search music...',
      'music.play_all': '▶ Play All',
      'music.shuffle': '🔀 Shuffle',
      'music.recs_heading': '✨ Recommended Songs',
      'music.smart_discover': 'Smart Discovery',
      'music.rec_search_placeholder': '🎸 Search artist or genre...',
      'music.auto_radio_on': '📻 Auto Radio: On',
      'music.auto_radio_off': '📻 Auto Radio: Off',
      'music.recs_empty': '🎵 Play a song or pick a genre above to see smart recommendations here.',
      'music.ytm_search_placeholder': 'Search YouTube Music (song, artist, album, or playlist link)...',
      'music.ytm_search_btn': '🔍 Search Music',
      'music.ytm_paste_btn': '📋 Paste Link',
      'music.ytm_paste_title': 'Paste YouTube Playlist / Music Link from Clipboard',
      'music.ytm_cat_trending': '🔥 Trending & Charts',
      'music.ytm_cat_pop': '🌍 Pop Hits',
      'music.ytm_cat_rap': '🎧 Hip-Hop & Trap',
      'music.ytm_cat_acoustic': '☕ Acoustic & Chill',
      'music.ytm_cat_rock': '🎸 Rock & Alternative',
      'music.ytm_cat_lofi': '🌙 Lo-Fi & Chill',
      'music.ytm_cat_global': '🌍 Global Top Hits',
      'music.ytm_cat_edm': '⚡ Electronic & Dance',
      'music.ytm_title_default': '🔴 YouTube Music: Trending Hit Songs',
      'music.zero_tracks': '0 Tracks',
      'music.tracks_count': '{count} Tracks',
      'music.listen_all': '▶ Listen All',
      'music.listen_all_title': 'Play All Songs Sequentially',
      'music.refresh_list_title': 'Refresh List',
      'music.web_btn': '🌐 Web',
      'music.open_browser_title': 'Open in Browser',
      'music.ytm_loading': '⏳ Loading YouTube Music tracks...',
      'music.empty_library': 'No tracks in this playlist yet.',

      // ---- Cinema Player ----
      'cinema.badge': 'VIDEO PLAYER',
      'cinema.badge_live': '🔴 LIVE STREAM ({quality})',
      'cinema.none_selected': 'No video selected yet',
      'cinema.dl_video': '📥 Download This Video',
      'cinema.dual_off': '📺 Also Play in Main Window: Off',
      'cinema.dual_on': '📺 Also Play in Main Window: On',
      'cinema.watch_link': '🌐 Watch from Link / YouTube',
      'cinema.repair': '🔧 Repair Video',
      'cinema.open_file': 'Open File',
      'cinema.unsupported': 'Your browser does not support video playback.',
      'cinema.idle_hint': 'Select a video from your Library or open a local file to play.',
      'cinema.loading_badge': '⚡ CONNECTING HIGH-QUALITY LIVE STREAM',
      'cinema.loading_title': 'Preparing Video...',
      'cinema.loading_sub': 'Synchronizing 1080p Full HD video and studio audio stream...',
      'cinema.popout_badge': '🗗 DETACHABLE VIDEO PLAYER ACTIVE',
      'cinema.popout_title': 'Video Moved to Pop-out Player',
      'cinema.popout_desc_1': 'You can also continue playing the video simultaneously in the main window',
      'cinema.popout_desc_strong': '100% synchronized',
      'cinema.popout_desc_2': 'if desired.',
      'cinema.popout_dual_btn': '📺 Play Simultaneously in Main Window',
      'cinema.popout_return_btn': '🗖 Close Pop-out Player & Return Here',
      'cinema.ratio_default': 'Default',
      'cinema.ratio_default_full': 'Default (Original)',
      'cinema.ratio_169': '16:9 Widescreen',
      'cinema.ratio_219': '21:9 Cinema (Ultrawide)',
      'cinema.ratio_43': '4:3 Classic TV',
      'cinema.ratio_fill': 'Fill Screen (Stretch)',
      'cinema.ratio_zoom': 'Cinema Zoom (Crop)',
      'cinema.speed_05': '0.5x Slow',
      'cinema.speed_10': '1.0x Normal',
      'cinema.speed_20': '2.0x Fast',
      'cinema.sub_select_title': 'Select External Subtitle File (.vtt, .srt)',

      // ---- Equalizer ----
      'eq.heading': '10-Band Studio Equalizer',
      'eq.subtitle': 'Hardware-accelerated Web Audio API for zero-latency studio sound processing.',
      'eq.reset': '🔄 Reset',
      'eq.power_on': 'Equalizer On',
      'eq.presets_label': 'Sound Presets:',
      'eq.preset_flat': '⚖️ Flat (Natural)',
      'eq.preset_bass': '🔥 Deep Bass (Subwoofer)',
      'eq.preset_rock': '🎸 Rock & Metal',
      'eq.preset_pop': '🎤 Pop & Clarity',
      'eq.preset_electronic': '🎧 Electronic / Club',
      'eq.preset_vocal': '🗣️ Vocal & Dialogue',
      'eq.preset_jazz': '🎷 Acoustic & Jazz',
      'eq.preset_classical': '🎻 Classical & Cinematic',
      'eq.preset_live': '🏟️ Live Concert',
      'eq.bass_label': 'Extra Subwoofer Bass Booster (Deep Punch & Rumble):',
      'eq.zone_left_title': 'LEFT ZONE (Bass):',
      'eq.zone_left_desc': 'Deep rumble, drum punch, and low-end fullness',
      'eq.zone_mid_title': 'MID ZONE (Body & Vocals):',
      'eq.zone_mid_desc': 'Instrument warmth and human voice clarity',
      'eq.zone_right_title': 'RIGHT ZONE (Treble):',
      'eq.zone_right_desc': 'Cymbal detail, crispness, and crystal air',
      'eq.band_0_title': 'Sub Bass', 'eq.band_0_sub': 'Deep Rumble', 'eq.band_0_tip': 'Subwoofer deep rumble frequency (32 Hz)',
      'eq.band_1_title': 'Punch Bass', 'eq.band_1_sub': 'Drums & Kick', 'eq.band_1_tip': 'Main bass punch and kick drum weight (64 Hz)',
      'eq.band_2_title': 'Upper Bass', 'eq.band_2_sub': 'Fullness', 'eq.band_2_tip': 'Bass guitar and low-body fullness (125 Hz)',
      'eq.band_3_title': 'Low Mids', 'eq.band_3_sub': 'Warmth', 'eq.band_3_tip': 'Musical warmth and acoustic richness (250 Hz)',
      'eq.band_4_title': 'Midrange', 'eq.band_4_sub': 'Instruments', 'eq.band_4_tip': 'Guitar, piano, and core instrument body (500 Hz)',
      'eq.band_5_title': 'Main Vocal', 'eq.band_5_sub': 'Human Voice', 'eq.band_5_tip': 'Core frequency for vocals and speech (1 kHz)',
      'eq.band_6_title': 'Presence', 'eq.band_6_sub': 'Clarity', 'eq.band_6_tip': 'Vocal intelligibility and lead instrument presence (2 kHz)',
      'eq.band_7_title': 'Detail', 'eq.band_7_sub': 'Brightness', 'eq.band_7_tip': 'Cymbals, pick attack, and crisp articulation (4 kHz)',
      'eq.band_8_title': 'Treble', 'eq.band_8_sub': 'Crispness', 'eq.band_8_tip': 'Upper treble sparkle and acoustic detail (8 kHz)',
      'eq.band_9_title': 'Crystal Air', 'eq.band_9_sub': 'Airiness', 'eq.band_9_tip': 'Studio air and ultra-fine high frequencies (16 kHz)',

      // ---- OBS Overlay ----
      'obs.heading': '📡 OBS Studio Streamer Overlay Hub (v5.0)',
      'obs.subtitle': 'Display your currently playing music or media in OBS in real time with transparent animated widgets.',
      'obs.copy_link': '📋 Copy OBS Link',
      'obs.test_browser': '🌐 Test in Browser',
      'obs.conn_title': '🛡️ OBS Studio Connection Options (100% Local & Offline-Safe)',
      'obs.conn_p1': 'You can use either the',
      'obs.conn_p2': 'portless local file (`obs_yerel_overlay.html`)',
      'obs.conn_p3': 'or the local loopback address (`127.0.0.1`) accessible only on this PC. In both modes, external network or internet access is',
      'obs.conn_p4': 'physically and technically impossible',
      'obs.method1_label': '📁 METHOD 1 (RECOMMENDED - PORTLESS LOCAL FILE): Check "Local File" in OBS and select this file:',
      'obs.copy_path': '📋 Copy File Path',
      'obs.show_folder': '📂 Show in Folder',
      'obs.method2_label': '🔒 METHOD 2 (LOCAL LOOPBACK URL - 127.0.0.1 Only): Paste as Browser Source URL without "Local File":',
      'obs.copy_url': '📋 Copy URL',
      'obs.port_warning': 'Default port was busy so a dynamic port was assigned; please update your OBS link',
      'obs.port_warning_dyn': 'Default port was busy so dynamic port ({port}) was assigned; please update your OBS link',
      'obs.live_preview': '🔴 LIVE OBS PREVIEW (TRANSPARENT LAYER SIMULATION)',
      'obs.preview_title': 'OBS Overlay Preview',
      'obs.style_title': '🎨 OBS Overlay Design Style',
      'obs.style_desc': 'Choose the widget style that fits your stream best. Updates apply to OBS Studio immediately without refreshing.',
      'obs.style_card': 'Cyber Neon Card',
      'obs.style_card_sub': 'Frosted glass, neon border & bar',
      'obs.style_vinyl': 'Spinning Vinyl',
      'obs.style_vinyl_sub': 'Live rotating vinyl disc & pill',
      'obs.style_pill': 'Compact Streamer Pill',
      'obs.style_pill_sub': 'Space-saving bar for gameplay',
      'obs.style_glass': 'Pure Transparent Glass',
      'obs.style_glass_sub': 'Frameless minimal stream overlay',
      'obs.behavior_title': '⚙️ OBS Layer Behavior & Theme Sync',
      'obs.behavior_desc': 'Customize when the overlay appears on stream and its color palette.',
      'obs.theme_label': 'OBS Overlay Theme Color:',
      'obs.theme_auto': '🔄 Sync with App Theme (Auto)',
      'obs.theme_purple': '🟣 Neon Purple (Cyber Midnight)',
      'obs.theme_cyan': '🔵 Cyber Cyan',
      'obs.theme_oled': '⚪ OLED Black & White',
      'obs.theme_emerald': '🟢 Emerald Green (Spotify Green)',
      'obs.theme_crimson': '🔴 Ruby Crimson',
      'obs.theme_sakura': '🌸 Sakura Pink (Blossom Pink)',
      'obs.theme_blue': '🌊 Electric Ocean Blue',
      'obs.theme_amber': '🟠 Sunset Amber Gold',
      'obs.hide_paused': 'Auto-Hide OBS Overlay When Playback Is Paused',
      'obs.popup_only': 'Show Only for 8 Seconds on New Track (Notification Mode)',
      'obs.show_eq': 'Show Live Audio Wave (Equalizer) Animation',
      'obs.show_progress': 'Show Bottom Duration & Progress Bar',

      // ---- Settings ----
      'settings.heading': '⚙️ Settings & Preferences',
      'settings.subtitle': 'Configure application preferences from organized subpages.',
      'settings.sub_general': '📁 General & Folder',
      'settings.sub_themes': '🎨 Themes & Appearance',
      'settings.sub_discord': '🎮 Discord RPC',
      'settings.sub_shortcuts': '⌨️ Keybindings',
      'settings.sub_components': '🛠️ Components & Tools',
      'settings.lang_title': '🌐 Interface Language',
      'settings.lang_desc': 'Choose the interface language. In Auto mode, the shared Revs Ecosystem preference or Windows system language is used.',
      'settings.lang_label': 'Interface Language:',
      'settings.lang_auto': '🌐 Auto (System)',
      'settings.folder_title': '📁 Download & Library Directory',
      'settings.folder_desc': 'Main folder where all series and downloaded media files are stored.',
      'settings.change_btn': 'Change',
      'settings.reset_folder': 'Reset to Default',
      'settings.reset_folder_title': 'Reset to default Revs_Media_Library folder',
      'settings.concurrency_label': 'Concurrent Downloads:',
      'settings.task_1': '1 Task (Recommended)',
      'settings.task_2': '2 Tasks',
      'settings.task_3': '3 Tasks',
      'settings.yt_bot_title': '🛡️ YouTube Bot Protection & Cookie Management',
      'settings.yt_bot_desc': 'Mobile client emulation (Android/iOS) and optional browser cookies help bypass YouTube "Sign in to confirm you\'re not a bot" checks.',
      'settings.cookie_label': 'Cookie / Client Selection:',
      'settings.cookie_auto': '⚡ Auto (Android/iOS Client + Edge/Chrome Fallback)',
      'settings.cookie_edge': '🌐 Microsoft Edge Cookies (Recommended)',
      'settings.cookie_chrome': '🌐 Google Chrome Cookies',
      'settings.cookie_firefox': '🦊 Mozilla Firefox Cookies',
      'settings.cookie_brave': '🦁 Brave Browser Cookies',
      'settings.cookie_none': '📱 Mobile Client Only (No Cookies)',
      'settings.cookie_hint': 'If searches or downloads hit a bot gate, select the browser where you are signed in to YouTube.',

      // ---- Settings > Themes ----
      'themes.heading': '🎨 Interface Design Theme',
      'themes.desc': 'Pick the color palette and visual theme. Changes apply instantly to every page and player.',
      'themes.purple': 'Neon Purple',
      'themes.cyan': 'Cyber Cyan',
      'themes.oled': 'OLED Black',
      'themes.emerald': 'Emerald Green',
      'themes.crimson': 'Ruby Crimson',
      'themes.sakura': 'Sakura Pink',
      'themes.blue': 'Ocean Blue',
      'themes.amber': 'Sunset Amber',
      'bg.heading': '🌌 Menu Background Ambiance & Texture',
      'bg.desc': 'Customize the backdrop of empty menu areas: classic minimal dark, cyber aurora glow, hologram watermark, cyber grid, or your own wallpaper image.',
      'bg.minimal': 'Minimal / Plain (Classic)',
      'bg.minimal_sub': 'Clean flat dark background',
      'bg.aurora': 'Cyber Aurora Glow',
      'bg.aurora_sub': 'Theme-reactive neon glow',
      'bg.hologram': 'Cyber Wave & Hologram',
      'bg.hologram_sub': 'Soundwave and vinyl watermark',
      'bg.grid': 'Cyber Geometry & Grid',
      'bg.grid_sub': 'Tech matrix grid texture',
      'bg.custom': 'Custom Wallpaper',
      'bg.custom_sub': 'Image selected from computer',
      'bg.custom_label': '🖼️ Custom Background Image:',
      'bg.no_custom': 'No custom image selected yet',
      'bg.custom_active': 'Custom image active',
      'bg.select_img': '📁 Select Image from Computer',
      'bg.clear_img': '🗑️ Remove Image',
      'bg.opacity_label': 'Ambiance / Image Intensity (Opacity):',
      'bg.blur_label': 'Custom Image Blur:',

      // ---- Settings > Mini Player ----
      'mini.heading': '🗗 Mini Music Player Customization',
      'mini.desc': 'Customize the floating standalone mini player theme, window size, transparency, and playlist drawer.',
      'mini.theme_label': 'Mini Player Theme / Palette:',
      'mini.theme_auto': '🔄 Auto (Match Main App Theme)',
      'mini.theme_purple': '🟣 Cyber Purple',
      'mini.theme_obsidian': '⚪ Obsidian Black (OLED Dark)',
      'mini.theme_emerald': '🟢 Emerald Glow',
      'mini.theme_cyan': '🔵 Cyan Wave',
      'mini.theme_crimson': '🔴 Crimson Red',
      'mini.theme_sakura': '🌸 Sakura Blossom',
      'mini.theme_nebula': '🌌 Deep Indigo (Nebula)',
      'mini.theme_glass': '✨ Aero Glass / Amber',
      'mini.size_label': 'Window Size:',
      'mini.size_slender': '🚀 Slender Bar (360x130) - Recommended',
      'mini.size_card': '🗗 Modern Card (260x420)',
      'mini.size_compact': '📱 Compact Vertical (160x420)',
      'mini.size_wide': '🖥️ Wide Panel (320x460)',
      'mini.opacity_label': 'Window Transparency (Glassmorphism):',
      'mini.op_100': '100% (Opaque - Classic)',
      'mini.op_88': '88% (Light Cyber Glass - Recommended)',
      'mini.op_72': '72% (Semi-Transparent Gaming Mode)',
      'mini.op_55': '55% (High Transparency)',
      'mini.op_40': '40% (Maximum Desktop Transparency)',
      'mini.drawer_label': 'Playlist Drawer:',
      'mini.drawer_closed': 'Cover Focused (Optional List)',
      'mini.drawer_open': 'Show Playlist on Startup',

      // ---- Settings > Discord, Shortcuts, Components ----
      'discord.heading': '🎮 Discord Live Status (Rich Presence)',
      'discord.desc': 'Displays currently playing songs and videos live on your Discord profile.',
      'discord.enable': 'Enable Discord Integration',
      'discord.cid_label': 'Discord Application ID:',
      'discord.save_test': 'Save & Test',
      'discord.default_id': 'Default ID:',
      'discord.official_note': '(Official Revs Media Studio Discord App)',
      'sc.heading': '⌨️ Keyboard Shortcuts',
      'sc.desc_1': 'By default, only Play/Pause is bound to',
      'sc.desc_2': '; you can freely assign any other shortcut below.',
      'sc.reset': 'Reset to Defaults (Space Only)',
      'sc.click_assign': 'Click and press a new key',
      'sc.press_key': '👉 Press a key...',
      'sc.empty_assign': 'Unassigned / Set Key',
      'sc.remove_title': 'Remove Shortcut',
      'sc.play_pause_name': 'Play / Pause',
      'sc.play_pause_desc': 'Plays or pauses the active video or track',
      'sc.seek_back_name': 'Rewind 5s',
      'sc.seek_back_desc': 'Jumps backward by 5 seconds',
      'sc.seek_fwd_name': 'Forward 5s',
      'sc.seek_fwd_desc': 'Jumps forward by 5 seconds',
      'sc.prev_name': 'Previous Track / Episode',
      'sc.prev_desc': 'Switches to the previous item',
      'sc.next_name': 'Next Track / Episode',
      'sc.next_desc': 'Switches to the next item',
      'sc.vol_up_name': 'Volume Up (+5%)',
      'sc.vol_up_desc': 'Increases player volume',
      'sc.vol_down_name': 'Volume Down (-5%)',
      'sc.vol_down_desc': 'Decreases player volume',
      'sc.mute_name': 'Mute / Unmute',
      'sc.mute_desc': 'Toggles audio mute immediately',
      'sc.fs_name': 'Fullscreen',
      'sc.fs_desc': 'Toggles Cinema Player fullscreen mode',
      'sc.snap_name': 'Capture Snapshot',
      'sc.snap_desc': 'Saves the current video frame in high quality',
      'comp.heading': '🛠️ System Requirements & Tool Scanner',
      'comp.desc': 'Check Revs Studio hardware capabilities and install any missing tools in one click.',
      'comp.install_all': '⚡ Install All Missing Services',
      'comp.rescan': '🔄 Rescan Components',
      'comp.scanning': '🔍 Scanning system components...',
      'comp.installed': 'Installed & Active',
      'comp.missing': 'Missing',
      'comp.location': 'Location:',
      'comp.not_installed': 'Not Installed',
      'comp.starting': 'Starting task...',
      'comp.name_ffmpeg': 'FFmpeg & FFprobe (1080p/4K Merger)',
      'comp.desc_ffmpeg': '1080p/4K stream merging, MP3/FLAC conversion, and lossless repair engine.',
      'comp.act_ffmpeg': '⚡ Auto-Download & Install',
      'comp.name_vlc': 'VLC Media Player (External Cinema)',
      'comp.desc_vlc': 'External media player integration (optional).',
      'comp.act_vlc': '⚡ One-Click Silent Install',
      'comp.name_ytdlp': 'yt-dlp Media Engine',
      'comp.desc_ytdlp': 'YouTube and multi-platform video/audio extraction and download core.',
      'comp.act_ytdlp': '🔄 Install / Update Engine',
      'comp.name_mutagen': 'Mutagen ID3 & Cover Art Service',
      'comp.desc_mutagen': 'MP3/FLAC/M4A metadata tagging and album art embedding library.',
      'comp.act_mutagen': '⚡ Install / Repair Mutagen',
      'comp.name_cryptodome': 'PyCryptodomex Cookie & 4K Decryptor',
      'comp.desc_cryptodome': 'Browser cookie decryption and secure stream support.',
      'comp.act_cryptodome': '⚡ Install Decryptor',
      'comp.name_pillow': 'Pillow (PIL) Image & Wallpaper Engine',
      'comp.desc_pillow': 'Cover art processing, thumbnails, and snapshot conversion.',
      'comp.act_pillow': '⚡ Install / Repair Pillow',
      'comp.name_webview2': 'Edge Chromium WebView2 (120 FPS)',
      'comp.desc_webview2': 'Hardware-accelerated desktop UI and modern video rendering runtime.',
      'comp.act_webview2': '⚡ Download & Repair WebView2',

      // ---- Bottom Player Bar ----
      'player.none_selected': 'No media selected yet',
      'player.fav_title': 'Add / Remove Favorite',
      'player.shuffle_title': 'Shuffle',
      'player.prev_title': 'Previous Track',
      'player.rew10_title': 'Rewind 10s',
      'player.fwd10_title': 'Forward 10s',
      'player.next_title': 'Next Track',
      'player.repeat_title': 'Repeat',
      'player.cinema_title': 'Video Player',
      'player.eq_title': 'Equalizer',
      'player.bg_title': 'Background Music Mode',
      'player.mini_title': 'Mini Player',
      'player.mute_title': 'Mute',

      // ---- Modals ----
      'modal.pl_title': 'Playlist Analysis',
      'modal.pl_zero': '0 videos found',
      'modal.pl_search': 'Search videos in playlist...',
      'modal.pl_select_all': 'Select All',
      'modal.pl_deselect_all': 'Deselect All',
      'modal.format': 'Format:',
      'modal.fmt_best': '🎬 MP4 Best Quality',
      'modal.fmt_2160': '🎬 MP4 2160p 4K',
      'modal.fmt_1440': '🎬 MP4 1440p 2K',
      'modal.fmt_1080': '🎬 MP4 1080p Full HD',
      'modal.fmt_720': '🎬 MP4 720p HD',
      'modal.fmt_mp3': '🎵 MP3 320k',
      'modal.tag': 'Tag:',
      'modal.tag_none': '📁 Untagged',
      'modal.all_episodes': '🎙️ For All Episodes:',
      'modal.tr_sub': '📝 Subtitled',
      'modal.series_name': 'Series/Folder Name:',
      'modal.list_title_placeholder': 'Playlist Title',
      'modal.selected_zero': 'Selected: 0 videos',
      'modal.selected_count': 'Selected: {count} videos',
      'modal.queue_selected': '➕ Add Selected to Queue (Hold)',
      'modal.dl_selected': '⚡ Download Selected',
      'modal.confirm_title': 'Confirm Action',
      'modal.confirm_msg': 'Are you sure you want to perform this action?',
      'modal.confirm_yes': 'Yes, Confirm',
      'modal.cancel': 'Cancel',
      'modal.ok': 'OK',
      'modal.input_placeholder': 'Enter value...',
      'modal.ss_title': 'Captured Frame Preview',
      'modal.ss_folder': '📁 Show in Folder',
      'modal.ss_bg': '🖼️ Set as App Background',
      'modal.yt_title': 'YouTube Account & Session Settings',
      'modal.yt_sub': 'View your linked account, sign out, or choose a browser cookie source',
      'modal.yt_connected': '🟢 Connected',
      'modal.yt_account': 'Google / YouTube Account',
      'modal.yt_email_placeholder': 'account@gmail.com',
      'modal.yt_source': 'Session Source: Microsoft Edge',
      'modal.yt_logout': '🚪 Sign Out',
      'modal.yt_logout_title': 'Sign out of linked YouTube session',
      'modal.yt_cookie_source': 'Browser Cookie Source:',
      'modal.yt_cookie_auto': '🌐 Auto (Detect All Browsers)',
      'modal.yt_cookie_edge': 'Edge Cookies',
      'modal.yt_cookie_chrome': 'Chrome Cookies',
      'modal.yt_cookie_brave': 'Brave Cookies',
      'modal.yt_cookie_firefox': 'Firefox Cookies',
      'modal.yt_cookie_file': 'Custom cookies.txt File',
      'modal.yt_cookie_none': 'Mobile Client Only (No Cookies)',
      'modal.yt_import': '📁 Import cookies.txt',
      'modal.yt_hint': 'Detects your browser YouTube session to personalize your Home feed, subscriptions, and YouTube Music library.',

      // ---- Toasts & Dynamic Messages ----
      'toast.lang_changed': '🌐 Language updated: {lang}',
      'toast.theme_applied': '🎨 Theme applied across the app: {name}',
      'toast.folder_updated': 'Download folder updated.',
      'toast.queue_started': '▶️ Queue started',
      'toast.queue_paused': '⏸️ Queue paused',
      'toast.shortcut_removed': 'Shortcut removed.',
      'toast.shortcuts_reset': '⌨️ Shortcuts reset to defaults (Space only).',
      'toast.bg_style': '🌌 Background style: {name}',
      'toast.eq_preset': '🎚️ Sound Preset Applied: {name}',
      'toast.eq_reset': '🔄 Equalizer and Bass Booster reset to default.',
      'toast.eq_on': '🎚️ Studio Equalizer Enabled',
      'toast.eq_off': '🎚️ Equalizer Disabled (Original Audio)',
      'toast.stream_optimized': '⚡ Video stream optimized: {quality}',
      'toast.comp_installing': '🚀 Installing {name} in the background, please wait...',
      'toast.comp_done': '✅ {name} installation completed!',

      // ---- Tooltips (data-tooltip) ----
      'tip.open_lib_folder': 'Open Revs Media Library Folder',
      'tip.mini_window': 'Floating Mini Music Player (Window Mode)',
      'tip.probe_search': 'Search or Analyze Link',
      'tip.dl_live_video': 'Download the Currently Streaming Video to Computer',
      'tip.dual_video': 'Toggle Simultaneous Playback in Main Window While Pop-out Is Open',
      'tip.watch_link': 'Enter a YouTube Link or Title to Watch Instantly Without Downloading',
      'tip.launch_vlc': 'Launch in VLC Media Player',
      'tip.repair_video': 'Losslessly Repair Timestamp and Audio Codec Issues with FFmpeg',
      'tip.pick_file': 'Pick File from Computer',
      'tip.prev_media': 'Previous Media',
      'tip.fwd_10s': 'Forward 10 Seconds',
      'tip.mute_toggle': 'Mute / Unmute (M)',
      'tip.switch_quality': 'Switch Live Video Quality (4K / 2K / 1080p / 720p)',
      'tip.aspect_ratio': 'Change Aspect Ratio',
      'tip.playback_speed': 'Change Playback Speed',
      'tip.sub_toggle': 'Toggle Subtitles (C)',
      'tip.sub_minus': 'Shift Subtitles -50ms',
      'tip.sub_plus': 'Shift Subtitles +50ms',
      'tip.snapshot': 'Capture Snapshot (Save to Library)',
      'tip.popout_open': 'Open in Always-on-Top Pop-out Player',
      'tip.eq_reset': 'Reset All Frequency Bands and Bass Booster',
      'tip.eq_flat': 'Pure studio sound with no frequency alteration',
      'tip.eq_bass': 'Maximizes deep sub-bass and drum impact',
      'tip.eq_rock': 'Enhances electric guitars, bass, and cymbals',
      'tip.eq_pop': 'Brings vocals and crisp rhythms forward',
      'tip.eq_elec': 'Boosts deep sub-bass and sharp electronic highs',
      'tip.eq_vocal': 'Maximizes vocal and dialogue clarity while cutting rumble',
      'tip.eq_jazz': 'Adds warm, natural body to acoustic instruments',
      'tip.eq_classical': 'Widens strings and orchestral depth',
      'tip.eq_live': 'Adds concert hall airiness and live stage atmosphere',
      'tip.fav_toggle': 'Add / Remove Favorite',
      'tip.shuffle_toggle': 'Shuffle (On / Off)',
      'tip.fwd_10s_l': 'Forward 10s (L)',
      'tip.bg_music': 'Background Music Mode (Soft Volume for Chat & Games)',
      'tip.mini_vertical': 'Floating Mini Music Player',
      // ---- v5.1.0 Playlist & Auto-Radio ----
      'pl.add_to_playlist': 'Add to Playlist',
      'pl.new_and_add_placeholder': 'Create new playlist and add...',
      'pl.create_and_add_title': 'Create and Add',
      'pl.rename': 'Rename',
      'pl.tracks_unit': 'tracks',
      'pl.empty_pop': 'No playlists yet. Create one below.',
      'pl.batch_add': '➕ Add to Playlist',
      'pl.batch_remove': '➖ Remove from Playlist',
      'pl.batch_clear': '✕ Clear',
      'pl.batch_selected': '{count} tracks selected',
      'pl.ctx_play_now': '▶ Play Now',
      'pl.ctx_play_next': '⏭ Play Next',
      'pl.ctx_add_queue': '➕ Add to Queue',
      'pl.ctx_add_playlist': '📋 Add to Playlist',
      'pl.ctx_remove_playlist': '➖ Remove from Playlist',
      'pl.drag_reorder_tip': 'Drag to reorder',
      'radio.up_next': 'Up Next:',
      'radio.skip': 'Skip',
      'radio.skip_tip': 'Skip to another suggestion',
    }
  };

  // Build exact reverse lookup map (TR text -> key, EN text -> key) for lossless DOM switching
  const TEXT_TO_KEY = new Map();
  Object.keys(DICT.tr).forEach((k) => {
    const trVal = DICT.tr[k];
    const enVal = DICT.en[k];
    if (trVal && !TEXT_TO_KEY.has(trVal)) TEXT_TO_KEY.set(trVal, k);
    if (enVal && !TEXT_TO_KEY.has(enVal)) TEXT_TO_KEY.set(enVal, k);
  });

  function _detectInitialLang() {
    try {
      const boot = window.__REVS_BOOT__;
      if (boot && (boot.effective_language === 'tr' || boot.effective_language === 'en')) {
        return boot.effective_language;
      }
      if (boot && boot.settings && (boot.settings.effective_language === 'tr' || boot.settings.effective_language === 'en')) {
        return boot.settings.effective_language;
      }
    } catch (e) {}
    const htmlLang = (document.documentElement.getAttribute('lang') || '').trim().toLowerCase();
    if (htmlLang === 'tr' || htmlLang === 'en') return htmlLang;
    try {
      const cached = localStorage.getItem('revs_effective_lang');
      if (cached === 'tr' || cached === 'en') return cached;
    } catch (e) {}
    return 'tr';
  }

  function _detectInitialPref() {
    try {
      const boot = window.__REVS_BOOT__;
      if (boot && (boot.language === 'auto' || boot.language === 'tr' || boot.language === 'en')) {
        return boot.language;
      }
      if (boot && boot.settings && (boot.settings.language === 'auto' || boot.settings.language === 'tr' || boot.settings.language === 'en')) {
        return boot.settings.language;
      }
    } catch (e) {}
    try {
      const cachedPref = localStorage.getItem('revs_lang_pref');
      if (cachedPref === 'auto' || cachedPref === 'tr' || cachedPref === 'en') return cachedPref;
    } catch (e) {}
    return 'auto';
  }

  let _currentLang = _detectInitialLang();
  let _currentPref = _detectInitialPref();

  function getLang() {
    return _currentLang;
  }

  function getPref() {
    return _currentPref;
  }

  function t(key, params) {
    const table = DICT[_currentLang] || DICT.en;
    let out = (table && Object.prototype.hasOwnProperty.call(table, key))
      ? table[key]
      : (DICT.en[key] || DICT.tr[key] || String(key));
    if (params && typeof params === 'object') {
      Object.keys(params).forEach((pk) => {
        out = out.replace(new RegExp('\\{' + pk + '\\}', 'g'), String(params[pk]));
      });
    }
    return out;
  }

  function translateText(raw) {
    if (!raw || typeof raw !== 'string') return raw;
    const norm = raw.replace(/\s+/g, ' ').trim();
    if (!norm) return raw;
    const key = TEXT_TO_KEY.get(norm);
    if (!key) return raw;
    return t(key);
  }

  function localizeQueueStatus(statusStr) {
    const s = String(statusStr || '').trim();
    if (s === 'Bekliyor') return t('queue.status_waiting');
    if (s === 'İndiriliyor' || s === 'Indiriliyor') return t('queue.status_downloading');
    if (s === 'Tamamlandı' || s === 'Tamamlandi') return t('queue.status_done');
    if (s === 'Hata') return t('queue.status_error');
    if (s === 'Duraklatıldı') return t('queue.status_paused');
    return s;
  }

  function localizeCategory(catStr) {
    const c = String(catStr || '').trim();
    if (c === 'İzlemelik') return _currentLang === 'en' ? 'Watchlist' : 'İzlemelik';
    if (c === 'Müzik') return _currentLang === 'en' ? 'Music' : 'Müzik';
    if (c === 'Dizi_Seri') return _currentLang === 'en' ? 'Series' : 'Dizi_Seri';
    if (c === 'Etiketsiz' || c === 'Genel') return _currentLang === 'en' ? 'General' : c;
    return c;
  }

  function _shouldSkipNode(el) {
    if (!el) return true;
    const tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'PATH') return true;
    if (el.closest && el.closest('[data-i18n-skip]')) return true;
    return false;
  }

  function applyTranslations(root) {
    const scope = root || document;
    if (!scope) return;

    // 1. Explicit data-i18n attributes
    const byAttr = scope.querySelectorAll
      ? scope.querySelectorAll('[data-i18n],[data-i18n-html],[data-i18n-placeholder],[data-i18n-title],[data-i18n-aria-label],[data-i18n-tooltip]')
      : [];
    byAttr.forEach((el) => {
      if (_shouldSkipNode(el)) return;
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
      const kh = el.getAttribute('data-i18n-html');
      if (kh) el.innerHTML = t(kh);
      const kp = el.getAttribute('data-i18n-placeholder');
      if (kp) el.setAttribute('placeholder', t(kp));
      const kt = el.getAttribute('data-i18n-title');
      if (kt) el.setAttribute('title', t(kt));
      const ka = el.getAttribute('data-i18n-aria-label');
      if (ka) el.setAttribute('aria-label', t(ka));
      const ktt = el.getAttribute('data-i18n-tooltip');
      if (ktt) el.setAttribute('data-tooltip', t(ktt));
    });

    // 2. Document title
    if (scope === document) {
      document.title = t('app.title');
    }

    // 3. Attribute lookup (placeholder, title, aria-label, data-tooltip)
    const attrTargets = scope.querySelectorAll
      ? scope.querySelectorAll('[placeholder],[title],[aria-label],[data-tooltip]')
      : [];
    attrTargets.forEach((el) => {
      if (_shouldSkipNode(el)) return;
      ['placeholder', 'title', 'aria-label', 'data-tooltip'].forEach((attr) => {
        const val = el.getAttribute(attr);
        if (!val) return;
        const cacheProp = '__i18nAttr_' + attr;
        let key = el[cacheProp];
        if (!key) {
          const norm = val.replace(/\s+/g, ' ').trim();
          key = TEXT_TO_KEY.get(norm);
          if (key) el[cacheProp] = key;
        }
        if (key) {
          const translated = t(key);
          if (el.getAttribute(attr) !== translated) {
            el.setAttribute(attr, translated);
          }
        }
      });
    });

    // 4. Text nodes walker (preserves child spans like count-all, sub-delay-val, etc.)
    const walkRoot = (scope === document) ? document.body : scope;
    if (walkRoot && document.createTreeWalker) {
      const walker = document.createTreeWalker(walkRoot, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent || _shouldSkipNode(parent)) continue;
        // Skip option elements explicitly marked skip or language name option
        if (parent.tagName === 'OPTION' && (parent.value === 'tr' || parent.value === 'en') && parent.parentElement && parent.parentElement.id === 'setting-language') {
          continue;
        }
        let key = node.__i18nKey;
        if (!key) {
          const raw = node.nodeValue || '';
          const norm = raw.replace(/\s+/g, ' ').trim();
          if (!norm) continue;
          key = TEXT_TO_KEY.get(norm);
          if (key) node.__i18nKey = key;
        }
        if (key) {
          const translated = t(key);
          const curRaw = node.nodeValue || '';
          const leadSpace = /^\s/.test(curRaw) ? ' ' : '';
          const trailSpace = /\s$/.test(curRaw) ? ' ' : '';
          const nextVal = leadSpace + translated + trailSpace;
          if (node.nodeValue !== nextVal) {
            node.nodeValue = nextVal;
          }
        }
      }
    }

    // 5. Update suggested channel chips data-q so clicking a chip searches the localized channel
    if (scope.querySelectorAll) {
      scope.querySelectorAll('.channel-suggest-chip').forEach((chip) => {
        const txt = (chip.textContent || '').trim();
        if (txt) chip.setAttribute('data-q', txt);
      });
    }
  }

  function setLang(langCode, prefCode) {
    const nextEff = (String(langCode || '').trim().toLowerCase() === 'en') ? 'en' : 'tr';
    if (prefCode === 'auto' || prefCode === 'tr' || prefCode === 'en') {
      _currentPref = prefCode;
    } else if (langCode === 'tr' || langCode === 'en') {
      _currentPref = langCode;
    }
    _currentLang = nextEff;
    document.documentElement.setAttribute('lang', nextEff);
    try {
      localStorage.setItem('revs_effective_lang', nextEff);
      localStorage.setItem('revs_lang_pref', _currentPref);
    } catch (e) {}
    applyTranslations(document);
    try {
      window.dispatchEvent(new CustomEvent('revs:langchange', {
        detail: { lang: nextEff, pref: _currentPref }
      }));
    } catch (e) {}
    return nextEff;
  }

  window.RevsI18n = {
    DICT,
    t,
    applyTranslations,
    getLang,
    getPref,
    setLang,
    translateText,
    localizeQueueStatus,
    localizeCategory,
  };
})();
