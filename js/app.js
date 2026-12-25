// MacauEdge 50/100 Main App Bootstrapper, Tab Router & Android PWA Auto-Update Manager

import { createBbDefenseController } from './ui/bbDefenseView.js';
import { createBoardStudyController } from './ui/boardStudyView.js';
import { createRiverLabController } from './ui/riverLabView.js';

const mainEl = document.getElementById('appMain');
const toastEl = document.getElementById('pwaToast');
const updateBannerEl = document.getElementById('updateBanner');
const installBtn = document.getElementById('pwaInstallBtn');
const syncBtn = document.getElementById('pwaSyncBtn');

let activeTab = 'board'; // Default home: "One Flop A Day" 24-Board Masterclass

const boardCtrl = createBoardStudyController();
const bbCtrl = createBbDefenseController();
const riverCtrl = createRiverLabController();

function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  renderActive();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderActive() {
  if (!mainEl) return;
  if (activeTab === 'bb') {
    bbCtrl.render(mainEl);
  } else if (activeTab === 'river') {
    riverCtrl.render(mainEl);
  } else {
    boardCtrl.render(mainEl);
  }
}

document.querySelectorAll('[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// ==================== PWA INSTALL & AUTO-UPDATE MANAGER ====================
let toastTimer = null;
function showToast(msg, durationMs = 3600) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), durationMs);
}

let deferredPrompt = null;
const isNativeCapacitor = Boolean(window.Capacitor?.isNativePlatform?.());
const isBundledNativeLocal =
  isNativeCapacitor &&
  (window.location.hostname === 'localhost' || window.location.protocol === 'capacitor:');
const isStandalone =
  isNativeCapacitor ||
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true;

if (installBtn && isStandalone) {
  installBtn.style.display = 'none';
}

// ==================== BUILD META & OFFLINE APK UPDATE CHECKER ====================
let buildMeta = null;

async function loadBuildMeta() {
  try {
    const res = await fetch('./build-meta.json', { cache: 'no-store' });
    if (res.ok) {
      buildMeta = await res.json();
    }
  } catch {
    // Plain local preview without build-meta.json
  }
  return buildMeta;
}

function showUpdateBanner({ latestTag, downloadUrl, releaseNotes }) {
  if (!updateBannerEl) return;
  const safeTag = String(latestTag || '').replace(/[<>&"]/g, '');
  const safeNotes = String(releaseNotes || '').slice(0, 90).replace(/[<>&"]/g, '');
  updateBannerEl.innerHTML = `
    <div class="ub-inner">
      <div class="ub-text">
        <strong>✨ 发现新版本 ${safeTag}</strong>
        ${safeNotes ? `<span class="ub-notes">${safeNotes}</span>` : '<span>点击下载最新安装包，覆盖安装不丢学习记录</span>'}
      </div>
      <div class="ub-actions">
        <a class="ub-download" href="${downloadUrl}" target="_blank" rel="noopener noreferrer">下载更新</a>
        <button class="ub-close" type="button" aria-label="关闭更新提示">✕</button>
      </div>
    </div>
  `;
  updateBannerEl.hidden = false;
  updateBannerEl.querySelector('.ub-close')?.addEventListener('click', () => {
    updateBannerEl.hidden = true;
  });
}

async function checkGithubReleaseUpdate({ manual = false } = {}) {
  const meta = buildMeta || (await loadBuildMeta());
  if (!meta?.githubRepo) {
    if (manual) {
      showToast(`📱 当前离线版 v${meta?.version || '1.0.0'}（推送到 GitHub 后自动启用云端查新）`, 3600);
    }
    return false;
  }
  if (!navigator.onLine) {
    if (manual) showToast('📴 当前处于离线状态，联网后可检查最新 APK', 3200);
    return false;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const resp = await fetch(`https://api.github.com/repos/${meta.githubRepo}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!resp.ok) {
      if (manual) showToast('ℹ️ 暂未获取到 GitHub Release，请稍后再试', 3000);
      return false;
    }
    const release = await resp.json();
    const latestTag = release.tag_name || '';
    const currentTag = meta.releaseTag || `v${meta.version}`;
    if (latestTag && latestTag !== currentTag) {
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const offlineApk = assets.find((a) => /Offline\.apk$/i.test(a.name || ''));
      const anyApk = assets.find((a) => /\.apk$/i.test(a.name || ''));
      const downloadUrl =
        offlineApk?.browser_download_url ||
        anyApk?.browser_download_url ||
        release.html_url ||
        `https://github.com/${meta.githubRepo}/releases/latest`;
      showUpdateBanner({
        latestTag,
        downloadUrl,
        releaseNotes: (release.body || '').split('\n')[0],
      });
      if (manual) showToast(`✨ 发现新版本 ${latestTag}，请点顶部横幅下载`, 3600);
      return true;
    }
    if (manual) showToast(`✅ 当前已是最新版本（${currentTag}）`, 3000);
    return false;
  } catch {
    clearTimeout(timer);
    if (manual) showToast('⚠️ 检查更新超时，请确认网络畅通后重试', 3200);
    return false;
  }
}

loadBuildMeta().then(() => {
  // Only run Release APK check inside bundled offline APK (localhost/capacitor:); live-URL APK & web auto-update directly from server
  if (isBundledNativeLocal) {
    checkGithubReleaseUpdate({ manual: false });
  }
});

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  if (installBtn) {
    installBtn.style.display = 'inline-flex';
    installBtn.classList.add('ready');
  }
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  if (installBtn) installBtn.style.display = 'none';
  showToast('🎉 已安装到手机桌面！以后更新代码，打开即自动同步最新版', 4500);
});

if (installBtn) {
  installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (outcome === 'accepted') {
        showToast('📲 正在安装到手机桌面...', 3000);
      }
    } else {
      showToast('💡 请点浏览器右上角菜单（⋮）→ 选择「安装应用」或「添加到主屏幕」', 5500);
    }
  });
}

let swRegistration = null;
let refreshing = false;
let manualSyncRequested = false;
let syncSpinnerTimer = null;

function clearSyncSpinner() {
  if (syncSpinnerTimer) {
    clearTimeout(syncSpinnerTimer);
    syncSpinnerTimer = null;
  }
  if (syncBtn) {
    syncBtn.classList.remove('spinning');
    syncBtn.disabled = false;
  }
}

if ('serviceWorker' in navigator && !isBundledNativeLocal) {
  window.addEventListener('load', async () => {
    try {
      const hadController = Boolean(navigator.serviceWorker.controller);
      swRegistration = await navigator.serviceWorker.register('./sw.js', {
        updateViaCache: 'none',
      });

      // Automatically check for Service Worker updates whenever user returns to the App
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && swRegistration) {
          swRegistration.update().catch(() => {});
        }
      });

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        // Skip first-time SW claim so new users never get a false "update" reload
        if (!hadController && !manualSyncRequested) return;
        if (manualSyncRequested) {
          refreshing = true;
          clearSyncSpinner();
          showToast('✨ 已切换到最新版本，正在刷新...', 1800);
          setTimeout(() => window.location.reload(), 350);
        } else {
          // Background update: notify without wiping an in-progress quiz/sim
          showToast('✨ 发现新版本已就绪，点右上角 🔄 即可立即切换！', 5000);
        }
      });

      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data?.type === 'SYNC_DONE') {
          clearSyncSpinner();
          const okCount = Number(event.data.okCount || 0);
          if (okCount === 0) {
            manualSyncRequested = false;
            showToast('⚠️ 无法连上更新服务器，当前继续使用本地离线缓存', 4000);
            return;
          }
          if (refreshing) return;
          refreshing = true;
          showToast(`✅ 已同步 ${okCount} 个最新文件（含离线缓存），正在刷新...`, 2000);
          setTimeout(() => window.location.reload(), 650);
        }
      });
    } catch {
      // Non-HTTPS or restricted environment; app still works normally
    }
  });
}

if (syncBtn) {
  syncBtn.addEventListener('click', async () => {
    if (syncBtn.disabled) return;
    if (!navigator.onLine) {
      showToast('📴 当前处于离线模式，正在使用本地最新缓存运行（联网后自动同步）', 4000);
      return;
    }
    manualSyncRequested = true;
    syncBtn.disabled = true;
    syncBtn.classList.add('spinning');
    syncSpinnerTimer = setTimeout(() => {
      clearSyncSpinner();
      manualSyncRequested = false;
      showToast('⚠️ 同步超时，请检查网络后重试', 3500);
    }, 9000);

    if (isBundledNativeLocal) {
      showToast('🔄 正在检查 GitHub 最新安装包...', 2500);
      await checkGithubReleaseUpdate({ manual: true });
      clearSyncSpinner();
      manualSyncRequested = false;
      return;
    }
    showToast('🔄 正在检查并同步最新版本...', 3000);
    if (swRegistration) {
      await swRegistration.update().catch(() => {});
      // If a brand-new SW just started installing/waiting, wait briefly for controllerchange instead of messaging the stale SW
      if (swRegistration.installing || swRegistration.waiting) {
        return;
      }
    }
    if (navigator.serviceWorker?.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'FORCE_SYNC' });
    } else {
      try {
        const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const info = await res.json();
          clearSyncSpinner();
          refreshing = true;
          showToast(`✅ 已同步最新 v${info.version || ''}，正在刷新...`, 1800);
          setTimeout(() => window.location.reload(), 450);
          return;
        }
      } catch {
        // Fallback below
      }
      clearSyncSpinner();
      manualSyncRequested = false;
      showToast('⚠️ 暂时无法连上服务器，请稍后再试', 3500);
    }
  });
}

window.addEventListener('offline', () => {
  showToast('📴 已切换至离线模式：25类牌面与河牌10万次实验室照常可用', 3500);
});
window.addEventListener('online', () => {
  showToast('🌐 网络已恢复：将自动同步最新版本', 2800);
  if (swRegistration) swRegistration.update().catch(() => {});
});

renderActive();
