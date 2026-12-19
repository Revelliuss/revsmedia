// ==================== i18n YARDIMCISI (Revs Ekosistemi TR/EN) ====================
function _t(key, params) {
  return (window.RevsI18n && typeof window.RevsI18n.t === 'function')
    ? window.RevsI18n.t(key, params)
    : key;
}
function _i18nLang() {
  return (window.RevsI18n && typeof window.RevsI18n.getLang === 'function')
    ? window.RevsI18n.getLang()
    : 'tr';
}
function _locCat(cat) {
  return (window.RevsI18n && typeof window.RevsI18n.localizeCategory === 'function')
    ? window.RevsI18n.localizeCategory(cat)
    : (cat || '');
}
function _locQueueStatus(st) {
  return (window.RevsI18n && typeof window.RevsI18n.localizeQueueStatus === 'function')
    ? window.RevsI18n.localizeQueueStatus(st)
    : (st || '');
}

// ==================== ÖZEL MODERN İÇ DİYALOGLAR (v3.7) ====================
// Tarayıcının varsayılan üstten açılan confirm/prompt/alert pencerelerini tamamen engeller
window.showCustomConfirm = function(title, message, onConfirm, onCancel, confirmText = null, cancelText = null, isDanger = false) {
  const modal = document.getElementById('modal-custom-dialog');
  const titleEl = document.getElementById('custom-dialog-title');
  const msgEl = document.getElementById('custom-dialog-message');
  const inputWrap = document.getElementById('custom-dialog-input-wrap');
  const btnConfirm = document.getElementById('btn-custom-dialog-confirm');
  const btnCancel = document.getElementById('btn-custom-dialog-cancel');

  if (!modal) {
    if (confirm(message)) onConfirm && onConfirm();
    return;
  }

  titleEl.textContent = title || _t('modal.confirm_title');
  msgEl.textContent = message;
  inputWrap.style.display = 'none';
  const selWrap = document.getElementById('custom-dialog-select-wrap');
  if (selWrap) selWrap.style.display = 'none';

  btnConfirm.textContent = confirmText || _t('modal.confirm_yes');
  btnConfirm.className = isDanger ? 'btn btn-danger' : 'btn btn-primary';
  btnCancel.textContent = cancelText || _t('modal.cancel');
  btnCancel.style.display = 'inline-flex';

  modal.style.display = 'flex';

  const closeDialog = () => {
    modal.style.display = 'none';
  };

  btnConfirm.onclick = () => {
    closeDialog();
    if (onConfirm) onConfirm();
  };

  btnCancel.onclick = () => {
    closeDialog();
    if (onCancel) onCancel();
  };

  const btnClose = document.getElementById('btn-custom-dialog-close');
  if (btnClose) {
    btnClose.onclick = () => {
      closeDialog();
      if (onCancel) onCancel();
    };
  }
};

window.showCustomPrompt = function(title, message, defaultValue = '', onConfirm, onCancel, placeholder = 'Değer yazın...') {
  const modal = document.getElementById('modal-custom-dialog');
  const titleEl = document.getElementById('custom-dialog-title');
  const msgEl = document.getElementById('custom-dialog-message');
  const inputWrap = document.getElementById('custom-dialog-input-wrap');
  const inputEl = document.getElementById('custom-dialog-input');
  const btnConfirm = document.getElementById('btn-custom-dialog-confirm');
  const btnCancel = document.getElementById('btn-custom-dialog-cancel');

  if (!modal) {
    const res = prompt(message, defaultValue);
    if (res !== null && onConfirm) onConfirm(res);
    return;
  }

  titleEl.textContent = title || 'Girdi Gerekli';
  msgEl.textContent = message;
  inputWrap.style.display = 'block';
  const selWrap = document.getElementById('custom-dialog-select-wrap');
  if (selWrap) selWrap.style.display = 'none';
  inputEl.value = defaultValue || '';
  inputEl.placeholder = placeholder;

  btnConfirm.textContent = 'Kaydet';
  btnConfirm.className = 'btn btn-primary';
  btnCancel.textContent = 'İptal';
  btnCancel.style.display = 'inline-flex';

  modal.style.display = 'flex';
  setTimeout(() => inputEl.focus(), 60);

  const closeDialog = () => {
    modal.style.display = 'none';
  };

  btnConfirm.onclick = () => {
    const val = inputEl.value.trim();
    closeDialog();
    if (onConfirm) onConfirm(val);
  };

  btnCancel.onclick = () => {
    closeDialog();
    if (onCancel) onCancel();
  };

  const btnClose = document.getElementById('btn-custom-dialog-close');
  if (btnClose) {
    btnClose.onclick = () => {
      closeDialog();
      if (onCancel) onCancel();
    };
  }

  inputEl.onkeydown = (e) => {
    if (e.key === 'Enter') {
      btnConfirm.click();
    } else if (e.key === 'Escape') {
      btnCancel.click();
    }
  };
};

// Tarayıcı alert çağrılarını zarif toast bildirimine yönlendir
window.alert = function(msg) {
  showToast(`ℹ️ ${msg}`);
};

// ==================== F11 TAM EKRAN DESTEĞİ (v3.0) ====================
window.addEventListener('keydown', (e) => {
  if (e.key === 'F11' || e.code === 'F11') {
    e.preventDefault();
    e.stopPropagation();
    if (window.pywebview && window.pywebview.api && window.pywebview.api.toggle_fullscreen) {
      window.pywebview.api.toggle_fullscreen();
    } else {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }
  }
}, true);


// ==================== OTOMATİK ETİKET (TAG) YÖNETİMİ ====================
function applyAutoTagRules(isPlaylist, formatVal, title = '') {
  const isAudio = formatVal.startsWith('MP3') || formatVal === 'FLAC' || formatVal === 'WAV';
  const tagSelect = document.getElementById('select-tag');
  const seriesInput = document.getElementById('input-series');
  const plTagSelect = document.getElementById('modal-pl-tag');
  const plSeriesInput = document.getElementById('modal-pl-series');
  const streamOpts = document.getElementById('stream-preview-options');
  const isMultiAudioPreviewActive = Boolean(
    !isPlaylist && (
      (streamOpts && streamOpts.style.display !== 'none') ||
      (state.probedData && (state.probedData.has_audio_options || state.probedData.available_audio || state.probedData.is_series_portal))
    )
  );

  let chosenTag = 'İzlemelik';
  if (isAudio) {
    chosenTag = 'Müzik';
  } else if (isPlaylist || isMultiAudioPreviewActive) {
    chosenTag = 'Dizi_Seri';
  } else {
    chosenTag = 'İzlemelik';
  }

  if (tagSelect) tagSelect.value = chosenTag;
  if (plTagSelect) plTagSelect.value = chosenTag;

  if (isPlaylist && chosenTag === 'Dizi_Seri' && title) {
    const cleanT = title.replace(/[\/:*?"<>|]/g, '').trim();
    if (plSeriesInput) plSeriesInput.value = cleanT;
  } else if (!isPlaylist && !isMultiAudioPreviewActive) {
    if (seriesInput) seriesInput.value = '';
  }
}

// Format değişim dinleyicileri
const mainFmtSelect = document.getElementById('select-format');
if (mainFmtSelect) {
  mainFmtSelect.addEventListener('change', (e) => {
    applyAutoTagRules(false, e.target.value);
  });
}

const modalFmtSelect = document.getElementById('modal-pl-format');
if (modalFmtSelect) {
  modalFmtSelect.addEventListener('change', (e) => {
    applyAutoTagRules(true, e.target.value);
  });
}


// ==================== DOĞRUDAN SİLME MOTORU (SORMAZ, DÜMDÜZ SİLER) ====================
function resetNowPlayingUI() {
  state.currentTrack = null;
  state.isPlaying = false;
  updatePlayPauseUI(false);
  updateNowPlayingFavIcon(false);
  const npT = document.getElementById('np-title');
  const npA = document.getElementById('np-artist');
  if (npT) npT.textContent = _t('player.none_selected');
  if (npA) npA.textContent = 'Revs Media Studio';
  const mbT = document.getElementById('music-banner-title');
  const mbA = document.getElementById('music-banner-artist');
  if (mbT) mbT.textContent = _t('music.none_selected');
  if (mbA) mbA.textContent = 'Revs Media Studio';
  const btnRepairReset = document.getElementById('btn-repair-current-video');
  if (btnRepairReset) btnRepairReset.style.display = 'none';
  if (cinemaTitle) cinemaTitle.textContent = _t('cinema.none_selected');
  if (cinemaIdleOverlay) cinemaIdleOverlay.style.display = 'flex';
  if (seekSlider) seekSlider.value = 0;
  if (timeCurrent) timeCurrent.textContent = '0:00';
  if (timeDuration) timeDuration.textContent = '0:00';
  const cinSeek = document.getElementById('cinema-seek-slider');
  const cinTime = document.getElementById('cinema-time-display');
  if (cinSeek) cinSeek.value = 0;
  if (cinTime) cinTime.textContent = '0:00 / 0:00';
  const npThumb = document.getElementById('np-thumb');
  const mbThumb = document.getElementById('music-banner-thumb');
  if (npThumb) npThumb.removeAttribute('data-has-custom-thumb');
  if (mbThumb) mbThumb.removeAttribute('data-has-custom-thumb');
  if (typeof window.applyThemeLogos === 'function') {
    window.applyThemeLogos(document.documentElement.getAttribute('data-theme') || 'purple');
  }
  if (typeof broadcastPlayerState === 'function') broadcastPlayerState(true);
}

window.deleteMediaFile = function(path) {
  if (state.currentTrack && state.currentTrack.path === path) {
    window._playSessionId = (window._playSessionId || 0) + 1;
    resetVideoPlayerHard();
    if (window.pywebview && window.pywebview.api && window.pywebview.api.close_video_popout_silent) {
      window.pywebview.api.close_video_popout_silent();
    }
    resetNowPlayingUI();
  }
  if (window.pywebview && window.pywebview.api) {
    window.pywebview.api.delete_media_file(path).then(ok => {
      if (ok) {
        state.libraryFiles = state.libraryFiles.filter(f => f.path !== path);
        renderLibrary();
        renderMusicTracks();
        updateLibraryCounts();
        if (state.currentActiveSeries) openSeriesDrilldown(state.currentActiveSeries);
        showToast('🗑️ Dosya silindi.');
      } else {
        showToast('❌ Dosya silinemedi (Dosya kilitli veya kullanımda olabilir).');
      }
    });
  }
};

window.repairMediaFile = function(filePath, resumeAtSec = null) {
  if (!filePath) return;
  if (state._isRepairingMedia) {
    showToast('⏳ Zaten bir video onarılıyor, lütfen bekleyin...');
    return;
  }
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.repair_media_file) {
    showToast('❌ Onarım servisi hazır değil.');
    return;
  }

  const isCurrent = Boolean(state.currentTrack && state.currentTrack.path === filePath);
  const savedTime = (resumeAtSec !== null && isFinite(resumeAtSec) && Number(resumeAtSec) >= 0)
    ? Number(resumeAtSec)
    : (isCurrent && videoEl ? (videoEl.currentTime || 0) : 0);
  const baseItem = isCurrent
    ? Object.assign({}, state.currentTrack)
    : (Array.isArray(state.libraryFiles) ? state.libraryFiles.find(f => f.path === filePath) : null);

  state._isRepairingMedia = true;
  if (isCurrent || resumeAtSec !== null) {
    window._playSessionId = (window._playSessionId || 0) + 1;
    resetVideoPlayerHard();
    switchTab('tab-sinema');
    showCinemaLoadingOverlay(
      '🔧 Video FFmpeg İle Kayıpsız Onarılıyor...',
      'Zaman damgaları (PTS/DTS) hizalanıyor ve ses akışı tarayıcı uyumlu stereo AAC olarak onarılıyor...'
    );
  } else {
    showToast('🔧 Video FFmpeg ile kayıpsız onarılıyor, lütfen bekleyin...');
  }

  window.pywebview.api.repair_media_file(filePath).then(res => {
    state._isRepairingMedia = false;
    if (res && res.success) {
      const freshUrl = res.url || '';
      if (Array.isArray(state.libraryFiles)) {
        const libMatch = state.libraryFiles.find(f => f.path === filePath);
        if (libMatch && freshUrl) libMatch.url = freshUrl;
      }
      if (state.currentTrack && state.currentTrack.path === filePath && freshUrl) {
        state.currentTrack.url = freshUrl;
      }
      if (baseItem && freshUrl) {
        baseItem.url = freshUrl;
      }
      if (typeof loadLibrary === 'function') loadLibrary();
      if (state.currentActiveSeries && typeof openSeriesDrilldown === 'function') {
        openSeriesDrilldown(state.currentActiveSeries);
      }
      showToast('✅ Video başarıyla onarıldı!');
      if (isCurrent || resumeAtSec !== null) {
        const targetItem = baseItem ? Object.assign({}, baseItem) : {
          name: filePath.split(/[\\/]/).pop() || 'Video',
          path: filePath,
          url: freshUrl,
          type: 'video',
          is_stream: false
        };
        if (freshUrl) targetItem.url = freshUrl;
        playMediaItem(targetItem, savedTime);
      }
    } else {
      hideCinemaLoadingOverlay();
      showToast('❌ Video onarılamadı: ' + ((res && res.error) || 'Bilinmeyen FFmpeg hatası'));
    }
  }).catch(err => {
    state._isRepairingMedia = false;
    hideCinemaLoadingOverlay();
    showToast('❌ Video onarma hatası: ' + err);
  });
};

window.deleteScreenshotFile = function(path) {
  if (!window.pywebview || !window.pywebview.api) return;
  window.pywebview.api.delete_media_file(path).then(ok => {
    if (ok) {
      state.screenshotsList = (state.screenshotsList || []).filter(s => s.path !== path);
      const modal = document.getElementById('modal-screenshot-viewer');
      if (modal) modal.style.display = 'none';
      renderLibrary();
      updateLibraryCounts();
      showToast('🗑️ Ekran görüntüsü silindi.');
    }
  });
};

window.setScreenshotAsBg = function(path) {
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.set_screenshot_as_wallpaper) return;
  window.pywebview.api.set_screenshot_as_wallpaper(path).then(res => {
    if (res && res.success && res.url) {
      const wpEl = document.getElementById('ambient-custom-wallpaper');
      const previewBox = document.getElementById('preview-box-custom');
      const pathLabel = document.getElementById('bg-custom-path-label');
      if (wpEl) wpEl.style.backgroundImage = `url("${res.url}")`;
      if (previewBox) previewBox.style.backgroundImage = `url("${res.url}")`;
      if (pathLabel) pathLabel.textContent = path.split(/[\\/]/).pop();
      document.documentElement.setAttribute('data-bg-style', 'custom');
      document.querySelectorAll('.bg-style-card').forEach(c => {
        c.classList.toggle('active', c.dataset.bgStyle === 'custom');
      });
      showToast('🖼️ Yakalanan kare uygulama arka planı olarak ayarlandı!');
    }
  });
};

window.openScreenshotViewer = function(path) {
  const ss = (state.screenshotsList || []).find(s => s.path === path);
  if (!ss) return;
  const modal = document.getElementById('modal-screenshot-viewer');
  if (!modal) return;
  document.getElementById('ss-modal-title').textContent = ss.name;
  document.getElementById('ss-modal-meta').textContent = `${ss.size} • ${ss.date} • Konum: Revs_Media_Library\\Ekran_Goruntuleri`;
  document.getElementById('ss-modal-img').src = ss.url;
  modal.style.display = 'flex';

  document.getElementById('btn-close-ss-modal').onclick = () => { modal.style.display = 'none'; };
  document.getElementById('btn-ss-modal-folder').onclick = () => window.openFileLocation(ss.path);
  document.getElementById('btn-ss-modal-wallpaper').onclick = () => window.setScreenshotAsBg(ss.path);
  document.getElementById('btn-ss-modal-delete').onclick = () => window.deleteScreenshotFile(ss.path);
};

window.deleteSeriesFolder = function(name) {
  if (state.currentTrack && state.currentTrack.series === name) {
    window._playSessionId = (window._playSessionId || 0) + 1;
    resetVideoPlayerHard();
    resetNowPlayingUI();
  }
  if (window.pywebview && window.pywebview.api) {
    window.pywebview.api.delete_series_folder(name).then(() => {
      state.currentActiveSeries = null;
      showToast(`🗑️ '${name}' serisi silindi.`);
      loadLibrary(true);
    });
  }
};

function escapeAttr(str) {
  return String(str || '').replace(/"/g, '&quot;');
}

// Global Navigasyon ve Buton Yardımcıları
window.openDownloadFolder = function() {
  if (window.pywebview && window.pywebview.api) {
    window.pywebview.api.open_download_folder();
  }
};




// ---------------- EVRENSEL YÜZEN TOOLTIP MOTORU ----------------
let floatingTooltipEl = null;

function setupFloatingTooltips() {
  floatingTooltipEl = document.createElement('div');
  floatingTooltipEl.id = 'app-floating-tooltip';
  floatingTooltipEl.className = 'floating-tooltip';
  document.body.appendChild(floatingTooltipEl);

  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest('[data-tooltip]');
    if (!target || !floatingTooltipEl) return;
    const text = target.getAttribute('data-tooltip');
    if (!text) return;

    floatingTooltipEl.textContent = text;
    floatingTooltipEl.classList.add('visible');

    const rect = target.getBoundingClientRect();
    const tipRect = floatingTooltipEl.getBoundingClientRect();

    let left = rect.left + (rect.width / 2) - (tipRect.width / 2);
    let top = rect.top - tipRect.height - 8;

    // Eğer üstten taşarsa butonun altına koy
    if (top < 10) {
      top = rect.bottom + 8;
    }
    // Ekranın sağından veya solundan taşmasını engelle
    if (left < 10) left = 10;
    if (left + tipRect.width > window.innerWidth - 10) {
      left = window.innerWidth - tipRect.width - 10;
    }

    floatingTooltipEl.style.left = Math.round(left) + 'px';
    floatingTooltipEl.style.top = Math.round(top) + 'px';
  });

  document.addEventListener('mouseout', (e) => {
    const target = e.target.closest('[data-tooltip]');
    if (target && floatingTooltipEl) {
      floatingTooltipEl.classList.remove('visible');
    }
  });
}

/* ==========================================================================
   REVS MEDIA STUDIO v10.0 MASTER EDITION - FULL CLIENT ENGINE
   ========================================================================== */

const state = {
  currentTab: 'tab-anasayfa',
  homeFeedEntries: [],
  homeFeedCategory: 'all',
  homeFeedViewMode: 'grid',
  youtubeAccountStatus: null,
  currentTrack: null,
  musicPlaylist: [],
  musicIndex: -1,
  isPlaying: false,
  isShuffle: false,
  isRepeat: false,
  volume: 0.85,
  isMuted: false,
  isBackgroundMode: false,
  savedVolumeBeforeBg: 0.85,
  probedData: null,
  probedSelection: new Set(),
  libraryFiles: [],
  seriesList: [],
  screenshotsList: [],
  currentVideoRatio: 'fit',
  libSearchQuery: '',
  libSortBy: 'name',
  musicSearchQuery: '',
  playbackPositions: {},
  favorites: [],
  activeFilter: 'all',
  currentActiveSeries: null,
  currentMusicPlaylistId: '__all__',
  playlists: {},
  subtitleDelayMs: 0,
  followedChannels: [],
  activeChannelInfo: null,
  activeChannelVideos: [],
  channelSearchResults: [],
  musicRecommendations: [],
  musicRecSeedLabel: 'Akıllı Keşif',
  musicRecSeeds: [],
  autoplayRecommendations: true,
  autoplayEnabled: true,
  playbackContext: 'library',
  selectedTrackItemsByEntry: new Map(),
  onlineStreamQueue: [],
  videoListViewMode: 'grid',
  preferredStreamQuality: '1080p',
  isDualStreamHD: false,
  isUserSeeking: false,
  channelsActiveScreen: 'discover',
  musicActiveSubTab: 'library',
  currentSearchQuery: '',
  currentSearchLimit: 22,
  currentChannelLimit: 24,
  channelVideoSort: 'default'
};

// Web Audio API (Çift Kademeli Subwoofer Bas Motoru + 10 Bant Stüdyo Ekolayzer)
let audioCtx = null;
let audioSourceNode = null;
let videoSourceNode = null;
let bassBoostFilter = null;
let bassPunchFilter = null;
let eqPowerEnabled = true;
let currentBassBoostPct = 0;
const eqFreqs = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const eqBandFreqsLabel = ['32 Hz', '64 Hz', '125 Hz', '250 Hz', '500 Hz', '1 kHz', '2 kHz', '4 kHz', '8 kHz', '16 kHz'];
function getEqBandMeta() {
  return eqBandFreqsLabel.map((freq, idx) => ({
    title: _t(`eq.band_${idx}_title`),
    sub: _t(`eq.band_${idx}_sub`),
    freq,
    tip: _t(`eq.band_${idx}_tip`)
  }));
}
function refreshEqBandLabels() {
  const metas = getEqBandMeta();
  document.querySelectorAll('#eq-sliders-container .eq-column').forEach((col, idx) => {
    const m = metas[idx];
    if (!m) return;
    col.setAttribute('data-tooltip', m.tip);
    const tEl = col.querySelector('.eq-band-title');
    const sEl = col.querySelector('.eq-band-sub');
    if (tEl) tEl.textContent = m.title;
    if (sEl) sEl.textContent = m.sub;
  });
}
let eqFilters = [];
let eqCurrentGains = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

const eqPresets = {
  flat:       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  bass:       [8.5, 7.5, 5.5, 2.5, 0.5, 0, 0, 0.5, 1.0, 1.0],
  rock:       [5.0, 3.5, -1.0, -2.0, -0.5, 2.0, 4.0, 5.0, 5.5, 6.0],
  pop:        [-1.0, 0.5, 2.0, 3.5, 4.0, 3.5, 2.0, 1.0, 1.5, 2.0],
  electronic: [6.5, 5.5, 2.0, 0.0, -2.0, 1.0, 1.5, 3.5, 5.0, 6.0],
  vocal:      [-3.0, -2.5, -1.0, 2.0, 5.0, 5.5, 4.0, 1.5, 0.0, -1.0],
  jazz:       [3.5, 2.5, 1.5, 2.0, -1.0, -1.0, 0.5, 2.0, 3.5, 4.0],
  classic:    [4.0, 3.0, 2.0, 1.5, -1.0, -1.0, 0.5, 2.5, 3.5, 4.5],
  live:       [-2.0, 1.0, 3.0, 3.5, 4.0, 4.0, 3.0, 2.5, 2.5, 2.0]
};

// Elementler
const audioEl = document.getElementById('global-audio-player');
const videoEl = document.getElementById('cinema-video-player');
const cinemaStage = document.getElementById('cinema-stage');
const cinemaIdleOverlay = document.getElementById('cinema-idle-overlay');
const cinemaTitle = document.getElementById('cinema-video-title');

// ---------------- 1. WEBAUDIO KURULUMU ----------------
function syncAudioFiltersNow() {
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  const now = audioCtx.currentTime || 0;
  const subGain = eqPowerEnabled ? (currentBassBoostPct * 0.14) : 0;   // 0..+14 dB @ 60Hz
  const punchGain = eqPowerEnabled ? (currentBassBoostPct * 0.09) : 0; // 0..+9 dB @ 110Hz

  if (bassBoostFilter) {
    bassBoostFilter.gain.value = subGain;
    bassBoostFilter.gain.setTargetAtTime(subGain, now, 0.03);
  }
  if (bassPunchFilter) {
    bassPunchFilter.gain.value = punchGain;
    bassPunchFilter.gain.setTargetAtTime(punchGain, now, 0.03);
  }
  eqFilters.forEach((flt, idx) => {
    const g = eqPowerEnabled ? (eqCurrentGains[idx] || 0) : 0;
    flt.gain.value = g;
    flt.gain.setTargetAtTime(g, now, 0.03);
  });
}

function initWebAudio() {
  if (audioCtx) {
    syncAudioFiltersNow();
    return;
  }
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();

    // 1. Kademe: Derin Subwoofer Lowshelf (60 Hz)
    bassBoostFilter = audioCtx.createBiquadFilter();
    bassBoostFilter.type = 'lowshelf';
    bassBoostFilter.frequency.value = 60;

    // 2. Kademe: Güçlü Kick/Vuruş Peaking (110 Hz)
    bassPunchFilter = audioCtx.createBiquadFilter();
    bassPunchFilter.type = 'peaking';
    bassPunchFilter.frequency.value = 110;
    bassPunchFilter.Q.value = 1.1;

    eqFilters = eqFreqs.map((f, i) => {
      const filter = audioCtx.createBiquadFilter();
      if (i === 0) filter.type = 'lowshelf';
      else if (i === eqFreqs.length - 1) filter.type = 'highshelf';
      else {
        filter.type = 'peaking';
        filter.Q.value = 1.35;
      }
      filter.frequency.value = f;
      filter.gain.value = eqPowerEnabled ? (eqCurrentGains[i] || 0) : 0;
      return filter;
    });

    bassBoostFilter.connect(bassPunchFilter);
    bassPunchFilter.connect(eqFilters[0]);
    for (let i = 0; i < eqFilters.length - 1; i++) {
      eqFilters[i].connect(eqFilters[i + 1]);
    }
    eqFilters[eqFilters.length - 1].connect(audioCtx.destination);

    try {
      audioSourceNode = audioCtx.createMediaElementSource(audioEl);
      audioSourceNode.connect(bassBoostFilter);
    } catch (e) { console.warn('Audio source hook:', e); }

    try {
      videoSourceNode = audioCtx.createMediaElementSource(videoEl);
      videoSourceNode.connect(bassBoostFilter);
    } catch (e) { console.warn('Video source hook:', e); }

    syncAudioFiltersNow();
  } catch (err) {
    console.warn('WebAudio init error:', err);
  }
}

async function ensureAudioContextResumed() {
  initWebAudio();
  if (audioCtx && audioCtx.state === 'suspended') {
    try {
      await Promise.race([
        audioCtx.resume().catch(() => {}),
        new Promise(resolve => setTimeout(resolve, 200))
      ]);
    } catch (e) {}
  }
}

// ---------------- 2. EKOLAYZER ARAYÜZÜ (ANLAŞILIR TÜRKÇE ETİKETLER) ----------------
function buildEqualizerUI() {
  const container = document.getElementById('eq-sliders-container');
  if (!container) return;
  container.innerHTML = '';

  const eqBandMetaNow = getEqBandMeta();
  eqFreqs.forEach((f, idx) => {
    const meta = eqBandMetaNow[idx] || { title: `${f}Hz`, sub: '', freq: `${f}Hz`, tip: '' };
    const col = document.createElement('div');
    col.className = 'eq-column';
    if (meta.tip) col.setAttribute('data-tooltip', meta.tip);

    const dbLabel = document.createElement('span');
    dbLabel.className = 'eq-db-val';
    dbLabel.id = `eq-db-${idx}`;
    dbLabel.textContent = '0 dB';

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'eq-slider-vertical';
    slider.min = '-12';
    slider.max = '12';
    slider.step = '0.5';
    slider.value = String(eqCurrentGains[idx] || 0);
    slider.dataset.idx = idx;

    slider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value) || 0;
      eqCurrentGains[idx] = val;
      dbLabel.textContent = `${val > 0 ? '+' : ''}${val} dB`;
      initWebAudio();
      syncAudioFiltersNow();
    });
    slider.addEventListener('change', () => {
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.save_settings({ eq_gains: eqCurrentGains.slice(), eq_preset: 'custom' });
      }
    });

    const labelStack = document.createElement('div');
    labelStack.className = 'eq-label-stack';
    labelStack.innerHTML = `
      <span class="eq-band-title">${meta.title}</span>
      <span class="eq-band-sub">${meta.sub}</span>
      <span class="eq-freq-small">${meta.freq}</span>
    `;

    col.appendChild(dbLabel);
    col.appendChild(slider);
    col.appendChild(labelStack);
    container.appendChild(col);
  });
}

function applyPreset(name) {
  const gains = eqPresets[name] || eqPresets.flat;
  gains.forEach((g, idx) => {
    eqCurrentGains[idx] = g;
    const slider = document.querySelector(`.eq-slider-vertical[data-idx="${idx}"]`);
    const label = document.getElementById(`eq-db-${idx}`);
    if (slider) slider.value = g;
    if (label) label.textContent = `${g > 0 ? '+' : ''}${g} dB`;
  });
  document.querySelectorAll('.btn-preset').forEach(b => {
    b.classList.toggle('active', b.dataset.preset === name);
  });
  initWebAudio();
  syncAudioFiltersNow();
}

document.querySelectorAll('.btn-preset').forEach(b => {
  b.addEventListener('click', () => {
    applyPreset(b.dataset.preset);
    if (window.pywebview && window.pywebview.api) {
      window.pywebview.api.save_settings({ eq_preset: b.dataset.preset, eq_gains: eqCurrentGains.slice() });
    }
    showToast(_t('toast.eq_preset', { name: b.textContent.trim() }));
  });
});

const btnEqReset = document.getElementById('btn-eq-reset');
if (btnEqReset) {
  btnEqReset.addEventListener('click', () => {
    currentBassBoostPct = 0;
    const bSlider = document.getElementById('eq-bass-slider');
    const bVal = document.getElementById('eq-bass-val');
    if (bSlider) bSlider.value = 0;
    if (bVal) bVal.textContent = '0%';
    applyPreset('flat');
    if (window.pywebview && window.pywebview.api) {
      window.pywebview.api.save_settings({ eq_preset: 'flat', eq_bass: 0, eq_gains: [0,0,0,0,0,0,0,0,0,0] });
    }
    showToast('🔄 Ekolayzer ve Bas Güçlendirici varsayılana sıfırlandı.');
  });
}

const eqPowerChk = document.getElementById('eq-power');
if (eqPowerChk) {
  eqPowerChk.addEventListener('change', (e) => {
    eqPowerEnabled = e.target.checked;
    const eqCard = document.querySelector('.eq-card');
    if (eqCard) eqCard.style.opacity = eqPowerEnabled ? '1' : '0.5';
    initWebAudio();
    syncAudioFiltersNow();
    if (window.pywebview && window.pywebview.api) window.pywebview.api.save_settings({ eq_enabled: eqPowerEnabled });
    showToast(eqPowerEnabled ? '🎚️ Stüdyo Ekolayzerı Etkinleştirildi' : '🎚️ Ekolayzer Devre Dışı (Orijinal Ses)');
  });
}

const eqBassSlider = document.getElementById('eq-bass-slider');
const eqBassVal = document.getElementById('eq-bass-val');
if (eqBassSlider) {
  eqBassSlider.addEventListener('input', (e) => {
    currentBassBoostPct = parseInt(e.target.value, 10) || 0;
    if (eqBassVal) eqBassVal.textContent = `${currentBassBoostPct}%`;
    initWebAudio();
    syncAudioFiltersNow();
  });
  eqBassSlider.addEventListener('change', (e) => {
    const val = parseInt(e.target.value, 10) || 0;
    if (window.pywebview && window.pywebview.api) {
      window.pywebview.api.save_settings({ eq_bass: val });
    }
  });
}

// ---------------- 3. SEKME GEÇİŞLERİ ----------------
function switchTab(tabId) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

  const navItem = document.querySelector(`.nav-item[data-tab="${tabId}"]`);
  const pane = document.getElementById(tabId);
  if (navItem) navItem.classList.add('active');
  if (pane) pane.classList.add('active');
  state.currentTab = tabId;

  if (tabId === 'tab-anasayfa') {
    if (typeof loadHomeFeed === 'function') loadHomeFeed();
    if (typeof checkYoutubeAccountStatus === 'function') checkYoutubeAccountStatus();
  } else if (tabId === 'tab-kutuphane') loadLibrary();
  else if (tabId === 'tab-kuyruk') {
    if (typeof renderTasks === 'function') renderTasks();
  }
  else if (tabId === 'tab-muzik') loadMusicHub();
  else if (tabId === 'tab-kanallar') {
    if (typeof loadChannelsHub === 'function') loadChannelsHub();
  } else if (tabId === 'tab-ayarlar' || tabId === 'tab-obs') {
    if (typeof syncSettingsFromBackend === 'function') syncSettingsFromBackend();
  } else if (tabId === 'tab-sinema') {
    // Eğer şu an Müzik Çalar'da MP4/WebM uzantılı bir müzik klibi ses olarak çalıyorsa, Video Oynatıcıya geçildiğinde klibi ekrana yansıt!
    if (state.currentTrack && state.currentTrack.is_video_container && state.currentTrack.type === 'audio' && !audioEl.paused) {
      const curSec = audioEl.currentTime || 0;
      const vidCopy = Object.assign({}, state.currentTrack, { type: 'video' });
      playMediaItem(vidCopy, curSec);
    } else if (state.currentTrack && state.currentTrack.type === 'video') {
      if (videoEl && ((videoEl.src && videoEl.src !== window.location.href) || videoEl.currentSrc || window._currentHlsInstance)) {
        if (cinemaIdleOverlay) cinemaIdleOverlay.style.display = 'none';
        videoEl.style.display = '';
        videoEl.style.visibility = 'visible';
        if (videoEl.currentTime > 0 && !videoEl.paused && videoEl.readyState >= 2 && (videoEl.videoWidth || 0) > 0) {
          hideCinemaLoadingOverlay();
        }
      }
    } else if (!_streamResolveInFlight) {
      if (cinemaIdleOverlay) cinemaIdleOverlay.style.display = 'flex';
    }
  }
}
window.switchTab = switchTab;

// ---------------- 4. İNDİRİCİ: ARAMA, LİNK & ÖNİZLEME ----------------
const btnProbe = document.getElementById('btn-probe');
const inputUrl = document.getElementById('input-url');

if (btnProbe) btnProbe.addEventListener('click', () => handleProbe());
if (inputUrl) {
  inputUrl.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleProbe();
  });
}

function handleProbe(customLimit = null) {
  const inputEl = document.getElementById('input-url');
  const q = (inputEl ? inputEl.value : (inputUrl ? inputUrl.value : '')).trim();
  if (!q) {
    showToast('Lütfen arama terimi veya YouTube bağlantısı girin.');
    return;
  }

  state.currentSearchQuery = q;
  const targetLimit = customLimit || (state.videoListViewMode === 'list' ? 45 : 22);
  state.currentSearchLimit = targetLimit;

  const lowerQ = q.toLowerCase();
  if (/^https?:\/\//i.test(q) && !lowerQ.includes('youtube.com') && !lowerQ.includes('youtu.be')) {
    showToast('🌐 Bağlantı analiz ediliyor, lütfen bekleyin...');
  } else {
    showToast(`🔍 YouTube taranıyor (${targetLimit} sonuç kapasitesi), lütfen bekleyin...`);
  }
  btnProbe.disabled = true;
  const btnMoreSearch = document.getElementById('btn-load-more-search-results');
  if (btnMoreSearch) btnMoreSearch.disabled = true;

  // Önceki önizlemeleri ve eski akış seçeneklerini temizle (ilk aramaysa)
  if (!customLimit) {
    state.probedData = null;
    document.getElementById('video-preview-box').style.display = 'none';
    document.getElementById('search-results-box').style.display = 'none';
    const prevStreamOpts = document.getElementById('stream-preview-options');
    if (prevStreamOpts) prevStreamOpts.style.display = 'none';
    const seriesInputEl = document.getElementById('input-series');
    if (seriesInputEl) seriesInputEl.value = '';
    const tagSelectEl = document.getElementById('select-tag');
    const fmtSelectEl = document.getElementById('select-format');
    if (tagSelectEl && tagSelectEl.value === 'Dizi_Seri' && fmtSelectEl) {
      applyAutoTagRules(false, fmtSelectEl.value);
    }
  }

  window.pywebview.api.probe_url(q, targetLimit).then(res => {
    btnProbe.disabled = false;
    if (btnMoreSearch) btnMoreSearch.disabled = false;
    if (!res) {
      showToast('❌ Sonuç bulunamadı veya bot engeli oluştu. YouTube bot koruması devrede; gerekirse Ayarlar > Genel sekmesinden tarayıcınızı (Edge/Chrome) seçebilirsiniz.');
      return;
    }
    state.probedData = res;

    if (res.type === 'search_results') {
      if (!res.entries || res.entries.length === 0) {
        showToast('❌ Arama sonucu bulunamadı. Lütfen farklı bir kelime veya doğrudan link deneyin.');
        return;
      }
      renderSearchResults(res.entries, res.title);
    } else if (res.type === 'single') {
      renderSinglePreview(res);
    } else if (res.type === 'playlist') {
      openPlaylistModal(res);
    }
  }).catch(err => {
    btnProbe.disabled = false;
    if (btnMoreSearch) btnMoreSearch.disabled = false;
    showToast('Hata: ' + err);
  });
}

window.handleAnalyze = function(customLimit = null) {
  handleProbe(customLimit);
};

window.loadMoreSearchResults = function() {
  if (!state.currentSearchQuery) return;
  const nextLim = Math.min(60, (state.currentSearchLimit || 22) + 25);
  handleProbe(nextLim);
};

// Video Listeleme Görünüm Modu Değiştirici (Kart Görünümü vs Boyuna Kısa Enine Uzun Liste Görünümü)
window.setVideoListViewMode = function(mode, silent = false) {
  const normalized = mode === 'list' ? 'list' : 'grid';
  const prevMode = state.videoListViewMode;
  state.videoListViewMode = normalized;

  // Tüm görünüm geçiş butonlarını senkronize et
  ['btn-search-view-grid', 'btn-channel-view-grid'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', normalized === 'grid');
  });
  ['btn-search-view-list', 'btn-channel-view-list'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', normalized === 'list');
  });

  const srContainer = document.getElementById('search-results-container');
  if (srContainer) srContainer.classList.toggle('list-view-mode', normalized === 'list');
  const chContainer = document.getElementById('channel-videos-grid');
  if (chContainer) chContainer.classList.toggle('list-view-mode', normalized === 'list');

  if (window.pywebview && window.pywebview.api && window.pywebview.api.save_settings) {
    window.pywebview.api.save_settings({ video_list_view_mode: normalized });
  }

  // Mevcut sonuçları yeniden çiz ve Liste Görünümüne geçildiyse ekrana daha fazla sığacağı için otomatik daha fazla video yükle
  if (state.probedData && state.probedData.type === 'search_results' && Array.isArray(state.probedData.entries)) {
    renderSearchResults(state.probedData.entries, state.probedData.title);
    if (normalized === 'list' && prevMode !== 'list' && state.probedData.entries.length < 35 && state.currentSearchQuery) {
      handleProbe(48);
    }
  }
  if (state.activeChannelVideos && state.activeChannelVideos.length > 0) {
    renderChannelVideosGrid(state.activeChannelVideos);
    if (normalized === 'list' && prevMode !== 'list' && state.activeChannelVideos.length < 35 && state.activeChannelInfo) {
      openChannelFeed(state.activeChannelInfo, false, 50);
    }
  }

  if (!silent) {
    showToast(normalized === 'list'
      ? '☰ Liste Görünümü aktif: Boyuna kısa, enine uzun satırlar ve daha fazla video yüklendi'
      : '⊞ Kart Görünümü aktif: Klasik geniş görsel kart düzeni');
  }
};

// Hover (Üzerine Gelme) Anında Arka Planda Akış Ön-Hazırlama (0 Bekleme Süresi İçin)
let _hoverPrefetchTimer = null;
let _lastPrefetchedUrl = '';
function bindStreamPrefetchOnHover(el, url, mode = 'video') {
  if (!el || !url) return;
  el.addEventListener('mouseenter', () => {
    clearTimeout(_hoverPrefetchTimer);
    _hoverPrefetchTimer = setTimeout(() => {
      if (_lastPrefetchedUrl === `${mode}:${url}`) return;
      _lastPrefetchedUrl = `${mode}:${url}`;
      if (window.pywebview && window.pywebview.api && window.pywebview.api.prefetch_stream_media) {
        window.pywebview.api.prefetch_stream_media(url, mode);
      }
    }, 220);
  });
  el.addEventListener('mouseleave', () => {
    clearTimeout(_hoverPrefetchTimer);
  });
}

// Platform Rozeti Tespit Motoru (v3.0)
function getPlatformBadgeText(url, extractor) {
  const u = (url || '').toLowerCase();
  const ext = (extractor || '').toLowerCase();

  if (u.includes('youtube.com') || u.includes('youtu.be') || ext.includes('youtube')) return 'YOUTUBE VİDEOSU';
  if (u.includes('instagram.com') || ext.includes('instagram')) return 'INSTAGRAM VİDEOSU';
  if (u.includes('tiktok.com') || ext.includes('tiktok')) return 'TIKTOK VİDEOSU';
  if (u.includes('twitter.com') || u.includes('x.com') || ext.includes('twitter')) return 'X / TWITTER VİDEOSU';
  if (u.includes('twitch.tv') || ext.includes('twitch')) return 'TWITCH KLİBİ';
  if (u.includes('soundcloud.com') || ext.includes('soundcloud')) return 'SOUNDCLOUD PARÇASI';
  if (u.includes('facebook.com') || u.includes('fb.watch') || ext.includes('facebook')) return 'FACEBOOK VİDEOSU';
  if (u.includes('vimeo.com') || ext.includes('vimeo')) return 'VIMEO VİDEOSU';
  if (u.includes('reddit.com') || ext.includes('reddit')) return 'REDDIT VİDEOSU';
  if (u.includes('dailymotion.com') || ext.includes('dailymotion')) return 'DAILYMOTION VİDEOSU';
  if (u.includes('pinterest.com') || ext.includes('pinterest')) return 'PINTEREST VİDEOSU';
  if (ext) return ext.toUpperCase() + ' MEDYASI';
  return 'WEB VİDEOSU';
}

// Tekli Video Önizleme Kartı
function renderSinglePreview(v) {
  const box = document.getElementById('video-preview-box');
  const curFmt = document.getElementById('select-format').value;
  const tagSelect = document.getElementById('select-tag');
  const currentTag = tagSelect ? tagSelect.value : 'İzlemelik';
  const isAudioFmt = curFmt.startsWith('MP3') || curFmt === 'FLAC' || curFmt === 'WAV';
  if (isAudioFmt) {
    if (tagSelect) tagSelect.value = 'Müzik';
  } else if (!currentTag) {
    if (tagSelect) tagSelect.value = 'İzlemelik';
  }
  document.getElementById('preview-thumb').src = v.thumbnail;
  document.getElementById('preview-title').textContent = v.title;
  const chEl = document.getElementById('preview-channel');
  chEl.textContent = '👤 ' + (v.channel || 'Bilinmiyor');
  chEl.onclick = () => {
    if (v.channel || v.channel_url || v.channel_id) {
      openChannelFromMeta({
        id: v.channel_id || '',
        name: v.channel || 'Kanal',
        url: v.channel_url || '',
        thumbnail: v.thumbnail || ''
      });
    }
  };
  document.getElementById('preview-duration').textContent = '⏱️ ' + v.duration_string;
  const pBadge = document.getElementById('preview-badge');
  if (pBadge) {
    pBadge.textContent = getPlatformBadgeText(v.url, v.extractor || v.platform);
  }

  // Tekli önizleme ekrana gelir gelmez arka planda 1080p HD akışı önceden hazırla
  if (v.url && window.pywebview && window.pywebview.api && window.pywebview.api.prefetch_stream_media) {
    window.pywebview.api.prefetch_stream_media(v.url, 'video');
  }

  // Kanal Takip Butonu
  const btnFollowPreview = document.getElementById('btn-preview-follow-channel');
  if (btnFollowPreview) {
    if (v.channel && v.channel !== 'Bilinmiyor') {
      btnFollowPreview.style.display = 'inline-flex';
      const chObj = {
        id: v.channel_id || '',
        name: v.channel,
        url: v.channel_url || '',
        thumbnail: v.thumbnail || ''
      };
      const isF = isChannelFollowedLocal(chObj);
      btnFollowPreview.textContent = isF ? _t('dl.following_btn') : _t('dl.follow_btn');
      btnFollowPreview.classList.toggle('active', isF);
      btnFollowPreview.onclick = (e) => {
        e.stopPropagation();
        toggleFollowChannelUI(chObj, btnFollowPreview);
      };
    } else {
      btnFollowPreview.style.display = 'none';
    }
  }

  // Çoklu Dil & Altyazı Seçici Paneli
  const streamOptions = document.getElementById('stream-preview-options');
  const hasMultiAudio = Boolean(v && (v.has_audio_options || v.is_series_portal || v.available_audio));
  if (streamOptions) {
    if (hasMultiAudio) {
      streamOptions.style.display = 'block';
      const defaultPref = 'sub';

      const subOpt = (v.available_audio && v.available_audio.sub) ? v.available_audio.sub : null;
      const dubOpt = (v.available_audio && v.available_audio.dub) ? v.available_audio.dub : null;
      const subAvail = subOpt ? !!subOpt.available : true;
      const dubAvail = dubOpt ? !!dubOpt.available : false;

      const rSub = document.getElementById('radio-stream-sub');
      const rDub = document.getElementById('radio-stream-dub');
      const lblSub = document.getElementById('lbl-stream-audio-sub');
      const lblDub = document.getElementById('lbl-stream-audio-dub');
      const subWrap = document.getElementById('stream-sub-mode-wrap');

      if (rSub && lblSub) {
        rSub.disabled = !subAvail;
        lblSub.style.opacity = subAvail ? '1' : '0.4';
      }
      if (rDub && lblDub) {
        rDub.disabled = !dubAvail;
        lblDub.style.opacity = dubAvail ? '1' : '0.4';
      }

      if (defaultPref === 'dub' && dubAvail) {
        if (rDub) rDub.checked = true;
        if (subWrap) subWrap.style.display = 'none';
      } else {
        if (rSub) rSub.checked = true;
        if (subWrap) subWrap.style.display = 'flex';
      }

      if (rSub) {
        rSub.onchange = () => {
          if (rSub.checked && subWrap) subWrap.style.display = 'flex';
        };
      }
      if (rDub) {
        rDub.onchange = () => {
          if (rDub.checked && subWrap) subWrap.style.display = 'none';
        };
      }

      const tagSelectEl = document.getElementById('select-tag');
      if (tagSelectEl) tagSelectEl.value = 'Dizi_Seri';
      const seriesInputEl = document.getElementById('input-series');
      if (seriesInputEl && v.series_name) {
        seriesInputEl.value = v.series_name;
      }

      const prevQualEl = document.getElementById('select-stream-preview-quality');
      const fmtSelEl = document.getElementById('select-format');
      if (prevQualEl) {
        const avQuals = Array.isArray(v.available_qualities)
          ? v.available_qualities.filter(q => q && q.id && q.id !== 'auto' && q.height > 0)
          : [];
        if (avQuals.length > 0) {
          prevQualEl.innerHTML = '<option value="MP4_BEST">En Yüksek Kalite (4K / 1080p)</option>';
          avQuals.forEach(q => {
            const optVal = `MP4_${q.height}`;
            const opt = document.createElement('option');
            opt.value = optVal;
            opt.textContent = q.label || q.id;
            prevQualEl.appendChild(opt);
          });
        } else {
          prevQualEl.innerHTML = [
            '<option value="MP4_BEST">En Yüksek Kalite (4K / 1080p)</option>',
            '<option value="MP4_2160">2160p 4K Ultra HD</option>',
            '<option value="MP4_1440">1440p 2K Quad HD</option>',
            '<option value="MP4_1080">1080p Full HD</option>',
            '<option value="MP4_720">720p HD</option>',
            '<option value="MP4_480">480p SD</option>'
          ].join('');
        }
        if (fmtSelEl && fmtSelEl.value && fmtSelEl.value.startsWith('MP4_')) {
          const hasOpt = Array.from(prevQualEl.options).some(o => o.value === fmtSelEl.value);
          prevQualEl.value = hasOpt ? fmtSelEl.value : 'MP4_BEST';
        }
        prevQualEl.onchange = () => {
          const chosenFmt = prevQualEl.value || 'MP4_BEST';
          if (fmtSelEl) {
            const existsInMain = Array.from(fmtSelEl.options).some(o => o.value === chosenFmt);
            if (!existsInMain && chosenFmt.startsWith('MP4_')) {
              const dynOpt = document.createElement('option');
              dynOpt.value = chosenFmt;
              dynOpt.textContent = `🎬 MP4 - ${chosenFmt.replace('MP4_', '')}p`;
              const videoGroup = fmtSelEl.querySelector('optgroup');
              if (videoGroup) videoGroup.appendChild(dynOpt);
              else fmtSelEl.appendChild(dynOpt);
            }
            fmtSelEl.value = chosenFmt;
          }
          if (chosenFmt !== 'MP4_BEST') {
            const qId = `${chosenFmt.replace('MP4_', '')}p`;
            state.preferredStreamQuality = qId;
            if (window.pywebview && window.pywebview.api && window.pywebview.api.save_settings) {
              window.pywebview.api.save_settings({ preferred_stream_quality: qId });
            }
          }
        };
        if (fmtSelEl && !fmtSelEl._streamQualitySynced) {
          fmtSelEl._streamQualitySynced = true;
          fmtSelEl.addEventListener('change', () => {
            const pSel = document.getElementById('select-stream-preview-quality');
            if (pSel && fmtSelEl.value && fmtSelEl.value.startsWith('MP4_')) {
              if (Array.from(pSel.options).some(o => o.value === fmtSelEl.value)) {
                pSel.value = fmtSelEl.value;
              }
            }
          });
        }
      }
    } else {
      streamOptions.style.display = 'none';
    }
  }

  box.style.display = 'block';

  // İndirmeden İzle / Dinle / İndir Buton Olayları
  const btnWatchNow = document.getElementById('btn-preview-watch-now');
  if (btnWatchNow) {
    btnWatchNow.onclick = () => {
      let targetStream = v.stream_url || v.url;
      let targetSub = '';
      let audioPref = 'sub';
      let selectedStreamQuality = state.preferredStreamQuality || '1080p';
      if (hasMultiAudio) {
        const isDub = Boolean(document.getElementById('radio-stream-dub') && document.getElementById('radio-stream-dub').checked);
        audioPref = isDub ? 'dub' : 'sub';
        if (isDub && v.available_audio && v.available_audio.dub && v.available_audio.dub.stream_url) {
          targetStream = v.available_audio.dub.stream_url;
        } else if (!isDub && v.available_audio && v.available_audio.sub) {
          if (v.available_audio.sub.stream_url) targetStream = v.available_audio.sub.stream_url;
          if (v.available_audio.sub.subtitles && v.available_audio.sub.subtitles.tr) {
            targetSub = v.available_audio.sub.subtitles.tr;
          }
        }
        if (!isDub && !targetSub && v.subtitles && v.subtitles.tr) {
          targetSub = v.subtitles.tr;
        }
        const prevQ = document.getElementById('select-stream-preview-quality');
        const mainFmt = document.getElementById('select-format');
        const fmtVal = (prevQ && prevQ.value) || (mainFmt && mainFmt.value) || 'MP4_BEST';
        if (fmtVal === 'MP4_BEST') {
          selectedStreamQuality = 'best';
        } else if (fmtVal.startsWith('MP4_')) {
          selectedStreamQuality = `${fmtVal.replace('MP4_', '')}p`;
        }
      }
      window.streamMediaDirect(targetStream, 'video', {
        title: v.title,
        channel: v.channel || '',
        thumbnail: v.thumbnail || '',
        audio_pref: audioPref,
        sub_url: targetSub,
        subtitle_url: targetSub,
        subtitles: targetSub,
        preferred_quality: selectedStreamQuality
      });
    };
  }
  const btnListenNow = document.getElementById('btn-preview-listen-now');
  if (btnListenNow) {
    btnListenNow.onclick = () => {
      window.streamMediaDirect(v.url, 'audio', {
        title: v.title,
        channel: v.channel || '',
        thumbnail: v.thumbnail || ''
      });
    };
  }
  document.getElementById('btn-preview-download-now').onclick = () => {
    submitSingleItem(v.url, true, v);
  };
  document.getElementById('btn-preview-add-queue').onclick = () => {
    submitSingleItem(v.url, false, v);
  };
}

// YouTube Arama Sonuçları Grid / Liste (İndirmeden İzle, Dinle, Kanal Takip ve İndir Destekli)
function renderSearchResults(entries, title) {
  state.lastSearchEntries = Array.isArray(entries) ? entries : [];
  state.lastSearchQuery = title || '';
  const sec = document.getElementById('search-results-box');
  const container = document.getElementById('search-results-container');
  document.getElementById('search-results-title').textContent = title || 'Arama Sonuçları';
  const countBadge = document.getElementById('search-results-count-badge');
  if (countBadge) {
    countBadge.textContent = `${entries.length} Video`;
  }
  const isListMode = state.videoListViewMode === 'list';
  container.classList.toggle('list-view-mode', isListMode);
  container.innerHTML = '';

  entries.forEach((entry, idx) => {
    const card = document.createElement('div');
    card.className = 'search-result-card';
    const chObj = {
      id: entry.channel_id || '',
      name: entry.channel || '',
      url: entry.channel_url || '',
      thumbnail: entry.thumbnail || ''
    };
    const isF = isChannelFollowedLocal(chObj);
    const extraMeta = [entry.views, entry.published].filter(Boolean).join(' • ');
    card.innerHTML = `
      <span class="sr-row-index">${idx + 1}</span>
      <div class="sr-thumb-wrap">
        <img src="${escapeAttr(entry.thumbnail)}" class="sr-thumb" loading="lazy">
        <div class="sr-thumb-overlay" title="${escapeAttr(_t('dl.watch_tooltip'))}">
          <span class="sr-play-badge">▶ ${escapeHtml(_t('dl.watch_btn'))}</span>
        </div>
        ${entry.duration_string ? `<span class="sr-duration-pill">${escapeHtml(entry.duration_string)}</span>` : ''}
      </div>
      <div class="sr-info">
        <div class="sr-title" data-i18n-skip="1" title="${escapeAttr(entry.title)}">${escapeHtml(entry.title)}</div>
        <div class="sr-meta">
          <span class="sr-channel-link" data-i18n-skip="1" title="${escapeAttr(_t('dl.preview_channel_title'))}">${escapeHtml(entry.channel || 'YouTube')}</span>
          ${extraMeta ? `<span class="sr-extra-stat" data-i18n-skip="1">${escapeHtml(extraMeta)}</span>` : ''}
          ${entry.channel ? `<button class="btn-follow-mini ${isF ? 'following' : ''}" title="${escapeAttr(isF ? _t('dl.following_btn') : _t('dl.follow_btn'))}">${escapeHtml(isF ? _t('dl.following_btn') : _t('dl.follow_btn'))}</button>` : ''}
        </div>
      </div>
      <div class="sr-actions sr-actions-quad">
        <button class="btn btn-sm btn-primary btn-sr-watch" title="${escapeAttr(_t('dl.watch_tooltip'))}">▶ ${escapeHtml(_t('dl.watch_btn'))}</button>
        <button class="btn btn-sm btn-secondary btn-sr-listen" title="${escapeAttr(_t('dl.listen_tooltip'))}">🎧</button>
        <button class="btn-pl-quick-add btn-sr-add-pl" title="${escapeAttr(_t('pl.add_to_playlist'))}">+</button>
        <button class="btn btn-sm btn-success btn-sr-dl" title="${escapeAttr(_t('dl.download_now_btn'))}">${escapeHtml(_t('dl.download_now_btn'))}</button>
        <button class="btn btn-sm btn-outline btn-sr-queue" title="${escapeAttr(_t('dl.add_queue_btn'))}">➕</button>
      </div>
    `;

    const playVideoDirect = () => window.streamMediaDirect(entry.url, 'video', Object.assign({}, entry, { streamQueue: entries }));
    const playAudioDirect = () => window.streamMediaDirect(entry.url, 'audio', entry);

    const thumbWrap = card.querySelector('.sr-thumb-wrap');
    if (thumbWrap) {
      thumbWrap.onclick = playVideoDirect;
      bindStreamPrefetchOnHover(thumbWrap, entry.url, 'video');
    }
    const chLink = card.querySelector('.sr-channel-link');
    if (chLink && entry.channel) {
      chLink.onclick = (e) => {
        e.stopPropagation();
        openChannelFromMeta(chObj);
      };
    }
    const btnFol = card.querySelector('.btn-follow-mini');
    if (btnFol) {
      btnFol.onclick = (e) => {
        e.stopPropagation();
        toggleFollowChannelUI(chObj, btnFol);
      };
    }

    const btnWatch = card.querySelector('.btn-sr-watch');
    btnWatch.onclick = playVideoDirect;
    bindStreamPrefetchOnHover(btnWatch, entry.url, 'video');

    const btnListen = card.querySelector('.btn-sr-listen');
    btnListen.onclick = playAudioDirect;
    bindStreamPrefetchOnHover(btnListen, entry.url, 'audio');

    const btnSrAddPl = card.querySelector('.btn-sr-add-pl');
    if (btnSrAddPl) {
      btnSrAddPl.onclick = (e) => {
        e.stopPropagation();
        if (typeof window.openPlaylistQuickPopover === 'function') {
          window.openPlaylistQuickPopover(btnSrAddPl, window.buildStreamPlaylistEntry(entry), entry.title || 'Medya');
        }
      };
    }

    card.querySelector('.btn-sr-dl').onclick = () => submitSingleItem(entry.url, true);
    card.querySelector('.btn-sr-queue').onclick = () => submitSingleItem(entry.url, false);

    container.appendChild(card);
  });

  const loadMoreWrap = document.getElementById('search-load-more-wrap');
  if (loadMoreWrap) {
    loadMoreWrap.style.display = entries.length >= 15 && entries.length < 60 ? 'flex' : 'none';
  }

  sec.style.display = 'flex';
}

function submitSingleItem(url, startNow, itemMeta = null) {
  const fmt = document.getElementById('select-format').value;
  const isAudio = fmt.startsWith('MP3') || fmt === 'FLAC' || fmt === 'WAV';
  const tagEl = document.getElementById('select-tag');
  let tag = tagEl ? tagEl.value : 'İzlemelik';
  if (isAudio) tag = 'Müzik';
  const seriesInput = document.getElementById('input-series');
  let series = seriesInput ? seriesInput.value.trim() : '';

  const hasMultiAudio = Boolean(itemMeta && (itemMeta.has_audio_options || itemMeta.is_series_portal || itemMeta.available_audio));
  let streamUrl = url;
  let subUrl = '';
  let audioPref = 'sub';
  let subMode = 'embed_and_file';
  let customTitle = (itemMeta && itemMeta.title) ? itemMeta.title : '';
  let pageUrl = (itemMeta && itemMeta.url) ? itemMeta.url : url;

  if (hasMultiAudio) {
    tag = 'Dizi_Seri';
    const isDub = document.getElementById('radio-stream-dub') && document.getElementById('radio-stream-dub').checked;
    audioPref = isDub ? 'dub' : 'sub';
    const checkedSubMode = document.querySelector('input[name="stream-sub-mode"]:checked');
    if (checkedSubMode) subMode = checkedSubMode.value;

    if (itemMeta) {
      if (itemMeta.series_name && !series) series = itemMeta.series_name;
      if (isDub && itemMeta.available_audio && itemMeta.available_audio.dub && itemMeta.available_audio.dub.stream_url) {
        streamUrl = itemMeta.available_audio.dub.stream_url;
      } else if (!isDub && itemMeta.available_audio && itemMeta.available_audio.sub && itemMeta.available_audio.sub.stream_url) {
        streamUrl = itemMeta.available_audio.sub.stream_url;
      } else if (itemMeta.stream_url) {
        streamUrl = itemMeta.stream_url;
      }
      if (!isDub && itemMeta.available_audio && itemMeta.available_audio.sub && itemMeta.available_audio.sub.subtitles && itemMeta.available_audio.sub.subtitles.tr) {
        subUrl = itemMeta.available_audio.sub.subtitles.tr;
      } else if (!isDub && itemMeta.subtitles && itemMeta.subtitles.tr) {
        subUrl = itemMeta.subtitles.tr;
      }
    }
  }

  window.pywebview.api.download_single(streamUrl, fmt, tag, series, startNow, subUrl, audioPref, '', customTitle, pageUrl, subMode).then(res => {
    const qTxt = document.getElementById('queue-status-text');
    if (startNow && qTxt) qTxt.textContent = 'Kuyruğu Duraklat';
    if (res && res.status === 'already_queued') {
      showToast('ℹ️ Bu medya zaten indirme kuyruğunda bulunuyor.');
    } else if (startNow) {
      showToast('⚡ İndirme başlatıldı!');
    } else {
      showToast('➕ Kuyruğa eklendi (Bekletiliyor, siz başlatana kadar inmez).');
    }
    switchTab('tab-kuyruk');
  });
}

window.downloadSingle = function(url, fmt, tag, series, startNow = true, subUrl = '', audioPref = 'sub', cookies = '', customTitle = '', pageUrl = '', subMode = 'embed_and_file') {
  const inputEl = document.getElementById('input-url');
  let finalUrl = String(url || (inputEl ? inputEl.value : '')).trim();
  if (!finalUrl) {
    showToast('⚠️ Lütfen indirmek için bir adres girin.');
    return Promise.resolve({ success: false, error: 'Adres girin' });
  }
  const f = fmt || (document.getElementById('select-format') ? document.getElementById('select-format').value : 'MP4_BEST');
  const t = tag || (document.getElementById('select-tag') ? document.getElementById('select-tag').value : 'İzlemelik');
  const s = series || (document.getElementById('input-series') ? document.getElementById('input-series').value.trim() : '');
  if (window.pywebview && window.pywebview.api && window.pywebview.api.download_single) {
    return window.pywebview.api.download_single(finalUrl, f, t, s, startNow, subUrl, audioPref, cookies, customTitle, pageUrl, subMode).then(res => {
      showToast('📥 İndirme kuyruğuna eklendi!');
      switchTab('tab-kuyruk');
      if (typeof renderTasks === 'function') renderTasks();
      return res;
    });
  }
  return Promise.resolve({ success: false });
};

// Oynatma Listesi Modal
function openPlaylistModal(data) {
  const modal = document.getElementById('modal-playlist');
  document.getElementById('pl-modal-title').textContent = data.title;
  document.getElementById('pl-meta-text').textContent = `${data.entries.length} video tespit edildi`;
  const curFmt = document.getElementById('select-format').value;
  applyAutoTagRules(true, curFmt, data.title);

  const modalAudioGroup = document.getElementById('modal-pl-audio-group');
  if (modalAudioGroup) {
    if (data.has_audio_options || data.is_series_portal) {
      modalAudioGroup.style.display = 'block';
      const modalAudioSelect = document.getElementById('modal-pl-audio');
      if (modalAudioSelect) modalAudioSelect.value = 'sub';
      const modalTag = document.getElementById('modal-pl-tag');
      if (modalTag) modalTag.value = 'Dizi_Seri';
      const modalSeries = document.getElementById('modal-pl-series');
      if (modalSeries && data.series_name) modalSeries.value = data.series_name;
    } else {
      modalAudioGroup.style.display = 'none';
    }
  }

  state.probedSelection.clear();
  data.entries.forEach(e => state.probedSelection.add(e.id));
  renderPlaylistRows(data.entries);
  updateSelectionCount();
  modal.style.display = 'flex';
}

function renderPlaylistRows(entries) {
  const container = document.getElementById('pl-items-container');
  container.innerHTML = '';

  entries.forEach(entry => {
    const row = document.createElement('div');
    row.className = 'pl-item-row';

    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = state.probedSelection.has(entry.id);
    chk.addEventListener('change', () => {
      if (chk.checked) state.probedSelection.add(entry.id);
      else state.probedSelection.delete(entry.id);
      updateSelectionCount();
    });

    const img = document.createElement('img');
    img.className = 'pl-item-thumb';
    img.src = entry.thumbnail;

    const info = document.createElement('div');
    info.className = 'pl-item-info';
    info.innerHTML = `
      <div class="pl-item-title">${escapeHtml(entry.title)}</div>
      <div class="pl-item-meta">${escapeHtml(entry.channel || '')} • ⏱️ ${entry.duration_string}</div>
    `;

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex; gap:6px; margin-left:auto;';
    actions.innerHTML = `
      <button class="btn btn-xs btn-primary" title="İndirmeden İzle">▶ İzle</button>
      <button class="btn btn-xs btn-secondary" title="İndirmeden Dinle">🎧</button>
    `;
    const rowBtns = actions.querySelectorAll('button');
    rowBtns[0].onclick = (e) => {
      e.stopPropagation();
      document.getElementById('modal-playlist').style.display = 'none';
      window.streamMediaDirect(entry.url, 'video', entry);
    };
    rowBtns[1].onclick = (e) => {
      e.stopPropagation();
      document.getElementById('modal-playlist').style.display = 'none';
      window.streamMediaDirect(entry.url, 'audio', entry);
    };

    row.appendChild(chk);
    row.appendChild(img);
    row.appendChild(info);
    row.appendChild(actions);
    container.appendChild(row);
  });
}

function updateSelectionCount() {
  document.getElementById('pl-selected-count').textContent = `Seçilen: ${state.probedSelection.size} video`;
}

document.getElementById('btn-close-pl-modal').onclick = () => {
  document.getElementById('modal-playlist').style.display = 'none';
};

document.getElementById('btn-pl-select-all').onclick = () => {
  if (state.probedData && state.probedData.entries) {
    state.probedData.entries.forEach(e => state.probedSelection.add(e.id));
    renderPlaylistRows(state.probedData.entries);
    updateSelectionCount();
  }
};

document.getElementById('btn-pl-deselect-all').onclick = () => {
  state.probedSelection.clear();
  if (state.probedData && state.probedData.entries) {
    renderPlaylistRows(state.probedData.entries);
    updateSelectionCount();
  }
};

document.getElementById('input-pl-filter').oninput = (e) => {
  const q = e.target.value.toLowerCase();
  if (!state.probedData || !state.probedData.entries) return;
  const filtered = state.probedData.entries.filter(it =>
    it.title.toLowerCase().includes(q) || (it.channel && it.channel.toLowerCase().includes(q))
  );
  renderPlaylistRows(filtered);
};

// Modal İndir / Kuyruğa Al (+ beklet)
document.getElementById('btn-pl-download-selected').onclick = () => {
  submitPlaylistBatch(true);
};
document.getElementById('btn-pl-queue-selected').onclick = () => {
  submitPlaylistBatch(false);
};

function submitPlaylistBatch(startNow) {
  if (!state.probedData || state.probedSelection.size === 0) {
    showToast('Lütfen en az bir video seçin.');
    return;
  }
  const selectedEntries = state.probedData.entries.filter(e => state.probedSelection.has(e.id));
  const modalFmt = document.getElementById('modal-pl-format');
  const fmt = modalFmt ? modalFmt.value : document.getElementById('select-format').value;
  const isAudio = fmt.startsWith('MP3') || fmt === 'FLAC' || fmt === 'WAV';
  const modalTag = document.getElementById('modal-pl-tag');
  let tag = modalTag ? modalTag.value : 'Dizi_Seri';
  if (isAudio) tag = 'Müzik';
  const modalSeries = document.getElementById('modal-pl-series');
  let series = modalSeries && modalSeries.value.trim() ? modalSeries.value.trim() : '';
  if (!series && tag === 'Dizi_Seri') {
    series = state.probedData.title ? state.probedData.title.replace(/[\/:*?"<>|]/g, '').trim() : 'Dizi_Seri';
  }

  const modalAudioEl = document.getElementById('modal-pl-audio');
  const batchAudioPref = modalAudioEl ? modalAudioEl.value : 'sub';

  document.getElementById('modal-playlist').style.display = 'none';

  window.pywebview.api.download_playlist_selection(selectedEntries, fmt, tag, series, startNow, batchAudioPref).then(res => {
    const qTxt = document.getElementById('queue-status-text');
    if (startNow && qTxt) qTxt.textContent = 'Kuyruğu Duraklat';
    if (startNow) {
      showToast(`⚡ ${selectedEntries.length} video indirilmeye başlandı!`);
    } else {
      showToast(`➕ ${selectedEntries.length} video kuyruğa alındı (Bekletiliyor).`);
    }
    switchTab('tab-kuyruk');
  });
}

// ---------------- 5. KUYRUK YÖNETİMİ ----------------
let queueTimer = setInterval(pollQueue, 600);

function pollQueue() {
  if (!window.pywebview || !window.pywebview.api) return;
  const fetchFn = window.pywebview.api.get_queue_status
    ? window.pywebview.api.get_queue_status()
    : window.pywebview.api.get_queue().then(items => ({ running: null, items }));
  fetchFn.then(res => {
    const queue = Array.isArray(res) ? res : (res && res.items ? res.items : []);
    if (res && typeof res.running === 'boolean') {
      const qTxt = document.getElementById('queue-status-text');
      if (qTxt) qTxt.textContent = res.running ? _t('queue.pause') : _t('queue.start');
    }
    renderQueue(queue);
    const badge = document.getElementById('queue-badge');
    const pending = queue.filter(t => t.status === 'İndiriliyor' || t.status === 'Indiriliyor' || t.status === 'Bekliyor').length;
    if (pending > 0) {
      badge.textContent = pending;
      badge.style.display = 'inline-block';
    } else {
      badge.style.display = 'none';
    }
  }).catch(() => {});
}

let _lastQueueOrderSig = '';
let _wasQueueBusy = false;

function formatTaskSpeed(sp) {
  if (!sp) return '';
  let s = String(sp).replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '').trim();
  const m = s.match(/([\d.]+)\s*([KMG])i?B\/s/i);
  if (m) {
    const val = parseFloat(m[1]);
    const unit = m[2].toUpperCase();
    const mult = unit === 'K' ? 1024 : (unit === 'M' ? 1024*1024 : 1024*1024*1024);
    const mbps = (val * mult * 8.0) / 1000000.0;
    return mbps >= 10 ? `${mbps.toFixed(1)} Mbps` : `${mbps.toFixed(2)} Mbps`;
  }
  return s;
}

function renderQueue(tasks) {
  const container = document.getElementById('queue-list');
  if (!container) return;

  const isBusyNow = Array.isArray(tasks) && tasks.some(t => t.status === 'İndiriliyor' || t.status === 'Bekliyor');
  if (_wasQueueBusy && !isBusyNow) {
    loadLibrary(true);
  }
  _wasQueueBusy = isBusyNow;

  if (!tasks || tasks.length === 0) {
    if (_lastQueueOrderSig !== '__empty__:' + _i18nLang()) {
      _lastQueueOrderSig = '__empty__:' + _i18nLang();
      container.innerHTML = `
        <div class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          <p>${escapeHtml(_t('queue.empty'))}</p>
        </div>
      `;
    }
    return;
  }

  const buildQueueActionsHtml = (t, isDone) => {
    if (isDone) {
      const folderAction = t.output_path
        ? `openFileLocation('${escapeJs(t.output_path)}')`
        : `if(window.pywebview&&window.pywebview.api&&window.pywebview.api.open_download_folder)window.pywebview.api.open_download_folder()`;
      return `
        <button class="btn-sm btn-icon" title="${escapeAttr(_t('queue.show_folder'))}" onclick="${folderAction}">📁</button>
        <button class="btn-sm btn-icon" title="${escapeAttr(_t('queue.remove'))}" onclick="queueAction('remove', '${t.id}')">✕</button>
      `;
    }
    return `
      <button class="btn-sm btn-icon" title="${escapeAttr(_t('queue.start_now'))}" onclick="queueAction('start_now', '${t.id}')">⚡</button>
      <button class="btn-sm btn-icon" title="${escapeAttr(_t('queue.move_up'))}" onclick="queueAction('move_up', '${t.id}')">▲</button>
      <button class="btn-sm btn-icon" title="${escapeAttr(_t('queue.move_down'))}" onclick="queueAction('move_down', '${t.id}')">▼</button>
      <button class="btn-sm btn-icon" title="${escapeAttr(_t('queue.remove'))}" onclick="queueAction('remove', '${t.id}')">✕</button>
    `;
  };

  const statusLbl = _i18nLang() === 'en' ? 'Status:' : 'Durum:';
  const orderSig = tasks.map(t => t.id).join(',') + ':' + _i18nLang();
  if (orderSig !== _lastQueueOrderSig) {
    _lastQueueOrderSig = orderSig;
    container.innerHTML = '';
    tasks.forEach(t => {
      const card = document.createElement('div');
      card.className = 'queue-card';
      card.dataset.taskId = t.id;
      const pct = Math.round((t.progress || 0) * 100);
      const isDone = (t.status === 'Tamamlandı' || t.status === 'Tamamlandi' || pct >= 100);
      card.dataset.done = isDone ? '1' : '0';
      const cleanSp = formatTaskSpeed(t.speed);
      const locStatus = _locQueueStatus(t.status);
      card.innerHTML = `
        <div class="queue-info">
          <div class="queue-title-row">
            <span class="queue-title">${escapeHtml(t.title)}</span>
            <span class="queue-tag">${t.format}</span>
            ${t.resolution ? `<span class="queue-tag queue-res-tag">📺 ${escapeHtml(t.resolution)}</span>` : ''}
            ${t.tag ? `<span class="queue-tag">📁 ${escapeHtml(_locCat(t.tag))}</span>` : ''}
          </div>
          <div class="queue-progress-bar">
            <div class="queue-progress-fill" style="width: ${pct}%;"></div>
          </div>
          <div class="queue-meta-row">
            <span class="queue-status-span">${statusLbl} <strong>${escapeHtml(locStatus)}</strong> (${pct}%)</span>
            <span class="queue-speed-span">${cleanSp ? `⚡ ${escapeHtml(cleanSp)}` : ''}</span>
          </div>
        </div>
        <div class="queue-actions">
          ${buildQueueActionsHtml(t, isDone)}
        </div>
      `;
      container.appendChild(card);
    });
  } else {
    tasks.forEach(t => {
      const card = container.querySelector(`.queue-card[data-task-id="${t.id}"]`);
      if (!card) return;
      const pct = Math.round((t.progress || 0) * 100);
      const isDone = (t.status === 'Tamamlandı' || t.status === 'Tamamlandi' || pct >= 100);
      const titleEl = card.querySelector('.queue-title');
      if (titleEl && titleEl.textContent !== t.title) titleEl.textContent = t.title;
      const fillEl = card.querySelector('.queue-progress-fill');
      if (fillEl) fillEl.style.width = `${pct}%`;
      const statusEl = card.querySelector('.queue-status-span');
      if (statusEl) statusEl.innerHTML = `${statusLbl} <strong>${escapeHtml(_locQueueStatus(t.status))}</strong> (${pct}%)`;
      const speedEl = card.querySelector('.queue-speed-span');
      const cleanSp = formatTaskSpeed(t.speed);
      if (speedEl) speedEl.textContent = cleanSp ? `⚡ ${cleanSp}` : '';
      const actionsEl = card.querySelector('.queue-actions');
      const nextDoneFlag = isDone ? '1' : '0';
      if (actionsEl && card.dataset.done !== nextDoneFlag) {
        card.dataset.done = nextDoneFlag;
        actionsEl.innerHTML = buildQueueActionsHtml(t, isDone);
      }
      const titleRow = card.querySelector('.queue-title-row');
      if (titleRow && t.resolution && !card.querySelector('.queue-res-tag')) {
        const resTag = document.createElement('span');
        resTag.className = 'queue-tag queue-res-tag';
        resTag.textContent = `📺 ${t.resolution}`;
        const tagEl = titleRow.querySelector('.queue-tag');
        if (tagEl && tagEl.nextSibling) {
          titleRow.insertBefore(resTag, tagEl.nextSibling);
        } else {
          titleRow.appendChild(resTag);
        }
      }
    });
  }
}

window.queueAction = function(action, id) {
  window.pywebview.api.control_task(action, id).then(() => pollQueue());
};

document.getElementById('btn-toggle-queue').onclick = () => {
  window.pywebview.api.toggle_queue().then(res => {
    const isRunning = Boolean(res && res.running);
    document.getElementById('queue-status-text').textContent = isRunning ? _t('queue.pause') : _t('queue.start');
    if (res && res.empty_waiting) {
      showToast('ℹ️ ' + (res.message || _t('queue.no_waiting_msg')));
    } else {
      showToast(isRunning ? _t('toast.queue_started') : _t('toast.queue_paused'));
    }
  });
};

document.getElementById('btn-clear-completed').onclick = () => {
  window.pywebview.api.clear_completed().then(() => {
    pollQueue();
    showToast('🧹 Tamamlananlar temizlendi.');
  });
};

// ---------------- 6. KÜTÜPHANEM & DİZİ SERİ SİSTEMİ ----------------
function applyLibraryData(res) {
  if (!res || typeof res !== 'object') return;
  state.libraryFiles = res.files || [];
  state.seriesList = res.series || [];
  state.screenshotsList = res.screenshots || [];
  renderLibrary();
  updateLibraryCounts();
  renderMusicTracks();
}

function loadLibrary(forceRefresh = false) {
  if (!window.pywebview || !window.pywebview.api) return;
  window.pywebview.api.get_library(Boolean(forceRefresh)).then(res => {
    applyLibraryData(res);
  });
}

window.onAsyncThumbReady = function() {
  loadLibrary(true);
};

function updateLibraryCounts() {
  const videoFiles = state.libraryFiles.filter(f => f.type === 'video');
  const countAll = document.getElementById('count-all');
  if (countAll) countAll.textContent = videoFiles.length;
  const countSeries = document.getElementById('count-series');
  if (countSeries) countSeries.textContent = state.seriesList.length;
  const countVideo = document.getElementById('count-video');
  if (countVideo) countVideo.textContent = videoFiles.length;
  const countScreenshots = document.getElementById('count-screenshots');
  if (countScreenshots) countScreenshots.textContent = (state.screenshotsList || []).length;
  const countFav = document.getElementById('count-fav');
  if (countFav) countFav.textContent = videoFiles.filter(f => f.is_fav).length;
}

function renderLibrary() {
  document.getElementById('library-main-view').style.display = 'block';
  document.getElementById('series-drilldown-view').style.display = 'none';

  const container = document.getElementById('library-container');
  container.innerHTML = '';

  // Eğer Yakalanan Kareler (Ekran Görüntüleri) sekmesi seçiliyse (v4.0 Mature)
  if (state.activeFilter === 'screenshots') {
    const qSs = (state.libSearchQuery || '').trim().toLowerCase();
    const ssList = (state.screenshotsList || []).filter(s => !qSs || s.name.toLowerCase().includes(qSs));
    if (ssList.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          <p>${escapeHtml(_t('lib.empty_screenshots'))}</p>
        </div>
      `;
      return;
    }

    ssList.forEach(ss => {
      const card = document.createElement('div');
      card.className = 'media-card screenshot-card';
      card.innerHTML = `
        <div class="media-thumb-box">
          <img src="${ss.url}" class="media-thumb-img" alt="${escapeHtml(ss.name)}" loading="lazy">
          <div class="media-play-overlay">
            <div class="play-circle" title="Tam Boyutlu Görüntüle">🔍</div>
          </div>
        </div>
        <div class="media-info">
          <span class="media-title" title="${escapeHtml(ss.name)}">${escapeHtml(ss.name)}</span>
          <div class="media-meta">
            <span>📸 ${ss.size}</span>
            <span>🕒 ${escapeHtml(ss.date)}</span>
          </div>
        </div>
        <div class="media-card-actions">
          <button class="btn-sm btn-icon" data-tooltip="Büyüt / Önizle" onclick="event.stopPropagation(); openScreenshotViewer('${escapeJs(ss.path)}')">🔍</button>
          <button class="btn-sm btn-icon" data-tooltip="Uygulama Arka Planı Yap" onclick="event.stopPropagation(); setScreenshotAsBg('${escapeJs(ss.path)}')">🖼️</button>
          <button class="btn-sm btn-icon" data-tooltip="Klasörde Göster" onclick="event.stopPropagation(); openFileLocation('${escapeJs(ss.path)}')">📁</button>
          <button class="btn-sm btn-icon" style="color:var(--danger);" data-tooltip="Görseli Sil" onclick="event.stopPropagation(); deleteScreenshotFile('${escapeJs(ss.path)}')">🗑️</button>
        </div>
      `;
      card.onclick = () => openScreenshotViewer(ss.path);
      container.appendChild(card);
    });
    return;
  }

  const libQuery = (state.libSearchQuery || '').trim().toLowerCase();
  const sortMode = state.libSortBy || 'name';

  // Eğer Yakalanan Kareler açıksa arama filtresini uygula
  if (state.activeFilter === 'screenshots' && libQuery) {
    // Handled above
  }

  // Eğer Diziler sekmesi seçiliyse
  if (state.activeFilter === 'series') {
    if (state.seriesList.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>
          <p>${escapeHtml(_t('lib.empty_series'))}</p>
        </div>
      `;
      return;
    }

    state.seriesList.filter(s => !libQuery || s.name.toLowerCase().includes(libQuery)).forEach(s => {
      const card = document.createElement('div');
      card.className = 'media-card series-folder-card';
      let sThumbHtml = '';
      if (s.thumb_url) {
        sThumbHtml = `<img src="${s.thumb_url}" class="media-thumb-img" alt="Cover" loading="lazy">`;
      } else {
        sThumbHtml = `<span>📁</span>`;
      }

      card.innerHTML = `
        <div class="media-thumb-box">
          ${sThumbHtml}
          <div class="media-play-overlay">
            <div class="play-circle">▶</div>
          </div>
        </div>
        <div class="media-info">
          <span class="media-title" data-i18n-skip="1">${escapeHtml(s.name)}</span>
          <div class="media-meta">
            <span>📺 ${escapeHtml(_t('lib.episodes_count', { count: s.count }))}</span>
            <span>${escapeHtml(_t('lib.folder'))}</span>
          </div>
        </div>
        <div class="media-card-actions">
          <button class="btn btn-sm btn-secondary" onclick="event.stopPropagation(); openSeriesDrilldown('${escapeJs(s.name)}')">${escapeHtml(_t('lib.view_episodes'))}</button>
          <button class="btn btn-sm btn-outline" style="color:var(--danger);" onclick="event.stopPropagation(); deleteSeriesFolder('${escapeJs(s.name)}')">🗑️</button>
        </div>
      `;
      card.onclick = () => openSeriesDrilldown(s.name);
      container.appendChild(card);
    });
    return;
  }

  // Normal Medya Kartları (Müzik etiketliler hariç sadece Videolar)
  let filtered = state.libraryFiles.filter(f => f.type === 'video' && f.category !== 'Müzik');
  if (state.activeFilter === 'video') filtered = filtered.filter(f => f.type === 'video');
  else if (state.activeFilter === 'fav') filtered = filtered.filter(f => f.is_fav);

  if (libQuery) {
    filtered = filtered.filter(f => f.name.toLowerCase().includes(libQuery) || (f.series && f.series.toLowerCase().includes(libQuery)));
  }

  filtered = filtered.slice().sort((a, b) => {
    if (sortMode === 'date') return (b.mtime || 0) - (a.mtime || 0);
    if (sortMode === 'size') return (b.raw_size || 0) - (a.raw_size || 0);
    return a.name.localeCompare(b.name, 'tr');
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
        <p>${escapeHtml(_t('lib.empty_videos'))}</p>
      </div>
    `;
    return;
  }

  let lastLibSelIdx = -1;
  filtered.forEach((item, libIdx) => {
    const card = document.createElement('div');
    const entryVal = item.path || item.url || '';
    const isSel = Boolean(entryVal && state.selectedMusicPaths && state.selectedMusicPaths.has(entryVal));
    card.className = `media-card${isSel ? ' selected' : ''}`;
    const isVid = item.type === 'video';
    let thumbHtml = '';
    if (item.has_thumb && item.thumb_url) {
      thumbHtml = `<img src="${item.thumb_url}" class="media-thumb-img" alt="Cover" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                   <div class="media-thumb-fallback" style="display:none;"><span>${isVid ? '🎬' : '🎵'}</span></div>`;
    } else if (isVid) {
      thumbHtml = `<video src="${item.url}#t=1" class="media-thumb-vid" preload="metadata" muted playsinline></video>`;
    } else {
      thumbHtml = `<div class="media-thumb-fallback"><span>🎵</span></div>`;
    }

    card.innerHTML = `
      <div class="media-thumb-box">
        <input type="checkbox" class="lib-select-cb" ${isSel ? 'checked' : ''} aria-label="Select item">
        ${thumbHtml}
        <div class="media-play-overlay">
          <div class="play-circle">▶</div>
        </div>
      </div>
      <div class="media-info">
        <span class="media-title" data-i18n-skip="1" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</span>
        <div class="media-meta">
          <span>${item.size}</span>
          <span>📁 ${escapeHtml(_locCat(item.series || 'Genel'))}</span>
        </div>
      </div>
      <div class="media-card-actions">
        <button class="btn-sm btn-icon" data-fav-path="${escapeAttr(item.path)}" data-tooltip="${escapeAttr(item.is_fav ? _t('lib.fav_remove') : _t('lib.fav_add'))}" onclick="event.stopPropagation(); toggleFav('${escapeJs(item.path)}', this)">
          ${item.is_fav ? '❤️' : '🤍'}
        </button>
        <button class="btn-sm btn-icon" data-tooltip="${escapeAttr(_t('lib.change_cat'))}" onclick="event.stopPropagation(); promptChangeCategory('${escapeJs(item.path)}', '${escapeJs(item.category || 'İzlemelik')}')">
          🏷️
        </button>
        <button class="btn-sm btn-icon" data-tooltip="${escapeAttr(_t('lib.open_vlc'))}" onclick="event.stopPropagation(); openInExternalPlayer('${escapeJs(item.path)}')">
          🚀
        </button>
        ${isVid ? `<button class="btn-sm btn-icon" data-tooltip="${escapeAttr(_t('cinema.repair'))}" onclick="event.stopPropagation(); repairMediaFile('${escapeJs(item.path)}')">🔧</button>` : ''}
        <button class="btn-sm btn-icon" data-tooltip="${escapeAttr(_t('queue.show_folder'))}" onclick="event.stopPropagation(); openFileLocation('${escapeJs(item.path)}')">
          📁
        </button>
        <button class="btn-sm btn-icon" style="color:var(--danger);" data-tooltip="${escapeAttr(_t('lib.delete_file'))}" onclick="event.stopPropagation(); deleteMediaFile('${escapeJs(item.path)}')">
          🗑️
        </button>
      </div>
    `;
    const libCb = card.querySelector('.lib-select-cb');
    if (libCb) {
      libCb.onclick = (e) => {
        e.stopPropagation();
        if (!state.selectedMusicPaths) state.selectedMusicPaths = new Set();
        if (!state.selectedTrackItemsByEntry) state.selectedTrackItemsByEntry = new Map();
        if (libCb.checked) {
          state.selectedMusicPaths.add(entryVal);
          state.selectedTrackItemsByEntry.set(entryVal, item);
        } else {
          state.selectedMusicPaths.delete(entryVal);
          state.selectedTrackItemsByEntry.delete(entryVal);
        }
        lastLibSelIdx = libIdx;
        card.classList.toggle('selected', libCb.checked);
        if (typeof updateMusicBatchBar === 'function') updateMusicBatchBar();
      };
    }
    card.onclick = (e) => {
      if (e && (e.ctrlKey || e.metaKey)) {
        if (!state.selectedMusicPaths) state.selectedMusicPaths = new Set();
        if (!state.selectedTrackItemsByEntry) state.selectedTrackItemsByEntry = new Map();
        const nextChecked = !state.selectedMusicPaths.has(entryVal);
        if (nextChecked) {
          state.selectedMusicPaths.add(entryVal);
          state.selectedTrackItemsByEntry.set(entryVal, item);
        } else {
          state.selectedMusicPaths.delete(entryVal);
          state.selectedTrackItemsByEntry.delete(entryVal);
        }
        lastLibSelIdx = libIdx;
        if (libCb) libCb.checked = nextChecked;
        card.classList.toggle('selected', nextChecked);
        if (typeof updateMusicBatchBar === 'function') updateMusicBatchBar();
        return;
      }
      if (e && e.shiftKey && lastLibSelIdx >= 0) {
        if (!state.selectedMusicPaths) state.selectedMusicPaths = new Set();
        if (!state.selectedTrackItemsByEntry) state.selectedTrackItemsByEntry = new Map();
        const lo = Math.min(lastLibSelIdx, libIdx);
        const hi = Math.max(lastLibSelIdx, libIdx);
        for (let i = lo; i <= hi; i++) {
          const it = filtered[i];
          const ev = it.path || it.url || '';
          if (ev) {
            state.selectedMusicPaths.add(ev);
            state.selectedTrackItemsByEntry.set(ev, it);
          }
        }
        renderLibrary();
        if (typeof updateMusicBatchBar === 'function') updateMusicBatchBar();
        return;
      }
      state.playbackContext = 'library';
      if (typeof syncAutoplayToggleUI === 'function') syncAutoplayToggleUI();
      playMediaItem(item);
    };
    container.appendChild(card);
  });
}

// Filtre Butonları
document.querySelectorAll('.filter-pill').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.activeFilter = btn.dataset.filter;
    renderLibrary();
  };
});

const inputLibSearch = document.getElementById('input-lib-search');
if (inputLibSearch) {
  inputLibSearch.addEventListener('input', (e) => {
    state.libSearchQuery = e.target.value;
    renderLibrary();
  });
}

const selectLibSort = document.getElementById('select-lib-sort');
if (selectLibSort) {
  selectLibSort.addEventListener('change', (e) => {
    state.libSortBy = e.target.value;
    renderLibrary();
  });
}

const inputMusicSearch = document.getElementById('input-music-search');
if (inputMusicSearch) {
  inputMusicSearch.addEventListener('input', (e) => {
    state.musicSearchQuery = e.target.value;
    renderMusicTracks();
  });
}

// Yeni Dizi/Seri Klasörü Oluşturma (v3.7 Özel Modern Modal)
document.getElementById('btn-new-series-dialog').onclick = () => {
  showCustomPrompt(
    'Yeni Dizi / Seri Klasörü',
    'Oluşturmak istediğiniz dizi veya seri klasörünün adını girin:',
    '',
    (name) => {
      if (name && name.trim()) {
        window.pywebview.api.create_series_folder(name.trim()).then(() => {
          showToast(`📁 '${name}' serisi oluşturuldu.`);
          loadLibrary();
        });
      }
    },
    null,
    'Örn: Dizi Adı, Kurs Adı...'
  );
};

// Dizi İçine Girme (Drilldown)
function openSeriesDrilldown(seriesName) {
  state.currentActiveSeries = seriesName;
  document.getElementById('library-main-view').style.display = 'none';
  const drillView = document.getElementById('series-drilldown-view');
  drillView.style.display = 'block';

  document.getElementById('series-drilldown-title').textContent = '📁 ' + seriesName;

  window.pywebview.api.get_series_episodes(seriesName).then(episodes => {
    document.getElementById('series-drilldown-meta').textContent = `${episodes.length} Bölüm`;
    const container = document.getElementById('series-episodes-container');
    container.innerHTML = '';

    if (episodes.length === 0) {
      container.innerHTML = '<p class="empty-state">Bu dizide henüz video dosyası bulunmuyor.</p>';
      return;
    }

    episodes.forEach((ep, idx) => {
      const row = document.createElement('div');
      row.className = 'episode-row';
      let epThumbHtml = '';
      if (ep.has_thumb && ep.thumb_url) {
        epThumbHtml = `<img src="${ep.thumb_url}" class="ep-thumb-mini">`;
      } else {
        epThumbHtml = `<video src="${ep.url}#t=1" class="ep-thumb-mini" preload="metadata" muted playsinline></video>`;
      }

      row.innerHTML = `
        <span class="episode-num">#${idx + 1}</span>
        ${epThumbHtml}
        <div class="episode-info">
          <div class="episode-title">${escapeHtml(ep.name)}</div>
          <div class="episode-meta">Boyut: ${ep.size} • Tarih: ${ep.date}</div>
        </div>
        <div class="episode-actions">
          <button class="btn btn-sm btn-icon" data-fav-path="${escapeAttr(ep.path)}" data-tooltip="${ep.is_fav ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}" onclick="event.stopPropagation(); toggleFav('${escapeJs(ep.path)}', this)">${ep.is_fav ? '❤️' : '🤍'}</button>
          <button class="btn btn-sm btn-primary">▶ Oynat</button>
          <button class="btn btn-sm btn-outline" data-tooltip="VLC'de Aç">🚀 VLC</button>
          <button class="btn btn-sm btn-outline" data-tooltip="FFmpeg ile Kayıpsız Onar" onclick="event.stopPropagation(); repairMediaFile('${escapeJs(ep.path)}')">🔧 Onar</button>
          <button class="btn btn-sm btn-outline" style="color:var(--danger); border-color:var(--danger);" data-tooltip="Bölümü Sil" onclick="event.stopPropagation(); deleteMediaFile('${escapeJs(ep.path)}')">🗑️</button>
        </div>
      `;

      const btnFav = row.querySelector('.episode-actions button:nth-child(1)');
      const btnPlay = row.querySelector('.episode-actions button:nth-child(2)');
      const btnVlc = row.querySelector('.episode-actions button:nth-child(3)');
      const btnDel = row.querySelector('.episode-actions button:nth-child(5)');

      if (btnFav) {
        btnFav.onclick = (e) => {
          e.stopPropagation();
          toggleFav(ep.path, btnFav);
        };
      }
      if (btnPlay) {
        btnPlay.onclick = (e) => {
          e.stopPropagation();
          playMediaItem(ep);
        };
      }
      if (btnVlc) {
        btnVlc.onclick = (e) => {
          e.stopPropagation();
          openInExternalPlayer(ep.path);
        };
      }
      if (btnDel) {
        btnDel.onclick = (e) => {
          e.stopPropagation();
          deleteMediaFile(ep.path);
        };
      }
      row.onclick = () => playMediaItem(ep);

      container.appendChild(row);
    });

    // Seriyi Baştan Oynat
    document.getElementById('btn-play-series-all').onclick = () => {
      if (episodes.length > 0) playMediaItem(episodes[0]);
    };
  });
}

document.getElementById('btn-back-to-library').onclick = () => {
  state.currentActiveSeries = null;
  renderLibrary();
};

const btnRefreshLib = document.getElementById('btn-refresh-lib');
if (btnRefreshLib) {
  btnRefreshLib.onclick = () => {
    loadLibrary(true);
    showToast('🔄 Kütüphane yeniden tarandı.');
  };
}

const btnDeleteCurrentSeries = document.getElementById('btn-delete-current-series');
if (btnDeleteCurrentSeries) {
  btnDeleteCurrentSeries.onclick = () => {
    if (!state.currentActiveSeries) return;
    const sName = state.currentActiveSeries;
    showCustomConfirm(
      'Seriyi Sil',
      `'${sName}' serisini ve içindeki tüm bölümleri silmek istediğinize emin misiniz?`,
      () => {
        state.currentActiveSeries = null;
        window.deleteSeriesFolder(sName);
      },
      null,
      'Evet, Seriyi Sil',
      'İptal',
      true
    );
  };
}



window.toggleFav = function(path, btnEl = null) {
  if (String(path || '').startsWith('stream://')) {
    if (state.currentTrack && state.currentTrack.path === path) {
      state.currentTrack.is_fav = !state.currentTrack.is_fav;
      updateNowPlayingFavIcon(state.currentTrack.is_fav);
      if (state.currentTrack.is_fav && window.pywebview && window.pywebview.api && window.pywebview.api.record_listening_event) {
        window.pywebview.api.record_listening_event({
          title: state.currentTrack.name,
          artist: state.currentTrack.series || '',
          video_id: state.currentTrack.video_id || '',
          url: state.currentTrack.source_url || ''
        });
      }
      showToast(state.currentTrack.is_fav
        ? '❤️ Beğenildi! Bu şarkıya benzer müzik önerileri önceliklendirilecek.'
        : '🤍 Beğeni kaldırıldı.');
    }
    return;
  }

  const item = state.libraryFiles.find(f => f.path === path);
  const newFav = item ? !item.is_fav : true;

  if (item) {
    item.is_fav = newFav;
  }
  if (newFav) {
    if (!state.favorites.includes(path)) state.favorites.push(path);
  } else {
    state.favorites = state.favorites.filter(p => p !== path);
  }

  // 1. ANINDA ARAYÜZDEKİ TÜM KALP BUTONLARINI GÜNCELLE (0ms Gecikme - Backslash Güvenli)
  if (btnEl) {
    btnEl.innerHTML = newFav ? '❤️' : '🤍';
    btnEl.setAttribute('data-tooltip', newFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle');
  }

  document.querySelectorAll('button[data-fav-path]').forEach(b => {
    if (b.getAttribute('data-fav-path') === path) {
      b.innerHTML = newFav ? '❤️' : '🤍';
      b.setAttribute('data-tooltip', newFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle');
    }
  });

  // Eğer şu anda çalan parça ise alt çubuktaki kalbi anında güncelle
  if (state.currentTrack && state.currentTrack.path === path) {
    state.currentTrack.is_fav = newFav;
    updateNowPlayingFavIcon(newFav);
  }

  // Sayaçları anında güncelle
  updateLibraryCounts();

  // Eğer Müzik sekmesinde "Favorilerim" çalma listesindeysek, listeyi anında güncelle
  if (state.currentTab === 'tab-muzik' && state.currentMusicPlaylistId === '__fav__') {
    renderMusicTracks();
  }

  // Eğer Kütüphanem sekmesinde "Favorilerim" filtresindeysek, listeyi anında güncelle
  if (state.currentTab === 'tab-kutuphane' && state.activeFilter === 'fav') {
    renderLibrary();
  }

  // 2. Arka plana kaydet
  if (window.pywebview && window.pywebview.api) {
    window.pywebview.api.toggle_favorite(path).then(res => {
      if (item) item.is_fav = res.is_fav;
      showToast(res.is_fav ? '❤️ Favorilere eklendi!' : '🤍 Favorilerden çıkarıldı.');
    });
  }
};

window.openFileLocation = function(path) {
  window.pywebview.api.open_file_location(path);
};

window.openInExternalPlayer = function(path) {
  window.pywebview.api.open_in_external_player(path).then(() => {
    showToast('🚀 Medya harici oynatıcıda (VLC) başlatıldı.');
  });
};

// ---------------- 7. AYRIK MÜZİK ÇALAR HUB ----------------
function loadMusicHub() {
  if (!window.pywebview || !window.pywebview.api) {
    renderMusicPlaylistsSidebar();
    renderMusicTracks();
    return;
  }
  window.pywebview.api.get_library().then(res => {
    if (res && res.files) {
      state.libraryFiles = res.files;
      state.seriesList = res.series || [];
      updateLibraryCounts();
    }
    return window.pywebview.api.get_playlists();
  }).then(pls => {
    state.playlists = pls || {};
    renderMusicPlaylistsSidebar();
    renderMusicTracks();
    if (typeof loadMusicRecommendations === 'function' && (!state.musicRecommendations || state.musicRecommendations.length === 0)) {
      loadMusicRecommendations('', '', false);
    }
  }).catch(err => {
    console.warn('MusicHub yukleme uyarisi:', err);
    renderMusicPlaylistsSidebar();
    renderMusicTracks();
  });
}

window.switchMusicSubTab = function(subTab) {
  const target = (subTab === 'recs' || subTab === 'ytmusic') ? subTab : 'library';
  state.musicActiveSubTab = target;

  const btnLib = document.getElementById('btn-music-subtab-library');
  const btnRecs = document.getElementById('btn-music-subtab-recs');
  const btnYt = document.getElementById('btn-music-subtab-ytmusic');
  const viewLib = document.getElementById('music-subview-library');
  const viewRecs = document.getElementById('music-subview-recs');
  const viewYt = document.getElementById('music-subview-ytmusic');

  if (btnLib) btnLib.classList.toggle('active', target === 'library');
  if (btnRecs) btnRecs.classList.toggle('active', target === 'recs');
  if (btnYt) btnYt.classList.toggle('active', target === 'ytmusic');
  if (viewLib) viewLib.style.display = target === 'library' ? 'flex' : 'none';
  if (viewRecs) viewRecs.style.display = target === 'recs' ? 'flex' : 'none';
  if (viewYt) viewYt.style.display = target === 'ytmusic' ? 'flex' : 'none';

  // Sol menüdeki aktif öğeyi senkronize et
  const container = document.getElementById('music-playlists-list');
  if (container) {
    if (target === 'recs') {
      container.querySelectorAll('.pl-sidebar-item').forEach(e => {
        e.classList.toggle('active', e.dataset.pl === '__recs__');
      });
    } else if (target === 'ytmusic') {
      container.querySelectorAll('.pl-sidebar-item').forEach(e => {
        e.classList.toggle('active', e.dataset.pl === '__ytmusic__');
      });
    } else {
      if (state.currentMusicPlaylistId === '__recs__' || state.currentMusicPlaylistId === '__ytmusic__') {
        state.currentMusicPlaylistId = '__all__';
      }
      container.querySelectorAll('.pl-sidebar-item').forEach(e => {
        e.classList.toggle('active', e.dataset.pl === state.currentMusicPlaylistId);
      });
      renderMusicTracks();
    }
  }

  if (target === 'recs' && typeof loadMusicRecommendations === 'function' && (!state.musicRecommendations || state.musicRecommendations.length === 0)) {
    loadMusicRecommendations('', '', false);
  } else if (target === 'ytmusic') {
    initYouTubeMusicPortal();
  }
};

let _ytmusicFeedEntries = [];
let _isYtMusicLoading = false;
let _currentYtMusicCategory = 'global';

function initYouTubeMusicPortal() {
  initYouTubeMusicNative();
}

function initYouTubeMusicNative() {
  const btnOpenBr = document.getElementById('btn-ytm-open-browser');
  if (btnOpenBr) {
    btnOpenBr.onclick = () => {
      if (window.pywebview && window.pywebview.api && window.pywebview.api.open_external_url) {
        window.pywebview.api.open_external_url('https://music.youtube.com/');
      }
    };
  }

  const btnSearch = document.getElementById('btn-ytmusic-search');
  const inpSearch = document.getElementById('input-ytmusic-search');
  if (btnSearch && inpSearch) {
    btnSearch.onclick = () => {
      const q = inpSearch.value.trim();
      if (!q) {
        showToast('Lütfen aramak istediğiniz müzik veya sanatçı adını yazın.');
        return;
      }
      loadYouTubeMusicFeed(false, '', q);
    };
    inpSearch.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        btnSearch.click();
      }
    };
  }

  const btnPaste = document.getElementById('btn-ytmusic-paste-link');
  if (btnPaste && inpSearch) {
    btnPaste.onclick = async () => {
      let clip = '';
      if (window.pywebview && window.pywebview.api && window.pywebview.api.get_clipboard_text) {
        try { clip = await window.pywebview.api.get_clipboard_text(); } catch (e) {}
      }
      if (clip && (clip.includes('youtube.com') || clip.includes('youtu.be'))) {
        inpSearch.value = clip.trim();
        loadYouTubeMusicFeed(false, '', clip.trim());
        showToast('📋 Link yüklendi: ' + clip.slice(0, 40));
      } else {
        showToast('ℹ️ Panoda geçerli bir YouTube/Müzik linki bulunamadı.');
      }
    };
  }

  const btnRefresh = document.getElementById('btn-ytmusic-refresh');
  if (btnRefresh) {
    btnRefresh.onclick = () => {
      showToast('🔄 YouTube Müzik listesi yenileniyor...');
      const curQ = inpSearch ? inpSearch.value.trim() : '';
      loadYouTubeMusicFeed(true, _currentYtMusicCategory, curQ);
    };
  }

  const btnPlayAll = document.getElementById('btn-ytmusic-play-all');
  if (btnPlayAll) {
    btnPlayAll.onclick = () => {
      if (_ytmusicFeedEntries && _ytmusicFeedEntries.length > 0) {
        const first = _ytmusicFeedEntries[0];
        window.streamMediaDirect(first.url, 'audio', Object.assign({}, first, { streamQueue: _ytmusicFeedEntries }));
        showToast(`▶ ${_ytmusicFeedEntries.length} şarkı sırayla çalınıyor!`);
      }
    };
  }

  // Kategori / Liste Çipleri
  const chipsContainer = document.getElementById('ytmusic-category-chips');
  if (chipsContainer) {
    chipsContainer.querySelectorAll('.ytmusic-cat-chip').forEach(btn => {
      btn.onclick = () => {
        chipsContainer.querySelectorAll('.ytmusic-cat-chip').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.getAttribute('data-cat') || 'global';
        _currentYtMusicCategory = cat;
        if (inpSearch) inpSearch.value = '';
        loadYouTubeMusicFeed(false, cat);
      };
    });
  }

  if (!_ytmusicFeedEntries || _ytmusicFeedEntries.length === 0) {
    loadYouTubeMusicFeed(false, 'global');
  }
}

function loadYouTubeMusicFeed(forceRefresh = false, category = 'global', query = '') {
  if (_isYtMusicLoading) return;
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.get_youtube_music_feed) return;

  _isYtMusicLoading = true;
  const container = document.getElementById('ytmusic-tracks-container');
  const countBadge = document.getElementById('ytmusic-feed-count-badge');
  const titleEl = document.getElementById('ytmusic-feed-title');
  const btnRefresh = document.getElementById('btn-ytmusic-refresh');
  if (btnRefresh) {
    btnRefresh.disabled = true;
    btnRefresh.style.opacity = '0.6';
    const spanIcon = btnRefresh.querySelector('span') || btnRefresh;
    spanIcon.textContent = '⏳ Yenileniyor...';
  }

  if (container && (!container.children.length || container.querySelector('.empty-state'))) {
    container.innerHTML = '<div class="empty-state" style="grid-column: 1 / -1; padding: 30px; text-align: center;"><p>⏳ Müzikler taranıyor, lütfen bekleyin...</p></div>';
  }

  window.pywebview.api.get_youtube_music_feed(query, category, 30, Boolean(forceRefresh)).then(res => {
    _isYtMusicLoading = false;
    if (btnRefresh) {
      btnRefresh.disabled = false;
      btnRefresh.style.opacity = '1';
      const spanIcon = btnRefresh.querySelector('span') || btnRefresh;
      spanIcon.textContent = _t('music.ytm_refresh_shuffle');
    }
    if (res && res.success && Array.isArray(res.entries)) {
      _ytmusicFeedEntries = res.entries;
      if (titleEl) {
        if (query) {
          titleEl.textContent = `🔍 ${query}`;
        } else {
          const catLabels = {
            global: _t('music.ytm_cat_global'),
            trends: _t('music.ytm_cat_global'),
            pop: _t('music.ytm_cat_pop'),
            rock: _t('music.ytm_cat_rock'),
            hiphop: _t('music.ytm_cat_hiphop'),
            rap: _t('music.ytm_cat_hiphop'),
            electronic: _t('music.ytm_cat_electronic'),
            lofi: _t('music.ytm_cat_electronic'),
            edm: _t('music.ytm_cat_electronic'),
            ost: _t('music.ytm_cat_ost'),
            classics: _t('music.ytm_cat_classics'),
            acoustic: _t('music.ytm_cat_classics'),
            turkish: _t('music.ytm_cat_turkish')
          };
          titleEl.textContent = `🔴 YouTube Music: ${catLabels[category] || _t('music.ytm_cat_global')}`;
        }
      }
      if (countBadge) countBadge.textContent = _t('music.tracks_count', { count: res.entries.length });
      renderYouTubeMusicFeed(res.entries);
      if (forceRefresh) {
        showToast(`✅ ${res.entries.length} ${ _t('pl.tracks_unit') }`);
      }
    } else {
      if (container) {
        container.innerHTML = '<div class="empty-state" style="grid-column: 1 / -1; padding: 30px; text-align: center;"><p>❌ Müzikler yüklenemedi. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.</p></div>';
      }
    }
  }).catch(err => {
    _isYtMusicLoading = false;
    if (btnRefresh) {
      btnRefresh.disabled = false;
      btnRefresh.style.opacity = '1';
      const spanIcon = btnRefresh.querySelector('span') || btnRefresh;
      spanIcon.textContent = _t('music.ytm_refresh_shuffle');
    }
    if (container) {
      container.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1; padding: 30px; text-align: center;"><p>❌ ${escapeHtml(String(err))}</p></div>`;
    }
  });
}

let _lastYtmSelIdx = -1;
function renderYouTubeMusicFeed(entries) {
  state.ytMusicEntries = Array.isArray(entries) ? entries : [];
  const container = document.getElementById('ytmusic-tracks-container');
  if (!container) return;
  container.innerHTML = '';

  if (!entries || entries.length === 0) {
    container.innerHTML = '<div class="empty-state" style="grid-column: 1 / -1; padding: 30px; text-align: center;"><p>ℹ️ Bu kategoride parça bulunamadı.</p></div>';
    return;
  }

  entries.forEach((track, ytmIdx) => {
    const entryVal = window.buildStreamPlaylistEntry(track);
    const isSel = Boolean(state.selectedMusicPaths && state.selectedMusicPaths.has(entryVal));
    const card = document.createElement('div');
    card.className = `ytmusic-track-card${isSel ? ' selected' : ''}`;
    card.dataset.ytmIdx = String(ytmIdx);
    card.innerHTML = `
      <div class="ytmusic-card-top">
        <input type="checkbox" class="ytm-select-cb" ${isSel ? 'checked' : ''} aria-label="Select track">
        <div class="ytmusic-track-thumb-wrap">
          <img src="${escapeAttr(track.thumbnail || 'app_icon.png')}" class="ytmusic-track-thumb" loading="lazy" onerror="this.src='app_icon.png'">
          <div class="ytmusic-play-overlay">▶</div>
        </div>
        <div class="ytmusic-track-body">
          <div class="ytmusic-track-title" data-i18n-skip="1" title="${escapeAttr(track.title)}">${escapeHtml(track.title)}</div>
          <div class="ytmusic-track-artist" data-i18n-skip="1">👤 ${escapeHtml(track.artist)}${track.duration_string ? ` • ⏱️ ${track.duration_string}` : ''}</div>
        </div>
      </div>
      <div class="ytmusic-track-actions">
        <button class="btn btn-xs btn-primary btn-ytm-play" title="${escapeAttr(_t('dl.listen_tooltip'))}">${escapeHtml(_t('dl.listen_btn'))}</button>
        <button class="btn-pl-quick-add btn-ytm-add-pl" title="${escapeAttr(_t('pl.add_to_playlist'))}">+</button>
        <button class="btn btn-xs btn-outline btn-ytm-clip" title="${escapeAttr(_t('dl.watch_tooltip'))}">🎬</button>
        <button class="btn btn-xs btn-success btn-ytm-dl" title="${escapeAttr(_t('music.download_btn'))}">📥</button>
      </div>
    `;

    const playAudio = (e) => {
      if (e) e.stopPropagation();
      initWebAudio();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      window.streamMediaDirect(track.url, 'audio', Object.assign({}, track, {
        title: track.title,
        channel: track.artist || 'YouTube Music',
        thumbnail: track.thumbnail,
        streamQueue: entries,
        playbackContext: 'single'
      }));
    };
    const playVideo = (e) => {
      if (e) e.stopPropagation();
      initWebAudio();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      switchTab('tab-sinema');
      window.streamMediaDirect(track.url, 'video', Object.assign({}, track, {
        title: track.title,
        channel: track.artist || 'YouTube Music',
        thumbnail: track.thumbnail,
        streamQueue: entries,
        playbackContext: 'single'
      }));
    };
    const downloadSong = (e) => {
      e.stopPropagation();
      if (window.pywebview && window.pywebview.api && window.pywebview.api.download_single) {
        window.pywebview.api.download_single(track.url, 'MP3_320', 'Müzik', '', true).then(() => {
          showToast(`📥 '${track.title.slice(0, 36)}' indirme kuyruğuna eklendi!`);
        });
      }
    };

    const ytmCb = card.querySelector('.ytm-select-cb');
    const toggleSel = (checked) => {
      if (!state.selectedMusicPaths) state.selectedMusicPaths = new Set();
      if (!state.selectedTrackItemsByEntry) state.selectedTrackItemsByEntry = new Map();
      if (checked) {
        state.selectedMusicPaths.add(entryVal);
        state.selectedTrackItemsByEntry.set(entryVal, Object.assign({}, track, {
          name: track.title,
          series: track.artist || 'YouTube Music',
          type: 'audio',
          is_stream: true,
          source_url: track.url,
          raw_playlist_entry: entryVal
        }));
      } else {
        state.selectedMusicPaths.delete(entryVal);
        state.selectedTrackItemsByEntry.delete(entryVal);
      }
      if (ytmCb) ytmCb.checked = checked;
      card.classList.toggle('selected', checked);
      if (typeof updateMusicBatchBar === 'function') updateMusicBatchBar();
    };
    if (ytmCb) {
      ytmCb.onclick = (e) => {
        e.stopPropagation();
        _lastYtmSelIdx = ytmIdx;
        toggleSel(ytmCb.checked);
      };
    }

    card.onclick = (e) => {
      if (e && (e.ctrlKey || e.metaKey)) {
        _lastYtmSelIdx = ytmIdx;
        toggleSel(!state.selectedMusicPaths.has(entryVal));
        return;
      }
      if (e && e.shiftKey && _lastYtmSelIdx >= 0) {
        const lo = Math.min(_lastYtmSelIdx, ytmIdx);
        const hi = Math.max(_lastYtmSelIdx, ytmIdx);
        for (let i = lo; i <= hi; i++) {
          const t2 = entries[i];
          const ev2 = window.buildStreamPlaylistEntry(t2);
          state.selectedMusicPaths.add(ev2);
          state.selectedTrackItemsByEntry.set(ev2, Object.assign({}, t2, {
            name: t2.title,
            series: t2.artist || 'YouTube Music',
            type: 'audio',
            is_stream: true,
            source_url: t2.url,
            raw_playlist_entry: ev2
          }));
        }
        renderYouTubeMusicFeed(entries);
        if (typeof updateMusicBatchBar === 'function') updateMusicBatchBar();
        return;
      }
      playAudio();
    };
    card.querySelector('.btn-ytm-play').onclick = (e) => { e.stopPropagation(); playAudio(); };
    const btnYtmAddPl = card.querySelector('.btn-ytm-add-pl');
    if (btnYtmAddPl) {
      btnYtmAddPl.onclick = (e) => {
        e.stopPropagation();
        if (typeof window.openPlaylistQuickPopover === 'function') {
          window.openPlaylistQuickPopover(btnYtmAddPl, entryVal, track.title || 'Müzik');
        }
      };
    }
    card.querySelector('.btn-ytm-clip').onclick = playVideo;
    card.querySelector('.btn-ytm-dl').onclick = downloadSong;

    container.appendChild(card);
  });
}

// ==================== v5.1.0 ÇALMA LİSTESİ & MÜZİK HUB YÖNETİMİ ====================
state.selectedMusicPaths = new Set();
state.lastSelectedMusicIdx = -1;
state.upNextQueue = [];

function _formatTotalDurationShort(totalSeconds) {
  const s = Math.max(0, Math.round(Number(totalSeconds) || 0));
  if (s <= 0) return '';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

function _playlistEntryKey(raw) {
  if (!raw) return '';
  const s = String(raw).trim();
  if (s.startsWith('__stream__:')) {
    try {
      const obj = JSON.parse(s.slice('__stream__:'.length));
      if (obj && obj.video_id) return `stream:${obj.video_id}`;
      if (obj && obj.url) return `stream_url:${String(obj.url).toLowerCase()}`;
    } catch (e) {}
  }
  return s.replace(/\\/g, '/').toLowerCase();
}

window.buildStreamPlaylistEntry = function(meta) {
  if (!meta) return '';
  if (typeof meta === 'string') return meta;
  if (meta.path && !String(meta.path).startsWith('stream://')) return meta.path;
  const u = meta.source_url || meta.remote_url || meta.url || '';
  let vid = meta.video_id || meta.id || '';
  if (!vid && u) {
    const m = String(u).match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (m) vid = m[1];
  }
  return '__stream__:' + JSON.stringify({
    url: u,
    title: meta.title || meta.name || 'Müzik',
    channel: meta.channel || meta.artist || meta.series || 'YouTube Music',
    thumbnail: meta.thumbnail || meta.thumb_url || '',
    duration: Number(meta.duration || 0) || 0,
    duration_string: meta.duration_string || '',
    video_id: vid
  });
};

function _parsePlaylistTrackItem(rawEntry, allMusic) {
  if (!rawEntry) return null;
  const s = String(rawEntry).trim();
  if (s.startsWith('__stream__:')) {
    try {
      const o = JSON.parse(s.slice('__stream__:'.length));
      return {
        name: o.title || 'Canlı Müzik',
        path: s,
        raw_playlist_entry: s,
        source_url: o.url || '',
        url: o.url || '',
        series: o.channel || 'YouTube Music',
        channel: o.channel || 'YouTube Music',
        thumb_url: o.thumbnail || '',
        duration: Number(o.duration || 0) || 0,
        duration_string: o.duration_string || _formatTotalDurationShort(o.duration || 0),
        size: o.duration_string || _formatTotalDurationShort(o.duration || 0) || '🌐 Canlı',
        video_id: o.video_id || '',
        type: 'audio',
        is_stream: true,
        is_fav: false,
        category: 'Müzik'
      };
    } catch (e) {
      return null;
    }
  }
  const found = (allMusic || []).find(f => f.path === s);
  if (found) {
    return Object.assign({}, found, { raw_playlist_entry: s });
  }
  return null;
}

function _computePlaylistMetaSummary(plId) {
  const tracks = getTracksForPlaylist(plId, '');
  const cnt = tracks.length;
  let totalSec = 0;
  tracks.forEach(t => {
    const d = Number(t.duration || 0);
    if (d > 0) totalSec += d;
  });
  const unit = _t('pl.tracks_unit');
  const durStr = _formatTotalDurationShort(totalSec);
  return durStr ? `${cnt} ${unit} • ${durStr}` : `${cnt} ${unit}`;
}

function startInlinePlaylistRename(plName, itemEl) {
  if (!itemEl || !plName) return;
  const titleSpan = itemEl.querySelector('.pl-item-title');
  if (!titleSpan) return;
  const inp = document.createElement('input');
  inp.type = 'text';
  inp.className = 'pl-inline-rename-input';
  inp.value = plName;
  titleSpan.replaceWith(inp);
  inp.focus();
  inp.select();

  let done = false;
  const finish = (commit) => {
    if (done) return;
    done = true;
    const nextName = inp.value.trim();
    if (commit && nextName && nextName !== plName && window.pywebview && window.pywebview.api && window.pywebview.api.rename_playlist) {
      window.pywebview.api.rename_playlist(plName, nextName).then(res => {
        if (res && res.success) {
          state.playlists = res.playlists || state.playlists;
          if (state.currentMusicPlaylistId === plName) state.currentMusicPlaylistId = nextName;
          if (state.activePlayingPlaylistId === plName) state.activePlayingPlaylistId = nextName;
          renderMusicPlaylistsSidebar();
          renderMusicTracks();
          showToast(`✏️ '${nextName}'`);
        } else {
          renderMusicPlaylistsSidebar();
          showToast('⚠️ Liste adı değiştirilemedi (aynı isimde başka liste olabilir).');
        }
      });
    } else {
      renderMusicPlaylistsSidebar();
    }
  };
  inp.addEventListener('click', (e) => e.stopPropagation());
  inp.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
  });
  inp.addEventListener('blur', () => finish(true));
}

function renderMusicPlaylistsSidebar() {
  const container = document.getElementById('music-playlists-list');
  if (!container) return;
  const isRecsTab = state.musicActiveSubTab === 'recs';
  const isYtTab = state.musicActiveSubTab === 'ytmusic';
  const allMeta = _computePlaylistMetaSummary('__all__');
  const favMeta = _computePlaylistMetaSummary('__fav__');

  container.innerHTML = `
    <div class="pl-sidebar-item ${!isRecsTab && !isYtTab && state.currentMusicPlaylistId === '__all__' ? 'active' : ''}" data-pl="__all__">
      <div class="pl-sidebar-meta-col">
        <span class="pl-item-title">${escapeHtml(_t('music.all_music'))}</span>
        <span class="pl-sidebar-meta-sub">${escapeHtml(allMeta)}</span>
      </div>
    </div>
    <div class="pl-sidebar-item ${!isRecsTab && !isYtTab && state.currentMusicPlaylistId === '__fav__' ? 'active' : ''}" data-pl="__fav__">
      <div class="pl-sidebar-meta-col">
        <span class="pl-item-title">${escapeHtml(_t('music.favorites'))}</span>
        <span class="pl-sidebar-meta-sub">${escapeHtml(favMeta)}</span>
      </div>
    </div>
  `;

  Object.keys(state.playlists || {}).forEach(plName => {
    const item = document.createElement('div');
    const plMeta = _computePlaylistMetaSummary(plName);
    item.className = `pl-sidebar-item ${!isRecsTab && !isYtTab && state.currentMusicPlaylistId === plName ? 'active' : ''}`;
    item.dataset.pl = plName;
    item.innerHTML = `
      <div class="pl-sidebar-meta-col">
        <span class="pl-item-title" data-i18n-skip="1">📋 ${escapeHtml(plName)}</span>
        <span class="pl-sidebar-meta-sub">${escapeHtml(plMeta)}</span>
      </div>
      <div class="pl-sidebar-actions">
        <button class="pl-rename-btn" title="${escapeAttr(_t('pl.rename'))}">✏️</button>
        <button class="pl-del-btn" title="${escapeAttr(_t('lib.delete'))}">✕</button>
      </div>
    `;
    const btnRename = item.querySelector('.pl-rename-btn');
    if (btnRename) {
      btnRename.onclick = (e) => {
        e.stopPropagation();
        startInlinePlaylistRename(plName, item);
      };
    }
    const btnDel = item.querySelector('.pl-del-btn');
    if (btnDel) {
      btnDel.onclick = (e) => {
        e.stopPropagation();
        deleteCustomPlaylist(plName);
      };
    }
    container.appendChild(item);
  });

  container.querySelectorAll('.pl-sidebar-item').forEach(el => {
    el.onclick = () => {
      container.querySelectorAll('.pl-sidebar-item').forEach(e => e.classList.remove('active'));
      el.classList.add('active');
      state.currentMusicPlaylistId = el.dataset.pl;
      state.selectedMusicPaths.clear();
      state.lastSelectedMusicIdx = -1;
      updateMusicBatchBar();
      if (state.currentMusicPlaylistId === '__recs__') {
        window.switchMusicSubTab('recs');
      } else if (state.currentMusicPlaylistId === '__ytmusic__') {
        window.switchMusicSubTab('ytmusic');
      } else {
        window.switchMusicSubTab('library');
        renderMusicTracks();
      }
    };
  });
}

const inputNewPlName = document.getElementById('input-new-pl-name');
if (inputNewPlName) {
  inputNewPlName.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      document.getElementById('btn-create-pl').click();
    }
  });
}

document.getElementById('btn-create-pl').onclick = () => {
  const inp = document.getElementById('input-new-pl-name');
  const name = inp.value.trim();
  if (name) {
    window.pywebview.api.create_playlist(name).then(ok => {
      if (ok) {
        inp.value = '';
        if (!state.playlists) state.playlists = {};
        state.playlists[name] = [];
        loadMusicHub();
        showToast(`📋 '${name}' çalma listesi oluşturuldu.`);
      }
    });
  }
};

state.activePlayingPlaylistId = null;
state.displayedMusicTracks = [];

function getTracksForPlaylist(plId, searchQuery = '') {
  const allMusic = (state.libraryFiles || []).filter(f => f.type === 'audio' || f.category === 'Müzik' || f.series === 'Müzik');
  let tracks = [];
  if (plId === '__fav__') {
    tracks = allMusic.filter(f => f.is_fav);
  } else if (plId && plId !== '__all__' && plId !== '__recs__' && state.playlists && Array.isArray(state.playlists[plId])) {
    const plEntries = state.playlists[plId];
    tracks = plEntries.map(entry => _parsePlaylistTrackItem(entry, allMusic)).filter(Boolean);
  } else {
    tracks = allMusic;
  }
  const q = (searchQuery || '').trim().toLowerCase();
  if (q) {
    tracks = tracks.filter(t => (t.name || '').toLowerCase().includes(q) || (t.series && t.series.toLowerCase().includes(q)));
  }
  return tracks;
}

function getPlaylistDisplayName(plId) {
  if (plId === '__fav__') return _t('music.favorites');
  if (plId === '__recs__') return _t('music.subtab_recs');
  if (plId && plId !== '__all__') return '📋 ' + plId;
  return _t('music.all_music');
}

function isCustomPlaylistId(plId) {
  return Boolean(plId && !['__all__', '__recs__', '__ytmusic__'].includes(String(plId)));
}

function isAutoplayActiveForCurrentContext() {
  return Boolean(state.autoplayEnabled) && state.playbackContext !== 'playlist';
}

function syncAutoplayToggleUI() {
  const enabled = Boolean(state.autoplayEnabled);
  const inPlaylist = state.playbackContext === 'playlist';
  const tip = inPlaylist
    ? _t('radio.disabled_in_playlist')
    : (enabled ? _t('radio.toggle_on') : _t('radio.toggle_off'));

  const btnBar = document.getElementById('btn-autoplay-toggle');
  if (btnBar) {
    btnBar.classList.toggle('active', enabled && !inPlaylist);
    btnBar.classList.toggle('context-disabled', inPlaylist);
    btnBar.title = tip;
    btnBar.setAttribute('data-tooltip', tip);
  }
  const btnRecs = document.getElementById('btn-toggle-autoplay-recs');
  if (btnRecs) {
    btnRecs.classList.toggle('active', enabled && !inPlaylist);
    btnRecs.textContent = inPlaylist
      ? `📻 ${_t('radio.disabled_in_playlist')}`
      : (enabled ? _t('music.auto_radio_on') : _t('music.auto_radio_off'));
  }
  if (typeof broadcastPlayerState === 'function') {
    broadcastPlayerState(true);
  }
}

window.toggleAutoplayEnabled = function(forceVal = null) {
  const nextVal = (typeof forceVal === 'boolean') ? forceVal : !Boolean(state.autoplayEnabled);
  state.autoplayEnabled = nextVal;
  state.autoplayRecommendations = nextVal;
  if (window.pywebview && window.pywebview.api && window.pywebview.api.save_settings) {
    window.pywebview.api.save_settings({
      autoplay_enabled: nextVal,
      autoplay_recommendations: nextVal
    });
  }
  if (!nextVal || state.playbackContext === 'playlist') {
    clearTimeout(_radioLookaheadTimer);
    state._radioPreparedTrack = null;
    if (typeof updateUpNextRadioPill === 'function') updateUpNextRadioPill(null);
  } else if (state.currentTrack && (state.currentTrack.type === 'audio' || state.currentTrack.category === 'Müzik')) {
    if (typeof triggerRadioLookahead === 'function') triggerRadioLookahead(state.currentTrack, false);
  }
  syncAutoplayToggleUI();
  showToast(nextVal ? _t('radio.toast_on') : _t('radio.toast_off'));
};

function _playResolvedTrackItem(tr, plId, fallbackTracks, idx) {
  if (!tr) return;
  const effPlId = plId || state.currentMusicPlaylistId || '__all__';
  const ctx = isCustomPlaylistId(effPlId) ? 'playlist' : 'library';
  state.activePlayingPlaylistId = effPlId;
  state.playbackContext = ctx;
  syncAutoplayToggleUI();
  if (tr.is_stream && tr.source_url && !String(tr.url || '').includes('/yt_stream')) {
    window.streamMediaDirect(tr.source_url, 'audio', {
      title: tr.name,
      channel: tr.channel || tr.series || '',
      thumbnail: tr.thumb_url || '',
      playbackContext: ctx,
      playlistId: effPlId
    });
    return;
  }
  const fullPlTracks = getTracksForPlaylist(effPlId, '');
  state.musicPlaylist = fullPlTracks.length > 0 ? fullPlTracks : (fallbackTracks || [tr]).slice();
  const realIdx = state.musicPlaylist.findIndex(t => t.path === tr.path);
  state.musicIndex = realIdx !== -1 ? realIdx : (typeof idx === 'number' ? idx : 0);
  playMediaItem(tr);
}

function updateMusicBatchBar() {
  const bar = document.getElementById('music-batch-bar');
  const cntEl = document.getElementById('music-batch-count');
  const btnRem = document.getElementById('btn-batch-remove-pl');
  if (!bar) return;
  const count = state.selectedMusicPaths ? state.selectedMusicPaths.size : 0;
  if (count <= 0) {
    bar.style.display = 'none';
    return;
  }
  bar.style.display = 'flex';
  if (cntEl) cntEl.textContent = _t('pl.batch_selected', { count });
  const isCustomPl = state.currentTab === 'tab-muzik' && state.musicActiveSubTab === 'library' && state.currentMusicPlaylistId && !['__all__', '__fav__', '__recs__', '__ytmusic__'].includes(state.currentMusicPlaylistId);
  if (btnRem) btnRem.style.display = isCustomPl ? 'inline-flex' : 'none';
}

function renderMusicTracks() {
  const container = document.getElementById('music-tracks-list');
  const titleEl = document.getElementById('current-playlist-header-title');
  if (!container || !titleEl) return;
  container.innerHTML = '';

  const isCustomPl = Boolean(state.currentMusicPlaylistId && !['__all__', '__fav__', '__recs__', '__ytmusic__'].includes(state.currentMusicPlaylistId));
  const btnBulkAdd = document.getElementById('btn-bulk-add-tracks');
  if (btnBulkAdd) btnBulkAdd.style.display = isCustomPl ? 'inline-flex' : 'none';

  if (state.currentMusicPlaylistId === '__fav__') {
    titleEl.removeAttribute('data-i18n-skip');
    titleEl.textContent = _t('music.favorites');
  } else if (state.currentMusicPlaylistId === '__recs__') {
    titleEl.removeAttribute('data-i18n-skip');
    titleEl.textContent = _t('music.recs_heading');
    const recs = state.musicRecommendations || [];
    const qRec = (state.musicSearchQuery || '').trim().toLowerCase();
    const filteredRecs = qRec ? recs.filter(r => r.title.toLowerCase().includes(qRec) || (r.channel && r.channel.toLowerCase().includes(qRec))) : recs;
    if (filteredRecs.length === 0) {
      container.innerHTML = '<p class="empty-state">Önerilen şarkılar yükleniyor veya yukarıdaki ✨ Akıllı Keşif panelinden yeni öneriler getirebilirsiniz.</p>';
      return;
    }
    filteredRecs.forEach((rec, idx) => {
      const row = document.createElement('div');
      const isPlayingRec = state.currentTrack && (state.currentTrack.video_id === rec.id || state.currentTrack.source_url === rec.url);
      row.className = `track-row ${isPlayingRec ? 'playing' : ''}`;
      row.innerHTML = `
        <span class="track-num">${idx + 1}</span>
        <div class="track-title-col">
          <strong>${escapeHtml(rec.title)}</strong>
          <small style="margin-left:8px; opacity:0.75;">👤 ${escapeHtml(rec.channel || 'YouTube')} • ${escapeHtml(rec.reason || 'Öneri')}</small>
        </div>
        <span class="track-duration">⏱️ ${escapeHtml(rec.duration_string || '')}</span>
        <div class="track-actions">
          <button class="btn-sm btn-icon" data-tooltip="İndirmeden Hemen Dinle" onclick="event.stopPropagation(); window.streamMediaDirect('${escapeJs(rec.url)}', 'audio', { title: '${escapeJs(rec.title)}', channel: '${escapeJs(rec.channel || '')}', thumbnail: '${escapeJs(rec.thumbnail || '')}' })">🎧</button>
          <button class="btn-pl-quick-add btn-rec-row-add-pl" title="${escapeAttr(_t('pl.add_to_playlist'))}">+</button>
          <button class="btn-sm btn-icon" data-tooltip="MP3 Olarak Kütüphaneye İndir" onclick="event.stopPropagation(); window.downloadRecommendedTrack('${escapeJs(rec.url)}', '${escapeJs(rec.title)}')">📥</button>
        </div>
      `;
      const btnAdd = row.querySelector('.btn-rec-row-add-pl');
      if (btnAdd) {
        btnAdd.onclick = (e) => {
          e.stopPropagation();
          window.openPlaylistQuickPopover(btnAdd, window.buildStreamPlaylistEntry(rec), rec.title);
        };
      }
      row.onclick = () => {
        window.streamMediaDirect(rec.url, 'audio', {
          title: rec.title,
          channel: rec.channel || '',
          thumbnail: rec.thumbnail || ''
        });
      };
      container.appendChild(row);
    });
    return;
  } else if (state.currentMusicPlaylistId !== '__all__') {
    titleEl.setAttribute('data-i18n-skip', '1');
    titleEl.textContent = '📋 ' + state.currentMusicPlaylistId;
  } else {
    titleEl.removeAttribute('data-i18n-skip');
    titleEl.textContent = _t('music.all_music');
  }

  const tracks = getTracksForPlaylist(state.currentMusicPlaylistId, state.musicSearchQuery || '');
  state.displayedMusicTracks = tracks;
  updateMusicBatchBar();

  if (!state.activePlayingPlaylistId || state.activePlayingPlaylistId === state.currentMusicPlaylistId) {
    state.musicPlaylist = getTracksForPlaylist(state.currentMusicPlaylistId, '');
    if (state.currentTrack) {
      const activeIdx = state.musicPlaylist.findIndex(t => t.path === state.currentTrack.path);
      if (activeIdx !== -1) state.musicIndex = activeIdx;
    }
  }

  if (tracks.length === 0) {
    container.innerHTML = `<p class="empty-state">${escapeHtml(_t('music.empty_library'))}</p>`;
    return;
  }

  let draggedIdx = -1;

  tracks.forEach((tr, idx) => {
    const row = document.createElement('div');
    const entryVal = tr.raw_playlist_entry || tr.path;
    const isSelected = state.selectedMusicPaths && state.selectedMusicPaths.has(entryVal);
    row.className = `track-row ${state.currentTrack && state.currentTrack.path === tr.path ? 'playing' : ''} ${isSelected ? 'selected' : ''}`;
    row.dataset.trackIndex = String(idx);
    row.dataset.trackPath = entryVal;
    if (isCustomPl) {
      row.draggable = true;
    }

    const durOrSize = tr.duration_string || tr.size || '';
    row.innerHTML = `
      <input type="checkbox" class="track-select-cb" ${isSelected ? 'checked' : ''} aria-label="Select track">
      ${isCustomPl ? `<span class="track-drag-handle" title="${escapeAttr(_t('pl.drag_reorder_tip'))}">⠿</span>` : ''}
      <span class="track-num">${idx + 1}</span>
      <div class="track-title-col" data-i18n-skip="1">${escapeHtml(tr.name)}</div>
      <span class="track-duration">${escapeHtml(durOrSize)}</span>
      <div class="track-actions">
        <button class="btn-sm btn-icon" data-fav-path="${escapeAttr(tr.path)}" data-tooltip="${escapeAttr(tr.is_fav ? _t('lib.fav_remove') : _t('lib.fav_add'))}" onclick="event.stopPropagation(); toggleFav('${escapeJs(tr.path)}', this)">${tr.is_fav ? '❤️' : '🤍'}</button>
        <button class="btn-pl-quick-add" data-tooltip="${escapeAttr(_t('pl.add_to_playlist'))}" title="${escapeAttr(_t('pl.add_to_playlist'))}">+</button>
        ${isCustomPl ? `<button class="btn-sm btn-icon" data-tooltip="${escapeAttr(_t('queue.remove'))}" onclick="event.stopPropagation(); removeTrackFromPl('${escapeJs(state.currentMusicPlaylistId)}', '${escapeJs(entryVal)}')">➖</button>` : ''}
        ${tr.is_video_container ? `<button class="btn-sm btn-icon" data-tooltip="${escapeAttr(_t('dl.watch_btn'))}" onclick="event.stopPropagation(); playMusicAsVideoClip('${escapeJs(tr.path)}')">🎬</button>` : ''}
        ${!tr.is_stream ? `<button class="btn-sm btn-icon" data-tooltip="${escapeAttr(_t('lib.change_cat'))}" onclick="event.stopPropagation(); promptChangeCategory('${escapeJs(tr.path)}', 'Müzik')">🏷️</button>` : ''}
        ${!tr.is_stream ? `<button class="btn-sm btn-icon" data-tooltip="${escapeAttr(_t('queue.show_folder'))}" onclick="event.stopPropagation(); openFileLocation('${escapeJs(tr.path)}')">📁</button>` : ''}
        ${!tr.is_stream ? `<button class="btn-sm btn-icon" style="color:var(--danger);" data-tooltip="${escapeAttr(_t('lib.delete_file'))}" onclick="event.stopPropagation(); deleteMediaFile('${escapeJs(tr.path)}')">🗑️</button>` : ''}
      </div>
    `;

    // Çoklu seçim checkbox
    const cb = row.querySelector('.track-select-cb');
    if (cb) {
      cb.onclick = (e) => {
        e.stopPropagation();
        if (!state.selectedTrackItemsByEntry) state.selectedTrackItemsByEntry = new Map();
        if (cb.checked) {
          state.selectedMusicPaths.add(entryVal);
          state.selectedTrackItemsByEntry.set(entryVal, tr);
        } else {
          state.selectedMusicPaths.delete(entryVal);
          state.selectedTrackItemsByEntry.delete(entryVal);
        }
        state.lastSelectedMusicIdx = idx;
        row.classList.toggle('selected', cb.checked);
        updateMusicBatchBar();
      };
    }

    // Tek tık '+' Listeye Ekle Popover
    const btnQuickAdd = row.querySelector('.btn-pl-quick-add');
    if (btnQuickAdd) {
      btnQuickAdd.onclick = (e) => {
        e.stopPropagation();
        window.openPlaylistQuickPopover(btnQuickAdd, entryVal, tr.name);
      };
    }

    // Sağ tık menüsü
    row.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      window.openTrackContextMenu(e.clientX, e.clientY, tr, entryVal, idx, tracks);
    });

    // Sürükle-bırak sıralama (özel çalma listelerinde)
    if (isCustomPl) {
      row.addEventListener('dragstart', (e) => {
        draggedIdx = idx;
        row.classList.add('dragging');
        try {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(idx));
        } catch (err) {}
      });
      row.addEventListener('dragend', () => {
        draggedIdx = -1;
        row.classList.remove('dragging');
        container.querySelectorAll('.track-row').forEach(r => r.classList.remove('drag-over-top', 'drag-over-bottom'));
      });
      row.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (draggedIdx < 0 || draggedIdx === idx) return;
        const rect = row.getBoundingClientRect();
        const isTop = (e.clientY - rect.top) < rect.height / 2;
        row.classList.toggle('drag-over-top', isTop);
        row.classList.toggle('drag-over-bottom', !isTop);
      });
      row.addEventListener('dragleave', () => {
        row.classList.remove('drag-over-top', 'drag-over-bottom');
      });
      row.addEventListener('drop', (e) => {
        e.preventDefault();
        row.classList.remove('drag-over-top', 'drag-over-bottom');
        let fromIdx = draggedIdx;
        if (fromIdx < 0) {
          try { fromIdx = parseInt(e.dataTransfer.getData('text/plain'), 10); } catch (err) {}
        }
        if (isNaN(fromIdx) || fromIdx < 0 || fromIdx === idx || fromIdx >= tracks.length) return;
        const rect = row.getBoundingClientRect();
        const isTop = (e.clientY - rect.top) < rect.height / 2;
        let toIdx = isTop ? idx : idx + 1;
        const ordered = tracks.map(t => t.raw_playlist_entry || t.path);
        const [moved] = ordered.splice(fromIdx, 1);
        if (fromIdx < toIdx) toIdx--;
        ordered.splice(Math.max(0, Math.min(ordered.length, toIdx)), 0, moved);
        const plName = state.currentMusicPlaylistId;
        state.playlists[plName] = ordered;
        renderMusicTracks();
        if (window.pywebview && window.pywebview.api && window.pywebview.api.reorder_playlist_tracks) {
          window.pywebview.api.reorder_playlist_tracks(plName, ordered);
        }
      });
    }

    // Satır tıklama: Ctrl/Shift çoklu seçim veya doğrudan oynatma
    row.onclick = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (!state.selectedTrackItemsByEntry) state.selectedTrackItemsByEntry = new Map();
        if (state.selectedMusicPaths.has(entryVal)) {
          state.selectedMusicPaths.delete(entryVal);
          state.selectedTrackItemsByEntry.delete(entryVal);
        } else {
          state.selectedMusicPaths.add(entryVal);
          state.selectedTrackItemsByEntry.set(entryVal, tr);
        }
        state.lastSelectedMusicIdx = idx;
        renderMusicTracks();
        return;
      }
      if (e.shiftKey && state.lastSelectedMusicIdx >= 0) {
        if (!state.selectedTrackItemsByEntry) state.selectedTrackItemsByEntry = new Map();
        const lo = Math.min(state.lastSelectedMusicIdx, idx);
        const hi = Math.max(state.lastSelectedMusicIdx, idx);
        for (let i = lo; i <= hi; i++) {
          const ev = tracks[i].raw_playlist_entry || tracks[i].path;
          state.selectedMusicPaths.add(ev);
          state.selectedTrackItemsByEntry.set(ev, tracks[i]);
        }
        renderMusicTracks();
        return;
      }
      _playResolvedTrackItem(tr, state.currentMusicPlaylistId || '__all__', tracks, idx);
    };
    container.appendChild(row);
  });
}

// ==================== TEK TIK '+' POPOVER, SAĞ TIK MENÜSÜ & TOPLU SEÇİM ====================
let _plPopoverTargetEntries = [];

window.closePlaylistQuickPopover = function() {
  const pop = document.getElementById('playlist-quick-popover');
  if (pop) pop.style.display = 'none';
  _plPopoverTargetEntries = [];
};

function _renderPlaylistPopoverBody() {
  const listEl = document.getElementById('pl-pop-list');
  if (!listEl) return;
  listEl.innerHTML = '';
  const plNames = Object.keys(state.playlists || {});
  if (plNames.length === 0) {
    listEl.innerHTML = `<div class="pl-pop-empty">${escapeHtml(_t('pl.empty_pop'))}</div>`;
    return;
  }
  const isBatch = _plPopoverTargetEntries.length > 1;
  const singleKey = _plPopoverTargetEntries.length === 1 ? _playlistEntryKey(_plPopoverTargetEntries[0]) : '';

  plNames.forEach(plName => {
    const plItems = Array.isArray(state.playlists[plName]) ? state.playlists[plName] : [];
    const plKeys = new Set(plItems.map(_playlistEntryKey));
    const isChecked = isBatch
      ? _plPopoverTargetEntries.every(en => plKeys.has(_playlistEntryKey(en)))
      : (singleKey && plKeys.has(singleKey));

    const label = document.createElement('label');
    label.className = 'pl-pop-row';
    label.innerHTML = `
      <input type="checkbox" ${isChecked ? 'checked' : ''}>
      <span class="pl-pop-row-name" data-i18n-skip="1">📋 ${escapeHtml(plName)}</span>
      <span class="pl-pop-row-cnt">${plItems.length}</span>
    `;
    const chk = label.querySelector('input');
    chk.onchange = () => {
      if (!window.pywebview || !window.pywebview.api) return;
      if (isBatch) {
        const addFn = window.pywebview.api.add_tracks_to_playlist || window.pywebview.api.batch_add_to_playlist;
        const apiCall = chk.checked
          ? addFn.call(window.pywebview.api, plName, _plPopoverTargetEntries)
          : window.pywebview.api.batch_remove_from_playlist(plName, _plPopoverTargetEntries);
        apiCall.then(res => {
          if (res && res.playlists) state.playlists = res.playlists;
          _renderPlaylistPopoverBody();
          renderMusicPlaylistsSidebar();
          if (state.currentTab === 'tab-muzik') renderMusicTracks();
          showToast(chk.checked ? `➕ '${plName}' (${res.added || 0})` : `➖ '${plName}' (${res.removed || 0})`);
        });
      } else {
        const targetEntry = _plPopoverTargetEntries[0];
        window.pywebview.api.toggle_track_in_playlist(plName, targetEntry).then(res => {
          if (res && res.playlists) state.playlists = res.playlists;
          _renderPlaylistPopoverBody();
          renderMusicPlaylistsSidebar();
          if (state.currentTab === 'tab-muzik') renderMusicTracks();
          showToast(res && res.in_playlist ? `➕ '${plName}' listesine eklendi.` : `➖ '${plName}' listesinden çıkarıldı.`);
        });
      }
    };
    listEl.appendChild(label);
  });
}

window.openPlaylistQuickPopover = function(anchorEl, entryOrEntries, displayTitle = '') {
  const pop = document.getElementById('playlist-quick-popover');
  const titleEl = document.getElementById('pl-pop-track-title');
  const inpNew = document.getElementById('input-popover-new-pl');
  if (!pop) return;
  window.closeTrackContextMenu();

  _plPopoverTargetEntries = Array.isArray(entryOrEntries)
    ? entryOrEntries.filter(Boolean)
    : (entryOrEntries ? [entryOrEntries] : []);
  if (_plPopoverTargetEntries.length === 0) {
    showToast('ℹ️ Önce bir parça seçin.');
    return;
  }

  if (titleEl) {
    titleEl.textContent = displayTitle || _t('pl.add_to_playlist');
  }
  if (inpNew) inpNew.value = '';
  _renderPlaylistPopoverBody();

  pop.style.display = 'block';
  const rect = anchorEl && anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : { left: 240, top: 240, bottom: 266, right: 266 };
  const popW = pop.offsetWidth || 268;
  const popH = pop.offsetHeight || 240;
  let left = rect.right - popW;
  if (left < 12) left = Math.min(window.innerWidth - popW - 12, rect.left);
  left = Math.max(12, Math.min(window.innerWidth - popW - 12, left));
  let top = rect.bottom + 6;
  if (top + popH > window.innerHeight - 12) {
    top = Math.max(12, rect.top - popH - 6);
  }
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;
};

let _ctxTrackPayload = null;
window.closeTrackContextMenu = function() {
  const menu = document.getElementById('track-context-menu');
  if (menu) menu.style.display = 'none';
  _ctxTrackPayload = null;
};

window.openTrackContextMenu = function(x, y, tr, entryVal, idx, tracksList) {
  const menu = document.getElementById('track-context-menu');
  if (!menu) return;
  window.closePlaylistQuickPopover();
  _ctxTrackPayload = { tr, entryVal, idx, tracksList };
  const btnRem = document.getElementById('tcm-remove-playlist');
  const isCustomPl = Boolean(state.currentMusicPlaylistId && !['__all__', '__fav__', '__recs__', '__ytmusic__'].includes(state.currentMusicPlaylistId));
  if (btnRem) btnRem.style.display = isCustomPl ? 'flex' : 'none';

  menu.style.display = 'flex';
  const mW = menu.offsetWidth || 210;
  const mH = menu.offsetHeight || 190;
  const left = Math.max(8, Math.min(window.innerWidth - mW - 8, x));
  const top = Math.max(8, Math.min(window.innerHeight - mH - 8, y));
  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;
};

(function initPlaylistPopoverAndContextMenu() {
  const btnClosePop = document.getElementById('btn-close-pl-popover');
  if (btnClosePop) btnClosePop.onclick = () => window.closePlaylistQuickPopover();

  const inpPopNew = document.getElementById('input-popover-new-pl');
  const btnPopCreate = document.getElementById('btn-popover-create-pl');
  const createAndAddFromPopover = () => {
    if (!inpPopNew || !window.pywebview || !window.pywebview.api) return;
    const newName = inpPopNew.value.trim();
    if (!newName) return;
    window.pywebview.api.create_playlist(newName).then(ok => {
      if (!ok) {
        showToast('⚠️ Bu isimde bir liste zaten var.');
        return;
      }
      inpPopNew.value = '';
      if (!state.playlists) state.playlists = {};
      state.playlists[newName] = [];
      const entries = _plPopoverTargetEntries.slice();
      if (entries.length > 0) {
        const addFn = window.pywebview.api.add_tracks_to_playlist || window.pywebview.api.batch_add_to_playlist;
        addFn.call(window.pywebview.api, newName, entries).then(res => {
          if (res && res.playlists) state.playlists = res.playlists;
          _renderPlaylistPopoverBody();
          renderMusicPlaylistsSidebar();
          if (state.currentTab === 'tab-muzik') renderMusicTracks();
          showToast(`📋 '${newName}' oluşturuldu ve eklendi!`);
        });
      } else {
        _renderPlaylistPopoverBody();
        renderMusicPlaylistsSidebar();
      }
    });
  };
  if (btnPopCreate) btnPopCreate.onclick = createAndAddFromPopover;
  if (inpPopNew) {
    inpPopNew.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); createAndAddFromPopover(); }
      else if (e.key === 'Escape') { e.preventDefault(); window.closePlaylistQuickPopover(); }
    });
  }

  // Alt oynatıcı çubuğu '+' butonu
  const btnNpAddPl = document.getElementById('btn-np-add-playlist');
  if (btnNpAddPl) {
    btnNpAddPl.onclick = (e) => {
      e.stopPropagation();
      if (!state.currentTrack) {
        showToast('ℹ️ Önce bir parça oynatın.');
        return;
      }
      const entry = window.buildStreamPlaylistEntry(state.currentTrack);
      window.openPlaylistQuickPopover(btnNpAddPl, entry, state.currentTrack.name || _t('pl.add_to_playlist'));
    };
  }

  // Toplu seçim çubuğu butonları
  const btnBatchAdd = document.getElementById('btn-batch-add-pl');
  if (btnBatchAdd) {
    btnBatchAdd.onclick = (e) => {
      e.stopPropagation();
      const sel = Array.from(state.selectedMusicPaths || []);
      if (sel.length === 0) return;
      window.openPlaylistQuickPopover(btnBatchAdd, sel, _t('pl.batch_selected', { count: sel.length }));
    };
  }
  const btnBatchRem = document.getElementById('btn-batch-remove-pl');
  if (btnBatchRem) {
    btnBatchRem.onclick = () => {
      const plName = state.currentMusicPlaylistId;
      const sel = Array.from(state.selectedMusicPaths || []);
      if (!plName || sel.length === 0 || !window.pywebview || !window.pywebview.api) return;
      window.pywebview.api.batch_remove_from_playlist(plName, sel).then(res => {
        if (res && res.playlists) state.playlists = res.playlists;
        state.selectedMusicPaths.clear();
        if (state.selectedTrackItemsByEntry) state.selectedTrackItemsByEntry.clear();
        state.lastSelectedMusicIdx = -1;
        renderMusicPlaylistsSidebar();
        renderMusicTracks();
        updateMusicBatchBar();
        showToast(`➖ ${res.removed || sel.length} parça '${plName}' listesinden çıkarıldı.`);
      });
    };
  }
  const btnBatchQueue = document.getElementById('btn-batch-add-queue');
  if (btnBatchQueue) {
    btnBatchQueue.onclick = () => {
      const sel = Array.from(state.selectedMusicPaths || []);
      if (sel.length === 0) return;
      const allMusic = (state.libraryFiles || []).filter(f => f.type === 'audio' || f.category === 'Müzik' || f.series === 'Müzik');
      let addedQ = 0;
      sel.forEach(entry => {
        let obj = state.selectedTrackItemsByEntry ? state.selectedTrackItemsByEntry.get(entry) : null;
        if (!obj) obj = _parsePlaylistTrackItem(entry, allMusic);
        if (obj) {
          state.upNextQueue.push(obj);
          addedQ++;
        }
      });
      state.selectedMusicPaths.clear();
      if (state.selectedTrackItemsByEntry) state.selectedTrackItemsByEntry.clear();
      state.lastSelectedMusicIdx = -1;
      updateMusicBatchBar();
      if (state.currentTab === 'tab-muzik') {
        if (state.musicActiveSubTab === 'ytmusic') renderYouTubeMusicFeed(state.ytMusicEntries || []);
        else renderMusicTracks();
      } else if (state.currentTab === 'tab-kutuphane') {
        renderLibrary();
      }
      showToast(_t('pl.bulk_queued_toast', { count: addedQ }));
    };
  }
  const btnBatchClear = document.getElementById('btn-batch-clear');
  if (btnBatchClear) {
    btnBatchClear.onclick = () => {
      state.selectedMusicPaths.clear();
      if (state.selectedTrackItemsByEntry) state.selectedTrackItemsByEntry.clear();
      state.lastSelectedMusicIdx = -1;
      updateMusicBatchBar();
      if (state.currentTab === 'tab-muzik') {
        if (state.musicActiveSubTab === 'ytmusic') renderYouTubeMusicFeed(state.ytMusicEntries || []);
        else renderMusicTracks();
      } else if (state.currentTab === 'tab-kutuphane') {
        renderLibrary();
      }
    };
  }

  // ==================== v5.2.0 TOPLU ŞARKI EKLEME MODALI ====================
  let _bulkAddTargetPl = '';
  let _bulkAddSelected = new Set();
  let _bulkAddCandidates = [];

  function _updateBulkConfirmBtn() {
    const btnOk = document.getElementById('btn-bulk-add-confirm');
    if (!btnOk) return;
    const n = _bulkAddSelected.size;
    btnOk.disabled = n === 0;
    btnOk.textContent = _t('pl.bulk_confirm', { count: n });
  }

  function _renderBulkAddRows(queryStr = '') {
    const listEl = document.getElementById('bulk-add-tracks-list');
    if (!listEl) return;
    listEl.innerHTML = '';
    const q = (queryStr || '').trim().toLowerCase();
    const plEntries = (state.playlists && Array.isArray(state.playlists[_bulkAddTargetPl])) ? state.playlists[_bulkAddTargetPl] : [];
    const existingKeys = new Set(plEntries.map(_playlistEntryKey));

    const visible = _bulkAddCandidates.filter(c => {
      if (!q) return true;
      return (c.title || '').toLowerCase().includes(q) || (c.artist || '').toLowerCase().includes(q);
    });

    if (visible.length === 0) {
      listEl.innerHTML = `<div class="empty-state" style="padding:20px; text-align:center;">${escapeHtml(_t('pl.bulk_empty'))}</div>`;
      _updateBulkConfirmBtn();
      return;
    }

    visible.forEach(c => {
      const k = _playlistEntryKey(c.entry);
      const inPl = existingKeys.has(k);
      const checked = inPl || _bulkAddSelected.has(c.entry);
      const row = document.createElement('label');
      row.className = `bulk-add-row${inPl ? ' in-pl' : ''}`;
      row.innerHTML = `
        <input type="checkbox" ${checked ? 'checked' : ''} ${inPl ? 'disabled' : ''}>
        <div class="bulk-add-info">
          <span class="bulk-add-title" data-i18n-skip="1">${escapeHtml(c.title)}</span>
          <span class="bulk-add-meta" data-i18n-skip="1">${escapeHtml(c.artist || c.sourceLabel || '')}</span>
        </div>
        ${inPl ? `<span class="bulk-add-badge">${escapeHtml(_t('pl.in_playlist_badge'))}</span>` : ''}
        ${c.duration_string ? `<span class="bulk-add-dur">${escapeHtml(c.duration_string)}</span>` : ''}
      `;
      const chk = row.querySelector('input');
      if (chk && !inPl) {
        chk.onchange = () => {
          if (chk.checked) _bulkAddSelected.add(c.entry);
          else _bulkAddSelected.delete(c.entry);
          _updateBulkConfirmBtn();
        };
      }
      listEl.appendChild(row);
    });
    _updateBulkConfirmBtn();
  }

  window.openBulkAddTracksModal = function(plName) {
    if (!plName || !isCustomPlaylistId(plName) || plName === '__fav__') return;
    _bulkAddTargetPl = plName;
    _bulkAddSelected = new Set();
    const seenKeys = new Set();
    _bulkAddCandidates = [];

    const pushCand = (title, artist, entry, duration_string, sourceLabel) => {
      if (!entry) return;
      const k = _playlistEntryKey(entry);
      if (!k || seenKeys.has(k)) return;
      seenKeys.add(k);
      _bulkAddCandidates.push({ title: title || 'Track', artist: artist || '', entry, duration_string: duration_string || '', sourceLabel: sourceLabel || '' });
    };

    const allMusic = (state.libraryFiles || []).filter(f => f.type === 'audio' || f.category === 'Müzik' || f.series === 'Müzik');
    allMusic.forEach(f => pushCand(f.name, f.series || f.category || '', f.path, f.duration_string || '', 'Library'));
    (_ytmusicFeedEntries || []).forEach(t => pushCand(t.title, t.artist || 'YouTube Music', window.buildStreamPlaylistEntry(t), t.duration_string || '', 'YouTube Music'));
    (state.musicRecommendations || []).forEach(r => pushCand(r.title, r.channel || 'YouTube Music', window.buildStreamPlaylistEntry(r), r.duration_string || '', 'Recommended'));

    const modal = document.getElementById('modal-bulk-add-tracks');
    const plBadge = document.getElementById('bulk-add-pl-name');
    const inpSrch = document.getElementById('input-bulk-add-search');
    if (plBadge) plBadge.textContent = `📋 ${plName}`;
    if (inpSrch) inpSrch.value = '';
    _renderBulkAddRows('');
    if (modal) modal.style.display = 'flex';
  };

  window.closeBulkAddTracksModal = function() {
    const modal = document.getElementById('modal-bulk-add-tracks');
    if (modal) modal.style.display = 'none';
    _bulkAddTargetPl = '';
    _bulkAddSelected = new Set();
  };

  const btnBulkOpen = document.getElementById('btn-bulk-add-tracks');
  if (btnBulkOpen) btnBulkOpen.onclick = () => window.openBulkAddTracksModal(state.currentMusicPlaylistId);
  const btnBulkClose = document.getElementById('btn-close-bulk-add-modal');
  if (btnBulkClose) btnBulkClose.onclick = () => window.closeBulkAddTracksModal();
  const btnBulkCancel = document.getElementById('btn-bulk-add-cancel');
  if (btnBulkCancel) btnBulkCancel.onclick = () => window.closeBulkAddTracksModal();
  const inpBulkSrch = document.getElementById('input-bulk-add-search');
  if (inpBulkSrch) inpBulkSrch.oninput = (e) => _renderBulkAddRows(e.target.value);
  const btnBulkSelAll = document.getElementById('btn-bulk-select-all');
  if (btnBulkSelAll) {
    btnBulkSelAll.onclick = () => {
      const q = (inpBulkSrch ? inpBulkSrch.value : '').trim().toLowerCase();
      const plEntries = (state.playlists && Array.isArray(state.playlists[_bulkAddTargetPl])) ? state.playlists[_bulkAddTargetPl] : [];
      const existingKeys = new Set(plEntries.map(_playlistEntryKey));
      _bulkAddCandidates.forEach(c => {
        if (q && !(c.title || '').toLowerCase().includes(q) && !(c.artist || '').toLowerCase().includes(q)) return;
        if (!existingKeys.has(_playlistEntryKey(c.entry))) {
          _bulkAddSelected.add(c.entry);
        }
      });
      _renderBulkAddRows(q);
    };
  }
  const btnBulkClrAll = document.getElementById('btn-bulk-clear-all');
  if (btnBulkClrAll) {
    btnBulkClrAll.onclick = () => {
      _bulkAddSelected.clear();
      _renderBulkAddRows(inpBulkSrch ? inpBulkSrch.value : '');
    };
  }
  const btnBulkConfirm = document.getElementById('btn-bulk-add-confirm');
  if (btnBulkConfirm) {
    btnBulkConfirm.onclick = () => {
      if (!_bulkAddTargetPl || _bulkAddSelected.size === 0 || !window.pywebview || !window.pywebview.api) return;
      const entries = Array.from(_bulkAddSelected);
      const addFn = window.pywebview.api.add_tracks_to_playlist || window.pywebview.api.batch_add_to_playlist;
      addFn.call(window.pywebview.api, _bulkAddTargetPl, entries).then(res => {
        if (res && res.playlists) state.playlists = res.playlists;
        const added = (res && typeof res.added === 'number') ? res.added : entries.length;
        const skipped = (res && typeof res.skipped === 'number') ? res.skipped : 0;
        window.closeBulkAddTracksModal();
        renderMusicPlaylistsSidebar();
        renderMusicTracks();
        showToast(_t('pl.bulk_added_toast', { added, skipped }));
      });
    };
  }

  // Ana alt oynatıcı çubuğu Otomatik Müzik (Radyo) aç/kapa anahtarı
  const btnAutoplayToggle = document.getElementById('btn-autoplay-toggle');
  if (btnAutoplayToggle) {
    btnAutoplayToggle.onclick = (e) => {
      e.stopPropagation();
      window.toggleAutoplayEnabled();
    };
  }

  // Sağ tık menüsü aksiyonları
  const menu = document.getElementById('track-context-menu');
  if (menu) {
    menu.querySelectorAll('.tcm-item').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const act = btn.dataset.action;
        const payload = _ctxTrackPayload;
        window.closeTrackContextMenu();
        if (!payload || !payload.tr) return;
        if (act === 'play-now') {
          _playResolvedTrackItem(payload.tr, state.currentMusicPlaylistId || '__all__', payload.tracksList, payload.idx);
        } else if (act === 'play-next') {
          state.upNextQueue.unshift(payload.tr);
          showToast(`⏭ Sıradaki: ${payload.tr.name}`);
        } else if (act === 'add-queue') {
          state.upNextQueue.push(payload.tr);
          showToast(`➕ Kuyruğa eklendi: ${payload.tr.name}`);
        } else if (act === 'add-playlist') {
          const fakeAnchor = { getBoundingClientRect: () => ({ left: e.clientX, top: e.clientY, right: e.clientX, bottom: e.clientY }) };
          window.openPlaylistQuickPopover(fakeAnchor, payload.entryVal, payload.tr.name);
        } else if (act === 'remove-playlist') {
          removeTrackFromPl(state.currentMusicPlaylistId, payload.entryVal);
        }
      };
    });
  }

  document.addEventListener('click', (e) => {
    const pop = document.getElementById('playlist-quick-popover');
    if (pop && pop.style.display !== 'none' && !pop.contains(e.target) && !e.target.closest('.btn-pl-quick-add, .np-pl-add-btn, #btn-batch-add-pl')) {
      window.closePlaylistQuickPopover();
    }
    const cm = document.getElementById('track-context-menu');
    if (cm && cm.style.display !== 'none' && !cm.contains(e.target)) {
      window.closeTrackContextMenu();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closePlaylistQuickPopover();
      window.closeTrackContextMenu();
    }
  });
})();

document.getElementById('btn-play-all-music').onclick = () => {
  if (state.currentMusicPlaylistId === '__recs__' && state.musicRecommendations && state.musicRecommendations.length > 0) {
    playRecommendedQueue(0);
    return;
  }
  const tracks = getTracksForPlaylist(state.currentMusicPlaylistId || '__all__', '');
  if (tracks.length > 0) {
    const plId = state.currentMusicPlaylistId || '__all__';
    _playResolvedTrackItem(tracks[0], plId, tracks, 0);
    showToast(`▶️ ${getPlaylistDisplayName(plId)} oynatılıyor`);
  }
};

document.getElementById('btn-shuffle-all-music').onclick = () => {
  if (state.currentMusicPlaylistId === '__recs__' && state.musicRecommendations && state.musicRecommendations.length > 0) {
    const rnd = Math.floor(Math.random() * state.musicRecommendations.length);
    playRecommendedQueue(rnd);
    return;
  }
  const tracks = getTracksForPlaylist(state.currentMusicPlaylistId || '__all__', '');
  if (tracks.length > 0) {
    const plId = state.currentMusicPlaylistId || '__all__';
    const rIdx = Math.floor(Math.random() * tracks.length);
    _playResolvedTrackItem(tracks[rIdx], plId, tracks, rIdx);
    showToast(`🔀 ${getPlaylistDisplayName(plId)} karışık çalınıyor`);
  }
};

// ---------------- 8. MEDYA OYNATMA ÇEKİRDEĞİ ----------------
window._playSessionId = window._playSessionId || 0;
window._playAbortCtrl = null;
window._videoPlayWatchdog = null;
window._videoPlayWatchdogStage2 = null;
window._audioPlayWatchdog = null;
window._currentHlsInstance = window._currentHlsInstance || null;
window._currentAudioHlsInstance = window._currentAudioHlsInstance || null;
window._streamRequestSeq = window._streamRequestSeq || 0;
window._streamFallbackState = { key: '', triedIds: [] };
let _kbSeekTimer = null;
let _kbSeekTargetTime = null;

function isAv1CodecString(vc) {
  const s = String(vc || '').trim().toLowerCase();
  return s.startsWith('av01') || s.includes('av01') || s === 'av1';
}

function isAvc1CodecString(vc) {
  const s = String(vc || '').trim().toLowerCase();
  return s.startsWith('avc1') || s.startsWith('h264') || s.includes('avc1');
}

function clearVideoBlackScreenWatchdog() {
  if (window._videoPlayWatchdog) {
    clearTimeout(window._videoPlayWatchdog);
    window._videoPlayWatchdog = null;
  }
  if (window._videoPlayWatchdogStage2) {
    clearTimeout(window._videoPlayWatchdogStage2);
    window._videoPlayWatchdogStage2 = null;
  }
}

function pickNextCompatibleQuality(track, triedIds = []) {
  if (!track || !Array.isArray(track.qualities) || track.qualities.length <= 1) return null;
  const triedSet = new Set((triedIds || []).map(x => String(x)));
  if (track.active_quality) triedSet.add(String(track.active_quality));
  const candidates = track.qualities.filter(q => q && q.id && !triedSet.has(String(q.id)) && String(q.id) !== 'auto');
  if (candidates.length === 0) return null;

  const scoreCandidate = (q) => {
    const notAv1 = isAv1CodecString(q.vcodec) ? 0 : 1;
    const isAvc = isAvc1CodecString(q.vcodec) ? 1 : 0;
    const isMuxed = (q.has_audio === true || q.needs_audio === false) ? 1 : 0;
    const compatTier = (isAvc && isMuxed) ? 3 : ((isAvc || isMuxed) ? 2 : (notAv1 ? 1 : 0));
    const h = Number(q.height) || parseInt(String(q.id || '').replace(/\D+/g, ''), 10) || 0;
    return notAv1 * 100000 + compatTier * 10000 + h;
  };
  candidates.sort((a, b) => scoreCandidate(b) - scoreCandidate(a));
  return candidates[0];
}

function scheduleAfterSurfaceLayout(sessionId, cb) {
  if (document.hidden) {
    setTimeout(() => {
      if (sessionId === window._playSessionId) cb();
    }, 32);
    return;
  }
  requestAnimationFrame(() => {
    if (sessionId !== window._playSessionId) return;
    requestAnimationFrame(() => {
      if (sessionId !== window._playSessionId) return;
      cb();
    });
  });
}

function resetVideoPlayerHard() {
  if (window._playAbortCtrl) {
    try { window._playAbortCtrl.abort(); } catch (e) {}
    window._playAbortCtrl = null;
  }
  clearVideoBlackScreenWatchdog();
  if (window._audioPlayWatchdog) {
    clearTimeout(window._audioPlayWatchdog);
    window._audioPlayWatchdog = null;
  }
  if (window._audioStallWatchdog) {
    clearTimeout(window._audioStallWatchdog);
    window._audioStallWatchdog = null;
  }
  if (window._dualAudioWatchdogInterval) {
    clearInterval(window._dualAudioWatchdogInterval);
    window._dualAudioWatchdogInterval = null;
  }
  if (window._dualAudioReadyTimer) {
    clearTimeout(window._dualAudioReadyTimer);
    window._dualAudioReadyTimer = null;
  }
  if (_kbSeekTimer) {
    clearTimeout(_kbSeekTimer);
    _kbSeekTimer = null;
  }
  _kbSeekTargetTime = null;
  state.isUserSeeking = false;
  if (window._currentHlsInstance) {
    try { window._currentHlsInstance.destroy(); } catch (e) {}
    window._currentHlsInstance = null;
  }
  if (window._currentAudioHlsInstance) {
    try { window._currentAudioHlsInstance.destroy(); } catch (e) {}
    window._currentAudioHlsInstance = null;
  }
  if (videoEl) {
    videoEl.onerror = null;
    try { videoEl.pause(); } catch (e) {}
  }
  if (audioEl) {
    audioEl.onerror = null;
    try { audioEl.pause(); } catch (e) {}
  }
}
window.resetVideoPlayerHard = resetVideoPlayerHard;

window.playMusicAsVideoClip = function(path) {
  const item = state.libraryFiles.find(f => f.path === path);
  if (!item) return;
  const startSec = (state.currentTrack && state.currentTrack.path === path && !audioEl.paused) ? (audioEl.currentTime || 0) : 0;
  const videoItem = Object.assign({}, item, { type: 'video' });
  playMediaItem(videoItem, startSec);
};

function hideCinemaLoadingOverlay() {
  const ov = document.getElementById('cinema-loading-overlay');
  if (ov) ov.style.display = 'none';
}

function showCinemaLoadingOverlay(titleText = '', subText = '') {
  const ov = document.getElementById('cinema-loading-overlay');
  if (!ov) return;
  const tEl = document.getElementById('cinema-loading-title');
  const sEl = document.getElementById('cinema-loading-sub');
  if (tEl && titleText) tEl.textContent = titleText;
  if (sEl && subText) sEl.textContent = subText;
  ov.style.display = 'flex';
}

function normalizeHlsLevelQuality(width, height, urlHint = '') {
  const w = Number(width) || 0;
  const h = Number(height) || 0;
  let stdH = 0;
  if (w >= 3800 || h >= 2000) stdH = 2160;
  else if (w >= 2500 || h >= 1400) stdH = 1440;
  else if (w >= 1900 || h >= 1000) stdH = 1080;
  else if (w >= 1200 || h >= 700) stdH = 720;
  else if (w >= 800 || h >= 460) stdH = 480;
  else if (w > 0 || h > 0) stdH = (h <= 420 && w < 800) ? 360 : h;

  if (!stdH && urlHint) {
    let hintStr = Array.isArray(urlHint) ? urlHint.join(' ') : String(urlHint);
    try { hintStr = decodeURIComponent(hintStr); } catch (e) {}
    const m = hintStr.match(/(?:^|[^0-9a-z])(?:b)?(2160|1440|1080|720|480|360)p?(?:$|[^0-9])/i);
    if (m) stdH = parseInt(m[1], 10) || 0;
  }

  const labels = {
    2160: '2160p 4K Ultra HD',
    1440: '1440p 2K Quad HD',
    1080: '1080p Full HD',
    720: '720p HD',
    480: '480p SD',
    360: '360p'
  };
  return {
    height: stdH,
    id: stdH > 0 ? `${stdH}p` : '',
    label: stdH > 0 ? (labels[stdH] || `${stdH}p`) : ''
  };
}

function renderQualitySelectorMenu(item) {
  const wrap = document.getElementById('wrapper-quality-dropdown');
  const menu = document.getElementById('menu-quality-popover');
  const lbl = document.getElementById('current-quality-label');
  if (!wrap || !menu || !lbl) return;

  menu.innerHTML = '';

  const validQualities = (item && item.type === 'video' && (item.is_stream || item.is_hls) && Array.isArray(item.qualities))
    ? item.qualities.filter(q => q && q.id !== undefined && q.id !== null && q.label)
    : [];

  if (validQualities.length === 0) {
    wrap.style.display = 'none';
    menu.classList.remove('open');
    return;
  }

  const activeQ = item.active_quality || state.preferredStreamQuality || '1080p';
  const activeH = parseInt(String(activeQ).replace(/\D+/g, ''), 10);
  const activeObj = validQualities.find(q => String(q.id) === String(activeQ))
    || (!isNaN(activeH) && activeH > 0 ? validQualities.find(q => (q.height && q.height === activeH) || parseInt(String(q.id).replace(/\D+/g, ''), 10) === activeH) : null)
    || validQualities[0];
  lbl.textContent = activeObj ? activeObj.label : `${activeQ} HD`;

  validQualities.forEach(q => {
    const btn = document.createElement('button');
    btn.className = `popover-item ${String(q.id) === String(activeObj && activeObj.id) ? 'active' : ''}`;
    btn.textContent = `🎬 ${q.label}${q.fps && q.fps > 30 ? ` (${q.fps}fps)` : ''}`;
    btn.onclick = (e) => {
      e.stopPropagation();
      menu.classList.remove('open');
      window.switchStreamQuality(q.id);
    };
    menu.appendChild(btn);
  });

  if (menu.children.length === 0) {
    wrap.style.display = 'none';
    menu.classList.remove('open');
    return;
  }
  wrap.style.display = 'inline-block';
}

window.switchStreamQuality = function(qualityId, opts = null) {
  if (!state.currentTrack || (!state.currentTrack.is_stream && !state.currentTrack.is_hls) || !Array.isArray(state.currentTrack.qualities)) return;
  const chosen = state.currentTrack.qualities.find(q => String(q.id) === String(qualityId));
  if (!chosen) return;
  const silentToast = Boolean(opts && opts.silentToast);

  state.preferredStreamQuality = chosen.id;
  if (window.pywebview && window.pywebview.api && window.pywebview.api.save_settings) {
    window.pywebview.api.save_settings({ preferred_stream_quality: chosen.id });
  }

  const savedTime = videoEl ? (videoEl.currentTime || 0) : 0;
  state.currentTrack.active_quality = chosen.id;
  state.currentTrack.active_quality_label = chosen.label;
  if (chosen.vcodec) state.currentTrack.vcodec = chosen.vcodec;

  // Eğer mevcut aktif HLS oynatıcı varsa doğrudan level indeksi ile anında kesintisiz geçiş yap
  if (chosen.hlsLevelIndex !== undefined && window._currentHlsInstance) {
    const lvlIdx = Number(chosen.hlsLevelIndex);
    window._currentHlsInstance.currentLevel = lvlIdx;
    window._currentHlsInstance.nextLevel = lvlIdx;
    const cinBadge = document.getElementById('cinema-mode-badge');
    if (cinBadge) cinBadge.textContent = `🔴 CANLI AKIŞ (${chosen.label || chosen.id})`;
    renderQualitySelectorMenu(state.currentTrack);
    if (!silentToast) showToast(`🎬 Video Kalitesi: ${chosen.label}`);
    return;
  }

  // Eğer mevcut aktif HLS oynatıcı varsa ve master manifest seviyeleri yüklüyse anında kesintisiz geçiş yap
  if (window._currentHlsInstance && window._currentHlsInstance.levels && window._currentHlsInstance.levels.length > 0) {
    if (String(chosen.id) === 'auto') {
      window._currentHlsInstance.currentLevel = -1;
      window._currentHlsInstance.nextLevel = -1;
      const cinBadge = document.getElementById('cinema-mode-badge');
      if (cinBadge) cinBadge.textContent = `🔴 CANLI AKIŞ (${chosen.label || 'Otomatik'})`;
      renderQualitySelectorMenu(state.currentTrack);
      if (!silentToast) showToast(`🎬 Video Kalitesi: ${chosen.label}`);
      return;
    }
    const targetH = parseInt(String(chosen.id || '').replace(/\D+/g, ''), 10) || Number(chosen.height) || 1080;
    let bestIdx = -1;
    let minDiff = 99999;
    window._currentHlsInstance.levels.forEach((lvl, idx) => {
      const urlHint = (lvl.name || '') + ' ' + (lvl.uri || (Array.isArray(lvl.url) ? lvl.url.join(' ') : (lvl.url || '')));
      const normH = normalizeHlsLevelQuality(lvl.width, lvl.height, urlHint).height || lvl.height || 0;
      const diff = Math.abs(normH - targetH);
      if (diff < minDiff) {
        minDiff = diff;
        bestIdx = idx;
      }
    });
    if (bestIdx >= 0) {
      window._currentHlsInstance.currentLevel = bestIdx;
      window._currentHlsInstance.nextLevel = bestIdx;
      const cinBadge = document.getElementById('cinema-mode-badge');
      if (cinBadge) cinBadge.textContent = `🔴 CANLI AKIŞ (${chosen.label || chosen.id})`;
      renderQualitySelectorMenu(state.currentTrack);
      if (!silentToast) showToast(`🎬 Video Kalitesi: ${chosen.label}`);
      return;
    }
  }

  const hasEmbeddedAudio = (chosen.has_audio !== undefined) ? Boolean(chosen.has_audio) : !Boolean(chosen.needs_audio);
  state.currentTrack.active_quality = chosen.id;
  state.currentTrack.active_quality_label = chosen.label;
  state.currentTrack.url = chosen.url || state.currentTrack.url;
  state.currentTrack.direct_url = chosen.direct_url || state.currentTrack.direct_url;
  state.currentTrack.is_hls = (chosen.is_hls !== undefined) ? Boolean(chosen.is_hls) : Boolean(state.currentTrack.is_hls);
  state.currentTrack.needs_audio = !hasEmbeddedAudio;
  state.currentTrack.has_embedded_audio = hasEmbeddedAudio;
  state.currentTrack.has_audio = hasEmbeddedAudio;
  state.currentTrack.vcodec = chosen.vcodec || state.currentTrack.vcodec || '';
  state.currentTrack.stream_audio_url = hasEmbeddedAudio ? '' : (chosen.stream_audio_url || chosen.audio_url || state.currentTrack.stream_audio_url || '');
  state.currentTrack.audio_url = state.currentTrack.stream_audio_url;

  showCinemaLoadingOverlay(
    `🎬 Kalite ${chosen.label} Olarak Değiştiriliyor...`,
    `Kaldığınız saniye (${formatSeconds(savedTime)}) korunarak yüksek hızlı akışa geçiliyor.`
  );
  playMediaItem(state.currentTrack, savedTime);
  if (!silentToast) showToast(`🎬 Video Kalitesi: ${chosen.label}`);
};

function playMediaItem(item, startAtSeconds = null, options = null) {
  if (!item) return;
  const autoSwitchTab = (options && typeof options.autoSwitchTab === 'boolean') ? options.autoSwitchTab : true;
  const mySessionId = ++window._playSessionId;
  const myPlayToken = (window._playToken = (window._playToken || 0) + 1);
  window._streamRequestSeq = (window._streamRequestSeq || 0) + 1;
  try { clearTimeout(_radioLookaheadTimer); } catch (e) {}
  if (window.pywebview && window.pywebview.api && window.pywebview.api.cancel_background_prefetch) {
    try { window.pywebview.api.cancel_background_prefetch(); } catch (e) {}
  }

  const savedPos = startAtSeconds !== null
    ? (Number(startAtSeconds) || 0)
    : ((item.path && state.playbackPositions[item.path]) || 0);

  if (item.type !== 'video' && state.isPopoutOpen) {
    state.isPopoutOpen = false;
    state.dualVideoView = false;
    if (typeof updateDualVideoUI === 'function') updateDualVideoUI();
    if (window.pywebview && window.pywebview.api && window.pywebview.api.close_video_popout_silent) {
      window.pywebview.api.close_video_popout_silent();
    }
  }

  resetVideoPlayerHard();

  const abortCtrl = new AbortController();
  window._playAbortCtrl = abortCtrl;
  const sig = abortCtrl.signal;

  ensureAudioContextResumed();

  state.currentTrack = item;
  const needsExtAudio = Boolean(
    item.needs_audio === true ||
    item.has_embedded_audio === false ||
    item.has_audio === false ||
    !item.has_embedded_audio
  );
  const streamAudUrl = item.stream_audio_url || item.audio_url || '';
  state.isDualStreamHD = Boolean(
    item.type === 'video' &&
    item.is_stream &&
    streamAudUrl &&
    streamAudUrl !== item.url &&
    needsExtAudio
  );
  if (state.isDualStreamHD && !item.stream_audio_url) {
    item.stream_audio_url = streamAudUrl;
  }

  const npTitleEl = document.getElementById('np-title');
  const npArtistEl = document.getElementById('np-artist');
  if (npTitleEl) {
    npTitleEl.setAttribute('data-i18n-skip', '1');
    npTitleEl.textContent = item.name;
  }
  if (npArtistEl) npArtistEl.textContent = _locCat(item.series) || 'Revs Media';
  updateNowPlayingFavIcon(Boolean(item.is_fav));

  // Canlı Akış Rozeti, Kalite Seçici ve İndirme Butonları Güncellemesi
  const cinBadge = document.getElementById('cinema-mode-badge');
  if (cinBadge) {
    cinBadge.textContent = item.is_stream
      ? _t('cinema.badge_live', { quality: `${item.active_quality || '1080p'} HD` })
      : _t('cinema.badge');
  }
  renderQualitySelectorMenu(item);

  const mbTag = document.getElementById('music-banner-tag');
  if (mbTag) {
    mbTag.textContent = item.is_stream ? _t('music.banner_tag_live') : _t('music.banner_tag');
  }
  const btnDlStreamVid = document.getElementById('btn-download-current-stream');
  if (btnDlStreamVid) {
    btnDlStreamVid.style.display = (item.is_stream && (item.source_url || item.url || item.page_url)) ? 'inline-flex' : 'none';
  }
  const btnRepairVid = document.getElementById('btn-repair-current-video');
  if (btnRepairVid) {
    btnRepairVid.style.display = (!item.is_stream && item.type === 'video' && item.path) ? 'inline-flex' : 'none';
  }
  const btnDlStreamMus = document.getElementById('btn-download-current-music-stream');
  if (btnDlStreamMus) {
    btnDlStreamMus.style.display = (item.is_stream && (item.source_url || item.url || item.page_url)) ? 'inline-flex' : 'none';
  }

  const curTheme = document.documentElement.getAttribute('data-theme') || 'purple';
  const fallbackLogo = `app_icon_${curTheme}.png`;

  // Sol alt oynatıcı kapağını anında gerçek medya görseliyle veya tema uyumlu R logosuyla güncelle (v4.0)
  const npThumb = document.getElementById('np-thumb');
  if (npThumb) {
    if (item.thumb_url) {
      npThumb.setAttribute('data-has-custom-thumb', '1');
      npThumb.src = item.thumb_url;
    } else {
      npThumb.removeAttribute('data-has-custom-thumb');
      npThumb.src = fallbackLogo;
    }
  }

  // Müzik bannerını ve kapağını yalnızca ses/müzik oynatıldığında güncelle (video dosyaları müzik afişini ezmesin)
  if (item.type !== 'video') {
    const mbTitleEl = document.getElementById('music-banner-title');
    const mbArtistEl = document.getElementById('music-banner-artist');
    if (mbTitleEl) {
      mbTitleEl.setAttribute('data-i18n-skip', '1');
      mbTitleEl.textContent = item.name;
    }
    if (mbArtistEl) mbArtistEl.textContent = _locCat(item.series) || 'Revs Media';
    const mbThumb = document.getElementById('music-banner-thumb');
    if (mbThumb) {
      if (item.thumb_url) {
        mbThumb.setAttribute('data-has-custom-thumb', '1');
        mbThumb.src = item.thumb_url;
      } else {
        mbThumb.removeAttribute('data-has-custom-thumb');
        mbThumb.src = fallbackLogo;
      }
    }
  }
  if (state.currentTab === 'tab-muzik') {
    renderMusicTracks();
  }

  // Dinlenen müziği geçmişe kaydet ve buna göre müzik önerilerini akıllıca yenile
  if (item.type === 'audio' || item.category === 'Müzik' || (item.is_stream && item.type !== 'video')) {
    if (window.pywebview && window.pywebview.api && window.pywebview.api.record_listening_event) {
      window.pywebview.api.record_listening_event({
        title: item.name || '',
        artist: (item.series && item.series !== 'Müzik' && item.series !== 'Canlı Akış') ? item.series : '',
        video_id: item.video_id || '',
        url: item.source_url || '',
        path: item.path || ''
      }).then(() => {
        if (typeof scheduleMusicRecommendationRefresh === 'function') {
          scheduleMusicRecommendationRefresh(item);
        }
      }).catch(() => {});
    }
  }

  if (item.type === 'video') {
    const streamFallbackKey = String(item.remote_url || item.source_url || item.page_url || item.path || '');
    if (window._streamFallbackState.key !== streamFallbackKey) {
      window._streamFallbackState = { key: streamFallbackKey, triedIds: [] };
    }
    if (item.active_quality && !window._streamFallbackState.triedIds.includes(String(item.active_quality))) {
      window._streamFallbackState.triedIds.push(String(item.active_quality));
    }

    if (autoSwitchTab || state.currentTab === 'tab-sinema') {
      switchTab('tab-sinema');
    }
    if (cinemaTitle) cinemaTitle.textContent = item.name || 'Video';
    if (cinemaIdleOverlay) cinemaIdleOverlay.style.display = 'none';
    if (videoEl) {
      videoEl.style.display = '';
      videoEl.style.visibility = 'visible';
    }
    showCinemaLoadingOverlay(
      item.name || 'Video Hazırlanıyor...',
      item.is_stream
        ? `⚡ ${item.active_quality || state.preferredStreamQuality || '1080p'} akış başlatılıyor...`
        : 'Video yükleniyor...'
    );

    const targetVol = (typeof state.volume === 'number' && state.volume > 0) ? state.volume : 0.85;
    let dualAudioRecoveryAttempts = 0;
    let dualAudioRecovering = false;
    let dualGateReleased = !state.isDualStreamHD;
    let dualLastAudioTime = 0;
    let dualLastAudioMoveTs = Date.now();

    const switchToMuxedFallback = () => {
      if (myPlayToken !== window._playToken) return false;
      const quals = (state.currentTrack && Array.isArray(state.currentTrack.qualities)) ? state.currentTrack.qualities : [];
      const muxQ = quals.find(q => q && !q.needs_audio && q.has_audio !== false && !isAv1CodecString(q.vcodec))
                || quals.find(q => q && !q.needs_audio && q.has_audio !== false);
      if (muxQ && typeof window.switchStreamQuality === 'function') {
        showToast(`⚡ Ses senkronu için birleşik akışa geçildi: ${muxQ.label || muxQ.id}`);
        window.switchStreamQuality(muxQ.id, { silentToast: true });
        return true;
      }
      return false;
    };

    const recoverDualStreamAudio = (reasonTxt) => {
      if (myPlayToken !== window._playToken || !state.isDualStreamHD || dualAudioRecovering) return;
      if (dualAudioRecoveryAttempts >= 2) {
        if (!switchToMuxedFallback()) {
          showToast(`❌ Canlı ses akışı başlatılamadı: ${reasonTxt}`);
        }
        return;
      }
      dualAudioRecovering = true;
      dualAudioRecoveryAttempts += 1;
      console.warn(`[DualAudio] Kurtarma denemesi #${dualAudioRecoveryAttempts}:`, reasonTxt);
      const curVTime = (videoEl && isFinite(videoEl.currentTime)) ? (videoEl.currentTime || 0) : 0;
      try { if (videoEl && !videoEl.paused) videoEl.pause(); } catch (e) {}

      const finishWithAudioUrl = (nextAudUrl) => {
        if (myPlayToken !== window._playToken) return;
        try {
          audioEl.pause();
          audioEl.src = nextAudUrl;
          audioEl.playbackRate = (videoEl && videoEl.playbackRate) || 1;
          audioEl.volume = (typeof state.volume === 'number' && state.volume > 0) ? state.volume : 0.85;
          audioEl.muted = Boolean(state.isMuted);
          audioEl.load();
        } catch (e) {}
        const onRecReady = () => {
          if (myPlayToken !== window._playToken) return;
          dualAudioRecovering = false;
          dualGateReleased = true;
          dualLastAudioMoveTs = Date.now();
          try { audioEl.currentTime = curVTime; } catch (e) {}
          audioEl.muted = Boolean(state.isMuted);
          audioEl.volume = (typeof state.volume === 'number' && state.volume > 0) ? state.volume : 0.85;
          if (state.isPlaying) {
            audioEl.play().catch(() => {});
            if (videoEl) videoEl.play().catch(() => {});
          }
        };
        audioEl.addEventListener('canplay', onRecReady, { once: true, signal: sig });
        setTimeout(() => {
          if (myPlayToken === window._playToken && dualAudioRecovering) {
            onRecReady();
          }
        }, 4500);
      };

      // Deneme 1: taze URL yeniden çözümleme
      const srcTarget = item && (item.source_url || item.remote_url);
      if (dualAudioRecoveryAttempts === 1 && srcTarget && window.pywebview && window.pywebview.api && window.pywebview.api.resolve_stream_media) {
        window.pywebview.api.resolve_stream_media(srcTarget, 'audio', item.name || '', item.channel || '', item.thumb_url || '', '', true, 'user').then(refRes => {
          if (myPlayToken !== window._playToken) return;
          if (refRes && refRes.success && refRes.item && refRes.item.url) {
            item.stream_audio_url = refRes.item.url;
            if (refRes.item.transcode_url) item.stream_audio_transcode_url = refRes.item.transcode_url;
            finishWithAudioUrl(refRes.item.url);
          } else if (item.stream_audio_transcode_url) {
            finishWithAudioUrl(item.stream_audio_transcode_url);
          } else {
            dualAudioRecovering = false;
            switchToMuxedFallback();
          }
        }).catch(() => {
          if (myPlayToken !== window._playToken) return;
          if (item.stream_audio_transcode_url) finishWithAudioUrl(item.stream_audio_transcode_url);
          else { dualAudioRecovering = false; switchToMuxedFallback(); }
        });
        return;
      }

      // Deneme 2: FFmpeg canlı MP3 dönüştürme yedeği
      if (item && item.stream_audio_transcode_url) {
        finishWithAudioUrl(item.stream_audio_transcode_url);
        return;
      }
      dualAudioRecovering = false;
      switchToMuxedFallback();
    };

    const tryStartDualStreamSynchronized = () => {
      if (myPlayToken !== window._playToken || !state.isDualStreamHD) return;
      if (dualGateReleased) return;
      const vidOk = videoEl && videoEl.readyState >= 2 && (videoEl.videoWidth || 0) > 0;
      const audOk = audioEl && audioEl.readyState >= 2 && !audioEl.error;
      if (vidOk && audOk) {
        dualGateReleased = true;
        if (window._dualAudioReadyTimer) {
          clearTimeout(window._dualAudioReadyTimer);
          window._dualAudioReadyTimer = null;
        }
        videoEl.muted = true;
        audioEl.playbackRate = videoEl.playbackRate || 1;
        audioEl.volume = (typeof state.volume === 'number' && state.volume > 0) ? state.volume : 0.85;
        audioEl.muted = Boolean(state.isMuted);
        try { audioEl.currentTime = videoEl.currentTime || 0; } catch (e) {}
        dualLastAudioTime = audioEl.currentTime || 0;
        dualLastAudioMoveTs = Date.now();
        if (state.isPlaying) {
          audioEl.play().catch(err => {
            if (err && err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
              recoverDualStreamAudio(err.message || 'Ses başlatma hatası');
            }
          });
          videoEl.play().catch(() => {});
        }
      }
    };

    if (state.isDualStreamHD) {
      videoEl.muted = true; // Dual-stream HD: videoEl ses kanalı içermez; mute edilerek ses kod çözücü kilidi ve Chromium autoplay kısıtlaması aşılır
      audioEl.pause();
      audioEl.onerror = () => {
        if (myPlayToken !== window._playToken || !state.isDualStreamHD) return;
        const ec = audioEl.error ? audioEl.error.code : '?';
        recoverDualStreamAudio(`Çift akış ses hatası (Kod ${ec})`);
      };
      audioEl.addEventListener('canplay', tryStartDualStreamSynchronized, { signal: sig });
      audioEl.addEventListener('loadeddata', tryStartDualStreamSynchronized, { signal: sig });
      audioEl.src = item.stream_audio_url;
      audioEl.playbackRate = videoEl.playbackRate || 1;
      audioEl.volume = targetVol;
      audioEl.muted = Boolean(state.isMuted);
      audioEl.load();

      // Ses 5 sn içinde hazır olmazsa otomatik kurtarma tetikle (asla sessiz videoda kalmasın)
      window._dualAudioReadyTimer = setTimeout(() => {
        if (myPlayToken !== window._playToken || !state.isDualStreamHD || dualGateReleased) return;
        if (audioEl.readyState < 2 || audioEl.error) {
          recoverDualStreamAudio('Eşlik eden ses 5 sn içinde hazır olmadı');
        } else {
          tryStartDualStreamSynchronized();
        }
      }, 5000);

      // Canlı Ses Bekçisi (500ms): hata, beklenmedik durma, 2.5s takılma veya >0.6s kayma kontrolü
      window._dualAudioWatchdogInterval = setInterval(() => {
        if (myPlayToken !== window._playToken || !state.isDualStreamHD) {
          clearInterval(window._dualAudioWatchdogInterval);
          window._dualAudioWatchdogInterval = null;
          return;
        }
        if (!dualGateReleased || dualAudioRecovering || !state.isPlaying || !videoEl || videoEl.paused || videoEl.seeking) {
          dualLastAudioMoveTs = Date.now();
          return;
        }
        if (audioEl.error) {
          recoverDualStreamAudio(`Ses akış hatası (Kod ${audioEl.error.code})`);
          return;
        }
        const aCur = audioEl.currentTime || 0;
        const vCur = videoEl.currentTime || 0;
        const nowTs = Date.now();
        if (Math.abs(aCur - dualLastAudioTime) > 0.04) {
          dualLastAudioTime = aCur;
          dualLastAudioMoveTs = nowTs;
        } else if (nowTs - dualLastAudioMoveTs > 2500 && audioEl.readyState < 3) {
          recoverDualStreamAudio('Ses akışı 2.5 sn boyunca takıldı');
          return;
        }
        const effVol = (typeof state.volume === 'number' && state.volume > 0) ? state.volume : 0.85;
        if (audioEl.muted !== Boolean(state.isMuted)) audioEl.muted = Boolean(state.isMuted);
        if (Math.abs((audioEl.volume || 0) - effVol) > 0.02) audioEl.volume = effVol;
        if (Math.abs(aCur - vCur) > 0.6) {
          try { audioEl.currentTime = vCur; } catch (e) {}
        }
        if (audioEl.paused) {
          audioEl.play().catch(() => {});
        }
      }, 500);
    } else {
      videoEl.muted = Boolean(state.isMuted);
      videoEl.volume = targetVol;
    }

    if (typeof attachSubtitleTrackToVideo === 'function') {
      attachSubtitleTrackToVideo(item.sub_url || '');
    }

    state.isPlaying = true;
    updatePlayPauseUI(true);

    const hasRealVideoFrame = () => Boolean(
      videoEl && videoEl.readyState >= 2 && (videoEl.videoWidth || 0) > 0
    );

    const syncDualAudioWithVideo = () => {
      if (mySessionId !== window._playSessionId) return;
      if (!state.isDualStreamHD || !audioEl || !(audioEl.src || audioEl.currentSrc)) return;
      if (!hasRealVideoFrame()) return;
      videoEl.muted = true;
      try {
        const vTime = videoEl.currentTime || 0;
        const aTime = audioEl.currentTime || 0;
        if (Math.abs(aTime - vTime) > 0.25) {
          audioEl.currentTime = vTime;
        }
      } catch (e) {}
      audioEl.playbackRate = videoEl.playbackRate || 1;
      audioEl.muted = Boolean(state.isMuted);
      audioEl.volume = (typeof state.volume === 'number' && state.volume > 0) ? state.volume : 0.85;
      if (audioEl.paused && !videoEl.paused && state.isPlaying) {
        audioEl.play().catch(() => {});
      }
    };

    const triggerFallbackQualitySwitch = (toastPrefix = '⚡ Görüntü akışı optimize edildi') => {
      if (mySessionId !== window._playSessionId) return false;
      if (!state.currentTrack || (!state.currentTrack.is_stream && !state.currentTrack.is_hls)) return false;
      const altQ = pickNextCompatibleQuality(state.currentTrack, window._streamFallbackState.triedIds);
      if (!altQ) return false;
      if (!window._streamFallbackState.triedIds.includes(String(altQ.id))) {
        window._streamFallbackState.triedIds.push(String(altQ.id));
      }
      window.switchStreamQuality(altQ.id, { silentToast: true });
      showToast(`${toastPrefix}: ${altQ.label || altQ.id}`);
      return true;
    };

    const triggerSafeVideoPlay = () => {
      if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
      if (!state.isPlaying) return;
      if (videoEl.readyState < 2) return;
      if (state.isDualStreamHD && !dualGateReleased) {
        tryStartDualStreamSynchronized();
        return;
      }
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          if (mySessionId !== window._playSessionId) return;
          const errName = (err && err.name) ? String(err.name) : '';
          if (errName === 'AbortError') return;
          if (errName === 'NotAllowedError') {
            videoEl.muted = true;
            videoEl.play().then(() => {
              if (mySessionId === window._playSessionId && !state.isDualStreamHD && !state.isMuted) {
                setTimeout(() => {
                  if (mySessionId === window._playSessionId && !state.isDualStreamHD && !state.isMuted) {
                    videoEl.muted = false;
                  }
                }, 120);
              }
            }).catch(() => {});
            return;
          }
          console.warn('[CinemaPlay] Gerçek medya oynatma hatası:', err);
          if (state.currentTrack && (state.currentTrack.is_stream || state.currentTrack.is_hls)) {
            triggerFallbackQualitySwitch('⚡ Görüntü akışı optimize edildi');
          }
        });
      }
    };

    const onVideoReadyFrame = () => {
      if (mySessionId !== window._playSessionId) return;
      if (!hasRealVideoFrame()) return;
      hideCinemaLoadingOverlay();
      if ((videoEl.currentTime || 0) > 0.15) {
        clearVideoBlackScreenWatchdog();
      }
      syncDualAudioWithVideo();
    };

    const onVideoProgressCheck = () => {
      if (mySessionId !== window._playSessionId) return;
      if (hasRealVideoFrame()) {
        hideCinemaLoadingOverlay();
        if ((videoEl.currentTime || 0) > 0.15) {
          clearVideoBlackScreenWatchdog();
        }
        syncDualAudioWithVideo();
      }
    };

    videoEl.addEventListener('canplay', () => {
      triggerSafeVideoPlay();
      onVideoReadyFrame();
    }, { signal: sig });
    videoEl.addEventListener('loadeddata', () => {
      triggerSafeVideoPlay();
      onVideoReadyFrame();
    }, { signal: sig });
    videoEl.addEventListener('playing', onVideoReadyFrame, { signal: sig });
    videoEl.addEventListener('timeupdate', onVideoProgressCheck, { signal: sig });

    const isHls = Boolean(item.is_hls || (item.url && item.url.includes('.m3u8')) || (item.direct_url && item.direct_url.includes('.m3u8')));
    const streamSrc = item.url || item.direct_url;

    const startDirectVideoPipeline = (nudgePos = null) => {
      if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
      if (!state.isDualStreamHD) {
        videoEl.autoplay = true;
      } else {
        videoEl.autoplay = false;
      }
      videoEl.muted = state.isDualStreamHD ? true : Boolean(state.isMuted);
      videoEl.volume = (typeof state.volume === 'number' && state.volume > 0) ? state.volume : 0.85;

      const seekTarget = nudgePos !== null ? nudgePos : (savedPos > 0.5 ? savedPos : 0);
      if (seekTarget > 0) {
        videoEl.addEventListener('loadedmetadata', () => {
          if (mySessionId !== window._playSessionId) return;
          if (videoEl.duration && isFinite(videoEl.duration) && seekTarget < videoEl.duration - 1) {
            try { videoEl.currentTime = seekTarget; } catch (e) {}
            if (state.isDualStreamHD && audioEl && (audioEl.src || audioEl.currentSrc)) {
              try { audioEl.currentTime = seekTarget; } catch (e) {}
            }
          }
        }, { once: true, signal: sig });
      }

      // Temiz pipeline sıfırlaması + açık load() (kalite değişimindeki sağlıklı akışla birebir aynı)
      try { videoEl.pause(); } catch (e) {}
      videoEl.removeAttribute('src');
      try { videoEl.load(); } catch (e) {}
      videoEl.src = item.url;
      videoEl.load();
      if (videoEl.readyState >= 2) {
        triggerSafeVideoPlay();
      }
    };

    const startHlsVideoPipeline = () => {
      if (mySessionId !== window._playSessionId) return;
      if (window._currentHlsInstance) {
        try { window._currentHlsInstance.destroy(); } catch (e) {}
        window._currentHlsInstance = null;
      }
      try { videoEl.pause(); } catch (e) {}
      videoEl.removeAttribute('src');
      try { videoEl.load(); } catch (e) {}

      videoEl.autoplay = true;
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 90
      });
      window._currentHlsInstance = hls;

      let hlsNetworkRetryCount = 0;
      const applyPreferredHlsAudioTrack = () => {
        if (mySessionId !== window._playSessionId) return;
        const tracks = hls.audioTracks;
        if (!Array.isArray(tracks) || tracks.length <= 1) return;
        const prefLang = String(item.audio_pref || '').toLowerCase();
        if (!prefLang && !item.sub_url) return;
        const wantDub = (prefLang === 'dub');
        const isTrTrack = (t) => {
          const l = String(t.lang || '').trim().toLowerCase();
          const n = String(t.name || '').trim().toLowerCase();
          return l === 'tr' || l === 'tur' || l === 'tr-tr' || /türk|turk|turkish|dublaj|\btr\b|\btur\b|\bdub\b/.test(`${l} ${n}`);
        };
        const isOrigTrack = (t) => {
          const l = String(t.lang || '').trim().toLowerCase();
          const n = String(t.name || '').trim().toLowerCase();
          return l === 'en' || l === 'eng' || l === 'en-us' || l === 'en-gb' || /english|ingilizce|orijinal|original|\borig\b|\ben\b|\beng\b/.test(`${l} ${n}`);
        };
        let targetIdx = -1;
        if (wantDub) {
          targetIdx = tracks.findIndex(isTrTrack);
        } else {
          targetIdx = tracks.findIndex(isOrigTrack);
          if (targetIdx < 0) {
            targetIdx = tracks.findIndex((t) => !isTrTrack(t));
          }
        }
        if (targetIdx >= 0 && hls.audioTrack !== targetIdx) {
          hls.audioTrack = targetIdx;
        }
      };

      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        if (mySessionId !== window._playSessionId) return;
        hls.loadSource(streamSrc);
      });

      hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, () => {
        applyPreferredHlsAudioTrack();
      });

      hls.on(Hls.Events.FRAG_LOADED, () => {
        hlsNetworkRetryCount = 0;
      });

      hls.on(Hls.Events.MANIFEST_PARSED, (evt, data) => {
        if (mySessionId !== window._playSessionId) return;
        hlsNetworkRetryCount = 0;
        applyPreferredHlsAudioTrack();
        if (data && data.levels && data.levels.length > 0) {
          const rawPref = String(item.active_quality || state.preferredStreamQuality || '1080p').toLowerCase();
          const wantsAuto = (rawPref === 'auto');
          const wantsBest = (rawPref === 'best' || rawPref === 'mp4_best');
          const targetH = parseInt(rawPref.replace(/\D+/g, ''), 10) || 1080;

          const levelInfos = data.levels.map((lvl, idx) => {
            const urlHint = (lvl.name || '') + ' ' + (lvl.uri || (Array.isArray(lvl.url) ? lvl.url.join(' ') : (lvl.url || '')));
            const norm = normalizeHlsLevelQuality(lvl.width, lvl.height, urlHint);
            return {
              height: norm.height || lvl.height || 0,
              id: norm.id,
              label: norm.label,
              bitrate: lvl.bitrate || 0,
              idx
            };
          });

          let bestIdx = -1;
          if (wantsBest) {
            const sortedBest = levelInfos.slice().sort((a, b) => (b.height - a.height) || (b.bitrate - a.bitrate));
            if (sortedBest.length > 0) bestIdx = sortedBest[0].idx;
          } else if (!wantsAuto) {
            let minDiff = 99999;
            levelInfos.forEach((info) => {
              const diff = Math.abs((info.height || 0) - targetH);
              if (diff < minDiff) {
                minDiff = diff;
                bestIdx = info.idx;
              }
            });
          }
          if (!wantsAuto && bestIdx >= 0) {
            hls.currentLevel = bestIdx;
            hls.nextLevel = bestIdx;
          }

          const seenHeights = new Set();
          const hlsQualities = levelInfos
            .slice()
            .sort((a, b) => (b.height - a.height) || (b.bitrate - a.bitrate))
            .filter((entry) => {
              if (entry.height > 0) {
                if (seenHeights.has(entry.height)) return false;
                seenHeights.add(entry.height);
              }
              return true;
            })
            .map((entry) => {
              if (entry.height > 0) {
                return {
                  id: entry.id || `${entry.height}p`,
                  label: entry.label || `${entry.height}p`,
                  height: entry.height,
                  url: item.url,
                  direct_url: item.direct_url || '',
                  is_hls: true,
                  has_audio: true,
                  needs_audio: false,
                  vcodec: 'avc1',
                  hlsLevelIndex: entry.idx
                };
              }
              if (data.levels.length === 1) {
                return {
                  id: String(item.active_quality || '1080p'),
                  label: item.active_quality_label || '1080p Full HD',
                  height: 1080,
                  url: item.url,
                  direct_url: item.direct_url || '',
                  is_hls: true,
                  has_audio: true,
                  needs_audio: false,
                  vcodec: 'avc1',
                  hlsLevelIndex: entry.idx
                };
              }
              return {
                id: `lvl-${entry.idx}`,
                label: `Seviye ${entry.idx + 1}`,
                height: 0,
                url: item.url,
                direct_url: item.direct_url || '',
                is_hls: true,
                has_audio: true,
                needs_audio: false,
                vcodec: 'avc1',
                hlsLevelIndex: entry.idx
              };
            });

          if (hlsQualities.length > 1) {
            hlsQualities.unshift({
              id: 'auto',
              label: 'Otomatik (En İyi)',
              height: 0,
              url: item.url,
              direct_url: item.direct_url || '',
              is_hls: true,
              has_audio: true,
              needs_audio: false,
              vcodec: 'avc1',
              hlsLevelIndex: -1
            });
          }

          if (hlsQualities.length > 0) {
            item.qualities = hlsQualities;
            const matched = wantsAuto
              ? hlsQualities[0]
              : (hlsQualities.find((q) => q.hlsLevelIndex === bestIdx)
                || hlsQualities.find((q) => q.hlsLevelIndex !== -1)
                || hlsQualities[0]);
            if (matched) {
              item.active_quality = matched.id;
              item.active_quality_label = matched.label;
              if (matched.hlsLevelIndex !== -1) {
                hls.currentLevel = matched.hlsLevelIndex;
                hls.nextLevel = matched.hlsLevelIndex;
              } else {
                hls.currentLevel = -1;
                hls.nextLevel = -1;
              }
              const cinBadge = document.getElementById('cinema-mode-badge');
              if (cinBadge) cinBadge.textContent = `🔴 CANLI AKIŞ (${matched.label || matched.id})`;
            }
            renderQualitySelectorMenu(item);
          }
        }

        if (savedPos > 0.5) {
          const applyHlsSavedPos = () => {
            if (mySessionId !== window._playSessionId) return;
            if (videoEl.duration && isFinite(videoEl.duration) && savedPos < videoEl.duration - 2) {
              try { videoEl.currentTime = savedPos; } catch (e) {}
            }
          };
          if (videoEl.duration && isFinite(videoEl.duration)) {
            applyHlsSavedPos();
          } else {
            videoEl.addEventListener('loadedmetadata', applyHlsSavedPos, { once: true, signal: sig });
          }
        }

        videoEl.muted = state.isDualStreamHD ? true : Boolean(state.isMuted);
        videoEl.volume = (typeof state.volume === 'number' && state.volume > 0) ? state.volume : 0.85;
        if (videoEl.readyState >= 2) {
          triggerSafeVideoPlay();
        }
      });

      hls.on(Hls.Events.ERROR, (evt, data) => {
        if (mySessionId !== window._playSessionId) return;
        console.warn('HLS stream error:', data);
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              if (hlsNetworkRetryCount < 2) {
                hlsNetworkRetryCount += 1;
                console.warn(`[Revs-HLS] Ağ hatası algılandı, akış yeniden yükleniyor (${hlsNetworkRetryCount}/2)...`);
                try { hls.startLoad(); } catch (e) {}
              } else {
                hideCinemaLoadingOverlay();
                showToast('❌ Akış bağlantısına ulaşılamadı (Ağ / Sunucu hatası).');
                try { hls.destroy(); } catch (e) {}
                if (window._currentHlsInstance === hls) window._currentHlsInstance = null;
              }
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              try { hls.recoverMediaError(); } catch (e) {}
              break;
            default:
              hideCinemaLoadingOverlay();
              try { hls.destroy(); } catch (e) {}
              if (window._currentHlsInstance === hls) window._currentHlsInstance = null;
              break;
          }
        }
      });

      hls.attachMedia(videoEl);
    };

    // WebView2 GPU video yüzeyinin yerleşmesini bekleyip (çift rAF) video kaynağını temiz şekilde bağla
    scheduleAfterSurfaceLayout(mySessionId, () => {
      if (mySessionId !== window._playSessionId) return;
      if (isHls && window.Hls && Hls.isSupported()) {
        startHlsVideoPipeline();
      } else {
        startDirectVideoPipeline(null);
      }
    });

    // Otomatik Siyah Ekran Bekçisi (Black-Screen Watchdog — yalnızca canlı akışlarda)
    if (item.is_stream || isHls) {
      const startTimeRef = savedPos > 0.5 ? savedPos : 0;
      clearVideoBlackScreenWatchdog();
      window._videoPlayWatchdog = setTimeout(() => {
        if (mySessionId !== window._playSessionId || !state.isPlaying) return;
        const vCur = videoEl ? (videoEl.currentTime || 0) : 0;
        const noFrame = !videoEl || (videoEl.videoWidth || 0) === 0 || videoEl.readyState < 2;
        const stuckAtStart = Math.abs(vCur - startTimeRef) < 0.1;
        if (!noFrame && !stuckAtStart) return;

        // 1. Kurtarma (Sessiz Yeniden Tetikleme): Aynı kaliteyi temiz load() + 0.05s dürtme ile yenile
        console.warn('[BlackScreenWatchdog] 1. Kurtarma: İlk kare/ilerleme alınamadı, pipeline sessizce yeniden tetikleniyor...', {
          readyState: videoEl ? videoEl.readyState : 0,
          videoWidth: videoEl ? videoEl.videoWidth : 0,
          currentTime: vCur,
          quality: item.active_quality,
          vcodec: item.vcodec || ''
        });
        const nudgeSec = Math.max(0.05, startTimeRef + 0.05);
        if (isHls && window._currentHlsInstance) {
          try {
            window._currentHlsInstance.recoverMediaError();
            window._currentHlsInstance.startLoad();
            if (videoEl.readyState >= 1) {
              try { videoEl.currentTime = nudgeSec; } catch (e) {}
            } else {
              startHlsVideoPipeline();
            }
            if (videoEl.readyState >= 2) triggerSafeVideoPlay();
          } catch (e) {
            startHlsVideoPipeline();
          }
        } else {
          startDirectVideoPipeline(nudgeSec);
        }

        // 2. Kurtarma (3.5 sn sonra hâlâ kare/ilerleme yoksa uyumlu alt kaliteye otomatik geç)
        window._videoPlayWatchdogStage2 = setTimeout(() => {
          if (mySessionId !== window._playSessionId || !state.isPlaying) return;
          const vCur2 = videoEl ? (videoEl.currentTime || 0) : 0;
          const stillNoFrame = !videoEl || (videoEl.videoWidth || 0) === 0 || videoEl.readyState < 2;
          const stillStuck = Math.abs(vCur2 - startTimeRef) < 0.15;
          if (!stillNoFrame && !stillStuck) return;

          console.warn('[BlackScreenWatchdog] 2. Kurtarma: Uyumlu alt kaliteye/tekleşik akışa otomatik geçiliyor...');
          const switched = triggerFallbackQualitySwitch('⚡ Görüntü akışı optimize edildi');
          if (!switched) {
            hideCinemaLoadingOverlay();
          }
        }, 3500);
      }, 4500);
    }

    // Olası bir akış veya yerel dekoder hatasında kurtarma / onarım desteği
    videoEl.onerror = () => {
      if (mySessionId !== window._playSessionId) return;
      if (!videoEl.getAttribute('src') && !videoEl.currentSrc && !window._currentHlsInstance) return;
      const errCode = videoEl.error ? videoEl.error.code : 0;
      console.warn('videoEl playback error encountered:', videoEl.error);
      if (state.currentTrack && state.currentTrack.is_stream) {
        if (!state._isAutoQualityRetrying) {
          state._isAutoQualityRetrying = true;
          setTimeout(() => { state._isAutoQualityRetrying = false; }, 4000);
          if (triggerFallbackQualitySwitch('⚡ Görüntü akışı optimize edildi')) {
            return;
          }
        }
      } else if (state.currentTrack && !state.currentTrack.is_stream && state.currentTrack.path && !state._isRepairingMedia) {
        hideCinemaLoadingOverlay();
        const brokenPath = state.currentTrack.path;
        const crashTime = videoEl.currentTime || 0;
        if (errCode === 3 || errCode === 4 || errCode === 0) {
          window.showCustomConfirm(
            '🔧 Video Onarım Önerisi',
            'Bu video dosyasının zaman tablosu veya ses kodeği tarayıcıyla uyumsuz görünüyor. FFmpeg ile kayıpsız onarıp yeniden açmak ister misiniz?',
            () => {
              window.repairMediaFile(brokenPath, crashTime);
            },
            () => {
              showToast('ℹ️ İsterseniz sağ üstteki 🔧 Videoyu Onar veya 🚀 VLC butonunu kullanabilirsiniz.');
            },
            '🔧 Onar ve Aç',
            'Vazgeç'
          );
          return;
        }
      }
      hideCinemaLoadingOverlay();
    };

    if (typeof updateDualVideoUI === 'function') updateDualVideoUI();
    syncDiscordPresence();
    if (typeof broadcastPlayerState === 'function') broadcastPlayerState(true);
    if (state.isPopoutOpen && window.pywebview && window.pywebview.api && window.pywebview.api.open_video_popout) {
      window.pywebview.api.open_video_popout({
        track: state.currentTrack,
        currentTime: savedPos > 0.5 ? savedPos : 0,
        isPlaying: true,
        playbackRate: videoEl.playbackRate || 1,
        volume: state.volume,
        isMuted: state.isMuted,
        ratio: state.currentVideoRatio || 'fit',
        dualVideoView: Boolean(state.dualVideoView),
        theme: document.documentElement.getAttribute('data-theme') || 'purple'
      });
    }
  } else {
    state.isDualStreamHD = false;
    state._isAudioDirectRetrying = false;
    hideCinemaLoadingOverlay();
    if (cinemaIdleOverlay) cinemaIdleOverlay.style.display = 'flex';

    // Önceki ses akışı/proxy soketini temizce iptal et
    try {
      audioEl.pause();
      audioEl.removeAttribute('src');
      audioEl.load();
    } catch (e) {}

    audioEl.volume = (typeof state.volume === 'number' && state.volume > 0) ? state.volume : 0.85;
    audioEl.muted = Boolean(state.isMuted);

    const clearAudioStallWatchdog = () => {
      if (window._audioStallWatchdog) {
        clearTimeout(window._audioStallWatchdog);
        window._audioStallWatchdog = null;
      }
    };

    const describeAudioError = (errObj, httpCode = 0) => {
      if (!errObj && !httpCode) return 'Ses akışı başlatılamadı (bağlantı yanıt vermedi)';
      const codeMap = {
        1: 'Akış iptal edildi (Kod 1)',
        2: 'Ağ / Proxy bağlantısı koptu (Kod 2)',
        3: 'Ses kodeği çözülemedi (Kod 3)',
        4: 'Desteklenmeyen format veya HTTP 403/410 (Kod 4)'
      };
      const baseMsg = (errObj && codeMap[errObj.code]) || (errObj && errObj.message) || `Medya hatası (Kod ${(errObj && errObj.code) || 'yok'})`;
      return httpCode ? `${baseMsg} [HTTP ${httpCode}]` : baseMsg;
    };

    let audioRefreshAttempted = false;
    let audioTranscodeAttempted = false;
    const attachAudioSource = (targetUrl, directFallbackUrl, isHlsSrc) => {
      if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
      if (window._currentAudioHlsInstance) {
        try { window._currentAudioHlsInstance.destroy(); } catch (e) {}
        window._currentAudioHlsInstance = null;
      }
      if (isHlsSrc && window.Hls && Hls.isSupported()) {
        const hls = new Hls({ enableWorker: true });
        hls.loadSource(targetUrl || directFallbackUrl);
        hls.attachMedia(audioEl);
        window._currentAudioHlsInstance = hls;
      } else {
        audioEl.src = targetUrl;
        audioEl.load();
      }
    };

    const probeHttpStatusForError = async (urlToCheck) => {
      if (!urlToCheck || !String(urlToCheck).startsWith('http://127.0.0.1')) return 0;
      try {
        const ctrl = new AbortController();
        const tId = setTimeout(() => ctrl.abort(), 1800);
        const r = await fetch(urlToCheck, { method: 'HEAD', signal: ctrl.signal });
        clearTimeout(tId);
        return r.status || 0;
      } catch (e) {
        return 0;
      }
    };

    const tryRefreshAudioStream = (reasonText) => {
      if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
      const srcTarget = item && (item.source_url || item.remote_url);
      // 1. Aşama: taze akış URL'si ile 1 kez otomatik yeniden çözümleme
      if (item && item.is_stream && srcTarget && !audioRefreshAttempted && window.pywebview && window.pywebview.api && window.pywebview.api.resolve_stream_media) {
        audioRefreshAttempted = true;
        console.warn('[LiveAudio] Akış yenileniyor (deneme 1):', reasonText);
        showToast('⚡ Bağlantı tazeleniyor...');
        window.pywebview.api.resolve_stream_media(
          srcTarget,
          'audio',
          item.name || '',
          item.channel || item.series || '',
          item.thumb_url || '',
          '',
          true,
          'user'
        ).then(refRes => {
          if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
          if (refRes && refRes.success && refRes.item && refRes.item.url) {
            item.url = refRes.item.url;
            item.direct_url = refRes.item.direct_url || item.direct_url;
            if (refRes.item.transcode_url) item.transcode_url = refRes.item.transcode_url;
            item.is_hls = Boolean(refRes.item.is_hls);
            attachAudioSource(item.url, item.direct_url, Boolean(item.is_hls || (item.url && item.url.includes('.m3u8'))));
            audioEl.play().catch(e => {
              if (e && e.name !== 'AbortError') console.warn('Refreshed audio play error:', e);
            });
          } else if (!audioTranscodeAttempted && item.transcode_url) {
            audioTranscodeAttempted = true;
            console.warn('[LiveAudio] FFmpeg MP3 dönüştürme fallback devreye giriyor');
            attachAudioSource(item.transcode_url, '', false);
            audioEl.play().catch(() => {});
          } else {
            clearAudioStallWatchdog();
            state.isPlaying = false;
            updatePlayPauseUI(false);
            showToast(`❌ Ses oynatılamadı: ${(refRes && refRes.error) || reasonText}`);
          }
        }).catch(err => {
          if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
          if (!audioTranscodeAttempted && item.transcode_url) {
            audioTranscodeAttempted = true;
            attachAudioSource(item.transcode_url, '', false);
            audioEl.play().catch(() => {});
            return;
          }
          clearAudioStallWatchdog();
          state.isPlaying = false;
          updatePlayPauseUI(false);
          showToast(`❌ Ses oynatılamadı: ${err || reasonText}`);
        });
        return;
      }
      // 2. Aşama: FFmpeg canlı MP3 dönüştürme güvenlik ağı
      if (item && item.is_stream && !audioTranscodeAttempted && item.transcode_url) {
        audioTranscodeAttempted = true;
        console.warn('[LiveAudio] FFmpeg MP3 fallback başlatılıyor:', reasonText);
        showToast('⚡ Uyumlu ses akışına dönüştürülüyor...');
        attachAudioSource(item.transcode_url, '', false);
        audioEl.play().catch(() => {});
        return;
      }
      // Son durum: gerçek hata nedeni
      clearAudioStallWatchdog();
      state.isPlaying = false;
      updatePlayPauseUI(false);
      showToast(`❌ Ses oynatılamadı: ${reasonText}`);
    };

    const isAudioHls = Boolean(item.is_hls || (item.url && item.url.includes('.m3u8')) || (item.direct_url && item.direct_url.includes('.m3u8')));
    attachAudioSource(item.url, item.direct_url, isAudioHls);

    const triggerAudioPlay = () => {
      if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
      if (state.isPlaying && audioEl.paused) {
        audioEl.play().catch(e => {
          if (e && e.name !== 'AbortError') console.warn('Audio play auto retry:', e);
        });
      }
    };
    const onAudioProgress = () => {
      if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
      if ((audioEl.currentTime || 0) > 0.1) {
        clearAudioStallWatchdog();
      }
    };
    audioEl.addEventListener('canplay', triggerAudioPlay, { once: true, signal: sig });
    audioEl.addEventListener('loadeddata', triggerAudioPlay, { once: true, signal: sig });
    audioEl.addEventListener('playing', onAudioProgress, { signal: sig });
    audioEl.addEventListener('timeupdate', onAudioProgress, { signal: sig });
    audioEl.play().catch(e => {
      if (e && e.name !== 'AbortError') console.warn(e);
    });

    audioEl.onerror = () => {
      if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
      if (!audioEl.getAttribute('src') && !audioEl.currentSrc && !window._currentAudioHlsInstance) return;
      const errSnap = audioEl.error;
      const failedUrl = audioEl.currentSrc || audioEl.getAttribute('src') || item.url || '';
      probeHttpStatusForError(failedUrl).then(httpCode => {
        if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
        const errReason = describeAudioError(errSnap, httpCode);
        console.warn('audioEl playback error encountered:', errSnap, errReason);
        tryRefreshAudioStream(errReason);
      });
    };

    // Ses akışının anında başlamasını güvenceye alan bekçi
    window._audioPlayWatchdog = setTimeout(() => {
      if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
      if (state.isPlaying && (audioEl.src || audioEl.currentSrc || window._currentAudioHlsInstance) && audioEl.paused) {
        audioEl.play().catch(() => {});
      }
    }, 450);

    // Canlı ses akışı donma/takılma bekçisi (25 sn içinde başlamazsa kurtarma/transcode dener)
    if (item && item.is_stream) {
      window._audioStallWatchdog = setTimeout(() => {
        if (mySessionId !== window._playSessionId || myPlayToken !== window._playToken) return;
        if (state.isPlaying && audioEl.readyState < 2 && (audioEl.currentTime || 0) < 0.05) {
          tryRefreshAudioStream('Canlı ses sunucusu 25 sn içinde yanıt vermedi');
        }
      }, 25000);
    }

    state.isPlaying = true;
    updatePlayPauseUI(true);
    syncDiscordPresence();
    if (typeof broadcastPlayerState === 'function') broadcastPlayerState(true);
  }
}

window.syncDiscordPresence = function() {
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.update_discord) return;
  const isVideo = Boolean(state.currentTrack && state.currentTrack.type === 'video');
  const activeMedia = isVideo ? videoEl : audioEl;
  const isPlaying = Boolean(state.currentTrack && !activeMedia.paused);
  const title = state.currentTrack ? state.currentTrack.name : '';
  const artist = state.currentTrack ? (state.currentTrack.series || state.currentTrack.channel || state.currentTrack.category || '') : '';
  const curTime = activeMedia && !isNaN(activeMedia.currentTime) ? activeMedia.currentTime : 0;
  const dur = activeMedia && !isNaN(activeMedia.duration) ? activeMedia.duration : 0;

  let targetUrl = '';
  if (state.currentTrack) {
    if (state.currentTrack.url && (state.currentTrack.url.startsWith('http://') || state.currentTrack.url.startsWith('https://'))) {
      targetUrl = state.currentTrack.url;
    } else if (state.currentTrack.webpage_url) {
      targetUrl = state.currentTrack.webpage_url;
    } else if (state.currentTrack.video_id) {
      targetUrl = `https://www.youtube.com/watch?v=${state.currentTrack.video_id}`;
    }
  }

  const extra = {
    is_background_mode: Boolean(state.isBackgroundMode),
    current_time: curTime,
    duration: dur,
    url: targetUrl,
    tab: state.currentTab,
    channel: state.activeChannelInfo ? state.activeChannelInfo.name : '',
    queue_count: state.downloadQueue ? state.downloadQueue.length : 0
  };

  window.pywebview.api.update_discord(title, artist, isVideo, isPlaying, extra);
};

function updatePlayPauseUI(isPlaying) {
  const pIcon = document.getElementById('play-icon');
  const paIcon = document.getElementById('pause-icon');
  if (pIcon) pIcon.style.display = isPlaying ? 'none' : 'block';
  if (paIcon) paIcon.style.display = isPlaying ? 'block' : 'none';

  const cinPIcon = document.getElementById('cinema-play-icon');
  const cinPaIcon = document.getElementById('cinema-pause-icon');
  if (cinPIcon) cinPIcon.style.display = isPlaying ? 'none' : 'block';
  if (cinPaIcon) cinPaIcon.style.display = isPlaying ? 'block' : 'none';
  if (cinemaStage) cinemaStage.classList.toggle('video-paused', !isPlaying);

  const mbPIcon = document.getElementById('music-banner-play-icon');
  const mbPaIcon = document.getElementById('music-banner-pause-icon');
  if (mbPIcon) mbPIcon.style.display = isPlaying ? 'none' : 'block';
  if (mbPaIcon) mbPaIcon.style.display = isPlaying ? 'block' : 'none';

  const btnPp = document.getElementById('btn-play-pause');
  if (btnPp) {
    btnPp.setAttribute('data-tooltip', isPlaying ? 'Duraklat (Space)' : 'Oynat (Space)');
    btnPp.classList.toggle('playing', isPlaying);
  }
}

function updateNowPlayingFavIcon(isFav) {
  const icon = document.getElementById('np-heart-icon');
  const btn = document.getElementById('btn-np-fav');
  if (icon) {
    icon.setAttribute('fill', isFav ? '#a855f7' : 'none');
    icon.setAttribute('stroke', isFav ? '#a855f7' : 'currentColor');
  }
  if (btn) {
    btn.setAttribute('data-tooltip', isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle');
    btn.classList.toggle('active', isFav);
  }
}

// Sol Alttaki Favori Butonu Tıklama Dinleyicisi (v3.0)
const btnNpFav = document.getElementById('btn-np-fav');
if (btnNpFav) {
  btnNpFav.onclick = () => {
    if (state.currentTrack && state.currentTrack.path) {
      window.toggleFav(state.currentTrack.path, btnNpFav);
    } else {
      showToast('ℹ️ Lütfen önce oynatılacak bir medya seçin.');
    }
  };
}

document.getElementById('btn-play-pause').onclick = togglePlayPause;
document.getElementById('btn-music-banner-play').onclick = togglePlayPause;

async function togglePlayPause() {
  if (!state.currentTrack) {
    if (state.musicPlaylist && state.musicPlaylist.length > 0) {
      state.musicIndex = 0;
      playMediaItem(state.musicPlaylist[0]);
      return;
    }
    const anyAudio = state.libraryFiles.find(f => f.type === 'audio');
    if (anyAudio) {
      playMediaItem(anyAudio);
      return;
    }
    if (state.musicRecommendations && state.musicRecommendations.length > 0) {
      playRecommendedQueue(0);
      return;
    }
    showToast('ℹ️ Oynatmak için listeden bir şarkı veya video seçin.');
    return;
  }
  const targetMedia = (state.currentTrack && state.currentTrack.type === 'video') ? videoEl : audioEl;
  const hasHls = (targetMedia === videoEl) ? Boolean(window._currentHlsInstance) : Boolean(window._currentAudioHlsInstance);
  if (!targetMedia || (!targetMedia.src && !targetMedia.currentSrc && !hasHls)) return;

  if (targetMedia.paused) {
    await ensureAudioContextResumed();
    if (targetMedia === videoEl) {
      videoEl.muted = state.isDualStreamHD ? true : Boolean(state.isMuted);
      if (cinemaIdleOverlay) cinemaIdleOverlay.style.display = 'none';
    }
    try {
      await targetMedia.play();
    } catch (err) {
      if (targetMedia === videoEl) {
        videoEl.muted = true;
        await targetMedia.play().catch(() => {});
        if (!state.isDualStreamHD && !state.isMuted) {
          setTimeout(() => {
            if (!state.isDualStreamHD && !state.isMuted) videoEl.muted = false;
          }, 120);
        }
      }
    }
    if (state.isDualStreamHD && targetMedia === videoEl && audioEl && (audioEl.src || audioEl.currentSrc)) {
      try { audioEl.currentTime = videoEl.currentTime; } catch (e) {}
      audioEl.muted = Boolean(state.isMuted);
      audioEl.volume = (typeof state.volume === 'number' && state.volume > 0) ? state.volume : 0.85;
      audioEl.play().catch(() => {});
    }
    state.isPlaying = true;
    updatePlayPauseUI(true);
    syncDiscordPresence();
  } else {
    targetMedia.pause();
    if (state.isDualStreamHD && targetMedia === videoEl && audioEl) {
      audioEl.pause();
    }
    state.isPlaying = false;
    updatePlayPauseUI(false);
    syncDiscordPresence();
  }
}

// ---------------- KARISIK CAL (SHUFFLE) ----------------
const btnShuffle = document.getElementById('btn-shuffle');
if (btnShuffle) {
  btnShuffle.onclick = () => {
    state.isShuffle = !state.isShuffle;
    btnShuffle.classList.toggle('active', state.isShuffle);
    btnShuffle.setAttribute('data-tooltip', state.isShuffle ? 'Karışık Çal: Açık' : 'Karışık Çal: Kapalı');
    showToast(state.isShuffle ? '🔀 Karışık çalma açıldı' : '▶️ Karışık çalma kapatıldı');
  };
}

// ---------------- TEKRAR CAL (REPEAT) ----------------
const btnRepeat = document.getElementById('btn-repeat');
state.repeatMode = 'off'; // 'off' -> 'all' -> 'one' -> 'off'

function updateRepeatUI() {
  if (!btnRepeat) return;
  const existingBadge = btnRepeat.querySelector('.repeat-badge');
  if (existingBadge) existingBadge.remove();

  if (state.repeatMode === 'all') {
    btnRepeat.classList.add('active');
    btnRepeat.setAttribute('data-tooltip', 'Tüm Listeyi Tekrarla (Açık)');
    showToast('🔁 Tüm liste tekrarlanacak');
  } else if (state.repeatMode === 'one') {
    btnRepeat.classList.add('active');
    const badge = document.createElement('span');
    badge.className = 'repeat-badge';
    badge.textContent = '1';
    btnRepeat.appendChild(badge);
    btnRepeat.setAttribute('data-tooltip', 'Bu Parçayı Tekrarla (1)');
    showToast('🔂 Tek parça tekrarlanacak (1)');
  } else {
    btnRepeat.classList.remove('active');
    btnRepeat.setAttribute('data-tooltip', 'Tekrar Çal: Kapalı');
    showToast('Tekrar çalma kapalı');
  }
}

if (btnRepeat) {
  btnRepeat.onclick = () => {
    if (state.repeatMode === 'off') state.repeatMode = 'all';
    else if (state.repeatMode === 'all') state.repeatMode = 'one';
    else state.repeatMode = 'off';
    updateRepeatUI();
  };
}

// ---------------- SONRAKI / ONCEKI MUZIK & VIDEO MEDYA AYRIŞTIRMASI ----------------
function isVideoNavigationContext() {
  if (state.currentTab === 'tab-muzik') return false;
  if (state.currentTab === 'tab-sinema' || document.fullscreenElement) return true;
  if (state.currentTrack && state.currentTrack.type === 'video' && state.currentTrack.category !== 'Müzik') return true;
  return false;
}

function getMusicPlaylistTracks() {
  const targetPlId = state.activePlayingPlaylistId || state.currentMusicPlaylistId || '__all__';
  const plTracks = getTracksForPlaylist(targetPlId, '');
  if (plTracks && plTracks.length > 0) {
    state.musicPlaylist = plTracks;
    return plTracks;
  }
  const fallback = getTracksForPlaylist('__all__', '');
  state.musicPlaylist = fallback;
  return fallback;
}

function getVideoMediaPlaylist() {
  const allVideos = (state.libraryFiles || []).filter(f => f.type === 'video' && f.category !== 'Müzik');
  if (state.currentTrack && state.currentTrack.type === 'video' && state.currentTrack.series && state.currentTrack.series !== 'Müzik') {
    const seriesEps = allVideos.filter(f => f.series === state.currentTrack.series);
    if (seriesEps.length > 1) {
      return seriesEps.slice().sort((a, b) => a.name.localeCompare(b.name, 'tr', { numeric: true }));
    }
  }
  const sortMode = state.libSortBy || 'name';
  return allVideos.slice().sort((a, b) => {
    if (sortMode === 'date') return (b.mtime || 0) - (a.mtime || 0);
    if (sortMode === 'size') return (b.raw_size || 0) - (a.raw_size || 0);
    return a.name.localeCompare(b.name, 'tr', { numeric: true });
  });
}

document.getElementById('btn-next').onclick = () => {
  if (isVideoNavigationContext()) {
    playNextVideoMedia();
  } else {
    playNextTrack();
  }
};

document.getElementById('btn-prev').onclick = () => {
  if (isVideoNavigationContext()) {
    playPrevVideoMedia();
    return;
  }
  if (state.currentTrack && state.currentTrack.type !== 'video' && audioEl && audioEl.currentTime > 3) {
    audioEl.currentTime = 0;
    audioEl.play();
    showToast('⏪ Şarkı başa sarıldı');
    return;
  }
  playPrevTrack();
};

function playNextTrack() {
  if (Array.isArray(state.upNextQueue) && state.upNextQueue.length > 0) {
    const queuedNext = state.upNextQueue.shift();
    if (queuedNext) {
      _playResolvedTrackItem(queuedNext, state.activePlayingPlaylistId || '__all__', state.musicPlaylist, state.musicIndex);
      showToast(`⏭ ${queuedNext.name}`);
      return;
    }
  }
  if (state.playbackContext !== 'playlist' && state.currentTrack && state.currentTrack.is_stream && isAutoplayActiveForCurrentContext()) {
    if (typeof playNextRecommendedSong === 'function' && playNextRecommendedSong()) {
      return;
    }
  }
  if (!state.activePlayingPlaylistId) {
    state.activePlayingPlaylistId = state.currentMusicPlaylistId || '__all__';
  }
  const tracks = getMusicPlaylistTracks();
  if (!tracks || tracks.length === 0) {
    if (state.playbackContext !== 'playlist' && isAutoplayActiveForCurrentContext() && typeof playNextRecommendedSong === 'function' && playNextRecommendedSong()) {
      return;
    }
    showToast('ℹ️ Seçili çalma listesinde müzik bulunamadı.');
    return;
  }
  if (state.currentTrack) {
    const curIdx = tracks.findIndex(t => t.path === state.currentTrack.path);
    if (curIdx !== -1) state.musicIndex = curIdx;
  }
  if (state.isShuffle && tracks.length > 1) {
    let nextIdx = Math.floor(Math.random() * tracks.length);
    if (nextIdx === state.musicIndex) nextIdx = (nextIdx + 1) % tracks.length;
    state.musicIndex = nextIdx;
  } else {
    state.musicIndex = ((typeof state.musicIndex === 'number' ? state.musicIndex : -1) + 1) % tracks.length;
  }
  const nextSong = tracks[state.musicIndex];
  _playResolvedTrackItem(nextSong, state.activePlayingPlaylistId, tracks, state.musicIndex);
  showToast(`⏭ ${getPlaylistDisplayName(state.activePlayingPlaylistId)}: ${nextSong.name}`);
}

function playPrevTrack() {
  if (!state.activePlayingPlaylistId) {
    state.activePlayingPlaylistId = state.currentMusicPlaylistId || '__all__';
  }
  const tracks = getMusicPlaylistTracks();
  if (!tracks || tracks.length === 0) {
    showToast('ℹ️ Seçili çalma listesinde müzik bulunamadı.');
    return;
  }
  if (state.currentTrack) {
    const curIdx = tracks.findIndex(t => t.path === state.currentTrack.path);
    if (curIdx !== -1) state.musicIndex = curIdx;
  }
  const baseIdx = typeof state.musicIndex === 'number' && state.musicIndex >= 0 ? state.musicIndex : 0;
  state.musicIndex = (baseIdx - 1 + tracks.length) % tracks.length;
  const prevSong = tracks[state.musicIndex];
  playMediaItem(prevSong);
  showToast(`⏮ ${getPlaylistDisplayName(state.activePlayingPlaylistId)}: ${prevSong.name}`);
}

function playNextVideoMedia(autoAdvance = false) {
  const allowTabSwitch = !autoAdvance || state.currentTab === 'tab-sinema';
  if (state.currentTrack && state.currentTrack.is_stream && state.onlineStreamQueue && state.onlineStreamQueue.length > 1) {
    const curIdx = state.onlineStreamQueue.findIndex(v => v.url === state.currentTrack.source_url || v.id === state.currentTrack.video_id);
    const nextIdx = (curIdx + 1) % state.onlineStreamQueue.length;
    const nextEntry = state.onlineStreamQueue[nextIdx];
    if (nextEntry) {
      window.streamMediaDirect(nextEntry.url, 'video', { ...nextEntry, autoSwitchTab: allowTabSwitch });
      return;
    }
  }
  const vids = getVideoMediaPlaylist();
  if (!vids || vids.length === 0) {
    showToast('ℹ️ Kütüphanede oynatılacak başka video medya bulunamadı.');
    return;
  }
  let curIdx = state.currentTrack ? vids.findIndex(v => v.path === state.currentTrack.path) : -1;
  const nextIdx = (curIdx + 1) % vids.length;
  const nextVid = vids[nextIdx];
  playMediaItem(nextVid, 0, { autoSwitchTab: allowTabSwitch });
  showToast(`⏭ Sonraki Medya: ${nextVid.name}`);
}

function playPrevVideoMedia() {
  if (videoEl && videoEl.currentTime > 3) {
    commitSeekToSeconds(videoEl, 0);
    if (videoEl.paused) {
      videoEl.play().catch(() => {});
    }
    if (state.isDualStreamHD && audioEl && (audioEl.src || audioEl.currentSrc) && audioEl.paused) {
      audioEl.play().catch(() => {});
    }
    showToast('⏪ Video başa sarıldı');
    return;
  }
  if (state.currentTrack && state.currentTrack.is_stream && state.onlineStreamQueue && state.onlineStreamQueue.length > 1) {
    let curIdx = state.onlineStreamQueue.findIndex(v => v.url === state.currentTrack.source_url || v.id === state.currentTrack.video_id);
    if (curIdx < 0) curIdx = 0;
    const prevIdx = (curIdx - 1 + state.onlineStreamQueue.length) % state.onlineStreamQueue.length;
    const prevEntry = state.onlineStreamQueue[prevIdx];
    if (prevEntry) {
      window.streamMediaDirect(prevEntry.url, 'video', prevEntry);
      return;
    }
  }
  const vids = getVideoMediaPlaylist();
  if (!vids || vids.length === 0) {
    showToast('ℹ️ Kütüphanede oynatılacak başka video medya bulunamadı.');
    return;
  }
  let curIdx = state.currentTrack ? vids.findIndex(v => v.path === state.currentTrack.path) : 0;
  if (curIdx < 0) curIdx = 0;
  const prevIdx = (curIdx - 1 + vids.length) % vids.length;
  const prevVid = vids[prevIdx];
  playMediaItem(prevVid, 0);
  showToast(`⏮ Önceki Medya: ${prevVid.name}`);
}

// Süre ve İlerleme
const seekSlider = document.getElementById('seek-slider');
const timeCurrent = document.getElementById('time-current');
const timeDuration = document.getElementById('time-duration');

function setupMediaEvents(el) {
  if (el === videoEl) {
    let _videoWaitingDebounce = null;
    videoEl.addEventListener('waiting', () => {
      if (_videoWaitingDebounce) clearTimeout(_videoWaitingDebounce);
      _videoWaitingDebounce = setTimeout(() => {
        if (state.isDualStreamHD && audioEl && !audioEl.paused && videoEl.paused) {
          audioEl.pause();
        }
      }, 500);
    });

    videoEl.addEventListener('playing', () => {
      if (_videoWaitingDebounce) {
        clearTimeout(_videoWaitingDebounce);
        _videoWaitingDebounce = null;
      }
      if (videoEl.readyState >= 2 && (videoEl.videoWidth || 0) > 0) {
        hideCinemaLoadingOverlay();
        if (state.isDualStreamHD && audioEl && (audioEl.src || audioEl.currentSrc)) {
          videoEl.muted = true;
          if (videoEl.readyState >= 3 && audioEl.readyState >= 2 && Math.abs(audioEl.currentTime - videoEl.currentTime) > 0.35) {
            try { audioEl.currentTime = videoEl.currentTime; } catch (e) {}
          }
          if (audioEl.paused) {
            audioEl.muted = Boolean(state.isMuted);
            audioEl.play().catch(() => {});
          }
        }
      }
    });

    let _videoSeekWatchdog = null;
    videoEl.addEventListener('seeking', () => {
      if (_videoSeekWatchdog) clearTimeout(_videoSeekWatchdog);
      _videoSeekWatchdog = setTimeout(() => {
        if (videoEl.seeking) {
          console.warn("[MediaSeek] Seek 2.5s'dir bekliyor, demuxer uyarılıyor...");
          try {
            if (videoEl.paused && state.isPlaying) {
              videoEl.play().catch(() => {});
            } else if (videoEl.duration && isFinite(videoEl.duration)) {
              videoEl.currentTime = Math.min(Math.max(0, videoEl.duration - 0.5), Math.max(0, videoEl.currentTime + 0.01));
            }
          } catch (e) {}
        }
      }, 2500);
      if (state.isDualStreamHD && audioEl && (audioEl.src || audioEl.currentSrc)) {
        if (!audioEl.paused) {
          try { audioEl.pause(); } catch (e) {}
        }
      }
    });
    videoEl.addEventListener('seeked', () => {
      if (_videoSeekWatchdog) {
        clearTimeout(_videoSeekWatchdog);
        _videoSeekWatchdog = null;
      }
      if (state.isPlaying && videoEl.paused) {
        videoEl.play().catch(() => {});
      }
      if (state.isDualStreamHD && audioEl && (audioEl.src || audioEl.currentSrc)) {
        videoEl.muted = true;
        try { audioEl.currentTime = videoEl.currentTime; } catch (e) {}
        if (state.isPlaying && !videoEl.paused) {
          audioEl.muted = Boolean(state.isMuted);
          audioEl.play().catch(() => {});
        }
      }
    });
    videoEl.addEventListener('ratechange', () => {
      if (state.isDualStreamHD && audioEl) {
        audioEl.playbackRate = videoEl.playbackRate || 1;
      }
    });
  }

  let _lastDriftSyncTime = 0;
  el.addEventListener('timeupdate', () => {
    if (el === audioEl && state.isDualStreamHD) return;
    if (!el.duration || !isFinite(el.duration)) return;
    if (el === videoEl && el.currentTime > 0 && !el.paused && el.readyState >= 2 && (el.videoWidth || 0) > 0) {
      hideCinemaLoadingOverlay();
    }
    if (state.isUserSeeking) return; // Kullanıcı slider'ı kaydırırken UI'ı geri ezme!
    const pct = (el.currentTime / el.duration) * 100;
    if (seekSlider) seekSlider.value = pct;
    if (timeCurrent) timeCurrent.textContent = formatSeconds(el.currentTime);
    if (timeDuration) timeDuration.textContent = formatSeconds(el.duration);
    if (el === audioEl && isAutoplayActiveForCurrentContext() && state.currentTrack && !state._radioPreparedTrack && !state._radioLookaheadTriggered) {
      const remSec = el.duration - el.currentTime;
      if (remSec > 2 && remSec <= 42 && typeof triggerRadioLookahead === 'function') {
        state._radioLookaheadTriggered = true;
        triggerRadioLookahead(state.currentTrack, false);
      }
    }
    if (el === videoEl) {
      const cinSeek = document.getElementById('cinema-seek-slider');
      const cinTime = document.getElementById('cinema-time-display');
      if (cinSeek) cinSeek.value = pct;
      if (cinTime) cinTime.textContent = `${formatSeconds(el.currentTime)} / ${formatSeconds(el.duration)}`;
      if (state.currentTrack && state.currentTrack.path && el.currentTime > 5) {
        state.playbackPositions[state.currentTrack.path] = el.currentTime;
      }
      // Dual-Stream HD Drift Düzeltici (yalnızca readyState >= 3 ve drift > 0.35s iken)
      if (state.isDualStreamHD && !videoEl.paused && !videoEl.seeking && audioEl && (audioEl.src || audioEl.currentSrc)) {
        if (!videoEl.muted) videoEl.muted = true;
        if (videoEl.readyState >= 3 && audioEl.readyState >= 2) {
          const drift = Math.abs(videoEl.currentTime - audioEl.currentTime);
          const nowMs = Date.now();
          if (drift > 0.35 && (nowMs - _lastDriftSyncTime > 1200)) {
            _lastDriftSyncTime = nowMs;
            try { audioEl.currentTime = videoEl.currentTime; } catch (e) {}
          }
          if (audioEl.paused) {
            audioEl.muted = Boolean(state.isMuted);
            audioEl.play().catch(() => {});
          }
        }
      }
    }
  });

  el.addEventListener('ended', () => {
    if (el === audioEl && state.isDualStreamHD) return;
    if (state.repeatMode === 'one') {
      el.currentTime = 0;
      if (el === videoEl && state.isDualStreamHD && (audioEl.src || audioEl.currentSrc)) {
        try { audioEl.currentTime = 0; } catch (e) {}
        audioEl.play().catch(() => {});
      }
      el.play().catch(() => {});
      return;
    }
    if (el === videoEl) {
      if (state.isDualStreamHD && audioEl) audioEl.pause();
      if (state.currentTrack && state.currentTrack.is_stream && state.onlineStreamQueue && state.onlineStreamQueue.length > 1) {
        const curIdx = state.onlineStreamQueue.findIndex(v => v.url === state.currentTrack.source_url || v.id === state.currentTrack.video_id);
        if (curIdx >= 0 && curIdx < state.onlineStreamQueue.length - 1) {
          playNextVideoMedia(true);
          return;
        }
      }
      const vids = getVideoMediaPlaylist();
      const curIdx = state.currentTrack ? vids.findIndex(v => v.path === state.currentTrack.path) : -1;
      if (vids.length > 1 && (state.repeatMode === 'all' || (curIdx >= 0 && curIdx < vids.length - 1))) {
        playNextVideoMedia(true);
      } else {
        state.isPlaying = false;
        updatePlayPauseUI(false);
      }
      return;
    }
    // Çalma listesi modunda (playbackContext === 'playlist') Otomatik Müzik KESİNLİKLE çalışmasın
    if (state.playbackContext === 'playlist') {
      const tracks = getMusicPlaylistTracks();
      if (!tracks || tracks.length === 0) {
        state.isPlaying = false;
        updatePlayPauseUI(false);
        broadcastPlayerState(true);
        return;
      }
      if (state.currentTrack) {
        const cIdx = tracks.findIndex(t => t.path === state.currentTrack.path);
        if (cIdx !== -1) state.musicIndex = cIdx;
      }
      if (!state.isShuffle && state.musicIndex >= tracks.length - 1) {
        if (state.repeatMode === 'all') {
          state.musicIndex = 0;
          _playResolvedTrackItem(tracks[0], state.activePlayingPlaylistId, tracks, 0);
        } else {
          state.isPlaying = false;
          updatePlayPauseUI(false);
          broadcastPlayerState(true);
        }
        return;
      }
      playNextTrack();
      return;
    }
    // Eğer şu an canlı öneri akışı çalıyorsa ve Otomatik Müzik açıksa sıradaki öneriyi çal
    if (state.currentTrack && state.currentTrack.is_stream && isAutoplayActiveForCurrentContext()) {
      if (typeof playNextRecommendedSong === 'function' && playNextRecommendedSong()) {
        return;
      }
    }
    const tracks = getMusicPlaylistTracks();
    if (tracks && tracks.length > 0) {
      if (state.repeatMode === 'off' && state.musicIndex >= tracks.length - 1) {
        if (isAutoplayActiveForCurrentContext() && typeof playNextRecommendedSong === 'function' && playNextRecommendedSong()) {
          return;
        }
        state.isPlaying = false;
        updatePlayPauseUI(false);
        return;
      }
      playNextTrack();
    } else if (isAutoplayActiveForCurrentContext() && typeof playNextRecommendedSong === 'function' && playNextRecommendedSong()) {
      return;
    } else {
      state.isPlaying = false;
      updatePlayPauseUI(false);
    }
  });
  el.addEventListener('play', () => {
    if (el === audioEl && state.isDualStreamHD) return;
    if (el === videoEl && state.isDualStreamHD && audioEl && (audioEl.src || audioEl.currentSrc)) {
      videoEl.muted = true;
      if (videoEl.readyState >= 2 && (videoEl.videoWidth || 0) > 0) {
        if (videoEl.readyState >= 3 && Math.abs(audioEl.currentTime - videoEl.currentTime) > 0.35) {
          try { audioEl.currentTime = videoEl.currentTime; } catch (e) {}
        }
        if (audioEl.paused) {
          audioEl.muted = Boolean(state.isMuted);
          audioEl.play().catch(() => {});
        }
      }
    }
    state.isPlaying = true;
    updatePlayPauseUI(true);
  });
  el.addEventListener('pause', () => {
    if (el === audioEl && state.isDualStreamHD) return;
    if (el === videoEl && state.isDualStreamHD && audioEl) {
      audioEl.pause();
    }
    state.isPlaying = false;
    updatePlayPauseUI(false);
  });

  el.addEventListener('error', (e) => {
    if (!el.getAttribute('src') && !el.currentSrc && !window._currentHlsInstance && !window._currentAudioHlsInstance) return;
    if (el === videoEl) hideCinemaLoadingOverlay();
    console.warn("Medya oynatma uyarısı:", e);
  });
}
setupMediaEvents(audioEl);
setupMediaEvents(videoEl);

function updateSeekPreviewUI(val, fromCinema = false) {
  const targetMedia = (state.currentTrack && state.currentTrack.type === 'video') ? videoEl : audioEl;
  if (!targetMedia || !targetMedia.duration || !isFinite(targetMedia.duration)) return;

  state.isUserSeeking = true;
  const numVal = Math.max(0, Math.min(100, parseFloat(val) || 0));
  const targetTime = (numVal / 100) * targetMedia.duration;

  if (timeCurrent) timeCurrent.textContent = formatSeconds(targetTime);
  if (timeDuration) timeDuration.textContent = formatSeconds(targetMedia.duration);
  const cinTime = document.getElementById('cinema-time-display');
  if (cinTime) {
    cinTime.textContent = `${formatSeconds(targetTime)} / ${formatSeconds(targetMedia.duration)}`;
  }
  if (fromCinema && seekSlider) {
    seekSlider.value = numVal;
  } else if (!fromCinema) {
    const cinSeek = document.getElementById('cinema-seek-slider');
    if (cinSeek) cinSeek.value = numVal;
  }
}

function commitSeekToSeconds(targetMedia, targetSec) {
  if (!targetMedia || !targetMedia.duration || !isFinite(targetMedia.duration)) return;
  const maxPos = Math.max(0, targetMedia.duration - 0.5);
  const clampedTime = Math.max(0, Math.min(maxPos, Number(targetSec) || 0));

  try { targetMedia.currentTime = clampedTime; } catch (e) {}

  if (targetMedia === videoEl && state.isDualStreamHD && audioEl && (audioEl.src || audioEl.currentSrc)) {
    try { audioEl.currentTime = clampedTime; } catch (err) {}
  }

  const pct = (clampedTime / targetMedia.duration) * 100;
  if (seekSlider) seekSlider.value = pct;
  if (timeCurrent) timeCurrent.textContent = formatSeconds(clampedTime);
  if (timeDuration) timeDuration.textContent = formatSeconds(targetMedia.duration);
  const cinSeek = document.getElementById('cinema-seek-slider');
  const cinTime = document.getElementById('cinema-time-display');
  if (cinSeek) cinSeek.value = pct;
  if (cinTime) cinTime.textContent = `${formatSeconds(clampedTime)} / ${formatSeconds(targetMedia.duration)}`;

  if (state.isPlaying && targetMedia.paused) {
    targetMedia.play().catch(() => {});
  }
  if (typeof broadcastPlayerState === 'function') broadcastPlayerState(true);
}

function handleSeekCommit(val) {
  state.isUserSeeking = false;
  const targetMedia = (state.currentTrack && state.currentTrack.type === 'video') ? videoEl : audioEl;
  if (!targetMedia || !targetMedia.duration || !isFinite(targetMedia.duration)) return;
  const numVal = Math.max(0, Math.min(100, parseFloat(val) || 0));
  const finalTime = (numVal / 100) * targetMedia.duration;
  commitSeekToSeconds(targetMedia, finalTime);
}

function bindSeekSlider(sliderEl, fromCinema = false) {
  if (!sliderEl) return;
  if (!window._seekGlobalPointerUpBound) {
    window._seekGlobalPointerUpBound = true;
    window.addEventListener('pointerup', () => {
      state.isUserSeeking = false;
    });
  }
  sliderEl.addEventListener('pointerdown', () => {
    state.isUserSeeking = true;
  });
  sliderEl.addEventListener('input', (e) => {
    state.isUserSeeking = true;
    updateSeekPreviewUI(e.target.value, fromCinema);
  });
  sliderEl.addEventListener('change', (e) => {
    state.isUserSeeking = false;
    handleSeekCommit(e.target.value);
  });
  sliderEl.addEventListener('pointercancel', () => {
    state.isUserSeeking = false;
  });
}

function seekRelativeDebounced(deltaSeconds) {
  const targetMedia = (state.currentTrack && state.currentTrack.type === 'video') ? videoEl : audioEl;
  if (!targetMedia || !targetMedia.duration || !isFinite(targetMedia.duration)) return;

  const maxPos = Math.max(0, targetMedia.duration - 0.5);
  const baseTime = (_kbSeekTargetTime !== null) ? _kbSeekTargetTime : (targetMedia.currentTime || 0);
  _kbSeekTargetTime = Math.max(0, Math.min(maxPos, baseTime + (Number(deltaSeconds) || 0)));

  state.isUserSeeking = true;
  const pct = (_kbSeekTargetTime / targetMedia.duration) * 100;
  if (seekSlider) seekSlider.value = pct;
  if (timeCurrent) timeCurrent.textContent = formatSeconds(_kbSeekTargetTime);
  const cinSeek = document.getElementById('cinema-seek-slider');
  const cinTime = document.getElementById('cinema-time-display');
  if (cinSeek) cinSeek.value = pct;
  if (cinTime) cinTime.textContent = `${formatSeconds(_kbSeekTargetTime)} / ${formatSeconds(targetMedia.duration)}`;

  if (_kbSeekTimer) clearTimeout(_kbSeekTimer);
  _kbSeekTimer = setTimeout(() => {
    _kbSeekTimer = null;
    const targetSec = _kbSeekTargetTime;
    _kbSeekTargetTime = null;
    state.isUserSeeking = false;
    if (targetSec !== null) {
      commitSeekToSeconds(targetMedia, targetSec);
    }
  }, 120);
}

bindSeekSlider(seekSlider, false);

// Ses Ayarı, Arka Plan Müzik Modu ve Mute
const volSlider = document.getElementById('vol-slider');
const btnMute = document.getElementById('btn-mute');

function setPlayerVolume(val) {
  const clamped = Math.max(0, Math.min(1, parseFloat(val) || 0));
  audioEl.volume = clamped;
  videoEl.volume = clamped;
  state.volume = clamped;
  if (clamped > 0 && state.isMuted) {
    state.isMuted = false;
    audioEl.muted = false;
    videoEl.muted = state.isDualStreamHD ? true : false;
    updateMuteUI(true);
  }
  const pct = Math.round(clamped * 100);
  if (volSlider) volSlider.value = pct;
  const cVol = document.getElementById('cinema-vol-slider');
  if (cVol) cVol.value = pct;
  if (typeof broadcastPlayerState === 'function') broadcastPlayerState(true);
  clearTimeout(window._volSaveTm);
  window._volSaveTm = setTimeout(() => {
    if (window.pywebview && window.pywebview.api) window.pywebview.api.save_settings({ volume: pct });
  }, 400);
}

window.toggleBackgroundMusicMode = function(forceVal = null) {
  const nextVal = (forceVal !== null) ? Boolean(forceVal) : !state.isBackgroundMode;
  state.isBackgroundMode = nextVal;

  const btnBgBar = document.getElementById('btn-bg-mode');
  const btnBgMusic = document.getElementById('btn-music-bg-mode');

  if (btnBgBar) btnBgBar.classList.toggle('active', nextVal);
  if (btnBgMusic) btnBgMusic.classList.toggle('active', nextVal);

  if (nextVal) {
    if (state.volume > 0.25) {
      state.savedVolumeBeforeBg = state.volume;
    } else if (!state.savedVolumeBeforeBg || state.savedVolumeBeforeBg < 0.25) {
      state.savedVolumeBeforeBg = 0.85;
    }
    setPlayerVolume(0.18);
    showToast('🎧 Arka Plan / Oyun Müzik Modu Açıldı (Sohbet ve oyun seslerini bastırmayan hafif ses: %18)');
  } else {
    const restoredVol = (typeof state.savedVolumeBeforeBg === 'number' && state.savedVolumeBeforeBg > 0.1) ? state.savedVolumeBeforeBg : 0.85;
    setPlayerVolume(restoredVol);
    showToast(`🔊 Normal Ses Moduna Dönüldü (%${Math.round(restoredVol * 100)})`);
  }

  if (typeof broadcastPlayerState === 'function') broadcastPlayerState(true);
  syncDiscordPresence();
};

const btnBgBar = document.getElementById('btn-bg-mode');
if (btnBgBar) btnBgBar.onclick = () => window.toggleBackgroundMusicMode();

const btnBgMusic = document.getElementById('btn-music-bg-mode');
if (btnBgMusic) btnBgMusic.onclick = () => window.toggleBackgroundMusicMode();

volSlider.addEventListener('input', (e) => {
  const val = parseFloat(e.target.value) / 100;
  if (state.isBackgroundMode && val > 0.35) {
    state.isBackgroundMode = false;
    const bBar = document.getElementById('btn-bg-mode');
    const bMus = document.getElementById('btn-music-bg-mode');
    if (bBar) bBar.classList.remove('active');
    if (bMus) bMus.classList.remove('active');
    syncDiscordPresence();
  }
  setPlayerVolume(val);
});

function updateMuteUI(silentToast = false) {
  const cinMuteBtn = document.getElementById('cinema-btn-mute');
  const cinVolSl = document.getElementById('cinema-vol-slider');
  if (state.isMuted) {
    btnMute.classList.add('muted');
    btnMute.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="2" y1="2" x2="22" y2="22" stroke="#EF4444" stroke-width="2.5"/><line x1="23" y1="9" x2="17" y2="15" stroke="#EF4444" stroke-width="2"/><line x1="17" y1="9" x2="23" y2="15" stroke="#EF4444" stroke-width="2"/></svg>';
    btnMute.setAttribute('data-tooltip', 'Sesi Aç (M) - Sessizde');
    volSlider.style.opacity = '0.35';
    if (cinMuteBtn) {
      cinMuteBtn.classList.add('muted');
      cinMuteBtn.innerHTML = '<svg id="cinema-vol-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="2" y1="2" x2="22" y2="22" stroke="#EF4444" stroke-width="2.5"/><line x1="23" y1="9" x2="17" y2="15" stroke="#EF4444" stroke-width="2"/><line x1="17" y1="9" x2="23" y2="15" stroke="#EF4444" stroke-width="2"/></svg>';
      cinMuteBtn.setAttribute('data-tooltip', 'Sesi Aç (M) - Sessizde');
    }
    if (cinVolSl) cinVolSl.style.opacity = '0.35';
    if (!silentToast) showToast('🔇 Sessize alındı');
  } else {
    btnMute.classList.remove('muted');
    btnMute.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
    btnMute.setAttribute('data-tooltip', 'Sesi Kapat (M)');
    volSlider.style.opacity = '1';
    if (cinMuteBtn) {
      cinMuteBtn.classList.remove('muted');
      cinMuteBtn.innerHTML = '<svg id="cinema-vol-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
      cinMuteBtn.setAttribute('data-tooltip', 'Sesi Kapat / Aç (M)');
    }
    if (cinVolSl) cinVolSl.style.opacity = '1';
    if (!silentToast) showToast('🔊 Ses açıldı');
  }
}

btnMute.onclick = () => {
  state.isMuted = !state.isMuted;
  audioEl.muted = state.isMuted;
  videoEl.muted = state.isDualStreamHD ? true : state.isMuted;
  updateMuteUI();
  if (typeof broadcastPlayerState === 'function') broadcastPlayerState(true);
};

// ---------------- 9. SİNEMA VE YARDIMCI KONTROLLER ----------------
document.getElementById('btn-open-in-vlc').onclick = () => {
  if (state.currentTrack) {
    const targetPath = state.currentTrack.is_stream ? (state.currentTrack.url || state.currentTrack.source_url) : state.currentTrack.path;
    if (targetPath) {
      openInExternalPlayer(targetPath);
      return;
    }
  }
  showToast('Lütfen önce bir video seçin.');
};

const btnRepairCurVideo = document.getElementById('btn-repair-current-video');
if (btnRepairCurVideo) {
  btnRepairCurVideo.onclick = () => {
    if (state.currentTrack && !state.currentTrack.is_stream && state.currentTrack.path) {
      window.repairMediaFile(state.currentTrack.path, videoEl ? (videoEl.currentTime || 0) : 0);
    } else {
      showToast('ℹ️ Yalnızca bilgisayara indirilmiş yerel videolar onarılabilir.');
    }
  };
}

document.getElementById('btn-open-external-video').onclick = () => {
  window.pywebview.api.open_external_file().then(file => {
    if (file) playMediaItem(file);
  });
};

const btnStreamUrlDialog = document.getElementById('btn-stream-url-dialog');
if (btnStreamUrlDialog) {
  btnStreamUrlDialog.onclick = () => {
    window.showCustomPrompt(
      '🌐 İndirmeden Video İzle (Canlı Akış)',
      'İzlemek istediğiniz YouTube / Web video bağlantısını yapıştırın veya doğrudan video adını yazın:',
      '',
      (val) => {
        if (val && val.trim()) {
          window.streamMediaDirect(val.trim(), 'video', { title: val.trim() });
        }
      },
      null,
      'Örn: https://www.youtube.com/watch?v=... veya Barış Özcan'
    );
  };
}

const btnDlCurStream = document.getElementById('btn-download-current-stream');
if (btnDlCurStream) {
  btnDlCurStream.onclick = () => {
    if (state.currentTrack) {
      const dlTarget = state.currentTrack.page_url || state.currentTrack.source_url || state.currentTrack.url;
      const dlTag = (state.currentTrack.is_series_portal || state.currentTrack.category === 'Dizi_Seri') ? 'Dizi_Seri' : 'İzlemelik';
      if (dlTarget) {
        window.pywebview.api.download_single(dlTarget, 'MP4_BEST', dlTag, '', true).then(() => {
          showToast(`⚡ '${state.currentTrack.name}' indirme kuyruğunda başlatıldı!`);
        });
      }
    }
  };
}

const btnDlCurMusStream = document.getElementById('btn-download-current-music-stream');
if (btnDlCurMusStream) {
  btnDlCurMusStream.onclick = () => {
    if (state.currentTrack) {
      const dlTarget = state.currentTrack.page_url || state.currentTrack.source_url || state.currentTrack.url;
      if (dlTarget) {
        window.pywebview.api.download_single(dlTarget, 'MP3_320', 'Müzik', '', true).then(() => {
          showToast(`📥 '${state.currentTrack.name}' MP3 (320kbps) olarak indiriliyor!`);
        });
      }
    }
  };
}

// En-Boy ve Hız açılır menü dinleyicileri aşağıda v3.3/v4.0 motorunda yönetilir
document.getElementById('btn-sub-minus').onclick = () => adjustSubDelay(-50);
document.getElementById('btn-sub-plus').onclick = () => adjustSubDelay(50);

const subDelayLabelEl = document.getElementById('sub-delay-val');
if (subDelayLabelEl) {
  subDelayLabelEl.style.cursor = 'pointer';
  subDelayLabelEl.setAttribute('data-tooltip', 'Harici Altyazı (.srt / .vtt) Seçmek İçin Tıklayın');
  subDelayLabelEl.onclick = () => {
    if (window.pywebview && window.pywebview.api && window.pywebview.api.select_subtitle_file) {
      window.pywebview.api.select_subtitle_file().then(sub => {
        if (sub && sub.url) {
          if (state.currentTrack) state.currentTrack.sub_url = sub.url;
          attachSubtitleTrackToVideo(sub.url);
          showToast(`💬 Altyazı yüklendi: ${sub.name}`);
        }
      });
    }
  };
}

function attachSubtitleTrackToVideo(subUrl) {
  if (!videoEl) return;
  Array.from(videoEl.querySelectorAll('track')).forEach(t => t.remove());
  state.subtitleAppliedOffsetMs = 0;
  const btnToggleSub = document.getElementById('btn-toggle-subtitles');
  if (btnToggleSub) btnToggleSub.classList.toggle('active', Boolean(subUrl));
  if (!subUrl) return;
  const trk = document.createElement('track');
  trk.kind = 'subtitles';
  trk.label = 'Türkçe / Altyazı';
  trk.srclang = 'tr';
  trk.src = subUrl;
  trk.default = true;
  trk.addEventListener('load', () => {
    try {
      if (trk.track) {
        trk.track.mode = 'showing';
        if (btnToggleSub) btnToggleSub.classList.add('active');
        if (state.subtitleDelayMs !== 0) {
          applyCueOffsetDelta(state.subtitleDelayMs);
          state.subtitleAppliedOffsetMs = state.subtitleDelayMs;
        }
      }
    } catch (e) {}
  });
  videoEl.appendChild(trk);
  if (videoEl.textTracks && videoEl.textTracks[0]) {
    try { videoEl.textTracks[0].mode = 'showing'; } catch (e) {}
  }
}

function applyCueOffsetDelta(deltaMs) {
  if (!videoEl || !videoEl.textTracks) return false;
  const deltaSec = deltaMs / 1000.0;
  let shiftedCount = 0;
  for (let i = 0; i < videoEl.textTracks.length; i++) {
    const tt = videoEl.textTracks[i];
    if (tt && tt.cues) {
      for (let j = 0; j < tt.cues.length; j++) {
        const cue = tt.cues[j];
        cue.startTime = Math.max(0, cue.startTime + deltaSec);
        cue.endTime = Math.max(cue.startTime + 0.1, cue.endTime + deltaSec);
        shiftedCount++;
      }
    }
  }
  return shiftedCount > 0;
}

function adjustSubDelay(ms) {
  state.subtitleDelayMs += ms;
  const applied = applyCueOffsetDelta(ms);
  if (applied) {
    state.subtitleAppliedOffsetMs = (state.subtitleAppliedOffsetMs || 0) + ms;
  }
  const lbl = document.getElementById('sub-delay-val');
  if (lbl) lbl.textContent = `${state.subtitleDelayMs} ms`;
  showToast(`💬 Altyazı gecikmesi: ${state.subtitleDelayMs > 0 ? '+' : ''}${state.subtitleDelayMs} ms`);
}

const btnToggleSub = document.getElementById('btn-toggle-subtitles');
if (btnToggleSub) {
  btnToggleSub.onclick = () => {
    if (!videoEl || !videoEl.textTracks || videoEl.textTracks.length === 0) {
      showToast('⚠️ Bu video için yüklü altyazı yok. (Altyazı seçmek için "Altyazı Ekle" butonunu kullanabilirsiniz)');
      return;
    }
    const currentMode = videoEl.textTracks[0].mode;
    const isShowing = currentMode === 'showing';
    videoEl.textTracks[0].mode = isShowing ? 'hidden' : 'showing';
    btnToggleSub.classList.toggle('active', !isShowing);
    showToast(!isShowing ? '💬 Altyazı Açıldı' : '💬 Altyazı Kapatıldı');
  };
}

const btnSelectSubFile = document.getElementById('btn-select-sub-file');
if (btnSelectSubFile) {
  btnSelectSubFile.onclick = () => {
    if (window.pywebview && window.pywebview.api && window.pywebview.api.select_subtitle_file) {
      window.pywebview.api.select_subtitle_file().then(sub => {
        if (sub && sub.url) {
          if (state.currentTrack) state.currentTrack.sub_url = sub.url;
          attachSubtitleTrackToVideo(sub.url);
          showToast(`💬 Altyazı yüklendi: ${sub.name}`);
        }
      });
    }
  };
}

document.getElementById('btn-take-snapshot').onclick = () => {
  if (!videoEl.videoWidth) {
    showToast('Yakalanacak aktif video karesi yok.');
    return;
  }
  const canvas = document.createElement('canvas');
  canvas.width = videoEl.videoWidth;
  canvas.height = videoEl.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
  window.pywebview.api.save_screenshot(canvas.toDataURL('image/png')).then(p => {
    loadLibrary(true);
    showToast('📸 Kare yakalandı! (Kütüphanem > 📸 Yakalanan Kareler sekmesinden görebilirsiniz)');
  });
};

// YouTube Tarzı Sinema Alt Kontrol Barı Bağlantıları (v4.0 Mature)
const cinSeekSlider = document.getElementById('cinema-seek-slider');
if (cinSeekSlider) {
  bindSeekSlider(cinSeekSlider, true);
}
const cinBtnPlay = document.getElementById('cinema-btn-play');
if (cinBtnPlay) cinBtnPlay.onclick = togglePlayPause;
const cinBtnPrev = document.getElementById('cinema-btn-prev');
if (cinBtnPrev) cinBtnPrev.onclick = () => playPrevVideoMedia();
const cinBtnNext = document.getElementById('cinema-btn-next');
if (cinBtnNext) cinBtnNext.onclick = () => playNextVideoMedia();
const cinBtnRew10 = document.getElementById('cinema-btn-rew10');
if (cinBtnRew10) cinBtnRew10.onclick = () => seekRelative(-10);
const cinBtnFwd10 = document.getElementById('cinema-btn-fwd10');
if (cinBtnFwd10) cinBtnFwd10.onclick = () => seekRelative(10);
const cinBtnMute = document.getElementById('cinema-btn-mute');
if (cinBtnMute) cinBtnMute.onclick = () => btnMute.click();
const cinVolSlider = document.getElementById('cinema-vol-slider');
if (cinVolSlider) {
  cinVolSlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value) / 100;
    audioEl.volume = val;
    videoEl.volume = val;
    state.volume = val;
    if (val > 0 && state.isMuted) {
      state.isMuted = false;
      audioEl.muted = false;
      videoEl.muted = state.isDualStreamHD ? true : false;
      updateMuteUI(true);
    }
    volSlider.value = e.target.value;
    if (typeof broadcastPlayerState === 'function') broadcastPlayerState(false);
    clearTimeout(window._volSaveTm);
    window._volSaveTm = setTimeout(() => {
      if (window.pywebview && window.pywebview.api) window.pywebview.api.save_settings({ volume: Math.round(val * 100) });
    }, 400);
  });
}

document.getElementById('btn-cinema-fullscreen').onclick = () => {
  if (!document.fullscreenElement) cinemaStage.requestFullscreen();
  else document.exitFullscreen();
};

// ---------------- 10. AYARLAR, KLASÖR & KISAYOLLAR ----------------
document.querySelectorAll('.theme-card').forEach(card => {
  card.onclick = () => {
    const themeId = card.dataset.themeId;
    document.querySelectorAll('.theme-card').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    document.documentElement.setAttribute('data-theme', themeId);
    try { localStorage.setItem('revs_theme', themeId); } catch (e) {}
    if (typeof window.applyThemeLogos === 'function') window.applyThemeLogos(themeId);
    window.pywebview.api.save_settings({ theme: themeId });
    if (typeof broadcastPlayerState === 'function') broadcastPlayerState();
    showToast(`🎨 Tema tüm uygulamaya uygulandı: ${card.querySelector('strong').textContent}`);
  };
});



document.getElementById('btn-change-folder').onclick = () => {
  window.pywebview.api.select_folder().then(folder => {
    if (folder) {
      document.getElementById('setting-download-dir').value = folder;
      showToast('İndirme klasörü güncellendi.');
    }
  });
};

document.getElementById('btn-open-folder').onclick = () => {
  window.pywebview.api.open_download_folder();
};

document.getElementById('btn-mini-mode').onclick = () => {
  window.pywebview.api.toggle_mini_mode();
};

const btnGotoCinema = document.getElementById('btn-goto-cinema');
if (btnGotoCinema) btnGotoCinema.onclick = () => switchTab('tab-sinema');

const btnGotoEq = document.getElementById('btn-goto-eq');
if (btnGotoEq) btnGotoEq.onclick = () => switchTab('tab-ekolayzer');



// ---------------- DİNAMİK KLAVYE KISAYOL DİNLEYİCİSİ ----------------
window.addEventListener('keydown', (e) => {
  // Eğer tuş ataması dinleniyorsa
  if (state.listeningShortcutAction) {
    e.preventDefault();
    e.stopPropagation();
    if (e.code === 'Escape') {
      state.listeningShortcutAction = null;
      renderShortcutsConfig();
      showToast('Kısayol ataması iptal edildi.');
      return;
    }
    state.shortcuts[state.listeningShortcutAction] = e.code;
    const assignedAction = state.listeningShortcutAction;
    state.listeningShortcutAction = null;
    saveShortcuts();
    renderShortcutsConfig();
    showToast(`⌨️ '${assignedAction}' için kısayol '${e.code}' olarak atandı.`);
    return;
  }

  // Metin kutusu veya form alanındaysa kısayolları yoksay
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;

  const code = e.code;
  const sc = state.shortcuts;

  if (code && code === sc.play_pause) {
    e.preventDefault();
    togglePlayPause();
  } else if (code && code === sc.fullscreen) {
    e.preventDefault();
    const btnFs = document.getElementById('btn-cinema-fullscreen');
    if (btnFs) btnFs.click();
  } else if (code && code === sc.snapshot) {
    e.preventDefault();
    const btnSn = document.getElementById('btn-take-snapshot');
    if (btnSn) btnSn.click();
  } else if (code && code === sc.mute) {
    e.preventDefault();
    btnMute.click();
  } else if (code && code === sc.seek_backward) {
    e.preventDefault();
    seekRelativeDebounced(-5);
  } else if (code && code === sc.seek_forward) {
    e.preventDefault();
    seekRelativeDebounced(5);
  } else if (code && code === sc.prev_track) {
    e.preventDefault();
    if (state.currentTab === 'tab-sinema' || document.fullscreenElement) {
      playPrevVideoMedia();
    } else {
      document.getElementById('btn-prev').click();
    }
  } else if (code && code === sc.next_track) {
    e.preventDefault();
    if (state.currentTab === 'tab-sinema' || document.fullscreenElement) {
      playNextVideoMedia();
    } else {
      document.getElementById('btn-next').click();
    }
  } else if (code && code === sc.vol_up) {
    e.preventDefault();
    volSlider.value = Math.min(100, parseInt(volSlider.value) + 5);
    volSlider.dispatchEvent(new Event('input'));
  } else if (code && code === sc.vol_down) {
    e.preventDefault();
    volSlider.value = Math.max(0, parseInt(volSlider.value) - 5);
    volSlider.dispatchEvent(new Event('input'));
  } else if (code === 'KeyG' && (state.currentTab === 'tab-sinema' || document.fullscreenElement)) {
    adjustSubDelay(-50);
  } else if (code === 'KeyH' && (state.currentTab === 'tab-sinema' || document.fullscreenElement)) {
    adjustSubDelay(50);
  }
});

// Yardımcılar (Tam Ekran Uyumlu Toast & Özel Karakter Korumalı Kaçış Fonksiyonları)
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  const host = document.fullscreenElement || document.body;
  if (toast.parentElement !== host) {
    host.appendChild(toast);
  }
  const outMsg = (window.RevsI18n && typeof window.RevsI18n.translateText === 'function')
    ? window.RevsI18n.translateText(String(msg || ''))
    : String(msg || '');
  toast.textContent = outMsg;
  toast.style.display = 'block';
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => { toast.style.display = 'none'; }, 3500);
}

document.addEventListener('fullscreenchange', () => {
  const host = document.fullscreenElement || document.body;
  const toast = document.getElementById('toast');
  if (toast && toast.parentElement !== host) host.appendChild(toast);
  if (floatingTooltipEl && floatingTooltipEl.parentElement !== host) host.appendChild(floatingTooltipEl);
});

function formatSeconds(sec) {
  if (!sec || isNaN(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function escapeJs(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '')
    .replace(/\n/g, '\\n')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Ayar nesnesini arayüze senkron (0 ms FOUC) uygulayan çekirdek fonksiyon
function applySettingsUI(cfg) {
  if (!cfg || typeof cfg !== 'object') return;
  if (window.RevsI18n && (cfg.language || cfg.effective_language)) {
    const langPref = String(cfg.language || 'auto').toLowerCase();
    const effLang = (cfg.effective_language === 'tr' || cfg.effective_language === 'en')
      ? cfg.effective_language
      : (langPref === 'en' ? 'en' : (langPref === 'tr' ? 'tr' : window.RevsI18n.getLang()));
    const langSel = document.getElementById('setting-language');
    if (langSel && (langPref === 'auto' || langPref === 'tr' || langPref === 'en')) {
      langSel.value = langPref;
    }
    if (window.RevsI18n.getLang() !== effLang || window.RevsI18n.getPref() !== langPref) {
      window.RevsI18n.setLang(effLang, langPref);
    }
  }
  applyBackgroundAmbiance(cfg);
  if (typeof applyObsSettingsUI === 'function') applyObsSettingsUI(cfg);
  if (cfg.theme) {
    document.documentElement.setAttribute('data-theme', cfg.theme);
    try { localStorage.setItem('revs_theme', cfg.theme); } catch (e) {}
    if (typeof window.applyThemeLogos === 'function') window.applyThemeLogos(cfg.theme);
    const card = document.querySelector(`.theme-card[data-theme-id="${cfg.theme}"]`);
    if (card) {
      document.querySelectorAll('.theme-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
    }
  }
  const dlDirInput = document.getElementById('setting-download-dir');
  if (dlDirInput) {
    dlDirInput.value = cfg.download_dir || cfg.default_download_dir || '';
  }
  const discordToggleEl = document.getElementById('setting-discord-toggle');
  if (discordToggleEl && typeof cfg.discord_enabled === 'boolean') {
    discordToggleEl.checked = cfg.discord_enabled;
  }
  if (cfg.discord_client_id) {
    const cidInput = document.getElementById('setting-discord-cid');
    if (cidInput) cidInput.value = cfg.discord_client_id;
  }
  if (cfg.youtube_browser_cookies) {
    const cookieSelect = document.getElementById('setting-youtube-cookies');
    if (cookieSelect) cookieSelect.value = cfg.youtube_browser_cookies;
  }
  if (cfg.mini_theme) {
    const miniAlias = { oled: 'obsidian', blue: 'nebula', amber: 'glass' };
    const normMini = miniAlias[String(cfg.mini_theme).toLowerCase()] || cfg.mini_theme;
    state.mini_theme = normMini;
    const mThemeSel = document.getElementById('setting-mini-theme');
    if (mThemeSel) mThemeSel.value = normMini;
  }
  if (cfg.mini_size) {
    state.mini_size = cfg.mini_size;
    const mSizeSel = document.getElementById('setting-mini-size');
    if (mSizeSel) mSizeSel.value = cfg.mini_size;
  }
  if (typeof cfg.mini_opacity !== 'undefined') {
    state.mini_opacity = cfg.mini_opacity;
    const mOpSel = document.getElementById('setting-mini-opacity');
    if (mOpSel) mOpSel.value = String(cfg.mini_opacity);
  }
  if (typeof cfg.mini_drawer !== 'undefined') {
    const mDrawerSel = document.getElementById('setting-mini-drawer');
    if (mDrawerSel) mDrawerSel.value = (cfg.mini_drawer === true || cfg.mini_drawer === 'open') ? 'open' : 'closed';
  }
  if (cfg.max_concurrent) {
    const concSelect = document.getElementById('setting-concurrency');
    if (concSelect) concSelect.value = String(cfg.max_concurrent);
  }
  if (typeof cfg.volume === 'number') {
    const v = Math.max(0, Math.min(100, cfg.volume));
    state.volume = v / 100;
    if (audioEl) audioEl.volume = state.volume;
    if (videoEl) videoEl.volume = state.volume;
    if (volSlider) volSlider.value = v;
    const cVol = document.getElementById('cinema-vol-slider');
    if (cVol) cVol.value = v;
  }
  if (typeof cfg.autoplay_enabled === 'boolean' || typeof cfg.autoplay_recommendations === 'boolean') {
    const apVal = (typeof cfg.autoplay_enabled === 'boolean') ? cfg.autoplay_enabled : Boolean(cfg.autoplay_recommendations);
    state.autoplayEnabled = apVal;
    state.autoplayRecommendations = apVal;
    if (typeof syncAutoplayToggleUI === 'function') syncAutoplayToggleUI();
  }
  if (typeof cfg.eq_enabled === 'boolean') {
    eqPowerEnabled = cfg.eq_enabled;
    const eqChk = document.getElementById('eq-power');
    if (eqChk) eqChk.checked = eqPowerEnabled;
    const eqCard = document.querySelector('.eq-card');
    if (eqCard) eqCard.style.opacity = eqPowerEnabled ? '1' : '0.5';
  }
  if (typeof cfg.eq_bass === 'number') {
    currentBassBoostPct = cfg.eq_bass;
    const bSl = document.getElementById('eq-bass-slider');
    const bVl = document.getElementById('eq-bass-val');
    if (bSl) bSl.value = currentBassBoostPct;
    if (bVl) bVl.textContent = `${currentBassBoostPct}%`;
  }
  if (Array.isArray(cfg.eq_gains) && cfg.eq_gains.length === 10) {
    eqCurrentGains = cfg.eq_gains.map(x => parseFloat(x) || 0);
    eqCurrentGains.forEach((g, idx) => {
      const sl = document.querySelector(`.eq-slider-vertical[data-idx="${idx}"]`);
      const lb = document.getElementById(`eq-db-${idx}`);
      if (sl) sl.value = g;
      if (lb) lb.textContent = `${g > 0 ? '+' : ''}${g} dB`;
    });
  }
  if (cfg.eq_preset) {
    document.querySelectorAll('.btn-preset').forEach(b => {
      b.classList.toggle('active', b.dataset.preset === cfg.eq_preset);
    });
  }
  syncAudioFiltersNow();
  if (cfg.video_list_view_mode && typeof window.setVideoListViewMode === 'function') {
    window.setVideoListViewMode(cfg.video_list_view_mode, true);
  }
  if (cfg.preferred_stream_quality) {
    state.preferredStreamQuality = cfg.preferred_stream_quality;
  }
  if (cfg.shortcuts && typeof cfg.shortcuts === 'object') {
    state.shortcuts = Object.assign({}, state.shortcuts, cfg.shortcuts);
  }
  renderShortcutsConfig();
}

// Arka uç ayarlarını arayüze eksiksiz senkronize eden fonksiyon
function syncSettingsFromBackend() {
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.get_settings) return;
  window.pywebview.api.get_settings().then(cfg => {
    if (!cfg) return;
    applySettingsUI(cfg);
  }).catch(() => {});
}

let _booted = false;
let _ssrHydrated = false;
let _backendInitDone = false;

function hydrateFromSsrBoot() {
  const boot = window.__REVS_BOOT__;
  if (!boot || typeof boot !== 'object') {
    try {
      const cachedTheme = localStorage.getItem('revs_theme');
      const cachedBg = localStorage.getItem('revs_bg_style');
      if (cachedTheme) {
        document.documentElement.setAttribute('data-theme', cachedTheme);
        if (typeof window.applyThemeLogos === 'function') window.applyThemeLogos(cachedTheme);
      }
      if (cachedBg) {
        document.documentElement.setAttribute('data-bg-style', cachedBg);
      }
    } catch (e) {}
    return false;
  }
  try {
    if (boot.settings && typeof boot.settings === 'object') {
      applySettingsUI(boot.settings);
    }
    if (boot.playlists && typeof boot.playlists === 'object') {
      state.playlists = boot.playlists;
      if (typeof renderMusicPlaylistsSidebar === 'function') renderMusicPlaylistsSidebar();
    }
    if (boot.library && typeof boot.library === 'object') {
      applyLibraryData(boot.library);
    }
    if (Array.isArray(boot.followed_channels)) {
      state.followedChannels = boot.followed_channels;
      if (typeof renderFollowedChannelsBars === 'function') renderFollowedChannelsBars();
    }
    _ssrHydrated = true;
    return true;
  } catch (e) {
    console.warn('[Revs-Boot] SSR hidrasyon uyarısı:', e);
    return false;
  }
}

function reRenderDynamicViewsForLanguage() {
  try { refreshEqBandLabels(); } catch (e) {}
  try { renderShortcutsConfig(); } catch (e) {}
  try { renderLibrary(); updateLibraryCounts(); } catch (e) {}
  try { renderMusicPlaylistsSidebar(); renderMusicTracks(); } catch (e) {}
  try { if (typeof renderFollowedChannelsBars === 'function') renderFollowedChannelsBars(); } catch (e) {}
  try { if (typeof renderHomeFeed === 'function' && state.homeFeedEntries && state.homeFeedEntries.length > 0) renderHomeFeed(); } catch (e) {}
  try { if (typeof renderSearchResults === 'function' && state.lastSearchEntries && state.lastSearchEntries.length > 0) renderSearchResults(state.lastSearchEntries, state.lastSearchQuery || ''); } catch (e) {}
  try { if (typeof renderChannelSearchResults === 'function' && state.lastChannelSearchResults && state.lastChannelSearchResults.length > 0) renderChannelSearchResults(state.lastChannelSearchResults); } catch (e) {}
  try { if (typeof renderChannelVideosGrid === 'function' && (state.activeChannelVideos || state.activeChannelInfo)) renderChannelVideosGrid(); } catch (e) {}
  try {
    const btnFp = document.getElementById('btn-preview-follow-channel');
    if (btnFp) btnFp.textContent = btnFp.classList.contains('active') ? _t('dl.following_btn') : _t('dl.follow_btn');
    const mbA = document.getElementById('music-banner-artist');
    if (mbA && (mbA.textContent === 'Müzik' || mbA.textContent === 'Music' || mbA.textContent === 'İzlemelik' || mbA.textContent === 'Watchlist')) {
      mbA.textContent = _locCat(mbA.textContent);
    }
  } catch (e) {}
  try { if (typeof renderYouTubeMusicFeed === 'function' && state.ytMusicEntries && state.ytMusicEntries.length > 0) renderYouTubeMusicFeed(state.ytMusicEntries); } catch (e) {}
  try { if (typeof renderMusicRecommendations === 'function' && state.musicRecommendations && state.musicRecommendations.length > 0) renderMusicRecommendations(state.musicRecommendations); } catch (e) {}
  try { if (typeof checkYoutubeAccountStatus === 'function') checkYoutubeAccountStatus(); } catch (e) {}
  try {
    const compCont = document.getElementById('components-list-container');
    if (compCont && compCont.children.length > 0 && typeof renderSystemComponents === 'function') {
      renderSystemComponents();
    }
  } catch (e) {}
  try {
    _lastQueueOrderSig = '';
    if (typeof pollQueue === 'function') pollQueue();
  } catch (e) {}
  try {
    if (typeof syncAutoplayToggleUI === 'function') syncAutoplayToggleUI();
  } catch (e) {}
  if (state.currentTrack) {
    const npA = document.getElementById('np-artist');
    if (npA) npA.textContent = _locCat(state.currentTrack.series) || 'Revs Media';
    const cinBadge = document.getElementById('cinema-mode-badge');
    if (cinBadge) {
      cinBadge.textContent = state.currentTrack.is_stream
        ? _t('cinema.badge_live', { quality: `${state.currentTrack.active_quality || '1080p'} HD` })
        : _t('cinema.badge');
    }
    const mbTag = document.getElementById('music-banner-tag');
    if (mbTag) {
      mbTag.textContent = state.currentTrack.is_stream ? _t('music.banner_tag_live') : _t('music.banner_tag');
    }
  } else {
    const npT = document.getElementById('np-title');
    if (npT) { npT.removeAttribute('data-i18n-skip'); npT.textContent = _t('player.none_selected'); }
    const mbT = document.getElementById('music-banner-title');
    if (mbT) mbT.textContent = _t('music.none_selected');
    if (cinemaTitle) cinemaTitle.textContent = _t('cinema.none_selected');
  }
}

window.addEventListener('revs:langchange', reRenderDynamicViewsForLanguage);

function initLanguageSettingControl() {
  const langSel = document.getElementById('setting-language');
  if (!langSel || langSel.__boundLangChange) return;
  langSel.__boundLangChange = true;
  if (window.RevsI18n) {
    langSel.value = window.RevsI18n.getPref() || 'auto';
  }
  langSel.onchange = (e) => {
    const chosen = String(e.target.value || 'auto').toLowerCase();
    const applyChoice = (eff) => {
      if (window.RevsI18n) {
        window.RevsI18n.setLang(eff, chosen);
      }
      const dispName = chosen === 'auto'
        ? `${_t('settings.lang_auto')} (${eff.toUpperCase()})`
        : (eff === 'en' ? 'English' : 'Türkçe');
      showToast(_t('toast.lang_changed', { lang: dispName }));
    };
    if (window.pywebview && window.pywebview.api && window.pywebview.api.save_settings) {
      window.pywebview.api.save_settings({ language: chosen }).then(() => {
        if (chosen === 'auto' && window.pywebview.api.resolve_language) {
          return window.pywebview.api.resolve_language('auto').then(r => {
            applyChoice((r && r.effective_language) || 'en');
          });
        }
        applyChoice(chosen === 'en' ? 'en' : 'tr');
      }).catch(() => {
        applyChoice(chosen === 'en' ? 'en' : 'tr');
      });
    } else {
      applyChoice(chosen === 'en' ? 'en' : 'tr');
    }
  };
}

function bootAppOnce() {
  if (_booted) return;
  _booted = true;
  if (window.RevsI18n) {
    window.RevsI18n.applyTranslations(document);
  }
  initLanguageSettingControl();
  hydrateFromSsrBoot();
}

function initWhenBackendReady() {
  bootAppOnce();
  if (_backendInitDone) return;
  if (window.pywebview && window.pywebview.api) {
    _backendInitDone = true;
    if (_ssrHydrated) {
      // İlk karede yerel veriler zaten çizildi; arka planda OBS/dinamik alanları sessizce eşitle
      setTimeout(() => { syncSettingsFromBackend(); }, 150);
    } else {
      syncSettingsFromBackend();
      loadLibrary();
    }
  }
}

// Başlatma (Tek-seferlik _booted kilidi + pywebviewready yarış koruması)
window.addEventListener('pywebviewready', initWhenBackendReady);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootAppOnce, { once: true });
} else {
  setTimeout(bootAppOnce, 0);
}
function initMainWindowBorderResize() {
  const titlebar = document.querySelector('.custom-titlebar');
  if (titlebar) {
    titlebar.addEventListener('dblclick', (e) => {
      if (e.target.closest('.window-controls')) return;
      const btnMax = document.getElementById('win-btn-max');
      if (btnMax) btnMax.click();
    });
  }

  document.querySelectorAll('.win-resize-handle').forEach(el => {
    el.addEventListener('mousedown', (e) => {
      if (document.body.classList.contains('is-maximized')) return;
      e.preventDefault();
      e.stopPropagation();
      const dir = el.dataset.resize;
      const startX = e.screenX;
      const startY = e.screenY;
      const startW = window.outerWidth || window.innerWidth;
      const startH = window.outerHeight || window.innerHeight;
      const startWinX = typeof window.screenX === 'number' ? window.screenX : 100;
      const startWinY = typeof window.screenY === 'number' ? window.screenY : 100;
      let lastCall = 0;

      const onMove = (ev) => {
        const now = performance.now();
        if (now - lastCall < 18) return;
        lastCall = now;
        const dx = ev.screenX - startX;
        const dy = ev.screenY - startY;

        let nextW = startW;
        let nextH = startH;
        let nextX = startWinX;
        let nextY = startWinY;
        let movedPos = false;

        if (dir === 'r' || dir === 'br' || dir === 'tr') {
          nextW = Math.max(960, startW + dx);
        }
        if (dir === 'b' || dir === 'br' || dir === 'bl') {
          nextH = Math.max(640, startH + dy);
        }
        if (dir === 'l' || dir === 'bl' || dir === 'tl') {
          const rawW = startW - dx;
          if (rawW >= 960) {
            nextW = rawW;
            nextX = startWinX + dx;
          } else {
            nextW = 960;
            nextX = startWinX + (startW - 960);
          }
          movedPos = true;
        }
        if (dir === 't' || dir === 'tr' || dir === 'tl') {
          const rawH = startH - dy;
          if (rawH >= 640) {
            nextH = rawH;
            nextY = startWinY + dy;
          } else {
            nextH = 640;
            nextY = startWinY + (startH - 640);
          }
          movedPos = true;
        }
        if (window.pywebview && window.pywebview.api) {
          if (movedPos && window.pywebview.api.resize_and_move_main_window) {
            window.pywebview.api.resize_and_move_main_window(Math.round(nextX), Math.round(nextY), Math.round(nextW), Math.round(nextH));
          } else if (window.pywebview.api.resize_main_window) {
            window.pywebview.api.resize_main_window(Math.round(nextW), Math.round(nextH));
          }
        }
      };

      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
  });
}

window.addEventListener('DOMContentLoaded', () => {
  initMainWindowBorderResize();
  const miniThemeSelect = document.getElementById('setting-mini-theme');
  if (miniThemeSelect) {
    miniThemeSelect.onchange = (e) => {
      state.mini_theme = e.target.value;
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.save_settings({ mini_theme: e.target.value });
      }
      broadcastPlayerState(true);
      showToast('🎵 Mini Çalar teması güncellendi: ' + miniThemeSelect.options[miniThemeSelect.selectedIndex].text);
    };
  }

  const miniSizeSelect = document.getElementById('setting-mini-size');
  if (miniSizeSelect) {
    miniSizeSelect.onchange = (e) => {
      state.mini_size = e.target.value;
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.save_settings({ mini_size: e.target.value });
      }
      broadcastPlayerState(true);
      showToast('📐 Mini Çalar boyutu güncellendi: ' + miniSizeSelect.options[miniSizeSelect.selectedIndex].text);
    };
  }

  const miniOpacitySelect = document.getElementById('setting-mini-opacity');
  if (miniOpacitySelect) {
    miniOpacitySelect.onchange = (e) => {
      const v = parseInt(e.target.value, 10) || 100;
      state.mini_opacity = v;
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.save_settings({ mini_opacity: v });
      }
      broadcastPlayerState(true);
      showToast(`✨ Mini Çalar saydamlığı: %${v}`);
    };
  }

  const miniDrawerSelect = document.getElementById('setting-mini-drawer');
  if (miniDrawerSelect) {
    miniDrawerSelect.onchange = (e) => {
      const val = e.target.value === '1';
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.save_settings({ mini_drawer: val });
      }
      broadcastPlayerState(true);
    };
  }
  setupFloatingTooltips();
  buildEqualizerUI();
  applyPreset('flat');
  renderShortcutsConfig();

  initWhenBackendReady();
  let _bootTries = 0;
  const _bootPoll = setInterval(() => {
    _bootTries++;
    if (_backendInitDone || _bootTries > 50) {
      clearInterval(_bootPoll);
      return;
    }
    initWhenBackendReady();
  }, 120);
});


// ==================== AYARLAR & KISAYOL TUŞ ATAMA MOTORU ====================
function getShortcutDefinitions() {
  return [
    { id: 'play_pause', name: '▶/⏸ ' + _t('sc.play_pause_name'), desc: _t('sc.play_pause_desc'), defaultKey: 'Space' },
    { id: 'seek_backward', name: '⏪ ' + _t('sc.seek_back_name'), desc: _t('sc.seek_back_desc'), defaultKey: '' },
    { id: 'seek_forward', name: '⏩ ' + _t('sc.seek_fwd_name'), desc: _t('sc.seek_fwd_desc'), defaultKey: '' },
    { id: 'prev_track', name: '⏮ ' + _t('sc.prev_name'), desc: _t('sc.prev_desc'), defaultKey: '' },
    { id: 'next_track', name: '⏭ ' + _t('sc.next_name'), desc: _t('sc.next_desc'), defaultKey: '' },
    { id: 'vol_up', name: '🔊 ' + _t('sc.vol_up_name'), desc: _t('sc.vol_up_desc'), defaultKey: '' },
    { id: 'vol_down', name: '🔉 ' + _t('sc.vol_down_name'), desc: _t('sc.vol_down_desc'), defaultKey: '' },
    { id: 'mute', name: '🔇 ' + _t('sc.mute_name'), desc: _t('sc.mute_desc'), defaultKey: '' },
    { id: 'fullscreen', name: '⛶ ' + _t('sc.fs_name'), desc: _t('sc.fs_desc'), defaultKey: '' },
    { id: 'snapshot', name: '📸 ' + _t('sc.snap_name'), desc: _t('sc.snap_desc'), defaultKey: '' }
  ];
}

state.shortcuts = {
  play_pause: 'Space',
  seek_backward: '',
  seek_forward: '',
  prev_track: '',
  next_track: '',
  vol_up: '',
  vol_down: '',
  mute: '',
  fullscreen: '',
  snapshot: ''
};
state.listeningShortcutAction = null;

// Ayarlar Alt Sayfa Geçişleri
document.querySelectorAll('.settings-nav-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.settings-nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.settings-subpage').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const target = document.getElementById(btn.dataset.settingsSub);
    if (target) target.classList.add('active');
  };
});

// Tuş Atama Tablosu Render
function renderShortcutsConfig() {
  const container = document.getElementById('shortcuts-config-container');
  if (!container) return;
  container.innerHTML = '';

  getShortcutDefinitions().forEach(def => {
    const row = document.createElement('div');
    row.className = 'shortcut-config-row';

    const currentKey = state.shortcuts[def.id] || '';
    const isListening = state.listeningShortcutAction === def.id;

    row.innerHTML = `
      <div class="shortcut-action-left">
        <span class="shortcut-action-name">${escapeHtml(def.name)}</span>
        <span class="shortcut-action-desc">${escapeHtml(def.desc)}</span>
      </div>
      <div class="shortcut-action-right">
        <div class="shortcut-key-box ${isListening ? 'listening' : ''}" data-action="${def.id}" data-tooltip="${escapeAttr(_t('sc.click_assign'))}">
          ${isListening ? escapeHtml(_t('sc.press_key')) : (currentKey ? escapeHtml(currentKey) : escapeHtml(_t('sc.empty_assign')))}
        </div>
        ${currentKey ? `<button class="btn-sm btn-icon" title="${escapeAttr(_t('sc.remove_title'))}" onclick="clearShortcut('${def.id}')">✕</button>` : ''}
      </div>
    `;

    const keyBox = row.querySelector('.shortcut-key-box');
    keyBox.onclick = () => {
      state.listeningShortcutAction = def.id;
      renderShortcutsConfig();
    };

    container.appendChild(row);
  });
}

window.clearShortcut = function(actionId) {
  state.shortcuts[actionId] = '';
  saveShortcuts();
  renderShortcutsConfig();
  showToast('Kısayol kaldırıldı.');
};

function saveShortcuts() {
  if (window.pywebview && window.pywebview.api) {
    window.pywebview.api.save_settings({ shortcuts: state.shortcuts });
  }
}

// Varsayılanlara Sıfırla (Sadece Space, Kalanlar Boş)
const btnResetShortcuts = document.getElementById('btn-reset-shortcuts');
if (btnResetShortcuts) {
  btnResetShortcuts.onclick = () => {
    state.shortcuts = {
      play_pause: 'Space',
      seek_backward: '',
      seek_forward: '',
      prev_track: '',
      next_track: '',
      vol_up: '',
      vol_down: '',
      mute: '',
      fullscreen: '',
      snapshot: ''
    };
    saveShortcuts();
    renderShortcutsConfig();
    showToast('⌨️ Kısayollar varsayılana sıfırlandı (Yalnızca Space aktif).');
  };
}

// Discord Client ID Ayarları
const btnResetDiscordCid = document.getElementById('btn-reset-discord-cid');
if (btnResetDiscordCid) {
  btnResetDiscordCid.onclick = () => {
    if (window.pywebview && window.pywebview.api) {
      window.pywebview.api.reset_discord_client_id().then(defId => {
        document.getElementById('setting-discord-cid').value = defId;
        showToast('Discord Client ID varsayılana çevrildi: ' + defId);
      });
    }
  };
}

const btnTestDiscord = document.getElementById('btn-test-discord');
if (btnTestDiscord) {
  btnTestDiscord.onclick = () => {
    const cid = document.getElementById('setting-discord-cid').value.trim();
    const resEl = document.getElementById('discord-test-result');
    resEl.textContent = 'Bağlantı test ediliyor...';
    window.pywebview.api.test_discord(cid).then(res => {
      resEl.textContent = res.message;
      resEl.style.color = res.success ? 'var(--success)' : 'var(--danger)';
    });
  };
}

const discordToggle = document.getElementById('setting-discord-toggle');
if (discordToggle) {
  discordToggle.onchange = (e) => {
    window.pywebview.api.save_settings({ discord_enabled: e.target.checked });
  };
}

const btnResetFolder = document.getElementById('btn-reset-folder');
if (btnResetFolder) {
  btnResetFolder.onclick = () => {
    window.pywebview.api.save_settings({ download_dir: '' }).then(() => {
      window.pywebview.api.get_settings().then(cfg => {
        document.getElementById('setting-download-dir').value = cfg.download_dir;
        showToast('İndirme klasörü varsayılana sıfırlandı: ' + cfg.download_dir);
      });
    });
  };
}


state.isPopoutOpen = false;
state.dualVideoView = false;

function updateDualVideoUI() {
  const popOverlay = document.getElementById('cinema-popout-overlay');
  const btnToggleDual = document.getElementById('btn-toggle-dual-video');
  if (popOverlay) {
    popOverlay.style.display = (state.isPopoutOpen && !state.dualVideoView) ? 'flex' : 'none';
  }
  if (btnToggleDual) {
    btnToggleDual.style.display = state.isPopoutOpen ? 'inline-flex' : 'none';
    btnToggleDual.classList.toggle('btn-primary', Boolean(state.dualVideoView));
    btnToggleDual.classList.toggle('btn-outline', !state.dualVideoView);
    btnToggleDual.innerHTML = state.dualVideoView
      ? "<span>🙈 Ana Pencerede Gizle (Sadece Küçük Oynatıcıda)</span>"
      : '<span>📺 Ana Pencerede de Eşzamanlı Oynat</span>';
  }
  if (typeof broadcastPlayerState === 'function') broadcastPlayerState(true);
}

const btnEnableDualVideo = document.getElementById('btn-enable-dual-video');
if (btnEnableDualVideo) {
  btnEnableDualVideo.onclick = () => {
    state.dualVideoView = true;
    updateDualVideoUI();
    if (videoEl && videoEl.paused) {
      togglePlayPause();
    }
    showToast('📺 Video her iki pencerede %100 senkronize olarak oynatılıyor!');
  };
}

const btnToggleDualVideo = document.getElementById('btn-toggle-dual-video');
if (btnToggleDualVideo) {
  btnToggleDualVideo.onclick = () => {
    state.dualVideoView = !state.dualVideoView;
    updateDualVideoUI();
    showToast(state.dualVideoView
      ? '📺 Video her iki pencerede %100 senkronize oynatılıyor!'
      : '🙈 Ana pencere video görüntüsü gizlendi (Sadece küçük oynatıcıda).');
  };
}

const btnReturnFromPopout = document.getElementById('btn-return-from-popout');
if (btnReturnFromPopout) {
  btnReturnFromPopout.onclick = () => {
    if (window.pywebview && window.pywebview.api && window.pywebview.api.close_video_popout) {
      window.pywebview.api.close_video_popout({ isPlaying: !videoEl.paused });
    }
  };
}

const btnPopoutVideo = document.getElementById('btn-popout-video');
if (btnPopoutVideo) {
  btnPopoutVideo.onclick = () => {
    if (!state.currentTrack || !videoEl || (!videoEl.src && !videoEl.currentSrc && !window._currentHlsInstance)) {
      showToast('ℹ️ Lütfen önce oynatılacak bir video seçin.');
      return;
    }
    const wasPlaying = !videoEl.paused;
    state.isPopoutOpen = true;
    state.dualVideoView = false;
    updateDualVideoUI();
    const popState = {
      track: state.currentTrack,
      currentTime: videoEl.currentTime || 0,
      isPlaying: wasPlaying,
      playbackRate: videoEl.playbackRate || 1,
      volume: state.volume,
      isMuted: state.isMuted,
      ratio: state.currentVideoRatio || 'fit',
      dualVideoView: false,
      theme: document.documentElement.getAttribute('data-theme') || 'purple'
    };
    if (window.pywebview && window.pywebview.api && window.pywebview.api.open_video_popout) {
      window.pywebview.api.open_video_popout(popState).then(() => {
        showToast('🗗 Ayrılabilir Video Oynatıcı Açıldı! (İsterseniz ana ekranda da eşzamanlı oynatabilirsiniz)');
      });
    }
  };
}

window.resumeFromPopout = function(syncData) {
  const wasOpen = state.isPopoutOpen;
  state.isPopoutOpen = false;
  state.dualVideoView = false;
  updateDualVideoUI();
  if (!syncData || !videoEl) return;
  if (typeof syncData.currentTime === 'number' && syncData.currentTime > 0) {
    if (Math.abs((videoEl.currentTime || 0) - syncData.currentTime) > 0.5) {
      try { videoEl.currentTime = syncData.currentTime; } catch (e) {}
    }
  }
  if (syncData.playbackRate) {
    videoEl.playbackRate = syncData.playbackRate;
    audioEl.playbackRate = syncData.playbackRate;
    const spLbl = document.getElementById('current-speed-label');
    if (spLbl) spLbl.textContent = `${syncData.playbackRate}x`;
  }
  if (syncData.ratio) {
    applyVideoAspectRatio(syncData.ratio);
  }
  if (typeof syncData.volume === 'number') {
    state.volume = syncData.volume;
    videoEl.volume = syncData.volume;
    audioEl.volume = syncData.volume;
    volSlider.value = Math.round(syncData.volume * 100);
    const cVol = document.getElementById('cinema-vol-slider');
    if (cVol) cVol.value = Math.round(syncData.volume * 100);
  }
  if (typeof syncData.isMuted === 'boolean' && syncData.isMuted !== state.isMuted) {
    state.isMuted = syncData.isMuted;
    audioEl.muted = state.isMuted;
    videoEl.muted = state.isDualStreamHD ? true : state.isMuted;
    updateMuteUI(true);
  }
  if (typeof syncData.isPlaying === 'boolean') {
    if (syncData.isPlaying && videoEl.paused) {
      videoEl.play().catch(() => {});
      updatePlayPauseUI(true);
    } else if (!syncData.isPlaying && !videoEl.paused) {
      videoEl.pause();
      updatePlayPauseUI(false);
    }
  }
  if (wasOpen) {
    showToast('📺 Video ana stüdyo oynatıcısına geri aktarıldı.');
  }
};

// Eşzamanlı İndirme Sayısı Dinleyicisi
const concurrencySelect = document.getElementById('setting-concurrency');
if (concurrencySelect) {
  concurrencySelect.onchange = (e) => {
    const val = parseInt(e.target.value, 10) || 1;
    if (window.pywebview && window.pywebview.api) {
      window.pywebview.api.save_settings({ max_concurrent: val }).then(() => {
        showToast(`⚡ Eşzamanlı indirme limiti: ${val} görev olarak güncellendi.`);
      });
    }
  };
}

// YouTube Bot Koruma ve Çerez Ayarı Dinleyicisi
const cookieSelect = document.getElementById('setting-youtube-cookies');
if (cookieSelect) {
  cookieSelect.onchange = (e) => {
    if (window.pywebview && window.pywebview.api) {
      window.pywebview.api.save_settings({ youtube_browser_cookies: e.target.value }).then(() => {
        showToast('🛡️ YouTube çerez entegrasyonu güncellendi: ' + e.target.value);
      });
    }
  };
}

// ==================== MİNİ MÜZİK ÇALAR YÖNETİMİ ====================
function seekRelative(seconds) {
  seekRelativeDebounced(seconds);
}

// Çalma Listesi Yardımcı Fonksiyonları (v2.9)
window.deleteCustomPlaylist = function(plName) {
  showCustomConfirm(
    'Çalma Listesini Sil',
    `'${plName}' çalma listesini silmek istediğinize emin misiniz?`,
    () => {
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.delete_playlist(plName).then(ok => {
          if (ok) {
            state.currentMusicPlaylistId = '__all__';
            loadMusicHub();
            showToast(`🗑️ '${plName}' listesi silindi.`);
          }
        });
      }
    },
    null,
    'Evet, Sil',
    'Vazgeç',
    true
  );
};

window.removeTrackFromPl = function(plName, trackPath) {
  if (window.pywebview && window.pywebview.api) {
    window.pywebview.api.remove_from_playlist(plName, trackPath).then(ok => {
      if (ok) {
        showToast(`➖ Parça '${plName}' listesinden çıkarıldı.`);
        loadMusicHub();
      }
    });
  }
};

window.promptChangeCategory = function(filePath, currentCat) {
  const modal = document.getElementById('modal-custom-dialog');
  const titleEl = document.getElementById('custom-dialog-title');
  const msgEl = document.getElementById('custom-dialog-message');
  const inputWrap = document.getElementById('custom-dialog-input-wrap');
  const selectWrap = document.getElementById('custom-dialog-select-wrap');
  const selectList = document.getElementById('custom-dialog-select-list');
  const btnConfirm = document.getElementById('btn-custom-dialog-confirm');
  const btnCancel = document.getElementById('btn-custom-dialog-cancel');
  const btnClose = document.getElementById('btn-custom-dialog-close');

  if (!modal || !selectWrap || !selectList) return;

  titleEl.textContent = '🏷️ Medya Kategorisini / Etiketini Değiştir';
  msgEl.textContent = 'Bu dosyayı taşımak istediğiniz hedef kategoriyi seçin:';
  inputWrap.style.display = 'none';
  selectWrap.style.display = 'block';
  selectList.innerHTML = '';

  const categories = [
    { id: 'Müzik', icon: '🎵', name: 'Müzik Çalar (Müzik Klasörü)', desc: 'Müzik Çalar sekmesinde listelenir' },
    { id: 'İzlemelik', icon: '🎬', name: 'İzlemelik Video', desc: 'Kütüphanem > Videolar sekmesinde listelenir' },
    { id: 'Dizi_Seri', icon: '📺', name: 'Dizi / Seri Bölümü', desc: 'Dizi & Seri klasörüne taşınır' },
    { id: 'Etiketsiz', icon: '📁', name: 'Genel / Etiketsiz', desc: 'Ana kütüphane dizinine taşınır' }
  ];

  let chosenCat = currentCat === 'Müzik' ? 'İzlemelik' : 'Müzik';

  categories.forEach(c => {
    const isCurrent = c.id === currentCat;
    const row = document.createElement('div');
    row.className = `pl-picker-row ${c.id === chosenCat ? 'selected' : ''}`;
    row.innerHTML = `
      <div class="pl-picker-left">
        <span>${c.icon}</span>
        <div>
          <div>${c.name}</div>
          <small style="color:var(--text-muted); font-weight:400; font-size:11px;">${c.desc}</small>
        </div>
      </div>
      <span class="pl-picker-badge">${isCurrent ? 'Mevcut Kategori' : 'Seç'}</span>
    `;
    row.onclick = () => {
      chosenCat = c.id;
      selectList.querySelectorAll('.pl-picker-row').forEach(r => r.classList.remove('selected'));
      row.classList.add('selected');
    };
    selectList.appendChild(row);
  });

  btnConfirm.textContent = 'Kategoriyi Güncelle & Taşı';
  btnConfirm.className = 'btn btn-primary';
  btnCancel.textContent = 'İptal';
  btnCancel.style.display = 'inline-flex';
  modal.style.display = 'flex';

  const closeDialog = () => {
    modal.style.display = 'none';
    selectWrap.style.display = 'none';
  };

  btnConfirm.onclick = () => {
    closeDialog();
    if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.change_media_category) return;
    if (state.currentTrack && state.currentTrack.path === filePath) {
      window._playSessionId = (window._playSessionId || 0) + 1;
      resetVideoPlayerHard();
      if (window.pywebview && window.pywebview.api && window.pywebview.api.close_video_popout_silent) {
        window.pywebview.api.close_video_popout_silent();
      }
      resetNowPlayingUI();
    }
    window.pywebview.api.change_media_category(filePath, chosenCat, '').then(res => {
      if (res && res.success) {
        loadLibrary(true);
        loadMusicHub();
        showToast(`🏷️ Dosya '${chosenCat}' kategorisine taşındı!`);
      } else {
        showToast(`❌ Taşıma hatası: ${(res && res.error) || 'Dosya kullanımda olabilir'}`);
      }
    });
  };
  btnCancel.onclick = closeDialog;
  if (btnClose) btnClose.onclick = closeDialog;
};

window.promptAddTrackToPl = function(trackPath) {
  const customPls = Object.keys(state.playlists || {});

  const modal = document.getElementById('modal-custom-dialog');
  const titleEl = document.getElementById('custom-dialog-title');
  const msgEl = document.getElementById('custom-dialog-message');
  const inputWrap = document.getElementById('custom-dialog-input-wrap');
  const selectWrap = document.getElementById('custom-dialog-select-wrap');
  const selectList = document.getElementById('custom-dialog-select-list');
  const btnConfirm = document.getElementById('btn-custom-dialog-confirm');
  const btnCancel = document.getElementById('btn-custom-dialog-cancel');
  const btnClose = document.getElementById('btn-custom-dialog-close');

  if (!modal || !selectWrap || !selectList) return;

  titleEl.textContent = '📋 Çalma Listesine Ekle';
  msgEl.textContent = 'Parçayı eklemek istediğiniz çalma listesini aşağıdan seçin (Çift tıklayarak da anında ekleyebilirsiniz):';
  inputWrap.style.display = 'none';
  selectWrap.style.display = 'block';
  selectList.innerHTML = '';

  let selectedPlName = customPls.length > 0 ? customPls[0] : '__fav__';

  const addTrackNow = (targetPl) => {
    modal.style.display = 'none';
    selectWrap.style.display = 'none';
    if (!targetPl || !window.pywebview || !window.pywebview.api) return;
    if (targetPl === '__fav__') {
      const trk = state.libraryFiles.find(f => f.path === trackPath);
      if (trk && trk.is_fav) {
        showToast('ℹ️ Parça zaten Favorilerim listesinde mevcut.');
      } else {
        window.toggleFav(trackPath);
      }
      return;
    }
    window.pywebview.api.add_to_playlist(targetPl, trackPath).then(ok => {
      if (ok) {
        showToast(`➕ '${targetPl}' listesine eklendi.`);
        loadMusicHub();
      } else {
        showToast(`ℹ️ Parça zaten '${targetPl}' listesinde mevcut.`);
      }
    });
  };

  // Sabit "❤️ Favorilerim" seçeneğini her zaman en üste ekle
  const favTrackObj = state.libraryFiles.find(f => f.path === trackPath);
  const isAlreadyFav = Boolean(favTrackObj && favTrackObj.is_fav);
  const favRow = document.createElement('div');
  favRow.className = `pl-picker-row ${selectedPlName === '__fav__' ? 'selected' : ''}`;
  favRow.innerHTML = `
    <div class="pl-picker-left">
      <span>❤️</span>
      <span>Favorilerim</span>
    </div>
    <span class="pl-picker-badge">${isAlreadyFav ? '✔ Zaten Favorilerde' : 'Özel Liste'}</span>
  `;
  favRow.onclick = () => {
    selectedPlName = '__fav__';
    selectList.querySelectorAll('.pl-picker-row').forEach(r => r.classList.remove('selected'));
    favRow.classList.add('selected');
  };
  favRow.ondblclick = () => addTrackNow('__fav__');
  selectList.appendChild(favRow);

  customPls.forEach((plName, i) => {
    const items = state.playlists[plName] || [];
    const alreadyIn = items.includes(trackPath);
    const row = document.createElement('div');
    row.className = `pl-picker-row ${selectedPlName === plName ? 'selected' : ''}`;
    row.innerHTML = `
      <div class="pl-picker-left">
        <span>📋</span>
        <span>${escapeHtml(plName)}</span>
      </div>
      <span class="pl-picker-badge">${alreadyIn ? '✔ Zaten Eklendi' : `${items.length} Parça`}</span>
    `;
    row.onclick = () => {
      selectedPlName = plName;
      selectList.querySelectorAll('.pl-picker-row').forEach(r => r.classList.remove('selected'));
      row.classList.add('selected');
    };
    row.ondblclick = () => {
      addTrackNow(plName);
    };
    selectList.appendChild(row);
  });

  const createRow = document.createElement('div');
  createRow.className = 'pl-inline-create-row';
  createRow.innerHTML = `
    <input type="text" id="inline-new-pl-input" class="form-control form-control-sm" placeholder="➕ Yeni liste adı yazıp anında ekle..." style="flex:1;">
    <button class="btn btn-secondary btn-sm" id="btn-inline-create-add">Oluştur &amp; Ekle</button>
  `;
  selectList.appendChild(createRow);

  const inlineInp = createRow.querySelector('#inline-new-pl-input');
  const inlineBtn = createRow.querySelector('#btn-inline-create-add');
  const createAndAddNow = () => {
    const newName = (inlineInp.value || '').trim();
    if (!newName) {
      showToast('ℹ️ Lütfen yeni çalma listesi için bir ad yazın.');
      return;
    }
    if (window.pywebview && window.pywebview.api) {
      window.pywebview.api.create_playlist(newName).then(() => {
        addTrackNow(newName);
      });
    }
  };
  if (inlineBtn) inlineBtn.onclick = createAndAddNow;
  if (inlineInp) {
    inlineInp.onkeydown = (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); createAndAddNow(); }
    };
  }

  btnConfirm.textContent = 'Seçilen Listeye Ekle';
  btnConfirm.className = 'btn btn-primary';
  btnCancel.textContent = 'İptal';
  btnCancel.style.display = 'inline-flex';
  modal.style.display = 'flex';

  const closeDialog = () => {
    modal.style.display = 'none';
    selectWrap.style.display = 'none';
  };

  btnConfirm.onclick = () => addTrackNow(selectedPlName);
  btnCancel.onclick = closeDialog;
  if (btnClose) btnClose.onclick = closeDialog;
};


// ==================== PENCERE KONTROLLERİ (FRAMELESS v3.1) ====================
document.addEventListener('DOMContentLoaded', () => {
  const btnMin = document.getElementById('win-btn-min');
  if (btnMin) {
    btnMin.onclick = () => {
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.minimize_window();
      }
    };
  }

  const btnMax = document.getElementById('win-btn-max');
  if (btnMax) {
    btnMax.onclick = () => {
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.maximize_window().then(res => {
          const icon = document.getElementById('win-icon-max');
          if (icon && res) {
            document.body.classList.toggle('is-maximized', Boolean(res.maximized));
            if (res.maximized) {
              icon.innerHTML = '<rect x="2" y="2" width="7" height="7" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 2V0.5H11.5V7H10" fill="none" stroke="currentColor" stroke-width="1.5"/>';
            } else {
              icon.innerHTML = '<rect x="1" y="1" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8" rx="1"/>';
            }
          }
        });
      }
    };
  }

  const btnClose = document.getElementById('win-btn-close');
  if (btnClose) {
    btnClose.onclick = () => {
      try {
        window._playSessionId = (window._playSessionId || 0) + 1;
        resetVideoPlayerHard();
      } catch (e) {}
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.close_window();
      } else {
        window.close();
      }
    };
  }
});

// ==================== BİLEŞEN TARAYICI & YÜKLEYİCİ (v3.1) ====================
function renderSystemComponents() {
  const container = document.getElementById('components-list-container');
  if (!container || !window.pywebview || !window.pywebview.api) return;

  container.innerHTML = `<p style="color:var(--text-muted); padding:16px;">${escapeHtml(_t('comp.scanning'))}</p>`;

  window.pywebview.api.get_system_components().then(comps => {
    if (!comps) return;
    container.innerHTML = '';

    const isEn = _i18nLang() === 'en';
    const locCompVer = (v) => {
      const s = String(v || '');
      if (!isEn) return s;
      return s
        .replace(/Kurulu & Aktif/g, 'Installed & Active')
        .replace(/Ortak Motor Aktif/g, 'Shared Engine Active')
        .replace(/\(Ortak\)/g, '(Shared)')
        .replace(/\(Dahili\)/g, '(Built-in)')
        .replace(/Kurulu/g, 'Installed')
        .replace(/Aktif/g, 'Active')
        .replace(/Eksik/g, 'Missing');
    };
    const locCompPath = (p) => {
      const s = String(p || '-');
      if (!isEn) return s;
      return s
        .replace(/Kurulu Değil/g, 'Not Installed')
        .replace(/Varsayılan:/g, 'Default:')
        .replace(/Hedef:/g, 'Target:')
        .replace(/Eksik/g, 'Missing')
        .replace(/Sistem Kayıt Defteri/g, 'System Registry');
    };

    const list = [
      { key: 'ffmpeg', name: _t('comp.name_ffmpeg'), desc: _t('comp.desc_ffmpeg'), icon: '🎬', data: comps.ffmpeg, actionName: _t('comp.act_ffmpeg') },
      { key: 'vlc', name: _t('comp.name_vlc'), desc: _t('comp.desc_vlc'), icon: '🚀', data: comps.vlc, actionName: _t('comp.act_vlc') },
      { key: 'ytdlp', name: _t('comp.name_ytdlp'), desc: _t('comp.desc_ytdlp'), icon: '⚡', data: comps.ytdlp, actionName: _t('comp.act_ytdlp') },
      { key: 'mutagen', name: _t('comp.name_mutagen'), desc: _t('comp.desc_mutagen'), icon: '🎵', data: comps.mutagen || {installed: false, version: _t('comp.missing'), path: '-', desc: ''}, actionName: _t('comp.act_mutagen') },
      { key: 'cryptodome', name: _t('comp.name_cryptodome'), desc: _t('comp.desc_cryptodome'), icon: '🔐', data: comps.cryptodome || {installed: false, version: _t('comp.missing'), path: '-', desc: ''}, actionName: _t('comp.act_cryptodome') },
      { key: 'pillow', name: _t('comp.name_pillow'), desc: _t('comp.desc_pillow'), icon: '🖼️', data: comps.pillow, actionName: _t('comp.act_pillow') },
      { key: 'webview2', name: _t('comp.name_webview2'), desc: _t('comp.desc_webview2'), icon: '🌐', data: comps.webview2, actionName: _t('comp.act_webview2') }
    ];

    updateMissingServicesBanner(comps);

    list.forEach(c => {
      const card = document.createElement('div');
      card.className = 'comp-card';
      const isOk = c.data.installed;

      let actionHtml = '';
      if (c.actionName) {
        actionHtml = `
          <button class="btn btn-sm ${isOk ? 'btn-outline' : 'btn-primary'}" id="btn-comp-${c.key}" onclick="triggerComponentInstall('${c.key}', this)">
            ${escapeHtml(c.actionName)}
          </button>
          <span class="comp-status-text" id="status-comp-${c.key}"></span>
        `;
      }

      card.innerHTML = `
        <div class="comp-info">
          <div class="comp-header-row">
            <span class="comp-title">${c.icon} ${escapeHtml(c.name)}</span>
            <span class="comp-badge ${isOk ? 'comp-badge-ok' : 'comp-badge-err'}">${isOk ? '✔ ' + escapeHtml(locCompVer(c.data.version)) : '✖ ' + escapeHtml(_t('comp.missing'))}</span>
          </div>
          <p class="comp-desc">${escapeHtml(c.desc)}</p>
          <span class="comp-path" data-i18n-skip="1">${escapeHtml(_t('comp.location'))} ${escapeHtml(locCompPath(c.data.path))}</span>
        </div>
        <div class="comp-action">
          ${actionHtml}
        </div>
      `;
      container.appendChild(card);
    });
  });
}

window.triggerComponentInstall = function(key, btnEl) {
  if (!window.pywebview || !window.pywebview.api) return;
  btnEl.disabled = true;
  const statusEl = document.getElementById(`status-comp-${key}`);
  if (statusEl) statusEl.textContent = 'İşlem başlatılıyor...';

  window.pywebview.api.install_component(key).then(() => {
    showToast(`🚀 ${key.toUpperCase()} arka planda kuruluyor, lütfen bekleyin...`);
    const timer = setInterval(() => {
      window.pywebview.api.get_component_task_status(key).then(task => {
        if (statusEl) statusEl.textContent = task.status;
        if (task.done) {
          clearInterval(timer);
          btnEl.disabled = false;
          showToast(`✅ ${key.toUpperCase()} kurulum işlemi tamamlandı!`);
          setTimeout(renderSystemComponents, 1000);
        }
      });
    }, 1200);
  });
};

document.addEventListener('DOMContentLoaded', () => {
  const btnRefreshComp = document.getElementById('btn-refresh-components');
  if (btnRefreshComp) btnRefreshComp.onclick = renderSystemComponents;

  const btnInstallMissing = document.getElementById('btn-install-all-missing');
  if (btnInstallMissing) {
    btnInstallMissing.onclick = () => {
      if (!window.pywebview || !window.pywebview.api) return;
      window.pywebview.api.get_system_components().then(comps => {
        if (!comps) return;
        const missingKeys = Object.keys(comps).filter(k => !comps[k].installed);
        if (missingKeys.length === 0) {
          showToast('✅ Tüm sistem servisleri ve bileşenler zaten kurulu ve güncel!');
          return;
        }
        showToast(`🚀 Eksik ${missingKeys.length} servis arka planda otomatik kuruluyor...`);
        missingKeys.forEach(k => {
          const btnEl = document.getElementById(`btn-comp-${k}`);
          if (btnEl) {
            window.triggerComponentInstall(k, btnEl);
          } else {
            window.pywebview.api.install_component(k);
          }
        });
      });
    };
  }

  // Ayarlar alt sekme geçişi dinleyicisine bileşen render tetikleyicisi ekle
  document.querySelectorAll('.settings-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.settingsSub === 'sub-bilesenler') {
        renderSystemComponents();
      }
    });
  });
});


// ==================== v3.2 YENİLİKLERİ VE KONTROL MOTORLARI ====================

// 1. ALTTTAKİ OYNATICI 10s GERİ SAR (⏪) VE 10s İLERİ SAR (⏩)
document.addEventListener('DOMContentLoaded', () => {
  const btnSeekBack10 = document.getElementById('btn-seek-back-10');
  if (btnSeekBack10) {
    btnSeekBack10.onclick = () => {
      const activeMedia = (state.currentTrack && state.currentTrack.type === 'video') ? videoEl : audioEl;
      if (activeMedia && activeMedia.duration && isFinite(activeMedia.duration)) {
        seekRelativeDebounced(-10);
        showToast('⏪ 10 saniye geri sarıldı');
      }
    };
  }

  const btnSeekFwd10 = document.getElementById('btn-seek-forward-10');
  if (btnSeekFwd10) {
    btnSeekFwd10.onclick = () => {
      const activeMedia = (state.currentTrack && state.currentTrack.type === 'video') ? videoEl : audioEl;
      if (activeMedia && activeMedia.duration && isFinite(activeMedia.duration)) {
        seekRelativeDebounced(10);
        showToast('⏩ 10 saniye ileri sarıldı');
      }
    };
  }

  // 2. VİDEO OYNATICI (SİNEMA) OVERLAY VE TEK TUŞ DROPDOWN MENÜLERİ (7 Saniye Hareketsizlik & Mouse Gizleme)
  const cinemaStage = document.getElementById('cinema-stage');
  const overlayControls = document.getElementById('cinema-overlay-controls');
  let cinemaIdleTimer = null;
  let lastCinemaMouseX = -9999;
  let lastCinemaMouseY = -9999;

  function hideCinemaUI() {
    if (!overlayControls || !cinemaStage) return;
    const mR = document.getElementById('menu-ratio-popover');
    const mS = document.getElementById('menu-speed-popover');
    const mQ = document.getElementById('menu-quality-popover');
    if ((mR && mR.classList.contains('open')) || (mS && mS.classList.contains('open')) || (mQ && mQ.classList.contains('open'))) {
      scheduleCinemaIdleHide();
      return;
    }
    if (!videoEl.paused) {
      overlayControls.classList.remove('visible');
      cinemaStage.classList.add('cinema-cursor-hidden');
      if (floatingTooltipEl) floatingTooltipEl.classList.remove('show');
    }
  }

  function scheduleCinemaIdleHide() {
    clearTimeout(cinemaIdleTimer);
    cinemaIdleTimer = setTimeout(hideCinemaUI, 7000);
  }

  function resetCinemaIdle(e) {
    if (!overlayControls || !cinemaStage) return;
    if (e && e.type === 'mousemove') {
      const mx = typeof e.screenX === 'number' ? e.screenX : e.clientX;
      const my = typeof e.screenY === 'number' ? e.screenY : e.clientY;
      if (Math.abs(mx - lastCinemaMouseX) < 2 && Math.abs(my - lastCinemaMouseY) < 2) {
        return; // Sentetik (sahte) mousemove olaylarını yoksay
      }
      lastCinemaMouseX = mx;
      lastCinemaMouseY = my;
    }
    overlayControls.classList.add('visible');
    cinemaStage.classList.remove('cinema-cursor-hidden');
    scheduleCinemaIdleHide();
  }

  if (cinemaStage && overlayControls) {
    cinemaStage.addEventListener('mousemove', resetCinemaIdle);
    cinemaStage.addEventListener('mousedown', () => {
      scheduleCinemaIdleHide();
    });

    videoEl.addEventListener('play', () => {
      scheduleCinemaIdleHide();
    });
    videoEl.addEventListener('pause', () => {
      clearTimeout(cinemaIdleTimer);
      overlayControls.classList.add('visible');
      cinemaStage.classList.remove('cinema-cursor-hidden');
    });
    document.addEventListener('fullscreenchange', () => {
      scheduleCinemaIdleHide();
    });

    cinemaStage.addEventListener('mouseleave', () => {
      if (!videoEl.paused) {
        hideCinemaUI();
      }
    });
  }

});

function applyVideoAspectRatio(r) {
  state.currentVideoRatio = r || 'fit';
  if (!videoEl) return;
  videoEl.classList.remove('ratio-fit', 'ratio-16-9', 'ratio-21-9', 'ratio-4-3', 'ratio-fill', 'ratio-cover');
  videoEl.style.removeProperty('object-fit');
  videoEl.style.removeProperty('aspect-ratio');
  videoEl.style.removeProperty('width');
  videoEl.style.removeProperty('height');
  videoEl.classList.add(`ratio-${r || 'fit'}`);
}

// ==================== v3.3 ÇOKLU PENCERE VE AÇILIR MENÜ MOTORU ====================

// Video Oynatıcı Açılır Menüleri (.open sınıfı ile tam denetim)
document.addEventListener('DOMContentLoaded', () => {
  const btnRatio = document.getElementById('btn-ratio-dropdown');
  const menuRatio = document.getElementById('menu-ratio-popover');
  const btnSpeed = document.getElementById('btn-speed-dropdown');
  const menuSpeed = document.getElementById('menu-speed-popover');
  const btnQuality = document.getElementById('btn-quality-dropdown');
  const menuQuality = document.getElementById('menu-quality-popover');

  if (btnQuality && menuQuality) {
    btnQuality.onclick = (e) => {
      e.stopPropagation();
      if (menuQuality.children.length === 0 && state.currentTrack) {
        renderQualitySelectorMenu(state.currentTrack);
      }
      if (menuQuality.children.length === 0) {
        menuQuality.classList.remove('open');
        return;
      }
      const isOpen = menuQuality.classList.contains('open');
      menuQuality.classList.toggle('open', !isOpen);
      if (menuRatio) menuRatio.classList.remove('open');
      if (menuSpeed) menuSpeed.classList.remove('open');
    };
  }

  if (btnRatio && menuRatio) {
    btnRatio.onclick = (e) => {
      e.stopPropagation();
      const isOpen = menuRatio.classList.contains('open');
      menuRatio.classList.toggle('open', !isOpen);
      if (menuSpeed) menuSpeed.classList.remove('open');
      if (menuQuality) menuQuality.classList.remove('open');
    };

    menuRatio.querySelectorAll('.popover-item').forEach(item => {
      item.onclick = (e) => {
        e.stopPropagation();
        const r = item.dataset.ratio;
        applyVideoAspectRatio(r);
        menuRatio.querySelectorAll('.popover-item').forEach(b => b.classList.remove('active'));
        item.classList.add('active');
        document.getElementById('current-ratio-label').textContent = item.textContent.trim();
        menuRatio.classList.remove('open');
        if (typeof broadcastPlayerState === 'function') broadcastPlayerState(true);
        showToast(`📐 En-Boy Oranı: ${item.textContent.trim()}`);
      };
    });
  }

  if (btnSpeed && menuSpeed) {
    btnSpeed.onclick = (e) => {
      e.stopPropagation();
      const isOpen = menuSpeed.classList.contains('open');
      menuSpeed.classList.toggle('open', !isOpen);
      if (menuRatio) menuRatio.classList.remove('open');
      if (menuQuality) menuQuality.classList.remove('open');
    };

    menuSpeed.querySelectorAll('.popover-item').forEach(item => {
      item.onclick = (e) => {
        e.stopPropagation();
        const sp = parseFloat(item.dataset.speed);
        videoEl.playbackRate = sp;
        audioEl.playbackRate = sp;
        menuSpeed.querySelectorAll('.popover-item').forEach(b => b.classList.remove('active'));
        item.classList.add('active');
        document.getElementById('current-speed-label').textContent = `${sp}x`;
        menuSpeed.classList.remove('open');
        if (typeof broadcastPlayerState === 'function') broadcastPlayerState(true);
        showToast(`⚡ Oynatma Hızı: ${sp}x`);
      };
    });
  }

  // Dışarı tıklanınca menüleri kapat
  document.addEventListener('click', (e) => {
    if (menuRatio && !menuRatio.contains(e.target) && (!btnRatio || !btnRatio.contains(e.target))) {
      menuRatio.classList.remove('open');
    }
    if (menuSpeed && !menuSpeed.contains(e.target) && (!btnSpeed || !btnSpeed.contains(e.target))) {
      menuSpeed.classList.remove('open');
    }
    if (menuQuality && !menuQuality.contains(e.target) && (!btnQuality || !btnQuality.contains(e.target))) {
      menuQuality.classList.remove('open');
    }
  });

  // Mini Çalar Butonları: Doğrudan bağımsız pencereyi açar / kapatır
  const btnMiniBar = document.getElementById('btn-open-mini-from-bar');
  const btnMiniSide = document.getElementById('btn-mini-mode');
  const btnMiniMusic = document.getElementById('btn-open-mini-from-music');

  const onToggleMini = () => {
    if (window.pywebview && window.pywebview.api) {
      window.pywebview.api.toggle_mini_mode().then(res => {
        if (res && res.mode === 'open') {
          broadcastPlayerState();
          showToast('🎵 Bağımsız Mini Çalar Açıldı (Oyun oynarken ekranda kalır)');
        }
      });
    }
  };

  if (btnMiniBar) btnMiniBar.onclick = onToggleMini;
  if (btnMiniSide) btnMiniSide.onclick = onToggleMini;
  if (btnMiniMusic) btnMiniMusic.onclick = onToggleMini;
});

// Mini pencereden ve Ayrılabilir Video Oynatıcıdan gelen eylemleri %100 senkronize çalıştırma
window.handleMiniAction = function(action, arg) {
  if (action === 'portal_open_cinema') {
    const info = arg || {};
    const streamUrl = (typeof arg === 'string') ? arg : (info.stream_url || info.page_url || '');
    const title = (info && info.title) || 'Canlı Sinema Akışı';
    if (streamUrl && typeof window.streamMediaDirect === 'function') {
      window.streamMediaDirect(streamUrl, 'video', { title });
    }
    return;
  } else if (action === 'portal_download') {
    const info = arg || {};
    const streamUrl = (typeof arg === 'string') ? arg : (info.stream_url || info.page_url || '');
    const title = (info && info.title && info.title !== 'Medya' && info.title !== 'Canlı Sinema Akışı') ? info.title : '';
    const pageUrl = (info && info.page_url) || '';
    const subUrl = (info && info.subtitle_url) || '';
    const audioPref = (info && info.audio_pref) || '';
    const cookies = (info && (info.cookie || info.cookies)) || '';
    if (streamUrl && window.pywebview && window.pywebview.api && window.pywebview.api.download_single) {
      window.pywebview.api.download_single(streamUrl, 'MP4_BEST', 'Dizi_Seri', title, true, subUrl, audioPref, cookies, title, pageUrl).then(() => {
        showToast('📥 ' + (title || 'Video') + ' indirme kuyruğuna eklendi!');
        switchTab('tab-kuyruk');
        if (typeof renderTasks === 'function') renderTasks();
      });
    }
    return;
  }
  const activeMedia = (state.currentTrack && state.currentTrack.type === 'video') ? videoEl : audioEl;
  if (action === 'play_pause') {
    togglePlayPause();
  } else if (action === 'next') {
    const bNext = document.getElementById('btn-next');
    if (bNext) bNext.click();
  } else if (action === 'prev') {
    const bPrev = document.getElementById('btn-prev');
    if (bPrev) bPrev.click();
  } else if (action === 'seek_back') {
    if (activeMedia && activeMedia.duration && isFinite(activeMedia.duration)) {
      commitSeekToSeconds(activeMedia, (activeMedia.currentTime || 0) - 10);
    }
  } else if (action === 'seek_fwd') {
    if (activeMedia && activeMedia.duration && isFinite(activeMedia.duration)) {
      commitSeekToSeconds(activeMedia, (activeMedia.currentTime || 0) + 10);
    }
  } else if (action === 'seek_rel') {
    const delta = parseFloat(arg) || 0;
    if (activeMedia && activeMedia.duration && isFinite(activeMedia.duration)) {
      commitSeekToSeconds(activeMedia, (activeMedia.currentTime || 0) + delta);
    }
  } else if (action === 'seek_pct') {
    if (activeMedia && activeMedia.duration && isFinite(activeMedia.duration)) {
      commitSeekToSeconds(activeMedia, Math.max(0, Math.min(1, parseFloat(arg) || 0)) * activeMedia.duration);
    }
  } else if (action === 'volume') {
    const val = Math.max(0, Math.min(1, parseFloat(arg) || 0));
    audioEl.volume = val;
    videoEl.volume = val;
    state.volume = val;
    if (val > 0 && state.isMuted) {
      state.isMuted = false;
      audioEl.muted = false;
      videoEl.muted = state.isDualStreamHD ? true : false;
      updateMuteUI(true);
    }
    volSlider.value = Math.round(val * 100);
    const cVol = document.getElementById('cinema-vol-slider');
    if (cVol) cVol.value = Math.round(val * 100);
    clearTimeout(window._volSaveTm);
    window._volSaveTm = setTimeout(() => {
      if (window.pywebview && window.pywebview.api) window.pywebview.api.save_settings({ volume: Math.round(val * 100) });
    }, 400);
  } else if (action === 'mute') {
    btnMute.click();
    return;
  } else if (action === 'speed') {
    const sp = parseFloat(arg) || 1;
    videoEl.playbackRate = sp;
    audioEl.playbackRate = sp;
    const spLbl = document.getElementById('current-speed-label');
    if (spLbl) spLbl.textContent = `${sp}x`;
    const menuSpeed = document.getElementById('menu-speed-popover');
    if (menuSpeed) {
      menuSpeed.querySelectorAll('.popover-item').forEach(b => {
        b.classList.toggle('active', parseFloat(b.dataset.speed) === sp);
      });
    }
  } else if (action === 'ratio') {
    const r = arg || 'fit';
    applyVideoAspectRatio(r);
    const menuRatio = document.getElementById('menu-ratio-popover');
    if (menuRatio) {
      menuRatio.querySelectorAll('.popover-item').forEach(b => {
        const isMatch = b.dataset.ratio === r;
        b.classList.toggle('active', isMatch);
        if (isMatch) {
          const rLbl = document.getElementById('current-ratio-label');
          if (rLbl) rLbl.textContent = b.textContent.trim();
        }
      });
    }
  } else if (action === 'toggle_dual_video') {
    state.dualVideoView = !state.dualVideoView;
    updateDualVideoUI();
    return;
  } else if (action === 'refresh_library') {
    loadLibrary(true);
    return;
  } else if (action === 'shuffle') {
    const bShuf = document.getElementById('btn-shuffle');
    if (bShuf) bShuf.click();
  } else if (action === 'repeat') {
    const bRep = document.getElementById('btn-repeat');
    if (bRep) bRep.click();
  } else if (action === 'fav') {
    if (state.currentTrack && state.currentTrack.path) {
      window.toggleFav(state.currentTrack.path);
    }
  } else if (action === 'toggle_bg_mode') {
    window.toggleBackgroundMusicMode();
  } else if (action === 'toggle_autoplay') {
    if (typeof window.toggleAutoplayEnabled === 'function') window.toggleAutoplayEnabled();
    return;
  } else if (action === 'play_track_path') {
    const p = String(arg || '');
    const plId = state.currentMusicPlaylistId || '__all__';
    const plTracks = (typeof getTracksForPlaylist === 'function') ? getTracksForPlaylist(plId) : (state.libraryFiles || []);
    const foundIdx = plTracks.findIndex(f => f.path === p || f.url === p);
    const found = foundIdx >= 0 ? plTracks[foundIdx] : (state.libraryFiles || []).find(f => f.path === p || f.url === p);
    if (found) {
      _playResolvedTrackItem(found, plId, plTracks, Math.max(0, foundIdx));
    }
  } else if (action === 'play_track_index') {
    const idx = parseInt(arg, 10);
    const plId = state.currentMusicPlaylistId || '__all__';
    const tracks = (typeof getTracksForPlaylist === 'function')
      ? getTracksForPlaylist(plId)
      : (state.libraryFiles || []);
    if (tracks && tracks[idx]) {
      _playResolvedTrackItem(tracks[idx], plId, tracks, idx);
    }
  } else if (action === 'switch_playlist') {
    const pl = String(arg || '__all__');
    state.currentMusicPlaylistId = pl;
    if (typeof renderMusicPlaylistsSidebar === 'function') renderMusicPlaylistsSidebar();
    if (typeof renderMusicTracks === 'function') renderMusicTracks();
  } else if (action === 'set_mini_theme') {
    const miniAlias = { oled: 'obsidian', blue: 'nebula', amber: 'glass' };
    const rawMini = String(arg || 'purple').toLowerCase();
    state.mini_theme = miniAlias[rawMini] || rawMini;
    const miniThemeSel = document.getElementById('setting-mini-theme');
    if (miniThemeSel) miniThemeSel.value = state.mini_theme;
    if (window.pywebview && window.pywebview.api && window.pywebview.api.save_settings) {
      window.pywebview.api.save_settings({ mini_theme: state.mini_theme });
    }
  }
  broadcastPlayerState(true);
};

// Durumu düzenli ve optimize (throttled) olarak mini pencereye, ayrılabilir video oynatıcıya ve OBS sunucusuna gönderme
let _lastBroadcastTs = 0;
function broadcastPlayerState(forceImmediate = false) {
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.update_player_state) return;
  const now = performance.now();
  if (!forceImmediate && (now - _lastBroadcastTs < 250)) return;
  _lastBroadcastTs = now;

  const activeMedia = (state.currentTrack && state.currentTrack.type === 'video') ? videoEl : audioEl;
  const plTracks = (typeof getTracksForPlaylist === 'function')
    ? getTracksForPlaylist(state.currentMusicPlaylistId || '__all__').map((t, idx) => ({
        index: idx,
        name: t.name || 'Parça',
        series: t.series || t.artist || '',
        path: t.path || t.url || '',
        duration: t.duration || 0,
        thumb_url: t.thumb_url || ''
      }))
    : [];

  const payload = {
    theme: document.documentElement.getAttribute('data-theme') || 'purple',
    mini_theme: state.mini_theme || 'auto',
    mini_opacity: (typeof state.mini_opacity !== 'undefined') ? state.mini_opacity : 100,
    mini_size: state.mini_size || 'modern',
    current_playlist: state.currentMusicPlaylistId || '__all__',
    playlists: Object.keys(state.playlists || {}),
    playlist_tracks: plTracks,
    track: state.currentTrack,
    isPlaying: Boolean(state.currentTrack && !activeMedia.paused),
    currentTime: activeMedia.currentTime || 0,
    duration: activeMedia.duration || 0,
    volume: state.volume,
    isMuted: state.isMuted,
    playbackRate: activeMedia.playbackRate || 1,
    ratio: state.currentVideoRatio || 'fit',
    dualVideoView: Boolean(state.dualVideoView),
    isFav: state.currentTrack ? state.currentTrack.is_fav : false,
    isShuffle: state.isShuffle,
    repeatMode: state.repeatMode,
    isBackgroundMode: Boolean(state.isBackgroundMode),
    autoplayEnabled: Boolean(state.autoplayEnabled),
    playbackContext: state.playbackContext || 'library'
  };
  window.pywebview.api.update_player_state(payload);
}

window.toggleMiniMode = function() {
  if (window.pywebview && window.pywebview.api) {
    window.pywebview.api.toggle_mini_mode().then(res => {
      if (res && res.mode === 'open') {
        broadcastPlayerState(true);
        showToast('🎵 Bağımsız Mini Çalar Açıldı (Oyun oynarken ekranda kalır)');
      }
    });
  }
};

// Medya olaylarına yayın bağlama
audioEl.addEventListener('timeupdate', () => broadcastPlayerState(false));
videoEl.addEventListener('timeupdate', () => broadcastPlayerState(false));
audioEl.addEventListener('play', () => broadcastPlayerState(true));
videoEl.addEventListener('play', () => broadcastPlayerState(true));
audioEl.addEventListener('pause', () => broadcastPlayerState(true));
videoEl.addEventListener('pause', () => broadcastPlayerState(true));
audioEl.addEventListener('seeked', () => broadcastPlayerState(true));
videoEl.addEventListener('seeked', () => broadcastPlayerState(true));


// v3.5: Ayarlar veya Bileşenler açıldığında taramayı otomatik başlat
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    if (typeof renderSystemComponents === 'function') {
      renderSystemComponents();
    }
  }, 1000);
});

// ==================== YOUTUBE TARZI VİDEO TIKLAYINCA OYNAT/DURDUR (v3.7) ====================
function initVideoClickToPlay() {
  const vid = document.getElementById('cinema-video-player');
  const stage = document.getElementById('cinema-stage');
  const indicator = document.getElementById('cinema-center-indicator');
  const indWrap = document.getElementById('indicator-icon-wrap');

  if (!stage || !vid) return;

  let _singleClickTimer = null;

  stage.addEventListener('click', (e) => {
    if (e.target.closest('#cinema-overlay-controls') || 
        e.target.closest('.dropdown-popover-menu') || 
        e.target.closest('.header-actions') || 
        e.target.closest('button') ||
        e.target.closest('input') ||
        e.target.closest('select')) {
      return;
    }

    if ((vid.src && vid.src !== window.location.href) || vid.currentSrc || window._currentHlsInstance) {
      clearTimeout(_singleClickTimer);
      _singleClickTimer = setTimeout(() => {
        const willPause = !vid.paused;
        togglePlayPause();
        if (indicator && indWrap) {
          indWrap.innerHTML = willPause
            ? '<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
            : '<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
          indicator.classList.remove('flash');
          void indicator.offsetWidth;
          indicator.classList.add('flash');
          setTimeout(() => { indicator.classList.remove('flash'); }, 400);
        }
      }, 190);
    }
  });

  // Çift tıklama ile YouTube tarzı Tam Ekran geçişi
  stage.addEventListener('dblclick', (e) => {
    if (e.target.closest('#cinema-overlay-controls') || e.target.closest('button') || e.target.closest('input')) return;
    e.preventDefault();
    clearTimeout(_singleClickTimer);
    if (!document.fullscreenElement) stage.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  });

  // Fare tekerleği (Mouse Wheel) ile video üzerinde ses açıp kısma
  stage.addEventListener('wheel', (e) => {
    if (e.target.closest('.dropdown-popover-menu')) return;
    e.preventDefault();
    const step = e.deltaY < 0 ? 5 : -5;
    const curVal = parseInt(volSlider.value || '85', 10);
    const nextVal = Math.max(0, Math.min(100, curVal + step));
    volSlider.value = nextVal;
    volSlider.dispatchEvent(new Event('input'));
    showToast(`🔊 Ses Seviyesi: %${nextVal}`);
  }, { passive: false });
}

document.addEventListener('DOMContentLoaded', initVideoClickToPlay);

// ==================== ARKA PLAN AMBİYANSI & DOKU SEÇİM MOTORU (v3.7) ====================
function applyBackgroundAmbiance(cfg) {
  if (!cfg) return;
  const style = cfg.bg_style || 'aurora';
  const opacity = typeof cfg.bg_opacity === 'number' ? cfg.bg_opacity : 22;
  const blur = typeof cfg.bg_blur === 'number' ? cfg.bg_blur : 4;
  const customUrl = cfg.bg_custom_url || '';
  const customPath = cfg.bg_custom_path || '';

  document.documentElement.setAttribute('data-bg-style', style);
  try { localStorage.setItem('revs_bg_style', style); } catch (e) {}
  document.documentElement.style.setProperty('--bg-effect-opacity', (opacity / 100).toFixed(2));
  document.documentElement.style.setProperty('--bg-effect-blur', `${blur}px`);

  document.querySelectorAll('.bg-style-card').forEach(c => {
    c.classList.toggle('active', c.dataset.bgStyle === style);
  });

  const wpEl = document.getElementById('ambient-custom-wallpaper');
  const previewBox = document.getElementById('preview-box-custom');
  const pathLabel = document.getElementById('bg-custom-path-label');

  if (customUrl) {
    if (wpEl) wpEl.style.backgroundImage = `url("${customUrl}")`;
    if (previewBox) previewBox.style.backgroundImage = `url("${customUrl}")`;
    if (pathLabel) pathLabel.textContent = customPath ? customPath.split(/[\\/]/).pop() : _t('bg.custom_active');
  } else {
    if (wpEl) wpEl.style.backgroundImage = 'none';
    if (previewBox) previewBox.style.backgroundImage = '';
    if (pathLabel) pathLabel.textContent = _t('bg.no_custom');
  }

  const opSlider = document.getElementById('slider-bg-opacity');
  const opVal = document.getElementById('bg-opacity-val');
  if (opSlider) opSlider.value = opacity;
  if (opVal) opVal.textContent = `${opacity}%`;

  const blSlider = document.getElementById('slider-bg-blur');
  const blVal = document.getElementById('bg-blur-val');
  if (blSlider) blSlider.value = blur;
  if (blVal) blVal.textContent = `${blur}px`;
}

function initBackgroundAmbianceControls() {
  document.querySelectorAll('.bg-style-card').forEach(card => {
    card.addEventListener('click', () => {
      const styleId = card.dataset.bgStyle;
      document.querySelectorAll('.bg-style-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      document.documentElement.setAttribute('data-bg-style', styleId);
      try { localStorage.setItem('revs_bg_style', styleId); } catch (e) {}

      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.save_settings({ bg_style: styleId });
      }
      const title = card.querySelector('strong') ? card.querySelector('strong').textContent : styleId;
      showToast(`🌌 Arka plan görünümü: ${title}`);
    });
  });

  const btnSelectBg = document.getElementById('btn-select-bg-image');
  if (btnSelectBg) {
    btnSelectBg.addEventListener('click', () => {
      if (!window.pywebview || !window.pywebview.api) return;
      window.pywebview.api.select_background_image().then(res => {
        if (res && res.success && res.url) {
          const wpEl = document.getElementById('ambient-custom-wallpaper');
          const previewBox = document.getElementById('preview-box-custom');
          const pathLabel = document.getElementById('bg-custom-path-label');
          if (wpEl) wpEl.style.backgroundImage = `url("${res.url}")`;
          if (previewBox) previewBox.style.backgroundImage = `url("${res.url}")`;
          if (pathLabel) pathLabel.textContent = res.path.split(/[\\/]/).pop();

          document.documentElement.setAttribute('data-bg-style', 'custom');
          try { localStorage.setItem('revs_bg_style', 'custom'); } catch (e) {}
          document.querySelectorAll('.bg-style-card').forEach(c => {
            c.classList.toggle('active', c.dataset.bgStyle === 'custom');
          });
          showToast('🖼️ Özel arka plan görseli başarıyla uygulandı!');
        }
      });
    });
  }

  const btnClearBg = document.getElementById('btn-clear-bg-image');
  if (btnClearBg) {
    btnClearBg.addEventListener('click', () => {
      if (!window.pywebview || !window.pywebview.api) return;
      window.pywebview.api.clear_background_image().then(res => {
        if (res && res.success) {
          const wpEl = document.getElementById('ambient-custom-wallpaper');
          const previewBox = document.getElementById('preview-box-custom');
          const pathLabel = document.getElementById('bg-custom-path-label');
          if (wpEl) wpEl.style.backgroundImage = 'none';
          if (previewBox) previewBox.style.backgroundImage = '';
          if (pathLabel) pathLabel.textContent = 'Henüz özel görsel seçilmedi';

          const nextStyle = res.bg_style || 'aurora';
          document.documentElement.setAttribute('data-bg-style', nextStyle);
          try { localStorage.setItem('revs_bg_style', nextStyle); } catch (e) {}
          document.querySelectorAll('.bg-style-card').forEach(c => {
            c.classList.toggle('active', c.dataset.bgStyle === nextStyle);
          });
          showToast('🗑️ Özel arka plan görseli kaldırıldı.');
        }
      });
    });
  }

  const opSlider = document.getElementById('slider-bg-opacity');
  const opVal = document.getElementById('bg-opacity-val');
  if (opSlider) {
    opSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10) || 22;
      if (opVal) opVal.textContent = `${val}%`;
      document.documentElement.style.setProperty('--bg-effect-opacity', (val / 100).toFixed(2));
    });
    opSlider.addEventListener('change', (e) => {
      const val = parseInt(e.target.value, 10) || 22;
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.save_settings({ bg_opacity: val });
      }
    });
  }

  const blSlider = document.getElementById('slider-bg-blur');
  const blVal = document.getElementById('bg-blur-val');
  if (blSlider) {
    blSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10) || 0;
      if (blVal) blVal.textContent = `${val}px`;
      document.documentElement.style.setProperty('--bg-effect-blur', `${val}px`);
    });
    blSlider.addEventListener('change', (e) => {
      const val = parseInt(e.target.value, 10) || 0;
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.save_settings({ bg_blur: val });
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', initBackgroundAmbianceControls);

// ==================== EKSİK SERVİSLER UYARI BANDI DENETİMİ (v3.7) ====================
let bannerDismissedThisSession = false;

function updateMissingServicesBanner(comps) {
  const banner = document.getElementById('missing-services-banner');
  const textEl = document.getElementById('missing-services-text');
  if (!banner || !textEl || !comps) return;

  if (bannerDismissedThisSession) {
    banner.style.display = 'none';
    return;
  }

  const serviceLabels = {
    ffmpeg: _t('comp.name_ffmpeg'),
    vlc: 'VLC Media Player',
    ytdlp: _t('comp.name_ytdlp'),
    mutagen: _t('comp.name_mutagen'),
    cryptodome: _t('comp.name_cryptodome'),
    pillow: _t('comp.name_pillow'),
    webview2: 'Edge WebView2'
  };

  const missingNames = [];
  Object.keys(serviceLabels).forEach(k => {
    if (comps[k] && !comps[k].installed) {
      missingNames.push(serviceLabels[k]);
    }
  });

  if (missingNames.length > 0) {
    textEl.textContent = _t('banner.missing_desc_list', { items: missingNames.join(', ') });
    banner.style.display = 'flex';
  } else {
    banner.style.display = 'none';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const btnGotoComp = document.getElementById('btn-banner-goto-components');
  if (btnGotoComp) {
    btnGotoComp.onclick = () => {
      switchTab('tab-ayarlar');
      const subBtn = document.querySelector('.settings-nav-btn[data-settings-sub="sub-bilesenler"]');
      if (subBtn) subBtn.click();
    };
  }

  const btnInstallNow = document.getElementById('btn-banner-install-now');
  if (btnInstallNow) {
    btnInstallNow.onclick = () => {
      switchTab('tab-ayarlar');
      const subBtn = document.querySelector('.settings-nav-btn[data-settings-sub="sub-bilesenler"]');
      if (subBtn) subBtn.click();
      setTimeout(() => {
        const btnAll = document.getElementById('btn-install-all-missing');
        if (btnAll) btnAll.click();
      }, 250);
    };
  }

  const btnDismiss = document.getElementById('btn-banner-dismiss');
  if (btnDismiss) {
    btnDismiss.onclick = () => {
      bannerDismissedThisSession = true;
      const banner = document.getElementById('missing-services-banner');
      if (banner) banner.style.display = 'none';
    };
  }
});

// ==================== v4.0 TEMAYA DUYARLI DİNAMİK 'R' LOGO MOTORU ====================
window.getThemeLogoDataUri = function(themeId) {
  const palettes = {
    purple:   { c1: '#d8b4fe', c2: '#a855f7', c3: '#7c3aed', bg1: '#0c0717', bg2: '#1b1033' },
    cyan:     { c1: '#a5f3fc', c2: '#06b6d4', c3: '#0284c7', bg1: '#061019', bg2: '#0c2336' },
    oled:     { c1: '#ffffff', c2: '#e2e8f0', c3: '#94a3b8', bg1: '#000000', bg2: '#141414' },
    obsidian: { c1: '#ffffff', c2: '#e2e8f0', c3: '#94a3b8', bg1: '#000000', bg2: '#141414' },
    emerald:  { c1: '#a7f3d0', c2: '#10b981', c3: '#059669', bg1: '#05120e', bg2: '#0a261d' },
    crimson:  { c1: '#fda4af', c2: '#f43f5e', c3: '#be123c', bg1: '#140508', bg2: '#280c14' },
    sakura:   { c1: '#fbcfe8', c2: '#ec4899', c3: '#be185d', bg1: '#150614', bg2: '#2c0e2b' },
    blue:     { c1: '#93c5fd', c2: '#3b82f6', c3: '#1d4ed8', bg1: '#060b19', bg2: '#0f1b38' },
    nebula:   { c1: '#93c5fd', c2: '#3b82f6', c3: '#1d4ed8', bg1: '#060b19', bg2: '#0f1b38' },
    amber:    { c1: '#fde68a', c2: '#f59e0b', c3: '#b45309', bg1: '#140b03', bg2: '#2a1a0b' },
    glass:    { c1: '#fde68a', c2: '#f59e0b', c3: '#b45309', bg1: '#140b03', bg2: '#2a1a0b' }
  };
  const p = palettes[themeId] || palettes.purple;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
      <linearGradient id="rg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${p.c1}"/>
        <stop offset="50%" stop-color="${p.c2}"/>
        <stop offset="100%" stop-color="${p.c3}"/>
      </linearGradient>
      <filter id="glow" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="4" result="blur"/>
        <feComposite in="SourceGraphic" in2="blur" operator="over"/>
      </filter>
    </defs>
    <rect x="6" y="6" width="108" height="108" rx="26" fill="url(#bg)" stroke="${p.c2}" stroke-width="3.5" stroke-opacity="0.8"/>
    <path d="M 38 86 L 38 34 L 64 34 C 76 34 83 41 83 51 C 83 59 77 65 68 67 L 84 86 L 69 86 L 55 68 L 50 68 L 50 86 Z M 50 45 L 50 57 L 62 57 C 68 57 71 55 71 51 C 71 47 68 45 62 45 Z" fill="url(#rg)" filter="url(#glow)"/>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
};

window.applyThemeLogos = function(themeId) {
  const rawTheme = String(themeId || document.documentElement.getAttribute('data-theme') || 'purple').trim().toLowerCase();
  const aliasMap = { cobalt: 'blue', nebula: 'blue', obsidian: 'oled', glass: 'amber' };
  const currentTheme = aliasMap[rawTheme] || rawTheme;
  const themeLogo = `app_icon_${currentTheme}.png`;

  document.querySelectorAll('.brand-logo, .custom-titlebar-icon').forEach(img => {
    if (img.getAttribute('src') !== themeLogo) {
      img.src = themeLogo;
    }
    img.onerror = () => { img.src = 'app_icon.png'; };
  });

  const favIcon = document.querySelector('link[rel="icon"]');
  if (favIcon && favIcon.getAttribute('href') !== themeLogo) favIcon.href = themeLogo;

  ['np-thumb', 'music-banner-thumb', 'cinema-loading-thumb'].forEach(id => {
    const el = document.getElementById(id);
    if (el && !el.getAttribute('data-has-custom-thumb')) {
      if (el.getAttribute('src') !== themeLogo) {
        el.src = themeLogo;
      }
      el.onerror = () => { el.src = 'app_icon.png'; };
    }
  });
};

// ==================== v5.0 OBS OVERLAY STÜDYO KONTROLLERİ ====================
function applyObsSettingsUI(cfg) {
  if (!cfg) return;
  if (cfg.session_token || cfg.revs_token) {
    window.__REVS_TOKEN__ = cfg.session_token || cfg.revs_token;
  }
  const activePort = cfg.active_port || (window.location.port ? parseInt(window.location.port) : 48750);
  const obsUrl = `http://127.0.0.1:${activePort}/obs`;
  const urlInp = document.getElementById('obs-url-input');
  if (urlInp) urlInp.value = obsUrl;
  const localFileInp = document.getElementById('obs-local-file-input');
  if (localFileInp && cfg.obs_local_file) {
    localFileInp.value = cfg.obs_local_file;
  }

  // OBS Port Yönetimi & Kullanıcı Geri Bildirimi Rozeti
  const portWarningBadge = document.getElementById('obs-port-warning-badge');
  const portWarningText = document.getElementById('obs-port-warning-text');
  const isDynamicPort = (cfg.is_dynamic_port !== undefined) ? Boolean(cfg.is_dynamic_port) : (activePort !== 48750);
  if (portWarningBadge) {
    if (isDynamicPort) {
      portWarningBadge.style.display = 'flex';
      if (portWarningText) {
        portWarningText.textContent = _t('obs.port_warning_dyn', { port: activePort });
      }
    } else {
      portWarningBadge.style.display = 'none';
    }
  }

  const obsStyle = cfg.obs_style || 'card';
  document.querySelectorAll('.obs-style-card').forEach(c => {
    c.classList.toggle('active', c.dataset.obsStyle === obsStyle);
  });

  const obsThemeSel = document.getElementById('setting-obs-theme');
  if (obsThemeSel && cfg.obs_theme) obsThemeSel.value = cfg.obs_theme;

  const chkHide = document.getElementById('setting-obs-hide-paused');
  if (chkHide) chkHide.checked = Boolean(cfg.obs_hide_paused);

  const chkPopup = document.getElementById('setting-obs-popup-only');
  if (chkPopup) chkPopup.checked = Boolean(cfg.obs_popup_only);

  const chkEq = document.getElementById('setting-obs-show-eq');
  if (chkEq) chkEq.checked = cfg.obs_show_eq !== false;

  const chkProg = document.getElementById('setting-obs-show-progress');
  if (chkProg) chkProg.checked = cfg.obs_show_progress !== false;
}

function initObsStudioControls() {
  window.applyThemeLogos(document.documentElement.getAttribute('data-theme') || 'purple');

  const urlInp = document.getElementById('obs-url-input');
  if (urlInp && window.location.origin.startsWith('http')) {
    urlInp.value = `${window.location.origin}/obs`;
    const curPort = window.location.port ? parseInt(window.location.port) : 48750;
    const portWarningBadge = document.getElementById('obs-port-warning-badge');
    const portWarningText = document.getElementById('obs-port-warning-text');
    if (portWarningBadge && curPort !== 48750) {
      portWarningBadge.style.display = 'flex';
      if (portWarningText) {
        portWarningText.textContent = `Varsayılan port meşgul olduğundan dinamik port (${curPort}) tahsis edildi, OBS linkini güncelleyiniz`;
      }
    }
  }

  const copyObsUrl = () => {
    const val = (urlInp && urlInp.value) ? urlInp.value : `${window.location.origin}/obs`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(() => {
        showToast('📋 OBS Browser Source linki panoya kopyalandı!');
      }).catch(() => {
        if (urlInp) { urlInp.select(); document.execCommand('copy'); }
        showToast('📋 OBS Browser Source linki kopyalandı!');
      });
    } else if (urlInp) {
      urlInp.select();
      document.execCommand('copy');
      showToast('📋 OBS Browser Source linki kopyalandı!');
    }
  };

  const btnCopy1 = document.getElementById('btn-copy-obs-url');
  const btnCopy2 = document.getElementById('btn-copy-obs-url-inline');
  if (btnCopy1) btnCopy1.onclick = copyObsUrl;
  if (btnCopy2) btnCopy2.onclick = copyObsUrl;

  const localInp = document.getElementById('obs-local-file-input');
  const btnCopyLocal = document.getElementById('btn-copy-obs-local-file');
  if (btnCopyLocal) {
    btnCopyLocal.onclick = () => {
      const val = (localInp && localInp.value) ? localInp.value : '';
      if (!val) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(() => {
          showToast('📋 Portsuz OBS Yerel Dosya Yolu kopyalandı! (OBS Tarayıcı Kaynağında "Yerel Dosya" kutusunu işaretleyip seçin)');
        }).catch(() => {
          localInp.select();
          document.execCommand('copy');
          showToast('📋 Portsuz OBS Yerel Dosya Yolu kopyalandı!');
        });
      } else {
        localInp.select();
        document.execCommand('copy');
        showToast('📋 Portsuz OBS Yerel Dosya Yolu kopyalandı!');
      }
    };
  }

  const btnOpenLocalFolder = document.getElementById('btn-open-obs-local-folder');
  if (btnOpenLocalFolder) {
    btnOpenLocalFolder.onclick = () => {
      const val = (localInp && localInp.value) ? localInp.value : '';
      if (val && window.pywebview && window.pywebview.api) {
        window.pywebview.api.open_file_location(val);
      }
    };
  }

  const btnOpenBrowser = document.getElementById('btn-open-obs-browser');
  if (btnOpenBrowser) {
    btnOpenBrowser.onclick = () => {
      if (window.pywebview && window.pywebview.api && window.pywebview.api.open_obs_in_browser) {
        window.pywebview.api.open_obs_in_browser();
        showToast('🌐 OBS Overlay tarayıcıda açıldı.');
      } else {
        window.open('/obs?preview=1', '_blank');
      }
    };
  }

  document.querySelectorAll('.obs-style-card').forEach(card => {
    card.addEventListener('click', () => {
      const st = card.dataset.obsStyle;
      document.querySelectorAll('.obs-style-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.save_settings({ obs_style: st });
      }
      const title = card.querySelector('strong') ? card.querySelector('strong').textContent : st;
      showToast(`📡 OBS Overlay stili güncellendi: ${title}`);
    });
  });

  const obsThemeSel = document.getElementById('setting-obs-theme');
  if (obsThemeSel) {
    obsThemeSel.addEventListener('change', (e) => {
      if (window.pywebview && window.pywebview.api) {
        window.pywebview.api.save_settings({ obs_theme: e.target.value });
      }
      showToast('🎨 OBS Overlay teması güncellendi.');
    });
  }

  const bindObsToggle = (id, key, msg) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', () => {
        if (window.pywebview && window.pywebview.api) {
          window.pywebview.api.save_settings({ [key]: el.checked });
        }
        showToast(`📡 ${msg}: ${el.checked ? 'Açık' : 'Kapalı'}`);
      });
    }
  };

  bindObsToggle('setting-obs-hide-paused', 'obs_hide_paused', 'Duraklatıldığında Gizle');
  bindObsToggle('setting-obs-popup-only', 'obs_popup_only', '8 sn Şarkı Geçiş Bildirim Modu');
  bindObsToggle('setting-obs-show-eq', 'obs_show_eq', 'Canlı Ekolayzer Animasyonu');
  bindObsToggle('setting-obs-show-progress', 'obs_show_progress', 'Süre Çubuğu');
}

document.addEventListener('DOMContentLoaded', initObsStudioControls);

// ==================== v4.0 İNDİRMEDEN CANLI İZLEME & DİNLEME MOTORU (DIRECT STREAMING) ====================
let _streamResolveInFlight = false;

window.streamMediaDirect = function(urlOrQuery, mode = 'video', meta = {}) {
  ensureAudioContextResumed().catch(() => {});

  let target = String(urlOrQuery || '').trim();
  if (!target) {
    const inputEl = document.getElementById('input-url');
    if (inputEl && inputEl.value.trim()) {
      target = inputEl.value.trim();
    }
  }
  if (!target) {
    showToast('⚠️ Oynatılacak bağlantı veya medya adı bulunamadı.');
    return;
  }
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.resolve_stream_media) {
    showToast('⚠️ Canlı akış servisi henüz hazır değil.');
    return;
  }

  const myStreamReq = ++window._streamRequestSeq;
  window._playToken = (window._playToken || 0) + 1;
  _streamResolveInFlight = true;
  try { clearTimeout(_radioLookaheadTimer); } catch (e) {}
  if (window.pywebview && window.pywebview.api && window.pywebview.api.cancel_background_prefetch) {
    try { window.pywebview.api.cancel_background_prefetch(); } catch (e) {}
  }
  const label = (meta && (meta.title || meta.name)) ? (meta.title || meta.name) : target;
  const channelName = (meta && (meta.channel || meta.artist || meta.series)) || '';
  const thumbUrl = (meta && (meta.thumbnail || meta.thumb_url)) || '';
  const prefQ = (meta && meta.preferred_quality) ? meta.preferred_quality : (state.preferredStreamQuality || '1080p');

  state.playbackContext = (meta && meta.playbackContext) ? meta.playbackContext : 'single';
  if (meta && meta.playlistId) {
    state.activePlayingPlaylistId = meta.playlistId;
  }
  if (typeof syncAutoplayToggleUI === 'function') syncAutoplayToggleUI();

  const allowStreamTabSwitch = !(meta && meta.autoSwitchTab === false);
  // Eğer video izlenecekse (ve arka plan otomatik geçiş değilse) anında Sinema sekmesine geç ve Yükleniyor katmanını göster
  if (mode === 'video') {
    if (videoEl) { try { videoEl.pause(); } catch (e) {} }
    if (audioEl) { try { audioEl.pause(); } catch (e) {} }
    if (allowStreamTabSwitch || state.currentTab === 'tab-sinema') {
      switchTab('tab-sinema');
    }
    if (cinemaTitle && label) cinemaTitle.textContent = label;
    if (cinemaIdleOverlay) cinemaIdleOverlay.style.display = 'none';
    showCinemaLoadingOverlay(
      `🎬 ${label.slice(0, 62)}`,
      `⏳ Akış çözülüyor (${prefQ})...`
    );
  } else {
    showToast(`⏳ Akış çözülüyor: ${label.slice(0, 44)}...`);
  }

  let _resolveTimeoutId = null;
  const resolvePromise = window.pywebview.api.resolve_stream_media(
    target,
    mode === 'audio' ? 'audio' : 'video',
    label,
    channelName,
    thumbUrl,
    prefQ,
    false,
    'user'
  );
  const timeoutPromise = new Promise((_, reject) => {
    _resolveTimeoutId = setTimeout(() => reject(new Error('Akış çözümleme 25 sn içinde yanıt vermedi')), 25000);
  });

  Promise.race([resolvePromise, timeoutPromise]).then(res => {
    if (_resolveTimeoutId) { clearTimeout(_resolveTimeoutId); _resolveTimeoutId = null; }
    if (myStreamReq !== window._streamRequestSeq) return;
    _streamResolveInFlight = false;
    if (!res || !res.success || !res.item) {
      hideCinemaLoadingOverlay();
      showToast('❌ ' + ((res && res.error) || 'Canlı akış bağlantısı çözümlenemedi (sunucu boş yanıt döndü).'));
      return;
    }
    if (mode === 'video') {
      showCinemaLoadingOverlay(`🎬 ${label.slice(0, 62)}`, '⚡ Bağlanıyor...');
    } else {
      showToast(`⚡ Bağlanıyor: ${label.slice(0, 44)}...`);
    }
    if (meta && Array.isArray(meta.streamQueue) && meta.streamQueue.length > 0) {
      state.onlineStreamQueue = meta.streamQueue;
    }

    // ADIM 2: İlk Açılışta res.item Geldiğinde Doğrudan Seçili Uyumlu Kaliteyi (AV1 hariç) Bağla
    if (mode === 'video' && Array.isArray(res.item.qualities) && res.item.qualities.length > 0) {
      const nonAv1Quals = res.item.qualities.filter(q => q && !isAv1CodecString(q.vcodec));
      const pool = nonAv1Quals.length > 0 ? nonAv1Quals : res.item.qualities;
      const targetQ = (meta && meta.preferred_quality) ? meta.preferred_quality : (res.item.active_quality || prefQ || '1080p');
      const targetNum = parseInt(String(targetQ).replace(/\D+/g, ''), 10);
      const chosen = (String(targetQ).toLowerCase() === 'best' ? pool.find(q => q.id !== 'auto') : null)
                  || pool.find(q => String(q.id) === String(targetQ))
                  || (!isNaN(targetNum) && targetNum > 0 ? pool.find(q => q.height === targetNum || parseInt(String(q.id).replace(/\D+/g, ''), 10) === targetNum) : null)
                  || pool.find(q => q.id === '1080p')
                  || pool.find(q => q.id === '720p')
                  || pool[0];
      if (chosen) {
        const hasEmbeddedAudio = (chosen.has_audio !== undefined) ? Boolean(chosen.has_audio) : !Boolean(chosen.needs_audio);
        res.item.active_quality = chosen.id;
        res.item.active_quality_label = chosen.label || chosen.id;
        res.item.url = chosen.url;
        res.item.direct_url = chosen.direct_url || res.item.direct_url || '';
        res.item.is_hls = (chosen.is_hls !== undefined) ? Boolean(chosen.is_hls) : Boolean(res.item.is_hls);
        res.item.needs_audio = !hasEmbeddedAudio;
        res.item.has_embedded_audio = hasEmbeddedAudio;
        res.item.has_audio = hasEmbeddedAudio;
        res.item.vcodec = chosen.vcodec || res.item.vcodec || '';
        res.item.stream_audio_url = hasEmbeddedAudio ? '' : (chosen.stream_audio_url || chosen.audio_url || res.item.stream_audio_url || '');
        res.item.audio_url = res.item.stream_audio_url;
        res.item.stream_audio_transcode_url = res.item.stream_audio_url && res.item.stream_audio_url.includes('/yt_stream?')
          ? res.item.stream_audio_url.replace('/yt_stream?', '/yt_stream_transcode?')
          : (res.item.stream_audio_transcode_url || '');
      }
    }

    if (meta && meta.audio_pref) {
      res.item.audio_pref = meta.audio_pref;
    }
    if (res.item.audio_pref === 'dub' && !(meta && meta.sub_url)) {
      res.item.sub_url = '';
    } else if (meta) {
      const candSub = meta.sub_url || meta.subtitle_url || (typeof meta.subtitles === 'string' ? meta.subtitles : (meta.subtitles && meta.subtitles.tr ? meta.subtitles.tr : ''));
      if (candSub) {
        const rawSub = String(candSub).trim();
        if (rawSub.startsWith('http://') || rawSub.startsWith('https://')) {
          if (!rawSub.includes('/subtitle?')) {
            const baseOrigin = (window.location && window.location.origin && window.location.origin.startsWith('http'))
              ? window.location.origin
              : `http://127.0.0.1:${window.__REVS_SERVER_PORT__ || 57321}`;
            res.item.sub_url = `${baseOrigin}/subtitle?url=${encodeURIComponent(rawSub)}&token=${window.__REVS_TOKEN__ || ''}`;
          } else {
            res.item.sub_url = rawSub;
          }
        } else {
          res.item.sub_url = rawSub;
        }
      }
    }
    playMediaItem(res.item, null, { autoSwitchTab: allowStreamTabSwitch });
    const qTag = res.item.active_quality ? ` (${res.item.active_quality} HD)` : '';
    showToast(`${mode === 'audio' ? '🎧 Dinleniyor (İndirmeden):' : `▶️ İzleniyor${qTag}:`} ${res.item.name}`);
  }).catch(err => {
    if (_resolveTimeoutId) { clearTimeout(_resolveTimeoutId); _resolveTimeoutId = null; }
    if (myStreamReq !== window._streamRequestSeq) return;
    _streamResolveInFlight = false;
    hideCinemaLoadingOverlay();
    showToast('❌ Canlı akış hatası: ' + (err && err.message ? err.message : err));
  });
};

// ==================== v4.0 YOUTUBE KANALLAR, KANAL ARAMA & 2 EKRANLI TAKİP STÜDYOSU ====================
window.switchChannelsScreen = function(screenName) {
  const target = screenName === 'followed' ? 'followed' : 'discover';
  state.channelsActiveScreen = target;

  const scrDiscover = document.getElementById('channels-screen-discover');
  const scrFollowed = document.getElementById('channels-screen-followed');
  const btnTabDiscover = document.getElementById('ch-tab-btn-discover');
  const btnTabFollowed = document.getElementById('ch-tab-btn-followed');

  // Kanal Arama Çubuğu üstte kalıcı olarak daima açık kalmalıdır
  if (scrDiscover) scrDiscover.style.display = 'block';
  if (scrFollowed) scrFollowed.style.display = 'block';
  if (btnTabDiscover) btnTabDiscover.classList.toggle('active', target === 'discover');
  if (btnTabFollowed) btnTabFollowed.classList.toggle('active', target === 'followed');

  // Eğer 2. Ekrana (Takip Edilen Kanallar & İçerik Stüdyosu) geçildiyse ve henüz bir kanal seçilmediyse ilk takip edilen kanalı aç
  if (target === 'followed' && !state.activeChannelInfo && Array.isArray(state.followedChannels) && state.followedChannels.length > 0) {
    openChannelFeed(state.followedChannels[0], false);
  }
};

window.quickSearchChannel = function(q) {
  const inp = document.getElementById('input-channel-search');
  if (!inp) return;
  inp.value = q;
  window.switchChannelsScreen('discover');
  handleChannelSearch();
};

function isChannelFollowedLocal(chObj) {
  if (!chObj || !Array.isArray(state.followedChannels)) return false;
  const cid = String(chObj.id || '').trim().toLowerCase();
  const curl = String(chObj.url || '').trim().replace(/\/+$/, '').toLowerCase();
  const cname = String(chObj.name || '').trim().toLowerCase();
  return state.followedChannels.some(c => {
    const eid = String(c.id || '').trim().toLowerCase();
    const eurl = String(c.url || '').trim().replace(/\/+$/, '').toLowerCase();
    const ename = String(c.name || '').trim().toLowerCase();
    return (cid && eid && cid === eid) ||
           (curl && eurl && curl === eurl) ||
           (cname && ename && cname === ename);
  });
}

function loadFollowedChannels() {
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.get_followed_channels) return Promise.resolve([]);
  return window.pywebview.api.get_followed_channels().then(list => {
    state.followedChannels = Array.isArray(list) ? list : [];
    renderFollowedChannelsBars();
    return state.followedChannels;
  }).catch(() => []);
}

function renderFollowedChannelsBars() {
  const list = state.followedChannels || [];
  const badge = document.getElementById('followed-channels-badge');
  if (badge) {
    if (list.length > 0) {
      badge.textContent = list.length;
      badge.style.display = 'inline-flex';
    } else {
      badge.style.display = 'none';
    }
  }
  const screenBtnCount = document.getElementById('followed-screen-btn-count');
  if (screenBtnCount) {
    screenBtnCount.textContent = list.length;
  }
  const countLbl = document.getElementById('followed-channels-count-label');
  if (countLbl) {
    countLbl.textContent = list.length;
  }
  const promoSub = document.getElementById('cssp-subtext');
  if (promoSub) {
    promoSub.textContent = list.length > 0 ? _t('ch.followed_count', { count: list.length }) : '';
  }

  // 1. Ana Ekrandaki (İndirici Sekmesi) Hızlı Kanal Butonları
  const homeCard = document.getElementById('home-followed-channels-card');
  const homeBar = document.getElementById('home-followed-channels-bar');
  if (homeCard && homeBar) {
    if (list.length === 0) {
      homeCard.style.display = 'none';
      homeBar.innerHTML = '';
    } else {
      homeCard.style.display = 'block';
      homeBar.innerHTML = '';
      list.forEach(ch => {
        const pill = document.createElement('button');
        pill.className = 'followed-channel-pill';
        pill.setAttribute('title', `${ch.name} videolarını aç`);
        const avatarSrc = ch.thumbnail || 'app_icon.png';
        pill.innerHTML = `
          <img src="${escapeAttr(avatarSrc)}" class="fcp-avatar" onerror="this.src='app_icon.png'">
          <span class="fcp-name" data-i18n-skip="1">${escapeHtml(ch.name)}</span>
        `;
        pill.onclick = () => {
          switchTab('tab-kanallar');
          window.switchChannelsScreen('followed');
          openChannelFeed(ch, false);
        };
        homeBar.appendChild(pill);
      });
    }
  }

  // 2. Kanallar 2. Ekranındaki (Takip Edilen Kanallar Sol Kenar Çubuğu) Liste
  const hubStrip = document.getElementById('followed-channels-strip');
  if (hubStrip) {
    hubStrip.innerHTML = '';
    if (list.length === 0) {
      hubStrip.innerHTML = `<div class="empty-followed-hint">${escapeHtml(_t('ch.no_followed'))}</div>`;
    } else {
      list.forEach(ch => {
        const isActive = state.activeChannelInfo &&
          ((ch.id && state.activeChannelInfo.id === ch.id) ||
           (ch.name && state.activeChannelInfo.name && ch.name.toLowerCase() === state.activeChannelInfo.name.toLowerCase()));
        const item = document.createElement('div');
        item.className = `followed-sidebar-item ${isActive ? 'active' : ''}`;
        const avatarSrc = ch.thumbnail || 'app_icon.png';
        item.innerHTML = `
          <img src="${escapeAttr(avatarSrc)}" class="fsi-avatar" onerror="this.src='app_icon.png'">
          <div class="fsi-info">
            <span class="fsi-name" data-i18n-skip="1" title="${escapeAttr(ch.name)}">${escapeHtml(ch.name)}</span>
            <span class="fsi-sub" data-i18n-skip="1">${escapeHtml(ch.subscribers || ch.handle || _t('ch.badge'))}</span>
          </div>
          <button class="fsi-unfollow-btn" title="${escapeAttr(_t('queue.remove'))}">✕</button>
        `;
        item.onclick = (e) => {
          if (e.target.closest('.fsi-unfollow-btn')) return;
          openChannelFeed(ch, false);
        };
        item.querySelector('.fsi-unfollow-btn').onclick = (e) => {
          e.stopPropagation();
          toggleFollowChannelUI(ch);
        };
        hubStrip.appendChild(item);
      });
    }
  }

  // Aktif kanal bannerındaki takip butonunu da senkronize et
  if (state.activeChannelInfo) {
    const btnActiveFollow = document.getElementById('btn-active-channel-follow');
    if (btnActiveFollow) {
      const isF = isChannelFollowedLocal(state.activeChannelInfo);
      btnActiveFollow.textContent = isF ? '⭐ Takipte' : '➕ Takip Et';
      btnActiveFollow.className = isF ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
    }
  }
}

function toggleFollowChannelUI(chData, btnEl = null) {
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.toggle_follow_channel) return;
  window.pywebview.api.toggle_follow_channel(chData).then(res => {
    if (!res || !res.success) return;
    state.followedChannels = Array.isArray(res.channels) ? res.channels : [];
    const nowFollowing = Boolean(res.is_following);
    if (btnEl) {
      if (btnEl.classList.contains('btn-follow-mini')) {
        btnEl.textContent = nowFollowing ? '⭐ Takipte' : '➕ Takip';
        btnEl.classList.toggle('following', nowFollowing);
      } else {
        btnEl.textContent = nowFollowing ? '⭐ Takipte' : '➕ Takip Et';
        btnEl.classList.toggle('active', nowFollowing);
      }
    }
    renderFollowedChannelsBars();
    if (state.channelSearchResults && state.channelSearchResults.length > 0) {
      renderChannelSearchResults(state.channelSearchResults);
    }
    showToast(nowFollowing
      ? `⭐ '${chData.name || 'Kanal'}' takip edilenlere eklendi.`
      : `🤍 '${chData.name || 'Kanal'}' takipten çıkarıldı.`);
  });
}

function openChannelFromMeta(chObj) {
  if (!chObj) return;
  switchTab('tab-kanallar');
  window.switchChannelsScreen('followed');
  openChannelFeed(chObj, false);
}

window.openChannelByNameOrUrl = function(channelName, channelUrl, channelId, thumbnail) {
  if (!channelName && !channelUrl && !channelId) return;
  const chObj = {
    name: channelName || 'YouTube Kanalı',
    url: channelUrl || (channelId ? `https://www.youtube.com/channel/${channelId}` : `https://www.youtube.com/results?search_query=${encodeURIComponent(channelName)}`),
    channel_id: channelId || '',
    thumbnail: thumbnail || 'app_icon.png'
  };
  openChannelFromMeta(chObj);
};

function loadChannelsHub() {
  loadFollowedChannels().then(list => {
    if (state.channelsActiveScreen === 'followed' && !state.activeChannelInfo && list.length > 0) {
      openChannelFeed(list[0], false);
    }
  });
}

function handleChannelSearch() {
  const inp = document.getElementById('input-channel-search');
  const btn = document.getElementById('btn-channel-search');
  if (!inp) return;
  const q = inp.value.trim();
  if (!q) {
    showToast('Lütfen aramak istediğiniz YouTube kanalının adını yazın.');
    return;
  }
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.search_youtube_channels) return;

  window.switchChannelsScreen('discover');
  showToast(`🔍 '${q}' aranıyor...`);
  if (btn) btn.disabled = true;

  window.pywebview.api.search_youtube_channels(q).then(results => {
    if (btn) btn.disabled = false;
    state.channelSearchResults = Array.isArray(results) ? results : [];
    if (state.channelSearchResults.length === 0) {
      showToast('❌ Eşleşen kanal bulunamadı.');
      return;
    }
    renderChannelSearchResults(state.channelSearchResults, q);
  }).catch(err => {
    if (btn) btn.disabled = false;
    showToast('❌ Kanal arama hatası: ' + err);
  });
}

function renderChannelSearchResults(channels, queryLabel = '') {
  state.lastChannelSearchResults = Array.isArray(channels) ? channels : [];
  const box = document.getElementById('channel-search-results-box');
  const grid = document.getElementById('channel-search-results-grid');
  const titleEl = document.getElementById('channel-search-results-title');
  if (!box || !grid) return;

  if (titleEl && queryLabel) {
    titleEl.textContent = `Bulunan Kanallar: "${queryLabel}" (${channels.length})`;
  }
  grid.innerHTML = '';

  channels.forEach(ch => {
    const isF = isChannelFollowedLocal(ch);
    const card = document.createElement('div');
    card.className = 'channel-result-card';
    const avatarSrc = ch.thumbnail || 'app_icon.png';
    card.innerHTML = `
      <img src="${escapeAttr(avatarSrc)}" class="crc-avatar" alt="${escapeAttr(ch.name)}" onerror="this.src='app_icon.png'">
      <div class="crc-info">
        <div class="crc-name" data-i18n-skip="1" title="${escapeAttr(ch.name)}">${escapeHtml(ch.name)}</div>
        <div class="crc-sub" data-i18n-skip="1">${escapeHtml(ch.subscribers || ch.handle || _t('ch.badge'))}</div>
        ${ch.description ? `<div class="crc-desc" data-i18n-skip="1">${escapeHtml(ch.description)}</div>` : ''}
      </div>
      <div class="crc-actions">
        <button class="btn btn-xs btn-secondary btn-crc-view">📺 ${_i18nLang() === 'en' ? 'Videos' : 'Videolar'}</button>
        <button class="btn btn-xs ${isF ? 'btn-primary' : 'btn-outline'} btn-crc-follow">
          ${escapeHtml(isF ? _t('dl.following_btn') : _t('dl.follow_btn'))}
        </button>
      </div>
    `;
    card.querySelector('.btn-crc-view').onclick = () => {
      window.switchChannelsScreen('followed');
      openChannelFeed(ch, false);
    };
    card.querySelector('.btn-crc-follow').onclick = (e) => {
      e.stopPropagation();
      toggleFollowChannelUI(ch, e.currentTarget);
    };
    card.onclick = (e) => {
      if (!e.target.closest('button')) {
        window.switchChannelsScreen('followed');
        openChannelFeed(ch, false);
      }
    };
    grid.appendChild(card);
  });

  box.style.display = 'block';
}

function openChannelFeed(chData, forceRefresh = false, customLimit = null) {
  if (!chData || !window.pywebview || !window.pywebview.api || !window.pywebview.api.get_channel_videos) return;
  const viewer = document.getElementById('channel-content-viewer');
  const grid = document.getElementById('channel-videos-grid');
  if (!viewer || !grid) return;

  if (state.channelsActiveScreen !== 'followed') {
    window.switchChannelsScreen('followed');
  }

  const targetLimit = customLimit || (state.videoListViewMode === 'list' ? 50 : 24);
  state.currentChannelLimit = targetLimit;
  state.activeChannelInfo = chData;
  renderFollowedChannelsBars();

  const chNameEl = document.getElementById('active-channel-name');
  if (chNameEl) {
    chNameEl.setAttribute('data-i18n-skip', '1');
    chNameEl.textContent = chData.name || _t('ch.badge');
  }
  const avEl = document.getElementById('active-channel-avatar');
  if (avEl) avEl.src = chData.thumbnail || 'app_icon.png';
  const subEl = document.getElementById('active-channel-subs');
  if (subEl) subEl.textContent = chData.subscribers || chData.handle || 'KANAL';

  const btnLoadMoreCh = document.getElementById('btn-load-more-channel-videos');
  if (btnLoadMoreCh) btnLoadMoreCh.disabled = true;

  viewer.style.display = 'flex';
  if (!customLimit) {
    grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><p>⏳ <strong>${escapeHtml(chData.name || 'Kanal')}</strong> videoları yükleniyor...</p></div>`;
  }

  window.pywebview.api.get_channel_videos(chData, targetLimit, Boolean(forceRefresh)).then(res => {
    if (btnLoadMoreCh) btnLoadMoreCh.disabled = false;
    if (!res || !res.success) {
      grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><p>❌ Kanal içerikleri alınamadı: ${escapeHtml((res && res.error) || 'Bağlantı hatası')}</p></div>`;
      return;
    }
    if (res.channel) {
      state.activeChannelInfo = Object.assign({}, chData, res.channel);
      const chNameEl2 = document.getElementById('active-channel-name');
      if (chNameEl2) {
        chNameEl2.setAttribute('data-i18n-skip', '1');
        chNameEl2.textContent = state.activeChannelInfo.name || chData.name || _t('ch.badge');
      }
      if (state.activeChannelInfo.thumbnail && avEl) {
        avEl.src = state.activeChannelInfo.thumbnail;
      }
      renderFollowedChannelsBars();
    }
    state.activeChannelVideos = Array.isArray(res.entries) ? res.entries : [];
    const countBadge = document.getElementById('active-channel-video-count-badge');
    if (countBadge) {
      countBadge.style.display = 'inline-flex';
      countBadge.textContent = `${state.activeChannelVideos.length} Video`;
    }
    const loadMoreWrap = document.getElementById('channel-load-more-wrap');
    if (loadMoreWrap) {
      loadMoreWrap.style.display = state.activeChannelVideos.length >= 18 && state.activeChannelVideos.length < 95 ? 'flex' : 'none';
    }
    renderChannelVideosGrid(state.activeChannelVideos);
  }).catch(err => {
    if (btnLoadMoreCh) btnLoadMoreCh.disabled = false;
    grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><p>❌ Hata: ${escapeHtml(String(err))}</p></div>`;
  });
}

function parseNumericStat(str) {
  if (!str) return 0;
  const s = String(str).toLowerCase().replace(/\./g, '').replace(/,/g, '.');
  const num = parseFloat(s.replace(/[^0-9.]/g, '')) || 0;
  if (s.includes('mn') || s.includes('milyon') || s.includes('m ')) return num * 1000000;
  if (s.includes('b') || s.includes('bin') || s.includes('k')) return num * 1000;
  return num;
}

function parseDurationToSec(durStr) {
  if (!durStr) return 0;
  const parts = String(durStr).trim().split(':').map(x => parseInt(x, 10) || 0);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function renderChannelVideosGrid(videos) {
  const grid = document.getElementById('channel-videos-grid');
  if (!grid) return;
  const isListMode = state.videoListViewMode === 'list';
  grid.classList.toggle('list-view-mode', isListMode);
  grid.innerHTML = '';

  const filterInput = document.getElementById('input-channel-video-filter');
  const qFilter = filterInput ? filterInput.value.trim().toLowerCase() : '';
  let list = Array.isArray(videos) ? videos.slice() : [];
  if (qFilter) {
    list = list.filter(v => (v.title || '').toLowerCase().includes(qFilter));
  }

  const sortMode = state.channelVideoSort || 'default';
  if (sortMode === 'views') {
    list.sort((a, b) => parseNumericStat(b.views) - parseNumericStat(a.views));
  } else if (sortMode === 'duration') {
    list.sort((a, b) => (b.duration || parseDurationToSec(b.duration_string)) - (a.duration || parseDurationToSec(a.duration_string)));
  } else if (sortMode === 'title') {
    list.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'tr'));
  }

  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><p>${escapeHtml(_t('home.empty_videos'))}</p></div>`;
    return;
  }

  list.forEach((v, idx) => {
    const card = document.createElement('div');
    card.className = 'search-result-card channel-video-card';
    const extraMeta = [v.published, v.views].filter(Boolean).join(' • ');
    card.innerHTML = `
      <span class="sr-row-index">${idx + 1}</span>
      <div class="sr-thumb-wrap">
        <img src="${escapeAttr(v.thumbnail)}" class="sr-thumb" loading="lazy">
        <div class="sr-thumb-overlay" title="${escapeAttr(_t('dl.watch_tooltip'))}">
          <span class="sr-play-badge">▶ ${escapeHtml(_t('dl.watch_btn'))}</span>
        </div>
        ${v.duration_string ? `<span class="sr-duration-pill">${escapeHtml(v.duration_string)}</span>` : ''}
      </div>
      <div class="sr-info">
        <div class="sr-title" data-i18n-skip="1" title="${escapeAttr(v.title)}">${escapeHtml(v.title)}</div>
        <div class="sr-meta">
          <span class="sr-extra-stat" data-i18n-skip="1">${escapeHtml(extraMeta || v.channel || (state.activeChannelInfo && state.activeChannelInfo.name) || '')}</span>
        </div>
      </div>
      <div class="sr-actions sr-actions-quad">
        <button class="btn btn-sm btn-primary btn-cv-watch" title="${escapeAttr(_t('dl.watch_tooltip'))}">▶ ${escapeHtml(_t('dl.watch_btn'))}</button>
        <button class="btn btn-sm btn-secondary btn-cv-listen" title="${escapeAttr(_t('dl.listen_tooltip'))}">🎧</button>
        <button class="btn btn-sm btn-success btn-cv-dl" title="${escapeAttr(_t('dl.download_now_btn'))}">${escapeHtml(_t('dl.download_now_btn'))}</button>
        <button class="btn btn-sm btn-outline btn-cv-queue" title="${escapeAttr(_t('dl.add_queue_btn'))}">➕</button>
      </div>
    `;

    const playVideoStream = () => {
      window.streamMediaDirect(v.url, 'video', Object.assign({}, v, { streamQueue: list }));
    };
    const playAudioStream = () => {
      window.streamMediaDirect(v.url, 'audio', v);
    };

    const thumbWrap = card.querySelector('.sr-thumb-wrap');
    thumbWrap.onclick = playVideoStream;
    bindStreamPrefetchOnHover(thumbWrap, v.url, 'video');

    const btnWatch = card.querySelector('.btn-cv-watch');
    btnWatch.onclick = playVideoStream;
    bindStreamPrefetchOnHover(btnWatch, v.url, 'video');

    const btnListen = card.querySelector('.btn-cv-listen');
    btnListen.onclick = playAudioStream;
    bindStreamPrefetchOnHover(btnListen, v.url, 'audio');

    card.querySelector('.btn-cv-dl').onclick = () => submitSingleItem(v.url, true);
    card.querySelector('.btn-cv-queue').onclick = () => submitSingleItem(v.url, false);

    grid.appendChild(card);
  });
}

// ==================== v5.1.0 OTOMATİK MÜZİK (RADYO) ÖN-HAZIRLIK & SIFIR BEKLEME MOTORU ====================
let _musicRecRefreshTimer = null;
let _radioLookaheadTimer = null;
window._radioGeneration = 0;
state._radioLoadingNext = false;
state._radioPreparedTrack = null;
state._radioLookaheadTriggered = false;

function _buildRadioSeedFromTrack(trackItem) {
  if (!trackItem) return { seedQ: '', vid: '' };
  const rawName = String(trackItem.name || '').replace(/\.[a-z0-9]{2,4}$/i, '').trim();
  const artist = (trackItem.series && !['Müzik', 'İzlemelik', 'Dizi_Seri', 'Etiketsiz', 'Canlı Akış', 'Web Medya'].includes(trackItem.series))
    ? trackItem.series
    : '';
  const seedQ = artist && !rawName.toLowerCase().includes(artist.toLowerCase())
    ? `${artist} - ${rawName}`
    : rawName;
  const vid = String(trackItem.video_id || '').trim();
  return { seedQ, vid };
}

function updateUpNextRadioPill(info) {
  const pill = document.getElementById('np-up-next-pill');
  const txt = document.getElementById('np-up-next-text');
  if (!pill || !txt) return;
  if (!isAutoplayActiveForCurrentContext() || !info || !info.title) {
    pill.style.display = 'none';
    return;
  }
  state._radioPreparedTrack = info;
  const prefix = _t('radio.up_next');
  txt.textContent = `${prefix} ${info.title}`;
  txt.title = `${prefix} ${info.title}`;
  pill.style.display = 'inline-flex';
}

window.onRadioNextPrepared = function(info) {
  if (!info || !isAutoplayActiveForCurrentContext()) return;
  if (info.generation && Number(info.generation) !== Number(window._radioGeneration)) return;
  updateUpNextRadioPill(info);
};

function triggerRadioLookahead(trackItem, force = false) {
  if (!isAutoplayActiveForCurrentContext() || !trackItem) return;
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.prepare_next_radio_track) return;
  const { seedQ, vid } = _buildRadioSeedFromTrack(trackItem);
  const gen = window._radioGeneration;
  window.pywebview.api.prepare_next_radio_track(seedQ, vid, gen, Boolean(force)).then(res => {
    if (gen !== window._radioGeneration) return;
    if (res && res.prepared && res.prepared.title) {
      updateUpNextRadioPill(res.prepared);
    } else if (window.pywebview && window.pywebview.api && window.pywebview.api.get_prepared_radio_track) {
      setTimeout(() => {
        if (gen !== window._radioGeneration || state._radioPreparedTrack) return;
        window.pywebview.api.get_prepared_radio_track(gen).then(p => {
          if (gen === window._radioGeneration && p && p.title) {
            updateUpNextRadioPill(p);
          }
        }).catch(() => {});
      }, 2800);
    }
  }).catch(() => {});
}

function scheduleMusicRecommendationRefresh(trackItem) {
  clearTimeout(_musicRecRefreshTimer);
  clearTimeout(_radioLookaheadTimer);
  window._radioGeneration = (window._radioGeneration || 0) + 1;
  state._radioPreparedTrack = null;
  state._radioLookaheadTriggered = false;
  updateUpNextRadioPill(null);

  if (state.playbackContext === 'playlist') {
    const pillEl = document.getElementById('np-up-next-pill');
    if (pillEl) pillEl.style.display = 'none';
    return;
  }

  if (trackItem && window.pywebview && window.pywebview.api && window.pywebview.api.record_radio_played) {
    window.pywebview.api.record_radio_played({
      video_id: trackItem.video_id || '',
      name: trackItem.name || '',
      path: trackItem.path || ''
    }).catch(() => {});
  }

  _musicRecRefreshTimer = setTimeout(() => {
    if (!trackItem) return;
    const { seedQ, vid } = _buildRadioSeedFromTrack(trackItem);
    loadMusicRecommendations(seedQ, vid, false);
  }, 600);

  if (isAutoplayActiveForCurrentContext() && trackItem && (trackItem.type === 'audio' || trackItem.category === 'Müzik')) {
    const genSnap = window._radioGeneration;
    _radioLookaheadTimer = setTimeout(() => {
      if (genSnap !== window._radioGeneration || !isAutoplayActiveForCurrentContext()) return;
      state._radioLookaheadTriggered = true;
      triggerRadioLookahead(trackItem, false);
    }, 2200);
  }
}

function loadMusicRecommendations(seedQuery = '', seedVideoId = '', forceRefresh = false) {
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.get_music_recommendations) return;
  const container = document.getElementById('music-recommendations-container');

  // Eğer açıkça tohum verilmediyse ve şu an bir müzik çalıyorsa onu baz al
  let effectiveQuery = String(seedQuery || '').trim();
  let effectiveVid = String(seedVideoId || '').trim();
  if (!effectiveQuery && !effectiveVid && state.currentTrack && (state.currentTrack.type === 'audio' || state.currentTrack.category === 'Müzik')) {
    effectiveQuery = String(state.currentTrack.name || '').replace(/\.[a-z0-9]{2,4}$/i, '').trim();
    effectiveVid = state.currentTrack.video_id || '';
  }

  if (container && (forceRefresh || (!state.musicRecommendations || state.musicRecommendations.length === 0))) {
    container.innerHTML = `<div class="empty-rec-hint">⏳ Dinlediğiniz müziğe göre özel öneriler hazırlanıyor...</div>`;
  }

  window.pywebview.api.get_music_recommendations(effectiveQuery, effectiveVid, Boolean(forceRefresh)).then(res => {
    if (!res || !res.success) {
      if (container) container.innerHTML = `<div class="empty-rec-hint">⚠️ Şu an öneri alınamadı. Yukarıdan bir sanatçı seçip tekrar deneyebilirsiniz.</div>`;
      return;
    }
    state.musicRecommendations = Array.isArray(res.recommendations) ? res.recommendations : [];
    state.musicRecSeedLabel = res.seed_used || 'Akıllı Keşif';
    state.musicRecSeeds = Array.isArray(res.seed_chips) ? res.seed_chips : [];
    renderMusicRecommendations();
    if (state.currentTab === 'tab-muzik' && state.currentMusicPlaylistId === '__recs__') {
      renderMusicTracks();
    }
  }).catch(() => {});
}

function renderMusicRecommendations() {
  const seedBadge = document.getElementById('music-rec-seed-label');
  if (seedBadge) {
    const seedPrefix = _i18nLang() === 'en' ? '🎯 Based on:' : '🎯 Baz Alınan:';
    const seedVal = (state.musicRecSeedLabel === 'Akıllı Keşif' || !state.musicRecSeedLabel) ? _t('music.smart_discover') : state.musicRecSeedLabel;
    seedBadge.textContent = `${seedPrefix} ${seedVal}`;
  }
  const subtabCount = document.getElementById('music-rec-tab-badge');
  if (subtabCount) {
    const cnt = (state.musicRecommendations || []).length;
    subtabCount.textContent = cnt > 0 ? `${cnt} ${_i18nLang() === 'en' ? 'Picks' : 'Öneri'}` : _t('music.badge_discover');
  }

  // Tohum (Seed) Çiplerini Oluştur
  const chipsBar = document.getElementById('music-rec-seeds-bar');
  if (chipsBar) {
    chipsBar.innerHTML = '';
    const chips = (state.musicRecSeeds || []).slice();
    if (state.currentTrack && (state.currentTrack.type === 'audio' || state.currentTrack.category === 'Müzik')) {
      const cleanCur = String(state.currentTrack.name || '').replace(/\.[a-z0-9]{2,4}$/i, '').trim();
      if (cleanCur && !chips.some(c => c.query.toLowerCase() === cleanCur.toLowerCase())) {
        chips.unshift({
          label: `🎧 Şu An Çalan: ${cleanCur.slice(0, 28)}`,
          query: cleanCur,
          video_id: state.currentTrack.video_id || ''
        });
      }
    }
    chips.forEach(chip => {
      const btn = document.createElement('button');
      const isSelected = state.musicRecSeedLabel && state.musicRecSeedLabel.toLowerCase() === chip.query.toLowerCase();
      btn.className = `rec-seed-chip ${isSelected ? 'active' : ''}`;
      btn.textContent = chip.label;
      btn.onclick = () => {
        loadMusicRecommendations(chip.query, chip.video_id || '', true);
      };
      chipsBar.appendChild(btn);
    });
  }

  const container = document.getElementById('music-recommendations-container');
  if (!container) return;
  container.innerHTML = '';

  const recs = state.musicRecommendations || [];
  if (recs.length === 0) {
    container.innerHTML = `<div class="empty-rec-hint">🎵 Öneri bulunamadı. Yukarıdaki kutuya sevdiğiniz bir sanatçı veya müzik tarzı yazıp "Keşfet"e tıklayın.</div>`;
    return;
  }

  recs.forEach(rec => {
    const isPlayingThis = state.currentTrack && (state.currentTrack.video_id === rec.id || state.currentTrack.source_url === rec.url);
    const row = document.createElement('div');
    row.className = `music-rec-row ${isPlayingThis ? 'playing' : ''}`;
    row.innerHTML = `
      <div class="mrr-thumb-wrap" title="${escapeAttr(_t('dl.listen_tooltip'))}">
        <img src="${escapeAttr(rec.thumbnail)}" class="mrr-thumb" loading="lazy">
        <div class="mrr-play-overlay">▶</div>
      </div>
      <div class="mrr-info">
        <div class="mrr-title" data-i18n-skip="1" title="${escapeAttr(rec.title)}">${escapeHtml(rec.title)}</div>
        <div class="mrr-sub">
          <span class="mrr-artist" data-i18n-skip="1" title="${escapeAttr(rec.channel || '')}">👤 ${escapeHtml(rec.channel || 'YouTube Music')}</span>
          ${rec.reason ? `<span class="mrr-reason-pill">${escapeHtml(rec.reason)}</span>` : ''}
        </div>
      </div>
      ${rec.duration_string ? `<span class="mrr-duration">${escapeHtml(rec.duration_string)}</span>` : ''}
      <div class="mrr-actions">
        <button class="btn btn-xs btn-primary btn-mrr-listen" data-tooltip="${escapeAttr(_t('dl.listen_tooltip'))}">${escapeHtml(_t('dl.listen_btn'))}</button>
        <button class="btn-pl-quick-add btn-mrr-add-pl" title="${escapeAttr(_t('pl.add_to_playlist'))}">+</button>
        <button class="btn btn-xs btn-secondary btn-mrr-clip" data-tooltip="${escapeAttr(_t('dl.watch_tooltip'))}">🎬 ${_i18nLang() === 'en' ? 'Clip' : 'Klip'}</button>
        <button class="btn btn-xs btn-success btn-mrr-dl" data-tooltip="${escapeAttr(_t('music.download_btn'))}">📥</button>
      </div>
    `;

    const listenNow = () => {
      window.streamMediaDirect(rec.url, 'audio', {
        title: rec.title,
        channel: rec.channel || '',
        thumbnail: rec.thumbnail || ''
      });
    };
    const watchClip = (e) => {
      e.stopPropagation();
      window.streamMediaDirect(rec.url, 'video', {
        title: rec.title,
        channel: rec.channel || '',
        thumbnail: rec.thumbnail || ''
      });
    };
    const dlSong = (e) => {
      e.stopPropagation();
      window.downloadRecommendedTrack(rec.url, rec.title);
    };

    const mrrThumb = row.querySelector('.mrr-thumb-wrap');
    mrrThumb.onclick = listenNow;
    bindStreamPrefetchOnHover(mrrThumb, rec.url, 'audio');

    const btnListen = row.querySelector('.btn-mrr-listen');
    btnListen.onclick = (e) => { e.stopPropagation(); listenNow(); };
    bindStreamPrefetchOnHover(btnListen, rec.url, 'audio');

    const btnMrrAddPl = row.querySelector('.btn-mrr-add-pl');
    if (btnMrrAddPl) {
      btnMrrAddPl.onclick = (e) => {
        e.stopPropagation();
        if (typeof window.openPlaylistQuickPopover === 'function') {
          window.openPlaylistQuickPopover(btnMrrAddPl, window.buildStreamPlaylistEntry(rec), rec.title || 'Müzik');
        }
      };
    }

    const btnClip = row.querySelector('.btn-mrr-clip');
    btnClip.onclick = watchClip;
    bindStreamPrefetchOnHover(btnClip, rec.url, 'video');

    row.querySelector('.btn-mrr-dl').onclick = dlSong;

    container.appendChild(row);
  });
}

window.downloadRecommendedTrack = function(url, title) {
  if (!url || !window.pywebview || !window.pywebview.api) return;
  window.pywebview.api.download_single(url, 'MP3_320', 'Müzik', '', true).then(res => {
    if (res && res.status === 'already_queued') {
      showToast('ℹ️ Bu şarkı zaten indirme kuyruğunda.');
    } else {
      showToast(`📥 '${(title || 'Şarkı').slice(0, 40)}' MP3 (320kbps) olarak indiriliyor!`);
    }
  });
};

function playRecommendedQueue(startIndex = 0) {
  const recs = state.musicRecommendations || [];
  if (recs.length === 0) return false;
  const target = recs[startIndex] || recs[0];
  window.streamMediaDirect(target.url, 'audio', {
    title: target.title,
    channel: target.channel || '',
    thumbnail: target.thumbnail || ''
  });
  return true;
}

let _playedRecIdsSession = new Set();

function playNextRecommendedSong() {
  if (!isAutoplayActiveForCurrentContext()) return false;
  if (state._radioLoadingNext) return true;
  if (window.pywebview && window.pywebview.api && window.pywebview.api.consume_next_radio_track) {
    state._radioLoadingNext = true;
    const gen = window._radioGeneration;
    const { seedQ, vid } = _buildRadioSeedFromTrack(state.currentTrack);
    window.pywebview.api.consume_next_radio_track(seedQ, vid, gen).then(res => {
      if (gen !== window._radioGeneration) return;
      if (res && res.success && res.item) {
        state._radioPreparedTrack = null;
        updateUpNextRadioPill(null);
        playMediaItem(res.item, null, { autoSwitchTab: false });
        const badge = res.preloaded ? '⚡' : '📻';
        showToast(`${badge} ${res.item.name}`);
      } else {
        // Yedek: mevcut state.musicRecommendations listesinden çal
        const recs = state.musicRecommendations || [];
        const fallback = recs.find(r => r.id && !_playedRecIdsSession.has(r.id)) || recs[0];
        if (fallback) {
          _playedRecIdsSession.add(fallback.id);
          window.streamMediaDirect(fallback.url, 'audio', {
            title: fallback.title,
            channel: fallback.channel || '',
            thumbnail: fallback.thumbnail || '',
            autoSwitchTab: false
          });
        } else {
          state.isPlaying = false;
          updatePlayPauseUI(false);
          showToast(`⚠️ ${(res && res.error) || 'Sıradaki müzik bulunamadı.'}`);
        }
      }
    }).catch(err => {
      state.isPlaying = false;
      updatePlayPauseUI(false);
      showToast(`⚠️ Otomatik müzik geçiş hatası: ${err}`);
    }).finally(() => {
      state._radioLoadingNext = false;
    });
    return true;
  }

  const recs = state.musicRecommendations || [];
  if (recs.length === 0) return false;
  if (state.currentTrack && state.currentTrack.video_id) {
    _playedRecIdsSession.add(state.currentTrack.video_id);
  }
  let nextRec = recs.find(r => r.id && !_playedRecIdsSession.has(r.id));
  if (!nextRec) {
    _playedRecIdsSession.clear();
    nextRec = recs[0];
  }
  if (!nextRec) return false;
  _playedRecIdsSession.add(nextRec.id);
  window.streamMediaDirect(nextRec.url, 'audio', {
    title: nextRec.title,
    channel: nextRec.channel || '',
    thumbnail: nextRec.thumbnail || '',
    autoSwitchTab: false
  });
  return true;
}

(function initRadioUpNextControls() {
  const btnSkip = document.getElementById('btn-np-skip-next');
  if (btnSkip) {
    btnSkip.onclick = (e) => {
      e.stopPropagation();
      state._radioPreparedTrack = null;
      updateUpNextRadioPill(null);
      if (window.pywebview && window.pywebview.api && window.pywebview.api.skip_prepared_radio_track) {
        const { seedQ, vid } = _buildRadioSeedFromTrack(state.currentTrack);
        const gen = window._radioGeneration;
        window.pywebview.api.skip_prepared_radio_track(seedQ, vid, gen).then(() => {
          setTimeout(() => {
            if (gen !== window._radioGeneration || state._radioPreparedTrack) return;
            window.pywebview.api.get_prepared_radio_track(gen).then(p => {
              if (gen === window._radioGeneration && p && p.title) updateUpNextRadioPill(p);
            }).catch(() => {});
          }, 2500);
        }).catch(() => {});
      }
    };
  }
})();

function initChannelsAndRecommendationsEvents() {
  // Kanal Arama Olayları
  const btnChSearch = document.getElementById('btn-channel-search');
  const inpChSearch = document.getElementById('input-channel-search');
  if (btnChSearch) btnChSearch.onclick = handleChannelSearch;
  if (inpChSearch) {
    inpChSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleChannelSearch();
    });
  }
  const btnCloseChSearch = document.getElementById('btn-close-channel-search');
  if (btnCloseChSearch) {
    btnCloseChSearch.onclick = () => {
      const box = document.getElementById('channel-search-results-box');
      if (box) box.style.display = 'none';
    };
  }

  // Aktif Kanal Stüdyosu Kontrolleri
  const btnActiveFollow = document.getElementById('btn-active-channel-follow');
  if (btnActiveFollow) {
    btnActiveFollow.onclick = () => {
      if (state.activeChannelInfo) toggleFollowChannelUI(state.activeChannelInfo);
    };
  }
  const btnActiveRefresh = document.getElementById('btn-active-channel-refresh');
  if (btnActiveRefresh) {
    btnActiveRefresh.onclick = () => {
      if (state.activeChannelInfo) openChannelFeed(state.activeChannelInfo, true, state.currentChannelLimit || 24);
    };
  }
  const btnActivePlayAll = document.getElementById('btn-active-channel-play-all');
  if (btnActivePlayAll) {
    btnActivePlayAll.onclick = () => {
      if (state.activeChannelVideos && state.activeChannelVideos.length > 0) {
        const first = state.activeChannelVideos[0];
        window.streamMediaDirect(first.url, 'video', Object.assign({}, first, { streamQueue: state.activeChannelVideos }));
      }
    };
  }
  const btnActiveListenAll = document.getElementById('btn-active-channel-listen-all');
  if (btnActiveListenAll) {
    btnActiveListenAll.onclick = () => {
      if (state.activeChannelVideos && state.activeChannelVideos.length > 0) {
        const first = state.activeChannelVideos[0];
        window.streamMediaDirect(first.url, 'audio', first);
      }
    };
  }
  const inpChVidFilter = document.getElementById('input-channel-video-filter');
  if (inpChVidFilter) {
    inpChVidFilter.addEventListener('input', () => {
      renderChannelVideosGrid(state.activeChannelVideos || []);
    });
  }
  const selChVidSort = document.getElementById('select-channel-video-sort');
  if (selChVidSort) {
    selChVidSort.addEventListener('change', (e) => {
      state.channelVideoSort = e.target.value || 'default';
      renderChannelVideosGrid(state.activeChannelVideos || []);
    });
  }
  const btnLoadMoreCh = document.getElementById('btn-load-more-channel-videos');
  if (btnLoadMoreCh) {
    btnLoadMoreCh.onclick = () => {
      if (!state.activeChannelInfo) return;
      const nextLim = Math.min(100, (state.currentChannelLimit || 24) + 30);
      openChannelFeed(state.activeChannelInfo, false, nextLim);
    };
  }

  // Müzik Öneri Kontrolleri
  const btnRefreshRecs = document.getElementById('btn-refresh-music-recs');
  if (btnRefreshRecs) {
    btnRefreshRecs.onclick = () => {
      loadMusicRecommendations(state.musicRecSeedLabel !== 'Akıllı Keşif' ? state.musicRecSeedLabel : '', '', true);
    };
  }
  const btnPlayAllRecs = document.getElementById('btn-play-all-recs');
  if (btnPlayAllRecs) {
    btnPlayAllRecs.onclick = () => {
      if (!playRecommendedQueue(0)) {
        showToast('ℹ️ Önce önerilerin yüklenmesini bekleyin.');
      }
    };
  }
  const btnToggleAutoRecs = document.getElementById('btn-toggle-autoplay-recs');
  if (btnToggleAutoRecs) {
    btnToggleAutoRecs.onclick = () => {
      if (typeof window.toggleAutoplayEnabled === 'function') {
        window.toggleAutoplayEnabled();
      }
    };
  }
  const inpCustomRec = document.getElementById('input-music-rec-custom');
  const btnCustomRecGo = document.getElementById('btn-music-rec-custom-go');
  const triggerCustomRec = () => {
    if (!inpCustomRec) return;
    const val = inpCustomRec.value.trim();
    if (!val) {
      showToast('Lütfen öneri almak istediğiniz sanatçı, şarkı veya ruh halini yazın.');
      return;
    }
    loadMusicRecommendations(val, '', true);
  };
  if (btnCustomRecGo) btnCustomRecGo.onclick = triggerCustomRec;
  if (inpCustomRec) {
    inpCustomRec.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') triggerCustomRec();
    });
  }

  // Başlangıçta takip edilen kanalları yükle
  const tryInitFollowed = () => {
    if (window.pywebview && window.pywebview.api && window.pywebview.api.get_followed_channels) {
      loadFollowedChannels();
    } else {
      setTimeout(tryInitFollowed, 400);
    }
  };
  tryInitFollowed();
}

document.addEventListener('DOMContentLoaded', initChannelsAndRecommendationsEvents);

// ==================== ANA SAYFA & YOUTUBE AKISI (v4.0) ====================
let _isHomeFeedLoading = false;

function checkYoutubeAccountStatus() {
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.get_youtube_account_status) return;
  window.pywebview.api.get_youtube_account_status().then(status => {
    state.youtubeAccountStatus = status;
    const badge = document.getElementById('home-yt-account-badge');
    const textEl = document.getElementById('home-yt-account-text');
    const iconEl = document.getElementById('home-account-icon');
    const titleEl = document.getElementById('home-account-title');
    const descEl = document.getElementById('home-account-desc');
    const selBrowser = document.getElementById('select-home-browser-cookie');

    if (!status) return;

    if (selBrowser && status.preferred) {
      selBrowser.value = status.preferred;
    }

    const btnCookie = document.getElementById('btn-home-cookie-settings');
    const displayName = status.account_name || status.browser || 'YouTube';
    if (status.logged_in) {
      if (badge) {
        badge.classList.remove('warning');
        badge.classList.add('connected');
      }
      if (textEl) textEl.textContent = _t('home.badge_connected', { name: displayName });
      if (iconEl) iconEl.textContent = '✅';
      if (titleEl) titleEl.textContent = _t('home.title_connected', { name: displayName });
      if (descEl) descEl.textContent = (_i18nLang() === 'en') ? _t('home.desc_connected') : (status.status_detail || _t('home.desc_connected'));
      if (btnCookie) btnCookie.innerHTML = `<span data-i18n-skip="1">👤 ${escapeHtml(displayName)}</span>`;
    } else if (status.session_expired) {
      if (badge) {
        badge.classList.remove('connected');
        badge.classList.add('warning');
      }
      if (textEl) textEl.textContent = _t('home.badge_expired');
      if (iconEl) iconEl.textContent = '⚠️';
      if (titleEl) titleEl.textContent = _t('home.title_expired');
      if (descEl) descEl.textContent = _t('home.desc_expired');
      if (btnCookie) btnCookie.innerHTML = `<span>${escapeHtml(_t('home.btn_renew_session'))}</span>`;
    } else {
      if (badge) {
        badge.classList.remove('connected');
        badge.classList.remove('warning');
      }
      if (textEl) textEl.textContent = _t('home.badge_personalized');
      if (iconEl) iconEl.textContent = '💡';
      if (titleEl) titleEl.textContent = _t('home.title_personalized');
      if (descEl) descEl.textContent = (_i18nLang() === 'en') ? _t('home.desc_personalized') : (status.status_detail || _t('home.desc_personalized'));
      if (btnCookie) btnCookie.innerHTML = `<span>${escapeHtml(_t('home.account_btn'))}</span>`;
    }
  }).catch(() => {});
}

function setHomeFeedViewMode(mode = 'grid') {
  state.homeFeedViewMode = mode === 'list' ? 'list' : 'grid';
  try {
    localStorage.setItem('revs_home_feed_view_mode', state.homeFeedViewMode);
  } catch (e) {}

  const btnGrid = document.getElementById('btn-home-view-grid');
  const btnList = document.getElementById('btn-home-view-list');
  const container = document.getElementById('home-feed-container');

  if (btnGrid) btnGrid.classList.toggle('active', state.homeFeedViewMode === 'grid');
  if (btnList) btnList.classList.toggle('active', state.homeFeedViewMode === 'list');

  if (container) {
    if (state.homeFeedViewMode === 'list') {
      container.classList.remove('home-feed-grid');
      container.classList.add('home-feed-list');
    } else {
      container.classList.remove('home-feed-list');
      container.classList.add('home-feed-grid');
    }
  }

  renderHomeFeed();
}

function loadHomeFeed(forceRefresh = false, category = state.homeFeedCategory || 'all') {
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.get_youtube_home_feed) return;
  if (_isHomeFeedLoading) return;
  _isHomeFeedLoading = true;
  state.homeFeedCategory = category;

  const loadingEl = document.getElementById('home-feed-loading');
  const emptyEl = document.getElementById('home-feed-empty');
  const container = document.getElementById('home-feed-container');
  const loadMoreWrap = document.getElementById('home-load-more-wrap');

  if (loadingEl) loadingEl.style.display = 'flex';
  if (emptyEl) emptyEl.style.display = 'none';
  if (loadMoreWrap) loadMoreWrap.style.display = 'none';

  // Kategori çipleri güncelle
  document.querySelectorAll('#home-categories-bar .home-cat-chip').forEach(ch => {
    ch.classList.toggle('active', ch.getAttribute('data-category') === category);
  });

  const limit = state.homeFeedViewMode === 'list' ? 40 : 24;

  window.pywebview.api.get_youtube_home_feed(limit, forceRefresh, category, 0).then(res => {
    _isHomeFeedLoading = false;
    if (loadingEl) loadingEl.style.display = 'none';
    if (res && res.session_expired) {
      showToast('⚠️ YouTube oturumunuzun süresi dolmuş, lütfen tekrar giriş yapın.');
    }
    if (!res || !res.success || !res.entries || res.entries.length === 0) {
      state.homeFeedEntries = [];
      if (emptyEl) emptyEl.style.display = 'flex';
      if (container) container.innerHTML = '';
      if (loadMoreWrap) loadMoreWrap.style.display = 'none';
      return;
    }
    state.homeFeedEntries = res.entries;
    checkYoutubeAccountStatus();
    renderHomeFeed();
    if (loadMoreWrap) {
      loadMoreWrap.style.display = (res.has_more || res.entries.length >= 8) ? 'flex' : 'none';
    }
  }).catch(err => {
    _isHomeFeedLoading = false;
    if (loadingEl) loadingEl.style.display = 'none';
    if (emptyEl) emptyEl.style.display = 'flex';
    if (loadMoreWrap) loadMoreWrap.style.display = 'none';
    console.error('Home feed error:', err);
  });
}

function loadMoreHomeFeed(isManualClick = false) {
  if (!window.pywebview || !window.pywebview.api || !window.pywebview.api.get_youtube_home_feed) return;
  if (_isHomeFeedLoading) return;
  _isHomeFeedLoading = true;

  const btnLoadMore = document.getElementById('btn-load-more-home-feed');
  const loadMoreWrap = document.getElementById('home-load-more-wrap');
  if (btnLoadMore) {
    btnLoadMore.disabled = true;
    btnLoadMore.textContent = '⏳ Videolar Yükleniyor...';
  }

  const offset = (state.homeFeedEntries || []).length;
  const limit = state.homeFeedViewMode === 'list' ? 36 : 24;

  window.pywebview.api.get_youtube_home_feed(limit, false, state.homeFeedCategory || 'all', offset).then(res => {
    _isHomeFeedLoading = false;
    if (btnLoadMore) {
      btnLoadMore.disabled = false;
      btnLoadMore.textContent = '⬇️ Daha Fazla Video Yükle';
    }

    if (!res || !res.entries || res.entries.length === 0) {
      if (isManualClick) showToast('ℹ️ Bu kategoride daha fazla video bulunamadı.');
      if (loadMoreWrap) loadMoreWrap.style.display = 'none';
      return;
    }

    const seen = new Set((state.homeFeedEntries || []).map(e => e.id));
    const newItems = [];
    res.entries.forEach(item => {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        newItems.push(item);
      }
    });

    if (newItems.length === 0) {
      if (isManualClick) showToast('ℹ️ Tüm yeni videolar zaten listenizde.');
      if (loadMoreWrap) loadMoreWrap.style.display = 'none';
      return;
    }

    state.homeFeedEntries = (state.homeFeedEntries || []).concat(newItems);
    renderHomeFeed();
    if (loadMoreWrap) loadMoreWrap.style.display = 'flex';
    if (isManualClick) showToast(`➕ ${newItems.length} yeni video eklendi.`);
  }).catch(err => {
    _isHomeFeedLoading = false;
    if (btnLoadMore) {
      btnLoadMore.disabled = false;
      btnLoadMore.textContent = '⬇️ Daha Fazla Video Yükle';
    }
    console.error('loadMoreHomeFeed error:', err);
  });
}

function renderHomeFeed() {
  const container = document.getElementById('home-feed-container');
  if (!container) return;
  container.innerHTML = '';

  const entries = state.homeFeedEntries || [];
  if (entries.length === 0) {
    const emptyEl = document.getElementById('home-feed-empty');
    if (emptyEl) emptyEl.style.display = 'flex';
    const loadMoreWrap = document.getElementById('home-load-more-wrap');
    if (loadMoreWrap) loadMoreWrap.style.display = 'none';
    return;
  }

  const isListMode = state.homeFeedViewMode === 'list';

  entries.forEach(v => {
    const playVideo = () => {
      window.streamMediaDirect(v.url, 'video', Object.assign({}, v, { streamQueue: entries }));
    };
    const playAudio = (e) => {
      e.stopPropagation();
      window.streamMediaDirect(v.url, 'audio', v);
    };
    const dlVideo = (e) => {
      e.stopPropagation();
      window.downloadHomeFeedVideo(v.url, v.title);
    };
    const openChannel = (e) => {
      e.stopPropagation();
      window.openChannelByNameOrUrl(v.channel, v.channel_url, v.channel_id, v.thumbnail);
    };

    const locReason = (r) => {
      if (!r || _i18nLang() !== 'en') return r || '';
      return String(r)
        .replace(/Sana Özel/gi, 'For You')
        .replace(/Önerilen/gi, 'Recommended')
        .replace(/Takip Edilen/gi, 'Following')
        .replace(/Takip/gi, 'Following')
        .replace(/Trendler/gi, 'Trending')
        .replace(/Popüler/gi, 'Popular')
        .replace(/Müzik/gi, 'Music')
        .replace(/Oyun/gi, 'Gaming');
    };
    const watchLbl = '🎬 ' + _t('dl.watch_btn');
    const listenLbl = _t('dl.listen_btn');
    const dlTitle = _t('dl.download_now_btn').replace(/^⚡\s*/, '');
    const reasonText = locReason(v.reason);

    if (isListMode) {
      // Kompakt Liste Satırı (Boyuna kısa, enine uzun, daha fazla video sığdıran mod)
      const row = document.createElement('div');
      row.className = 'home-video-row';
      row.innerHTML = `
        <div class="hvr-thumb-wrap" title="1080p HD">
          <img src="${escapeAttr(v.thumbnail)}" class="hvr-thumb" loading="lazy">
          <div class="hvr-play-overlay">▶</div>
          ${v.duration_string ? `<span class="hvr-duration">${escapeHtml(v.duration_string)}</span>` : ''}
        </div>
        <div class="hvr-info">
          <div class="hvr-title" data-i18n-skip="1" title="${escapeAttr(v.title)}">${escapeHtml(v.title)}</div>
          <div class="hvr-sub">
            <span class="hvr-channel-link" data-i18n-skip="1" title="${escapeAttr(_t('dl.preview_channel_title'))}">👤 ${escapeHtml(v.channel || 'YouTube')}</span>
            ${v.views ? `<span data-i18n-skip="1">• 👁️ ${escapeHtml(v.views)}</span>` : ''}
            ${v.published ? `<span data-i18n-skip="1">• 🕒 ${escapeHtml(v.published)}</span>` : ''}
            ${reasonText ? `<span class="hvr-reason-pill">${escapeHtml(reasonText)}</span>` : ''}
          </div>
        </div>
        <div class="hvr-actions">
          <button class="btn btn-xs btn-primary btn-hvr-watch" title="${escapeAttr(_t('dl.watch_tooltip'))}">${escapeHtml(watchLbl)}</button>
          <button class="btn btn-xs btn-outline btn-hvr-listen" title="${escapeAttr(_t('dl.listen_tooltip'))}">${escapeHtml(listenLbl)}</button>
          <button class="btn btn-xs btn-success btn-hvr-dl" title="${escapeAttr(dlTitle)}">📥</button>
        </div>
      `;

      const thumbWrap = row.querySelector('.hvr-thumb-wrap');
      thumbWrap.onclick = playVideo;
      bindStreamPrefetchOnHover(thumbWrap, v.url, 'video');

      const btnWatch = row.querySelector('.btn-hvr-watch');
      btnWatch.onclick = playVideo;
      bindStreamPrefetchOnHover(btnWatch, v.url, 'video');

      const chLink = row.querySelector('.hvr-channel-link');
      if (chLink) chLink.onclick = openChannel;

      row.querySelector('.btn-hvr-listen').onclick = playAudio;
      row.querySelector('.btn-hvr-dl').onclick = dlVideo;

      container.appendChild(row);
    } else {
      // Kart (Grid) Görünümü
      const card = document.createElement('div');
      card.className = 'home-video-card';
      card.innerHTML = `
        <div class="hvc-thumb-wrap" title="1080p HD">
          <img src="${escapeAttr(v.thumbnail)}" class="hvc-thumb" loading="lazy">
          <div class="hvc-play-overlay">▶</div>
          ${reasonText ? `<span class="hvc-reason-badge">${escapeHtml(reasonText)}</span>` : ''}
          ${v.duration_string ? `<span class="hvc-duration">${escapeHtml(v.duration_string)}</span>` : ''}
        </div>
        <div class="hvc-body">
          <div class="hvc-title" data-i18n-skip="1" title="${escapeAttr(v.title)}">${escapeHtml(v.title)}</div>
          <div class="hvc-channel" data-i18n-skip="1" title="${escapeAttr(_t('dl.preview_channel_title'))}">👤 ${escapeHtml(v.channel || 'YouTube')}</div>
          <div class="hvc-meta-row">
            ${v.views ? `<span data-i18n-skip="1">👁️ ${escapeHtml(v.views)}</span>` : ''}
            ${v.published ? `<span data-i18n-skip="1">• 🕒 ${escapeHtml(v.published)}</span>` : ''}
          </div>
          <div class="hvc-actions-row">
            <button class="btn btn-xs btn-primary btn-hvc-watch" title="${escapeAttr(_t('dl.watch_tooltip'))}">${escapeHtml(watchLbl)}</button>
            <button class="btn btn-xs btn-outline btn-hvc-listen" title="${escapeAttr(_t('dl.listen_tooltip'))}">${escapeHtml(listenLbl)}</button>
            <button class="btn btn-xs btn-success btn-hvc-dl" title="${escapeAttr(dlTitle)}">📥</button>
          </div>
        </div>
      `;

      const thumbWrap = card.querySelector('.hvc-thumb-wrap');
      thumbWrap.onclick = playVideo;
      bindStreamPrefetchOnHover(thumbWrap, v.url, 'video');

      const btnWatch = card.querySelector('.btn-hvc-watch');
      btnWatch.onclick = playVideo;
      bindStreamPrefetchOnHover(btnWatch, v.url, 'video');

      const chEl = card.querySelector('.hvc-channel');
      if (chEl) chEl.onclick = openChannel;

      card.querySelector('.btn-hvc-listen').onclick = playAudio;
      card.querySelector('.btn-hvc-dl').onclick = dlVideo;

      container.appendChild(card);
    }
  });
}

window.downloadHomeFeedVideo = function(url, title) {
  if (!url || !window.pywebview || !window.pywebview.api) return;
  const selFormat = document.getElementById('select-format');
  const fmt = selFormat ? selFormat.value : 'MP4_BEST';
  const tag = (fmt.startsWith('MP3') || fmt === 'FLAC' || fmt === 'WAV') ? 'Müzik' : 'İzlemelik';
  window.pywebview.api.download_single(url, fmt, tag, '', true).then(res => {
    if (res && res.status === 'already_queued') {
      showToast('ℹ️ Bu video zaten indirme kuyruğunda.');
    } else {
      showToast(`📥 '${(title || 'Video').slice(0, 40)}' kuyruğa eklendi ve indiriliyor!`);
    }
  });
};

window.onYoutubeLoginSuccess = function() {
  showToast('🎉 YouTube hesabınıza başarıyla giriş yapıldı! Sana özel akış güncelleniyor...');
  checkYoutubeAccountStatus();
  loadHomeFeed(true);
};

function initHomeFeedEvents() {
  const btnRefresh = document.getElementById('btn-refresh-home-feed');
  if (btnRefresh) {
    btnRefresh.onclick = () => {
      showToast('🔄 Akış yenileniyor...');
      loadHomeFeed(true);
    };
  }

  const btnGrid = document.getElementById('btn-home-view-grid');
  if (btnGrid) {
    btnGrid.onclick = () => setHomeFeedViewMode('grid');
  }

  const btnList = document.getElementById('btn-home-view-list');
  if (btnList) {
    btnList.onclick = () => setHomeFeedViewMode('list');
  }

  const btnLoadMore = document.getElementById('btn-load-more-home-feed');
  if (btnLoadMore) {
    btnLoadMore.onclick = () => loadMoreHomeFeed();
  }

  const handleYtLogin = () => {
    if (window.pywebview && window.pywebview.api && window.pywebview.api.open_youtube_login_window) {
      showToast('🔑 YouTube giriş penceresi açılıyor... Giriş yaptıktan sonra pencereyi kapatabilirsiniz.');
      window.pywebview.api.open_youtube_login_window().then(res => {
        if (res && res.error) {
          showToast(`Giriş penceresi açılamadı: ${res.error}`);
        }
      });
    }
  };

  const btnOpenYtLogin = document.getElementById('btn-open-yt-login');
  if (btnOpenYtLogin) btnOpenYtLogin.onclick = handleYtLogin;

  const btnHacLogin = document.getElementById('btn-hac-login-now');
  if (btnHacLogin) btnHacLogin.onclick = handleYtLogin;

  const badgeWrap = document.getElementById('home-yt-account-badge');
  const btnCookieSettings = document.getElementById('btn-home-cookie-settings');
  const accountCard = document.getElementById('home-account-card');
  const btnDismissCard = document.getElementById('btn-dismiss-account-card');
  const modalYtAccount = document.getElementById('modal-youtube-account');

  const openAccountModal = () => {
    if (modalYtAccount) {
      modalYtAccount.style.display = 'flex';
      if (window.pywebview && window.pywebview.api && window.pywebview.api.get_youtube_account_info) {
        window.pywebview.api.get_youtube_account_info().then(info => {
          const nameEl = document.getElementById('yt-modal-account-name');
          const emailEl = document.getElementById('yt-modal-account-email');
          const badgeEl = document.getElementById('yt-modal-status-badge');
          const sourceEl = document.getElementById('yt-modal-session-source');
          const btnLogout = document.getElementById('btn-yt-logout');
          const btnLogin = document.getElementById('btn-modal-yt-login');
          const selCookie = document.getElementById('select-modal-browser-cookie');

          if (info && info.logged_in) {
            const accName = info.account_name || info.name || 'YouTube Hesabı';
            if (nameEl) nameEl.textContent = accName;
            if (emailEl) emailEl.textContent = info.email || (info.handle ? `@${info.handle}` : 'Hesap aktif');
            if (badgeEl) {
              badgeEl.textContent = '🟢 Bağlı';
              badgeEl.className = 'yt-status-tag connected';
            }
            if (sourceEl) sourceEl.textContent = `Oturum Kaynağı: ${info.browser || 'Tarayıcı'}`;
            if (btnLogout) btnLogout.style.display = 'inline-flex';
            if (btnLogin) btnLogin.style.display = 'none';
          } else if (info && info.session_expired) {
            if (nameEl) nameEl.textContent = info.account_name || 'Oturum Süresi Doldu';
            if (emailEl) emailEl.textContent = 'Yeniden giriş yapmanız gerekiyor';
            if (badgeEl) {
              badgeEl.textContent = '⚠️ Süresi Doldu';
              badgeEl.className = 'yt-status-tag warning';
            }
            if (sourceEl) sourceEl.textContent = 'Oturum Kaynağı: Geçersiz Çerez';
            if (btnLogout) btnLogout.style.display = 'inline-flex';
            if (btnLogin) btnLogin.style.display = 'inline-flex';
          } else {
            if (nameEl) nameEl.textContent = 'Misafir / Bağlı Değil';
            if (emailEl) emailEl.textContent = 'Henüz bağlı bir YouTube hesabı yok';
            if (badgeEl) {
              badgeEl.textContent = '⚪ Bağlı Değil';
              badgeEl.className = 'yt-status-tag';
            }
            if (sourceEl) sourceEl.textContent = 'Oturum Kaynağı: Yok (Anonim)';
            if (btnLogout) btnLogout.style.display = 'none';
            if (btnLogin) btnLogin.style.display = 'inline-flex';
          }
          if (selCookie && info && info.preferred) {
            selCookie.value = info.preferred;
          }
        });
      }
    } else if (accountCard) {
      accountCard.style.display = accountCard.style.display === 'none' ? 'flex' : 'none';
    }
  };

  const closeAccountModal = () => {
    if (modalYtAccount) modalYtAccount.style.display = 'none';
  };

  const btnCloseModal = document.getElementById('btn-close-yt-account-modal');
  if (btnCloseModal) btnCloseModal.onclick = closeAccountModal;
  const btnSaveModal = document.getElementById('btn-save-yt-account-modal');
  if (btnSaveModal) btnSaveModal.onclick = closeAccountModal;

  const btnYtLogout = document.getElementById('btn-yt-logout');
  if (btnYtLogout) {
    btnYtLogout.onclick = () => {
      if (window.pywebview && window.pywebview.api && window.pywebview.api.logout_youtube_account) {
        window.pywebview.api.logout_youtube_account().then(res => {
          showToast('🚪 YouTube oturumu kapatıldı.');
          checkYoutubeAccountStatus();
          openAccountModal();
          loadHomeFeed(true);
        });
      }
    };
  }

  const btnModalYtLogin = document.getElementById('btn-modal-yt-login');
  if (btnModalYtLogin) btnModalYtLogin.onclick = handleYtLogin;

  const selModalCookie = document.getElementById('select-modal-browser-cookie');
  if (selModalCookie) {
    selModalCookie.onchange = () => {
      const val = selModalCookie.value;
      if (window.pywebview && window.pywebview.api && window.pywebview.api.set_youtube_cookie_source) {
        window.pywebview.api.set_youtube_cookie_source(val).then(() => {
          showToast(`Tarayıcı çerez kaynağı güncellendi: ${val.toUpperCase()}`);
          checkYoutubeAccountStatus();
          openAccountModal();
          loadHomeFeed(true);
        });
      }
    };
  }

  const btnModalImportCookies = document.getElementById('btn-modal-import-cookies');
  if (btnModalImportCookies) {
    btnModalImportCookies.onclick = () => {
      if (window.pywebview && window.pywebview.api && window.pywebview.api.import_youtube_cookie_file) {
        window.pywebview.api.import_youtube_cookie_file().then(res => {
          if (res && res.success) {
            showToast('✅ Çerez dosyası aktarıldı!');
            checkYoutubeAccountStatus();
            openAccountModal();
            loadHomeFeed(true);
          } else if (res && res.error) {
            showToast(`Çerez hatası: ${res.error}`);
          }
        });
      }
    };
  }

  if (badgeWrap) badgeWrap.onclick = openAccountModal;
  if (btnCookieSettings) btnCookieSettings.onclick = openAccountModal;
  if (btnDismissCard) btnDismissCard.onclick = () => { if (accountCard) accountCard.style.display = 'none'; };

  const selBrowser = document.getElementById('select-home-browser-cookie');
  if (selBrowser) {
    selBrowser.onchange = () => {
      const val = selBrowser.value;
      if (window.pywebview && window.pywebview.api && window.pywebview.api.set_youtube_cookie_source) {
        window.pywebview.api.set_youtube_cookie_source(val).then(st => {
          showToast(`Tarayıcı çerez kaynağı güncellendi: ${val.toUpperCase()}`);
          checkYoutubeAccountStatus();
          loadHomeFeed(true);
        });
      }
    };
  }

  const btnImportCookies = document.getElementById('btn-import-cookie-file');
  if (btnImportCookies) {
    btnImportCookies.onclick = () => {
      if (window.pywebview && window.pywebview.api && window.pywebview.api.import_youtube_cookie_file) {
        window.pywebview.api.import_youtube_cookie_file().then(res => {
          if (res && res.success) {
            showToast('✅ Çerez dosyası (cookies.txt) başarıyla yüklendi!');
            checkYoutubeAccountStatus();
            loadHomeFeed(true);
          } else if (res && res.error) {
            showToast(`Çerez yükleme hatası: ${res.error}`);
          }
        });
      }
    };
  }

  // Kategori çipleri dinleyicisi
  document.querySelectorAll('#home-categories-bar .home-cat-chip').forEach(btn => {
    btn.onclick = () => {
      const cat = btn.getAttribute('data-category') || 'all';
      loadHomeFeed(false, cat);
    };
  });

  // Sonsuz kaydırma (Infinite Scroll) - sayfa sonuna yaklaşınca daha fazla yükle
  const mainContentEl = document.querySelector('.main-content');
  if (mainContentEl) {
    mainContentEl.addEventListener('scroll', () => {
      if (state.currentTab !== 'tab-anasayfa') return;
      if (_isHomeFeedLoading) return;
      const { scrollTop, scrollHeight, clientHeight } = mainContentEl;
      if (scrollTop + clientHeight >= scrollHeight - 320) {
        loadMoreHomeFeed(false);
      }
    }, { passive: true });
  }

  const btnExplicitLoadMore = document.getElementById('btn-load-more-home-feed');
  if (btnExplicitLoadMore) {
    btnExplicitLoadMore.onclick = () => loadMoreHomeFeed(true);
  }

  // Kayıtlı görünüm modunu hatırla
  try {
    const savedMode = localStorage.getItem('revs_home_feed_view_mode');
    if (savedMode === 'list') {
      state.homeFeedViewMode = 'list';
      if (btnGrid) btnGrid.classList.remove('active');
      if (btnList) btnList.classList.add('active');
      const container = document.getElementById('home-feed-container');
      if (container) {
        container.classList.remove('home-feed-grid');
        container.classList.add('home-feed-list');
      }
    }
  } catch (e) {}

  // Başlangıçta Ana Sayfa akışını arka planda tek seferde yükle (yerel verileri engellemez)
  let _homeFeedBootStarted = false;
  const tryInitHome = () => {
    if (_homeFeedBootStarted) return;
    if (window.pywebview && window.pywebview.api && window.pywebview.api.get_youtube_home_feed) {
      _homeFeedBootStarted = true;
      checkYoutubeAccountStatus();
      loadHomeFeed();
    } else {
      setTimeout(tryInitHome, 350);
    }
  };
  tryInitHome();
}

document.addEventListener('DOMContentLoaded', () => {
  initHomeFeedEvents();
  if (typeof initYouTubeMusicNative === 'function') {
    initYouTubeMusicNative();
  }
});

