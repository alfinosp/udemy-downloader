document.addEventListener('DOMContentLoaded', () => {
    const $ = (id) => document.getElementById(id);
    const prefQuality = $('prefQuality');
    const autoDLDelay = $('autoDLDelay');
    const saved = $('saved');

    $('version').textContent = 'v' + chrome.runtime.getManifest().version;

    // Settings: load, then save on every change (no Save button).
    const modeButtons = document.querySelectorAll('#downloadMode button');
    let downloadMode = 'both';
    function showMode(mode) {
        downloadMode = mode;
        modeButtons.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.mode === mode)));
    }
    modeButtons.forEach((b) => b.addEventListener('click', () => { showMode(b.dataset.mode); saveSettings(); }));
    const transcriptLang = $('transcriptLang');
    chrome.storage.sync.get(['preferredQuality', 'autoDLDelay', 'downloadMode', 'saveTranscripts', 'transcriptLang'], (result) => {
        if (result.preferredQuality) prefQuality.value = result.preferredQuality;
        if (result.autoDLDelay) autoDLDelay.value = result.autoDLDelay;
        showMode(result.downloadMode || (result.saveTranscripts === false ? 'video' : 'both'));
        if (result.transcriptLang) transcriptLang.value = result.transcriptLang;
    });

    let savedTimer = null;
    function saveSettings() {
        const delay = Math.min(60, Math.max(1, parseInt(autoDLDelay.value, 10) || 3));
        autoDLDelay.value = delay;
        chrome.storage.sync.set({
            preferredQuality: prefQuality.value,
            autoDLDelay: delay,
            downloadMode,
            transcriptLang: transcriptLang.value
        }, () => {
            saved.classList.add('show');
            clearTimeout(savedTimer);
            savedTimer = setTimeout(() => saved.classList.remove('show'), 1200);
        });
    }
    prefQuality.addEventListener('change', saveSettings);
    autoDLDelay.addEventListener('change', saveSettings);
    transcriptLang.addEventListener('change', saveSettings);

    // Status of the current tab.
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const url = (tabs[0] && tabs[0].url) || '';
        const status = $('status');
        if (/udemy\.com\/course\/[^/]+\/learn\//.test(url)) {
            status.classList.add('ready');
            $('howTo').hidden = true;
            $('statusTitle').textContent = 'Ready';
            $('statusText').textContent = 'The panel is on this lecture page.';
        } else if (url.includes('udemy.com/course/')) {
            status.classList.add('away');
            $('statusTitle').textContent = 'Almost there';
            $('statusText').textContent = 'Start the course and open a lecture.';
        } else if (/^https:\/\/([a-z0-9-]+\.)*udemy\.com\//.test(url)) {
            status.classList.add('away');
            $('statusTitle').textContent = 'Not a lecture';
            $('statusText').textContent = 'Open one of your courses and start a lecture.';
        } else {
            status.classList.add('away');
            $('statusTitle').textContent = 'Not on Udemy';
            $('statusText').textContent = 'Open a lecture in one of your courses.';
        }
    });

    // Statistics, kept up to date while the popup is open.
    function formatSize(bytes) {
        if (bytes >= 1024 ** 3) return (bytes / 1024 ** 3).toFixed(1) + ' GB';
        return Math.round(bytes / 1024 ** 2) + ' MB';
    }
    function updateStats() {
        chrome.storage.local.get(['downloadCount', 'downloadSize', 'errorCount'], (r) => {
            $('downloadCount').textContent = r.downloadCount || 0;
            $('downloadSize').textContent = formatSize(r.downloadSize || 0);
            $('errorCount').textContent = r.errorCount || 0;
        });
    }
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local' && ('downloadCount' in changes || 'downloadSize' in changes || 'errorCount' in changes)) {
            updateStats();
        }
    });
    updateStats();

    // Download queue: count, Pause or Resume, and Stop (asks twice).
    let queuePaused = false;
    function renderQueue(queue, paused) {
        queuePaused = !!paused;
        const count = (queue || []).length;
        $('queue').hidden = count === 0;
        if (!count) return;
        const name = String((queue[0] && queue[0].filename) || '').split('/').pop();
        $('queueCount').textContent = paused ? `Paused · ${count} left` : `${count} in queue`;
        $('queueNow').textContent = (paused ? 'Next: ' : 'Now: ') + name;
        $('queuePause').textContent = paused ? 'Resume' : 'Pause';
    }
    function refreshQueue() {
        chrome.storage.local.get(['downloadQueue', 'queuePaused'], (r) => renderQueue(r.downloadQueue, r.queuePaused));
    }
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local' && (changes.downloadQueue || changes.queuePaused)) refreshQueue();
    });
    refreshQueue();
    $('queuePause').addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: queuePaused ? 'afo_queueResume' : 'afo_queuePause' });
    });
    const stopBtn = $('queueStop');
    let stopTimer = null;
    stopBtn.addEventListener('click', () => {
        if (!stopBtn.classList.contains('confirm')) {
            stopBtn.classList.add('confirm');
            stopBtn.textContent = 'Clear all?';
            stopTimer = setTimeout(() => { stopBtn.classList.remove('confirm'); stopBtn.textContent = 'Stop'; }, 3000);
            return;
        }
        clearTimeout(stopTimer);
        stopBtn.classList.remove('confirm');
        stopBtn.textContent = 'Stop';
        chrome.runtime.sendMessage({ action: 'afo_queueClear' });
    });

    $('resetStatsBtn').addEventListener('click', () => {
        if (confirm('Reset your download statistics to zero?')) {
            chrome.storage.local.set({ downloadCount: 0, downloadSize: 0, errorCount: 0 });
        }
    });
});
