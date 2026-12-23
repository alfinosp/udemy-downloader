// Debounce function to reduce repeated calls
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Notification durations by type (ms)
const NOTIF_DURATION = { success: 4000, error: 6000, info: 2500 };

// Theme: dark navy panel with a teal accent. All rules are scoped to the
// extension's own elements so Udemy's page styles are not touched.
const style = document.createElement('style');
style.textContent = `
    #afo-downloader-floating-widget, #afo-toasts {
        --afo-bg: #0F172A;
        --afo-surface: #1E293B;
        --afo-line: #334155;
        --afo-text: #E2E8F0;
        --afo-muted: #94A3B8;
        --afo-accent: #14B8A6;
        --afo-accent-hover: #2DD4BF;
        --afo-ink: #042F2E;
        --afo-ok: #22C55E;
        --afo-err: #F43F5E;
        font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        -webkit-font-smoothing: antialiased;
    }

    /* ---------- Dock ---------- */
    #afo-downloader-floating-widget {
        position: fixed;
        right: 20px;
        bottom: 96px;
        z-index: 2147483646;
        width: 252px;
        background: var(--afo-bg);
        color: var(--afo-text);
        border: 1px solid var(--afo-line);
        border-radius: 14px;
        box-shadow: 0 14px 36px rgba(2, 6, 23, 0.45);
        overflow: hidden;
        animation: afo-rise 0.22s ease-out;
    }
    #afo-downloader-floating-widget * { box-sizing: border-box; }

    .afo-head {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 10px 10px 12px;
        border-bottom: 1px solid var(--afo-line);
        cursor: grab;
        user-select: none;
    }
    .afo-head:active { cursor: grabbing; }
    .afo-mark {
        width: 22px;
        height: 22px;
        border-radius: 6px;
        background: var(--afo-accent);
        color: var(--afo-ink);
        display: grid;
        place-items: center;
        flex-shrink: 0;
    }
    .afo-mark svg { width: 14px; height: 14px; fill: currentColor; }
    .afo-title { font-size: 13px; font-weight: 700; letter-spacing: 0.01em; flex: 1; }
    .afo-icon-btn {
        width: 26px;
        height: 26px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--afo-muted);
        display: grid;
        place-items: center;
        cursor: pointer;
    }
    .afo-icon-btn:hover { background: var(--afo-surface); color: var(--afo-text); }
    .afo-icon-btn svg { width: 16px; height: 16px; fill: currentColor; }

    .afo-body { padding: 12px; display: flex; flex-direction: column; gap: 8px; }

    .afo-status { font-size: 12px; color: var(--afo-muted); line-height: 1.4; }
    .afo-status-row { display: flex; align-items: center; gap: 8px; }
    .afo-status-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .afo-count { font-variant-numeric: tabular-nums; color: var(--afo-text); font-weight: 700; }
    .afo-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--afo-ok); flex-shrink: 0; }
    .afo-progress { display: none; height: 4px; margin-top: 8px; border-radius: 999px; background: var(--afo-surface); overflow: hidden; }
    .afo-progress-fill { height: 100%; width: 0; background: var(--afo-accent); transition: width 0.3s ease; }

    .afo-running .afo-dot { background: var(--afo-accent); animation: afo-pulse 1.4s infinite; }
    .afo-running .afo-status-text { color: var(--afo-text); }
    .afo-running .afo-progress { display: block; }

    .afo-btn {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 10px;
        font: inherit;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.15s, border-color 0.15s, color 0.15s;
    }
    .afo-btn svg { width: 16px; height: 16px; fill: currentColor; flex-shrink: 0; }
    .afo-btn-primary { background: var(--afo-accent); color: var(--afo-ink); border: 1px solid var(--afo-accent); }
    .afo-btn-primary:hover { background: var(--afo-accent-hover); border-color: var(--afo-accent-hover); }
    .afo-btn-secondary { background: transparent; color: var(--afo-text); border: 1px solid var(--afo-line); }
    .afo-btn-secondary:hover { border-color: var(--afo-accent); color: var(--afo-accent-hover); }
    .afo-btn-stop { color: var(--afo-err); border-color: rgba(244, 63, 94, 0.5); }
    .afo-btn-stop:hover { background: rgba(244, 63, 94, 0.12); border-color: var(--afo-err); color: var(--afo-err); }
    .afo-btn:disabled { cursor: progress; opacity: 0.75; }
    .afo-btn:focus-visible, .afo-icon-btn:focus-visible, .afo-fab:focus-visible {
        outline: 2px solid var(--afo-accent-hover);
        outline-offset: 2px;
    }

    .afo-spinner {
        display: none;
        width: 14px;
        height: 14px;
        border: 2px solid currentColor;
        border-top-color: transparent;
        border-radius: 50%;
        animation: afo-spin 0.8s linear infinite;
    }
    .afo-loading .afo-spinner { display: inline-block; }
    .afo-loading .afo-btn-icon { display: none; }

    .afo-queue {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 6px 6px 10px;
        background: var(--afo-surface);
        border: 1px solid var(--afo-line);
        border-radius: 10px;
        font-size: 12px;
    }
    .afo-queue[hidden] { display: none; }
    .afo-queue-text { flex: 1; min-width: 0; font-weight: 700; font-variant-numeric: tabular-nums; }
    .afo-queue-text small { display: block; font-weight: 400; color: var(--afo-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .afo-mini {
        border: 1px solid var(--afo-line);
        border-radius: 7px;
        padding: 5px 9px;
        background: transparent;
        color: var(--afo-text);
        font: inherit;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
    }
    .afo-mini:hover { border-color: var(--afo-accent); color: var(--afo-accent-hover); }
    .afo-mini-danger { color: var(--afo-err); border-color: rgba(244, 63, 94, 0.5); }
    .afo-mini-danger:hover, .afo-mini-danger.afo-confirm { background: var(--afo-err); border-color: var(--afo-err); color: #fff; }
    .afo-mini:focus-visible { outline: 2px solid var(--afo-accent-hover); outline-offset: 1px; }
    .afo-seg {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 2px;
        padding: 3px;
        background: var(--afo-surface);
        border: 1px solid var(--afo-line);
        border-radius: 10px;
    }
    .afo-seg button {
        border: 0;
        border-radius: 7px;
        padding: 6px 4px;
        background: transparent;
        color: var(--afo-muted);
        font: inherit;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
    }
    .afo-seg button:hover { color: var(--afo-text); }
    .afo-seg button[aria-checked="true"] { background: var(--afo-accent); color: var(--afo-ink); }
    .afo-seg button:focus-visible { outline: 2px solid var(--afo-accent-hover); outline-offset: 1px; }
    .afo-hint { margin: 2px 0 0; font-size: 11px; color: var(--afo-muted); line-height: 1.4; }
    .afo-hint code { font-family: ui-monospace, Consolas, monospace; font-size: 11px; color: var(--afo-text); }

    /* Minimized: only a round button is left on the page */
    .afo-fab {
        display: none;
        width: 48px;
        height: 48px;
        border: 0;
        border-radius: 50%;
        background: var(--afo-accent);
        color: var(--afo-ink);
        place-items: center;
        cursor: pointer;
        position: relative;
    }
    .afo-fab svg { width: 22px; height: 22px; fill: currentColor; }
    #afo-downloader-floating-widget.afo-collapsed { width: 48px; border-radius: 50%; border-color: transparent; background: transparent; }
    .afo-collapsed .afo-head, .afo-collapsed .afo-body { display: none; }
    .afo-collapsed .afo-fab { display: grid; }
    .afo-collapsed.afo-running .afo-fab::after {
        content: "";
        position: absolute;
        inset: -4px;
        border-radius: 50%;
        border: 2px solid var(--afo-accent-hover);
        border-right-color: transparent;
        animation: afo-spin 1s linear infinite;
    }

    /* ---------- Toasts ---------- */
    #afo-toasts {
        position: fixed;
        top: 72px;
        right: 20px;
        z-index: 2147483647;
        display: flex;
        flex-direction: column;
        gap: 8px;
        align-items: flex-end;
        pointer-events: none;
    }
    .afo-toast {
        position: relative;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        min-width: 240px;
        max-width: 340px;
        padding: 10px 14px 12px 12px;
        background: var(--afo-bg);
        color: var(--afo-text);
        border: 1px solid var(--afo-line);
        border-left: 3px solid var(--afo-accent);
        border-radius: 10px;
        box-shadow: 0 10px 28px rgba(2, 6, 23, 0.4);
        font-size: 13px;
        line-height: 1.4;
        overflow: hidden;
        animation: afo-slide 0.2s ease-out;
    }
    .afo-toast.afo-success { border-left-color: var(--afo-ok); }
    .afo-toast.afo-error { border-left-color: var(--afo-err); }
    .afo-toast-icon { width: 16px; height: 16px; margin-top: 1px; fill: var(--afo-accent); flex-shrink: 0; }
    .afo-success .afo-toast-icon { fill: var(--afo-ok); }
    .afo-error .afo-toast-icon { fill: var(--afo-err); }
    .afo-toast-text { flex: 1; word-break: break-word; }
    .afo-toast-timer {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 2px;
        background: var(--afo-line);
        transform-origin: left;
    }
    .afo-toast.afo-leaving { opacity: 0; transform: translateX(16px); transition: opacity 0.2s, transform 0.2s; }

    @keyframes afo-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    @keyframes afo-slide { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: none; } }
    @keyframes afo-spin { to { transform: rotate(360deg); } }
    @keyframes afo-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }

    @media (prefers-reduced-motion: reduce) {
        #afo-downloader-floating-widget, .afo-toast, .afo-dot, .afo-spinner, .afo-fab::after { animation: none !important; }
    }
    @media (max-width: 768px) {
        #afo-toasts { left: 12px; right: 12px; align-items: stretch; }
        .afo-toast { max-width: none; }
    }
`;
document.head.appendChild(style);

const ICONS = {
    success: '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>',
    error: '<path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>',
    info: '<path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>',
    download: '<path d="M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z"/>',
    course: '<path d="M4 6H2v14a2 2 0 002 2h14v-2H4V6zm16-4H8a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2zm-8 12.5v-9l6 4.5-6 4.5z"/>',
    stop: '<path d="M6 6h12v12H6z"/>',
    minimize: '<path d="M6 11h12v2H6z"/>',
    quiz: '<path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7.9 14.5l-4.6-4.6 1.4-1.4 3.2 3.2 6.4-6.4 1.4 1.4-7.8 7.8z"/>'
};

// Toast notification. The message is set as text, never as HTML, because it
// often contains lecture titles from the page.
function showNotification(message, type = 'info') {
    // While the whole course downloads, the dock status line already shows
    // progress, so plain info toasts would only repeat it.
    if (type === 'info' && isAutoDownloading) return;

    let container = document.getElementById('afo-toasts');
    if (!container) {
        container = document.createElement('div');
        container.id = 'afo-toasts';
        container.setAttribute('role', 'status');
        container.setAttribute('aria-live', 'polite');
        document.body.appendChild(container);
    }

    // Keep at most three toasts on screen.
    while (container.children.length >= 3) container.firstElementChild.remove();

    const toast = document.createElement('div');
    toast.className = `afo-toast afo-${type}`;
    toast.innerHTML = `
        <svg class="afo-toast-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[type] || ICONS.info}</svg>
        <div class="afo-toast-text"></div>
        <div class="afo-toast-timer"></div>
    `;
    toast.querySelector('.afo-toast-text').textContent = message;
    container.appendChild(toast);

    const duration = NOTIF_DURATION[type] || 3000;
    toast.querySelector('.afo-toast-timer').animate(
        [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
        { duration, easing: 'linear' }
    );

    setTimeout(() => {
        toast.classList.add('afo-leaving');
        setTimeout(() => toast.remove(), 200);
    }, duration);
}

// Status line inside the dock, used while the whole course downloads.
let autoTotalLectures = 0;
function showStatusBar(message) {
    const dock = document.getElementById('afo-downloader-floating-widget');
    if (!dock) return;
    dock.classList.add('afo-running');
    dock.querySelector('.afo-status-text').textContent = message;
    const total = Number(autoTotalLectures) || 0;
    const pct = total > 0 ? Math.min(100, Math.round((autoDownloadCount / total) * 100)) : 0;
    dock.querySelector('.afo-progress-fill').style.width = pct + '%';
    dock.querySelector('.afo-count').textContent = total > 0 ? `${autoDownloadCount}/${total}` : `${autoDownloadCount}`;
}

function hideStatusBar() {
    const dock = document.getElementById('afo-downloader-floating-widget');
    if (!dock) return;
    dock.classList.remove('afo-running');
    dock.querySelector('.afo-status-text').textContent = 'Ready on this lecture';
    dock.querySelector('.afo-count').textContent = '';
    dock.querySelector('.afo-progress-fill').style.width = '0';
}


// Extract lecture ID from URL
function getLectureId() {
    // Try different URL patterns that Udemy might use
    const patterns = [
        /\/lecture\/(\d+)/,           // Standard pattern
        /\/learn\/lecture\/(\d+)/,    // Learn path pattern
        /\/learn\/v4\/t\/lecture\/(\d+)/, // v4 API pattern
        /[?&]lectureId=(\d+)/         // Query parameter pattern
    ];
    
    for (const pattern of patterns) {
        const match = window.location.href.match(pattern);
        if (match) {
            console.log('Found lecture ID:', match[1]);
            return match[1];
        }
    }
    
    // If we're on a video page but can't find the ID in the URL,
    // try to find it in the page content
    try {
        // Look for lecture ID in page data
        const scriptElements = document.querySelectorAll('script[type="application/ld+json"]');
        for (const script of scriptElements) {
            try {
                const data = JSON.parse(script.textContent);
                if (data && data.url) {
                    const urlMatch = data.url.match(/\/lecture\/(\d+)/);
                    if (urlMatch) {
                        console.log('Found lecture ID in page data:', urlMatch[1]);
                        return urlMatch[1];
                    }
                }
            } catch (e) {
                console.warn('Error parsing JSON in script tag:', e);
            }
        }
        
        // Check for the ud-app-loader data attributes (Most reliable DOM source)
        const appLoader = document.querySelector('.ud-app-loader');
        if (appLoader && appLoader.getAttribute('data-module-args')) {
            try {
                const args = JSON.parse(appLoader.getAttribute('data-module-args'));
                if (args && args.initialCurriculumItemId) {
                    console.log('Found lecture ID in ud-app-loader:', args.initialCurriculumItemId);
                    return args.initialCurriculumItemId.toString();
                }
            } catch(e) {
                console.warn('Error parsing ud-app-loader args:', e);
            }
        }

        // Check if there's a video element on the page
        const videoElement = document.querySelector('video');
        if (videoElement && videoElement.id && videoElement.id.includes('lecture-')) {
            const vidMatch = videoElement.id.match(/lecture-(\d+)/);
            if (vidMatch) {
                console.log('Found lecture ID in video element id:', vidMatch[1]);
                return vidMatch[1];
            }
        } else if (videoElement && videoElement.src) {
            console.log('Found video element, but no lecture ID. Using timestamp as fallback ID');
            return `video_${Date.now()}`;
        }
    } catch (e) {
        console.error('Error while searching for lecture ID in page content:', e);
    }
    
    console.warn('Could not find lecture ID in URL or page content');
    return null;
}

// Extract course ID from URL
async function getCourseId() {
    // Try different URL patterns that Udemy might use
    const patterns = [
        /\/course\/([^\/\?]+)/,       // Standard pattern
        /\/learn\/([^\/\?]+)/,        // Learn path pattern
        /[?&]courseId=(\d+)/          // Query parameter pattern
    ];
    
    let coursePath = null;
    
    for (const pattern of patterns) {
        const match = window.location.href.match(pattern);
        if (match) {
            coursePath = match[1];
            console.log('Found course path:', coursePath);
            break;
        }
    }
    
    if (!coursePath) {
        // Try to find course ID in page content
        try {
            // Look for course ID in page data
            const scriptElements = document.querySelectorAll('script[type="application/ld+json"]');
            for (const script of scriptElements) {
                try {
                    const data = JSON.parse(script.textContent);
                    if (data && data.courseId) {
                        console.log('Found course ID in page data:', data.courseId);
                        return data.courseId;
                    }
                } catch (e) {
                    console.warn('Error parsing JSON in script tag:', e);
                }
            }
            
            // Check for the ud-app-loader data attributes (Most reliable DOM source)
            const appLoader = document.querySelector('.ud-app-loader');
            if (appLoader && appLoader.getAttribute('data-module-args')) {
                const args = JSON.parse(appLoader.getAttribute('data-module-args'));
                if (args && args.courseId) {
                    console.log('Found course ID in ud-app-loader:', args.courseId);
                    return args.courseId.toString();
                }
            }

            // Note: window.__INITIAL_STATE__ cannot be accessed directly in Manifest V3 Content Scripts
            // due to Isolated World security. The above appLoader check replaces it safely.
        } catch (e) {
            console.error('Error while searching for course ID in page content:', e);
        }
        
        console.warn('Could not find course path in URL or page content');
        return null;
    }
    
    // Try to get numeric course ID from API
    try {
        console.log('Fetching course ID for path:', coursePath);
        
        // First try the v2 API
        try {
            const response = await fetch(`https://www.udemy.com/api-2.0/courses/${coursePath}/?fields[course]=id`, {
                headers: {
                    'Accept': 'application/json, text/plain, */*',
                    'Content-Type': 'application/json;charset=UTF-8'
                },
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                console.log('Course data from API v2:', data);
                if (data && data.id) {
                    return data.id;
                }
            } else {
                console.warn('API v2 request failed, status:', response.status);
            }
        } catch (error) {
            console.warn('Error with API v2 request:', error);
        }
        
        // If v2 API fails, try extracting course ID from page content
        const pageContent = document.documentElement.innerHTML;
        const courseIdMatch = pageContent.match(/"courseId"\s*:\s*(\d+)/);
        if (courseIdMatch) {
            console.log('Found course ID in page content:', courseIdMatch[1]);
            return courseIdMatch[1];
        }
        
        // If we still don't have a numeric ID, use the path as a fallback
        console.log('Using course path as fallback ID:', coursePath);
        return coursePath;
        
    } catch (error) {
        console.error('Error getting course ID:', error);
        return null;
    }
}

// DOM-based fallback: try videojs players and script tags for video URLs.
// Extracted into a helper so it can be called from multiple paths in extractVideoUrl().
async function _tryDOMFallbacks() {
    try {
        // Try to extract from window.videojs
        if (window.videojs && window.videojs.getAllPlayers) {
            const players = window.videojs.getAllPlayers();
            for (const player of players) {
                if (player.src() && player.src().includes('.mp4')) {
                    console.log('Found video URL in videojs player:', player.src());
                    return player.src();
                }
            }
        }
        
        // Try to extract from player data in the page
        const scripts = document.querySelectorAll('script');
        for (const script of scripts) {
            const content = script.textContent;
            if (content.includes('"videoUrl"') || content.includes('"mp4Url"')) {
                const videoUrlMatch = content.match(/"videoUrl"\s*:\s*"([^"]+)"/);
                if (videoUrlMatch) {
                    console.log('Found video URL in script tag:', videoUrlMatch[1]);
                    return videoUrlMatch[1];
                }
                
                const mp4UrlMatch = content.match(/"mp4Url"\s*:\s*"([^"]+)"/);
                if (mp4UrlMatch) {
                    console.log('Found MP4 URL in script tag:', mp4UrlMatch[1]);
                    return mp4UrlMatch[1];
                }
            }
        }
    } catch (e) {
        console.error('Error in DOM fallbacks:', e);
    }
    return null;
}

// Extract video URL from Udemy API
async function extractVideoUrl() {
    try {
        console.log('Starting video URL extraction...');
        
        // Safely fetch preferred quality from settings
        const settings = await new Promise(resolve => {
            try {
                chrome.storage.sync.get(['preferredQuality'], (res) => {
                    if (chrome.runtime.lastError) resolve({});
                    else resolve(res || {});
                });
            } catch (e) {
                resolve({});
            }
        });
        const prefQualityStr = settings.preferredQuality || 'highest';
        
        const selectPreferredVideo = (videoList) => {
            if (!Array.isArray(videoList) || videoList.length === 0) return null;
            // Filter out any invalid items, then sort videos from highest to lowest quality
            const validVideos = videoList.filter(v => v && typeof v === 'object');
            if (validVideos.length === 0) return null;
            
            const sorted = validVideos.sort((a, b) => (parseInt(b.label)||0) - (parseInt(a.label)||0));
            
            if (prefQualityStr === 'highest') {
                return sorted[0];
            } else if (prefQualityStr === 'lowest') {
                return sorted[sorted.length - 1];
            } else {
                const prefQuality = parseInt(prefQualityStr);
                for (const v of sorted) {
                    if ((parseInt(v.label)||0) <= prefQuality) return v;
                }
                return sorted[sorted.length - 1]; // Return lowest if all are above prefQuality
            }
        };
        
        // ── PRIORITY 1: Check <video> element directly (like original extension) ──
        // This catches videos that Udemy marks as "not available for download"
        // but still streams via a direct MP4 URL in the player.
        const videoElement = document.querySelector('video');
        if (videoElement) {
            if (videoElement.src && videoElement.src.includes('.mp4')) {
                console.log('Found direct MP4 URL in video element (Priority 1):', videoElement.src);
                return videoElement.src;
            }
            const earlySourceElements = videoElement.querySelectorAll('source');
            for (const source of earlySourceElements) {
                if (source.src && source.src.includes('.mp4')) {
                    console.log('Found MP4 URL in source element (Priority 1):', source.src);
                    return source.src;
                }
            }
        } else {
            console.warn('No video element found, this might not be a video lecture.');
        }
        
        // ── PRIORITY 2: Try the Udemy API ──
        // Try to get lecture and course IDs
        const lectureId = getLectureId();
        const courseId = await getCourseId();
        
        if (!lectureId || !courseId) {
            console.error('Could not find lecture or course ID');
            
            // Try to extract from player data or page source
            try {
                const playerData = window.UDEMY_PLAYER_DATA;
                if (playerData && playerData.mediaUrl) {
                    console.log('Found video URL in UDEMY_PLAYER_DATA:', playerData.mediaUrl);
                    return playerData.mediaUrl;
                }
                
                // Try to find video URL in the page source
                const pageSource = document.documentElement.innerHTML;
                const videoUrlMatch = pageSource.match(/"(https:\/\/[^"]*\.mp4[^"]*)"/);
                if (videoUrlMatch) {
                    console.log('Found video URL in page source:', videoUrlMatch[1]);
                    return videoUrlMatch[1];
                }
            } catch (e) {
                console.error('Error extracting from player data:', e);
            }
            
            // Even without IDs, try videojs players and script tags before giving up
            const domUrl = await _tryDOMFallbacks();
            if (domUrl) return domUrl;
            
            return null;
        }

        console.log('Fetching video URL for lecture:', lectureId, 'in course:', courseId);

        // Try the v2 API first
        try {
            const response = await fetch(
                `https://www.udemy.com/api-2.0/users/me/subscribed-courses/${courseId}/lectures/${lectureId}?fields[asset]=asset_type,media_license_token,media_sources,stream_urls,captions,thumbnail_sprite,slides,slide_urls,download_urls`,
                {
                    headers: {
                        'Accept': '*/*',
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include'
                }
            );

            if (response.ok) {
                const data = await response.json();
                console.log('Lecture data from API v2:', data);
                
                if (!data.asset) {
                    console.warn('No asset found in API v2 response');
                } else {
                    if (data.asset.asset_type !== 'Video') {
                        console.warn('Asset is not a video:', data.asset.asset_type);
                    } else {
                        // Aggregate all video sources from all possible locations in the API response
                        const allVideos = [];
                        const hlsFallbackVideos = []; // HLS sources as last resort

                        // 1. Check download_urls (direct MP4 download links — best quality)
                        if (data.asset.download_urls && data.asset.download_urls.Video) {
                            data.asset.download_urls.Video.forEach(v => {
                                if (v.file) allVideos.push({ label: v.label, url: v.file });
                            });
                        }

                        // 2. Check media_sources (streaming sources)
                        if (data.asset.media_sources) {
                            data.asset.media_sources.forEach(v => {
                                if (v.type === 'video/mp4' || (v.src && (v.src.includes('.mp4') || v.src.includes('video/mp4')))) {
                                    allVideos.push({ label: v.label, url: v.src });
                                } else if (v.src && (v.type === 'application/x-mpegURL' || v.src.includes('.m3u8') || v.src.includes('hls'))) {
                                    // HLS streams — background.js can convert these via getMP4Url()
                                    hlsFallbackVideos.push({ label: v.label, url: v.src });
                                }
                            });
                        }

                        // 3. Check stream_urls
                        if (data.asset.stream_urls && data.asset.stream_urls.Video) {
                            data.asset.stream_urls.Video.forEach(v => {
                                if (v.type === 'video/mp4' || (v.file && (v.file.includes('.mp4') || v.file.includes('video/mp4')))) {
                                    allVideos.push({ label: v.label, url: v.file });
                                } else if (v.file && (v.type === 'application/x-mpegURL' || v.file.includes('.m3u8') || v.file.includes('hls'))) {
                                    hlsFallbackVideos.push({ label: v.label, url: v.file });
                                }
                            });
                        }

                        // Prefer MP4 sources, fall back to HLS if no MP4 found
                        const videosToUse = allVideos.length > 0 ? allVideos : hlsFallbackVideos;
                        if (videosToUse.length > 0) {
                            console.log('Aggregated video sources:', videosToUse, allVideos.length > 0 ? '(MP4)' : '(HLS fallback)');
                            const selectedVideo = selectPreferredVideo(videosToUse);
                            console.log('Selected video URL based on preferences:', selectedVideo);
                            return selectedVideo ? selectedVideo.url : null;
                        }
                    }
                }
            } else {
                console.warn('API v2 request failed, status:', response.status);
            }
        } catch (error) {
            console.warn('Error with API v2 request:', error);
        }
        
        // If API v2 returned no usable sources, try DOM-based fallbacks
        const domFallbackUrl = await _tryDOMFallbacks();
        if (domFallbackUrl) return domFallbackUrl;
        
        console.warn('No suitable video URL found in any source');
        return null;

    } catch (error) {
        console.error('Error extracting video URL:', error);
        return null;
    }
}

function extractCourseName() {
    try {
        // First try the anchor inside the header
        const anchor = document.querySelector('h1[data-purpose="course-header-title"] a');
        if (anchor && anchor.textContent.trim()) {
            return anchor.textContent.trim();
        }
        
        // Then try just the header text itself (if it's not a link)
        const header = document.querySelector('h1[data-purpose="course-header-title"]');
        if (header && header.textContent.trim()) {
            return header.textContent.trim();
        }
        
        // Fallback to the page title (e.g. "Course Name | Udemy")
        if (document.title) {
            const titleMatch = document.title.split('|')[0].trim();
            if (titleMatch && titleMatch !== 'Udemy') {
                return titleMatch;
            }
        }
    } catch(e) {
        console.error('Error extracting course name:', e);
    }
    return 'Udemy Course';
}

function extractSectionName() {
    try {
        // Find the section panel that contains the currently active lecture
        const currentItem = document.querySelector('[aria-current="true"]') ||
                            document.querySelector('.curriculum-item-link--active');
        if (currentItem) {
            const panel = currentItem.closest('.accordion-panel-module--panel--Eb0it') || 
                          currentItem.closest('[data-purpose^="section-panel"]');
            if (panel) {
                // Try the most specific span first
                const titleSpan = panel.querySelector('.ud-accordion-panel-title .truncate-with-tooltip--ellipsis--YJw4N') ||
                                  panel.querySelector('.ud-accordion-panel-title span');
                if (titleSpan) return titleSpan.textContent.trim();
                const titleEl = panel.querySelector('.ud-accordion-panel-title');
                if (titleEl) return titleEl.textContent.trim();
            }
            // Fallback: try to find via section-heading data-purpose
            const sectionHeading = currentItem.closest('[data-purpose^="section-panel"]');
            if (sectionHeading) {
                const headingText = sectionHeading.querySelector('[data-purpose="section-heading"] .truncate-with-tooltip--ellipsis--YJw4N') ||
                                    sectionHeading.querySelector('[data-purpose="section-heading"] button span');
                if (headingText) return headingText.textContent.trim();
            }
        }
    } catch(e) {}
    return 'Section';
}

// Extract video title from the page
function extractVideoTitle() {
    console.log('Attempting to extract video title...');
    
    // Priority 1: The active sidebar item's data-purpose="item-title" span — most reliable
    const sidebarSelectors = [
        '[aria-current="true"] [data-purpose="item-title"]',
        '.curriculum-item-link--active [data-purpose="item-title"]' // Generic fallback for older layouts
    ];
    for (const sel of sidebarSelectors) {
        const el = document.querySelector(sel);
        if (el) {
            const text = el.textContent.trim();
            if (text) {
                console.log('Found title from sidebar [data-purpose="item-title"]:', text);
                return text;
            }
        }
    }

    // Priority 2: lecture aria-label on the section element
    const lectureSection = document.querySelector('section[aria-label]');
    if (lectureSection) {
        const ariaLabel = lectureSection.getAttribute('aria-label') || '';
        // aria-label is like "Section 1: Foo, Lecture 2: Bar" — extract just the lecture part
        const lectureMatch = ariaLabel.match(/Lecture \d+[:.\s]+(.+)$/i);
        if (lectureMatch) {
            console.log('Found title from section aria-label:', lectureMatch[1].trim());
            return lectureMatch[1].trim();
        }
    }

    // Priority 3: Fallback broad selectors (but NOT course-header-title)
    const selectors = [
        '[data-purpose="lecture-title"]',
        '.ud-app-loader.ud-component--course-taking--lecture-view h1',
        '.video-viewer--title-overlay--3Rj55',
        'h1[data-purpose="title"]',
        '[data-purpose="curriculum-item-title"]',
        'main h1:not([data-purpose="course-header-title"])',
        '.video-title',
        'h1.ud-heading-xl',
        'h2[data-purpose="lecture-title"]'
    ];

    // Search through all selectors - take just the direct text, not nested children
    for (const selector of selectors) {
        const element = document.querySelector(selector);
        if (element) {
            // Remove any injected buttons from a clone to avoid polluting the text
            const cloned = element.cloneNode(true);
            cloned.querySelectorAll('#afo-downloader-header-button, #afo-downloader-auto-button, #afo-downloader-floating-widget, #afo-toasts').forEach(el => el.remove());

            let rawTitle = cloned.textContent.trim().replace(/\s+/g, ' ');

            // Strip common noise prefixes
            rawTitle = rawTitle.replace(/^Course:\s*/i, '');
            rawTitle = rawTitle.replace(/^Lecture:\s*/i, '');
            rawTitle = rawTitle.replace(/^Video:\s*/i, '');

            if (rawTitle) {
                console.log(`Fallback title via "${selector}":`, rawTitle);
                return rawTitle;
            }
        }
    }

    // Last resort: page title
    const pageTitle = document.title
        .replace(' | Udemy', '')
        .replace(/\s+/g, ' ')
        .trim();

    if (pageTitle && pageTitle !== 'Udemy') {
        console.log('\u26a0\ufe0f Using page title as last resort:', pageTitle);
        return pageTitle;
    }
    
    console.warn('\u274c Could not find video title, using default');
    return 'Udemy_Video';
}

// Extract text content from the page
async function extractTextContent() {
    console.log('Extracting text content...');
    
    try {
        // Find the specific element containing the text
        const textContainer = document.querySelector('.text-viewer--container--TFOCA');
        
        if (textContainer) {
            console.log('Found text container with class text-viewer--container--TFOCA');
            
            // Get text from element
            let textContent = '';
            
            // Extract text from all child elements
            const textElements = textContainer.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, pre, code, blockquote');
            
            if (textElements.length > 0) {
                // Collect text from child elements while preserving basic formatting
                textElements.forEach(element => {
                    const clone = element.cloneNode(true);
                    
                    // Extract links and append their URLs
                    clone.querySelectorAll('a').forEach(a => {
                        const href = a.getAttribute('href');
                        const text = a.textContent.trim();
                        if (href && href !== '#' && !href.startsWith('javascript:')) {
                            const newText = document.createTextNode(`${text} (${href})`);
                            a.parentNode.replaceChild(newText, a);
                        }
                    });

                    const text = clone.textContent.trim();
                    if (!text) return;

                    // Add heading if element is a heading
                    if (element.tagName.match(/^H[1-6]$/)) {
                        textContent += '\n\n' + text + '\n\n';
                    } 
                    // Add code with special formatting
                    else if (element.tagName === 'PRE' || element.tagName === 'CODE') {
                        textContent += '\n\n```\n' + text + '\n```\n\n';
                    } 
                    // Add quote
                    else if (element.tagName === 'BLOCKQUOTE') {
                        textContent += '\n\n> ' + text + '\n\n';
                    } 
                    // Add list item
                    else if (element.tagName === 'LI') {
                        textContent += '\n- ' + text;
                    } 
                    // Add regular paragraph
                    else {
                        textContent += '\n\n' + text;
                    }
                });

                // Extract any embedded iFrames (like YouTube or Vimeo)
                textContainer.querySelectorAll('iframe').forEach(iframe => {
                    const src = iframe.getAttribute('src');
                    if (src) {
                        textContent += `\n\n[Embedded Video: ${src}]\n\n`;
                    }
                });
            } else {
                // If no specific child elements found, use full element text
                const clone = textContainer.cloneNode(true);
                clone.querySelectorAll('a').forEach(a => {
                    const href = a.getAttribute('href');
                    if (href && href !== '#' && !href.startsWith('javascript:')) {
                        const newText = document.createTextNode(`${a.textContent.trim()} (${href})`);
                        a.parentNode.replaceChild(newText, a);
                    }
                });
                textContent = clone.textContent.trim();
                
                // Extract any embedded iFrames in the fallback container
                textContainer.querySelectorAll('iframe').forEach(iframe => {
                    const src = iframe.getAttribute('src');
                    if (src) {
                        textContent += `\n\n[Embedded Video: ${src}]\n\n`;
                    }
                });
            }
            
            // Clean text (remove repeated empty lines, etc)
            textContent = textContent.replace(/\n{3,}/g, '\n\n').trim();
            
            console.log('Text content extracted successfully');
            return textContent;
        }
        
        // If specific element not found, use alternative methods
        
        // Method 2: Search for known content elements
        const contentSelectors = [
            '.lecture-text-container',
            '.lecture-content',
            '[data-purpose="lecture-text-container"]',
            '[data-purpose="text-viewer"]',
            '[data-purpose="lecture-description"]',
            '.article-asset__body',
            '.show-more--content--3H5pT'
        ];
        
        for (const selector of contentSelectors) {
            const contentElement = document.querySelector(selector);
            if (contentElement) {
                console.log(`Found content element with selector: ${selector}`);
                return contentElement.textContent.trim();
            }
        }
        
        console.warn('No text content found matching known selectors.');
        return null;
    } catch (error) {
        console.error('Error extracting text content:', error);
        return null;
    }
}

// Check if current page is a Udemy lecture page
function isUdemyLecturePage() {
    // Check page URL
    const url = window.location.href;
    
    // Check different URL patterns for lecture pages
    const lecturePatterns = [
        /udemy\.com\/course\/.*\/learn/,  // Any /learn/ page
        /udemy\.com\/course\/draft\/.*\/learn/,
        /udemy\.com\/.*\/lecture\//
    ];
    
    // Check if URL matches any pattern
    const isLectureUrl = lecturePatterns.some(pattern => pattern.test(url));
    
    if (!isLectureUrl) {
        console.log('Not a Udemy lecture page URL:', url);
        return false;
    }
    
    console.log('This is a Udemy lecture/course page');
    return true;
}


// Send a text string as a file through background.js (so it lands in the right folder)
function downloadTextViaBackground(textContent, filename, courseName, sectionName, mime = 'text/plain') {
    return new Promise((resolve) => {
        try {
            // Encode as base64 data URL so chrome.downloads can handle it
            const b64 = btoa(unescape(encodeURIComponent(textContent)));
            const dataUrl = 'data:' + mime + ';charset=utf-8;base64,' + b64;
            chrome.runtime.sendMessage({
                action: 'afo_downloadVideo',   // reuses same handler
                url: dataUrl,
                title: filename,
                courseName: courseName,
                sectionName: sectionName
            }, response => {
                if (chrome.runtime.lastError) {
                    console.warn('Text download via background failed, falling back:', chrome.runtime.lastError);
                    // Fallback: direct browser download
                    const blob = new Blob([textContent], { type: mime });
                    const blobUrl = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = blobUrl; a.download = filename;
                    document.body.appendChild(a); a.click();
                    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(blobUrl); }, 150);
                    resolve(true);
                } else {
                    resolve(true);
                }
            });
        } catch(e) {
            console.error('downloadTextViaBackground error:', e);
            resolve(false);
        }
    });
}

// Detect what type of content is on the current page
function detectPageType() {
    if (/\/learn\/(quiz|practice-test)\/\d+/.test(window.location.href)) return 'quiz';
    if (document.querySelector('.quiz-view--container--Mgl-c') || document.querySelector('[data-purpose="quiz-view"]')) return 'quiz';
    if (document.querySelector('video')) return 'video';
    if (document.querySelector('.text-viewer--container--TFOCA') || document.querySelector('[data-purpose="text-viewer"]') || document.querySelector('[data-purpose="lecture-text-container"]')) return 'text';
    return 'unknown';
}

// Extract quiz info as a readable text block (fallback for start page only)
function extractQuizText() {
    try {
        const titleEl = document.querySelector('.quiz-view--container--Mgl-c .ud-heading-xxl');
        const title = titleEl ? titleEl.textContent.trim() : 'Quiz';
        const descEl = document.querySelector('[data-purpose^="safely-set-inner-html:start-page:quiz-description"]');
        const desc = descEl ? descEl.textContent.trim() : '';
        const metaEl = document.querySelector('.start-page--quiz-info--gbMDJ');
        const meta = metaEl ? metaEl.textContent.trim() : '';
        return `${title}\n${meta}\n\n${desc}`;
    } catch(e) { return 'Quiz'; }
}

// Helper: click a button using full React-compatible event sequence
function simulateClick(btn) {
    if (!btn) return;
    btn.scrollIntoView({ behavior: 'instant', block: 'center' });
    btn.focus();
    const eventParams = { bubbles: true, cancelable: true, view: window, button: 0, buttons: 1 };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(type => {
        const Cls = type.startsWith('pointer') ? PointerEvent : MouseEvent;
        btn.dispatchEvent(new Cls(type, eventParams));
    });
    // Also try React fiber
    try {
        const rKey = Object.keys(btn).find(k => k.startsWith('__reactProps$') || k.startsWith('__reactEventHandlers$'));
        if (rKey && btn[rKey] && btn[rKey].onClick) {
            btn[rKey].onClick({ preventDefault: () => {}, stopPropagation: () => {}, target: btn, currentTarget: btn, nativeEvent: new MouseEvent('click') });
        }
    } catch(e) {}
}

// Wait for a DOM condition to become true, with a timeout
function waitForDom(conditionFn, timeoutMs = 5000, intervalMs = 200) {
    return new Promise(resolve => {
        const start = Date.now();
        const check = () => {
            if (conditionFn()) return resolve(true);
            if (Date.now() - start >= timeoutMs) return resolve(false);
            setTimeout(check, intervalMs);
        };
        check();
    });
}

// Extract the full quiz by navigating through all questions using Skip
async function extractFullQuiz(courseName, sectionName) {
    const quizContainer = document.querySelector('.quiz-view--container--Mgl-c');
    if (!quizContainer) return null;

    // --- Determine quiz title ---
    const titleEl = quizContainer.querySelector('.ud-heading-xxl');
    const quizTitle = titleEl ? titleEl.textContent.trim() : extractVideoTitle() || 'Quiz';

    // --- Detect current state ---
    const startBtn = quizContainer.querySelector('button[data-purpose="start-or-resume-quiz"]');
    const questionForm = document.querySelector('form[data-testid="mc-quiz-question"]');

    // Quiz is already finished (no start button, no question form)
    if (!startBtn && !questionForm) {
        console.log('Quiz appears to be finished/results page; cannot extract questions.');
        return null;
    }

    // If on the start page, click Start/Resume first
    if (startBtn && !questionForm) {
        console.log('Quiz start page detected. Clicking start/resume button...');
        showNotification('Starting quiz to extract questions...', 'info');
        simulateClick(startBtn);
        // Wait for the question form to appear
        const appeared = await waitForDom(() => !!document.querySelector('form[data-testid="mc-quiz-question"]'), 6000, 200);
        if (!appeared) {
            console.warn('Timed out waiting for quiz question to appear after clicking start.');
            return null;
        }
    }

    // --- Figure out starting question info ---
    const footerSpan = document.querySelector('footer > span');
    let startingFrom = 1;
    let totalQuestions = null;
    if (footerSpan) {
        // Text like "Question 1 of 8"
        const match = footerSpan.textContent.match(/(\d+)\s+of\s+(\d+)/i);
        if (match) {
            startingFrom = parseInt(match[1], 10);
            totalQuestions = parseInt(match[2], 10);
        }
    }
    console.log(`Quiz: starting from Q${startingFrom}, total: ${totalQuestions}`);

    const isMidQuiz = startingFrom > 1;
    const questions = [];

    // --- Loop through questions using Skip ---
    let safety = 0;
    const maxQuestions = totalQuestions || 200; // hard cap to prevent infinite loops

    while (safety < maxQuestions + 5) {
        safety++;

        const form = document.querySelector('form[data-testid="mc-quiz-question"]');
        if (!form) {
            console.log('No question form found — quiz ended or navigated away.');
            break;
        }

        // Read progress from footer
        const fSpan = document.querySelector('footer > span');
        let currentNum = questions.length + startingFrom;
        let total = totalQuestions;
        if (fSpan) {
            const m = fSpan.textContent.match(/(\d+)\s+of\s+(\d+)/i);
            if (m) { currentNum = parseInt(m[1], 10); total = parseInt(m[2], 10); }
        }

        // Read question text
        const promptEl = form.querySelector('.mc-quiz-question--question-prompt--9cMw2');
        const questionText = promptEl ? promptEl.textContent.trim() : form.querySelector('#question-prompt')?.textContent.trim() || '(Question text not found)';

        // Read all answer choices
        const answerEls = form.querySelectorAll('li.mc-quiz-question--answer--c9L0Q .mc-quiz-answer--answer-body--V-o8d');
        const answers = Array.from(answerEls).map(el => el.textContent.trim()).filter(Boolean);

        questions.push({ number: currentNum, text: questionText, answers });
        console.log(`Captured Q${currentNum}: "${questionText.substring(0, 60)}..." (${answers.length} choices)`);

        // Stop if this was the last question
        if (total && currentNum >= total) {
            console.log('Reached last question.');
            break;
        }

        // Click Skip to go to next question
        const skipBtn = document.querySelector('button[data-purpose="skip-question-button"]');
        if (!skipBtn) {
            console.log('No skip button found — may be end of quiz.');
            break;
        }
        simulateClick(skipBtn);

        // Wait for the next question to render (question number or form changes)
        const prevNum = currentNum;
        await waitForDom(() => {
            const s = document.querySelector('footer > span');
            if (!s) return false;
            const m = s.textContent.match(/(\d+)\s+of\s+(\d+)/i);
            return m && parseInt(m[1], 10) !== prevNum;
        }, 3000, 150);

        // Small extra buffer for React to fully render
        await new Promise(r => setTimeout(r, 300));
    }

    if (questions.length === 0) return null;

    // --- Build formatted output ---
    const ANSWERLETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const SEP80 = '='.repeat(80);
    const SEP80d = '-'.repeat(80);
    const totalStr = totalQuestions ? `${totalQuestions} Questions` : `${questions.length} Questions extracted`;
    const metaEl = document.querySelector('.start-page--quiz-info--gbMDJ');
    const metaText = metaEl ? metaEl.textContent.trim() : '';

    const lines = [
        SEP80,
        `  QUIZ: ${quizTitle}`,
        `  ${metaText || totalStr}  |  Extracted by Udemy Downloader`,
        SEP80,
        '',
        'NOTE: Correct answers are not shown. Udemy only reveals them after you',
        '      select and check each answer. All choices are listed for study.',
    ];

    if (isMidQuiz) {
        lines.push('');
        lines.push(`NOTE: Quiz was in progress. Extraction started from Question ${startingFrom}.`);
        lines.push('      Earlier questions are not included.');
    }

    questions.forEach(q => {
        lines.push('');
        lines.push(SEP80d);
        lines.push(`Question ${q.number}: ${q.text}`);
        lines.push(SEP80d);
        if (q.answers.length === 0) {
            lines.push('  (No answer choices found)');
        } else {
            q.answers.forEach((ans, i) => {
                lines.push(`  ${ANSWERLETTERS[i] || (i + 1) + '.'}) ${ans}`);
            });
        }
    });

    lines.push('');
    lines.push(SEP80);
    lines.push(`  End of Quiz — ${questions.length} question(s) captured`);
    lines.push(SEP80);

    return { title: quizTitle, content: lines.join('\n') };
}

// Extract resources by programmatically opening the Resources dropdown (lazy-rendered)
async function extractDOMResources() {
    const results = { links: [], fileUrls: [] };
    try {
        // Find the active lecture item in the sidebar
        const currentItem = document.querySelector('[aria-current="true"]') || 
                            document.querySelector('.curriculum-item-link--active');
        if (!currentItem) return results;

        // Find the Resources button
        const resourceBtn = currentItem.querySelector('button[aria-label="Resource list"]');
        if (!resourceBtn) return results;  // This lecture has no resources

        const wasOpen = resourceBtn.getAttribute('aria-expanded') === 'true';
        const btnId = resourceBtn.id; // e.g. "dropdown-trigger--36"

        // Helper: find the popup content anywhere in document (handles React portals)
        function findPopperContent() {
            // Strategy 1: by aria-labelledby (most reliable, works even if portaled to body)
            if (btnId) {
                const byLabel = document.querySelector(`[aria-labelledby="${btnId}"][data-testid="popup"]`);
                if (byLabel) return byLabel;
            }
            // Strategy 2: inside the closest popper wrapper
            const wrapper = resourceBtn.closest('.popper-module--popper--mM5Ie');
            if (wrapper) {
                const inWrapper = wrapper.querySelector('[data-testid="popup"]');
                if (inWrapper) return inWrapper;
                // Strategy 3: any dropdown menu in wrapper (no data-testid fallback)
                const menu = wrapper.querySelector('.dropdown-module--menu---dCM1');
                if (menu) return menu;
            }
            return null;
        }

        // Open the dropdown if not already open
        if (!wasOpen) {
            try {
                // Ensure the button is visible and in focus for React's IntersectionObservers
                resourceBtn.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
                resourceBtn.focus();

                // 1. Keyboard accessibility click (often bypasses mouse-specific anti-bot checks)
                resourceBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
                resourceBtn.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));

                // 2. Comprehensive Mouse/Pointer sequence
                const eventParams = { bubbles: true, cancelable: true, view: window, button: 0, buttons: 1, clientX: 20, clientY: 20 };
                ['pointerover', 'mouseover', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(type => {
                    const Cls = type.startsWith('pointer') ? PointerEvent : MouseEvent;
                    resourceBtn.dispatchEvent(new Cls(type, eventParams));
                });

                // 3. React internal props hack (with safe fake event to prevent crashes)
                const reactPropsKey = Object.keys(resourceBtn).find(k => k.startsWith('__reactProps$') || k.startsWith('__reactEventHandlers$') || k.startsWith('__reactFiber$'));
                if (reactPropsKey && resourceBtn[reactPropsKey]) {
                    const props = resourceBtn[reactPropsKey];
                    const fakeEvent = {
                        preventDefault: () => {},
                        stopPropagation: () => {},
                        target: resourceBtn,
                        currentTarget: resourceBtn,
                        nativeEvent: new MouseEvent('click')
                    };
                    if (props.onClick) props.onClick(fakeEvent);
                    else if (props.onPointerDown) props.onPointerDown(fakeEvent);
                }
            } catch (e) {
                console.warn('Error during simulated click:', e);
            }

            // Wait up to 5s for React to inject the dropdown content and load its items
            let waited = 0;
            while (waited < 5000) {
                await new Promise(r => setTimeout(r, 200));
                waited += 200;
                const content = findPopperContent();
                if (content && content.querySelector('a[href]')) break;
            }
        }

        // Now read the links from wherever the popup ended up
        const popperContent = findPopperContent();
        const resourceLinks = popperContent ? popperContent.querySelectorAll('a[href]') : [];

        console.log('Popper content found:', !!popperContent, '| Links found:', resourceLinks.length);

        resourceLinks.forEach(a => {
            const href = a.href || a.getAttribute('href') || '';
            const text = (a.querySelector('.ud-block-list-item-content') || a).textContent.trim();
            if (!href) return;

            // File downloads: direct file extension or udemy file CDN
            const isFile = /\.(pdf|zip|rar|docx?|xlsx?|pptx?|mp3|mp4|png|jpg|jpeg|gif|svg|txt|csv)(\?|$)/i.test(href);
            const isUdemyFile = href.includes('udemy.com') && (href.includes('/download') || href.includes('/user-file'));

            if (isFile || isUdemyFile) {
                results.fileUrls.push({ title: text || 'resource', url: href });
            } else {
                results.links.push({ text: text || href, url: href });
            }
        });

        // Close the dropdown if we opened it
        if (!wasOpen && resourceBtn.getAttribute('aria-expanded') === 'true') {
            try {
                resourceBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
                resourceBtn.click();
                const reactPropsKey = Object.keys(resourceBtn).find(k => k.startsWith('__reactProps$') || k.startsWith('__reactEventHandlers$') || k.startsWith('__reactFiber$'));
                if (reactPropsKey && resourceBtn[reactPropsKey] && resourceBtn[reactPropsKey].onClick) {
                    resourceBtn[reactPropsKey].onClick({ preventDefault: () => {}, stopPropagation: () => {}, nativeEvent: new Event('click') });
                }
            } catch (e) {}
        }

        const total = results.fileUrls.length + results.links.length;
        if (total > 0) {
            console.log('Resources extracted from DOM:', results.fileUrls.length, 'files,', results.links.length, 'links');
        } else {
            console.log('No resources found in DOM dropdown');
        }
    } catch(e) {
        console.warn('extractDOMResources error:', e);
    }
    return results;
}

// Extract resources via Udemy API (bypasses React UI entirely)
async function extractAPIResources(courseId, lectureId) {
    const results = { links: [], fileUrls: [] };
    if (!courseId || !lectureId) return results;
    
    try {
        console.log('Fetching resources via API...');
        const url = `https://www.udemy.com/api-2.0/users/me/subscribed-courses/${courseId}/lectures/${lectureId}/?fields[lecture]=supplementary_assets&fields[asset]=external_url,download_urls,title,asset_type,filename`;
        const res = await fetch(url, {
            headers: {
                'Accept': '*/*',
                'Content-Type': 'application/json',
            },
            credentials: 'include'
        });
        
        if (!res.ok) {
            console.warn('API resource fetch failed with status:', res.status);
            return results;
        }
        
        const data = await res.json();
        console.log('API raw response:', JSON.stringify(data).substring(0, 500));
        
        if (data && data.supplementary_assets && data.supplementary_assets.length > 0) {
            console.log('API returned supplementary_assets:', data.supplementary_assets);
            
            data.supplementary_assets.forEach(asset => {
                const title = asset.title || asset.filename || 'resource';
                
                if (asset.asset_type === 'ExternalLink' || asset.external_url) {
                    const url = asset.external_url || asset.title;
                    if (url && url.startsWith('http')) {
                        results.links.push({ text: title, url: url });
                    }
                } else if (asset.download_urls) {
                    // Try to find the file download URL in the asset
                    let fileUrl = null;
                    if (asset.download_urls.File && asset.download_urls.File.length > 0) {
                        fileUrl = asset.download_urls.File[0].file;
                    } else if (asset.download_urls.Video && asset.download_urls.Video.length > 0) {
                        fileUrl = asset.download_urls.Video[0].file;
                    }
                    
                    if (fileUrl) {
                        results.fileUrls.push({ title: title, url: fileUrl });
                    }
                }
            });
            console.log('Resources extracted from API:', results.fileUrls.length, 'files,', results.links.length, 'links');
        } else {
            console.log('API returned no supplementary assets.');
        }
    } catch(e) {
        console.warn('extractAPIResources error:', e);
    }
    return results;
}



// Save external links as a .txt file in the proper course/section folder
async function saveExternalLinksAsFile(links, lectureTitle, courseName, sectionName) {
    if (!links || links.length === 0) return;
    const lines = ['Resources for: '+ lectureTitle, '='.repeat(40), ''];
    links.forEach(l => lines.push(`• ${l.text}\n  ${l.url}\n`));
    const content = lines.join('\n');
    const filename = lectureTitle + '/External Links.txt';
    await downloadTextViaBackground(content, filename, courseName, sectionName);
    console.log('Saved', links.length, 'external links to:', filename);
}



// Helper for button loading state
// ═══════════════════════════════════════════════════════════════════════
// Udemy API helpers: curriculum (section folders), quizzes, transcripts.
// All calls use the browser's own Udemy session.
// ═══════════════════════════════════════════════════════════════════════

const AFO_API = 'https://www.udemy.com/api-2.0';

async function afoApiGet(url) {
    const res = await fetch(url, {
        credentials: 'include',
        headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
    });
    if (!res.ok) throw new Error('Udemy API request failed (' + res.status + ')');
    return res.json();
}

function afoPad(n) { return String(n).padStart(2, '0'); }

// The whole curriculum in order, each item tagged with its section.
// Cached per course for the life of the page.
const _afoCurriculumCache = {};
async function getCurriculum(courseId) {
    if (!courseId) return null;
    if (_afoCurriculumCache[courseId]) return _afoCurriculumCache[courseId];
    const load = (async () => {
        let url = `${AFO_API}/courses/${courseId}/subscriber-curriculum-items/?page_size=1000` +
            '&fields[chapter]=id,title,object_index' +
            '&fields[lecture]=id,title,object_index' +
            '&fields[quiz]=id,title,type,object_index,version' +
            '&fields[practice]=id,title,object_index';
        const items = [];
        let section = { index: 0, title: 'Introduction' };
        while (url) {
            const data = await afoApiGet(url);
            (data.results || []).forEach((item) => {
                if (item._class === 'chapter') {
                    section = { index: item.object_index || section.index + 1, title: item.title || '' };
                } else {
                    items.push({ ...item, section });
                }
            });
            url = data.next;
        }
        return items;
    })();
    _afoCurriculumCache[courseId] = load;
    try {
        return await load;
    } catch (e) {
        delete _afoCurriculumCache[courseId];
        throw e;
    }
}

function sectionFolderName(section) {
    if (!section) return 'Section';
    const title = (section.title || '').replace(/[<>:"/\\|?*]/g, '_').trim();
    return `Section ${afoPad(section.index)}${title ? ' - ' + title : ''}`;
}

// The item on the current page: { kind: 'lecture' | 'quiz', id }.
function getCurrentItemRef() {
    const url = window.location.href;
    const quiz = url.match(/\/learn\/(?:quiz|practice-test)\/(\d+)/);
    if (quiz) return { kind: 'quiz', id: quiz[1] };
    const lecture = url.match(/\/lecture\/(\d+)/);
    if (lecture) return { kind: 'lecture', id: lecture[1] };
    return null;
}

// Folder name for the current item's section, such as
// "Section 01 - Getting Started". Falls back to the page's sidebar.
async function resolveSectionName(courseId) {
    try {
        const ref = getCurrentItemRef();
        const items = await getCurriculum(courseId);
        if (ref && items) {
            const item = items.find((i) => i._class === ref.kind && String(i.id) === ref.id);
            if (item) return sectionFolderName(item.section);
        }
    } catch (e) {
        console.warn('Curriculum lookup failed, using the sidebar section name:', e);
    }
    return extractSectionName();
}

// ── Quizzes and practice tests ─────────────────────────────────────────

async function getQuizAssessments(quizId, version) {
    let url = `${AFO_API}/quizzes/${quizId}/assessments/?` +
        (version ? `version=${version}&` : '') +
        'page_size=250&fields[assessment]=id,assessment_type,prompt,correct_response,question_plain';
    const out = [];
    while (url) {
        const data = await afoApiGet(url);
        (data.results || []).forEach((a) => out.push(a));
        url = data.next;
    }
    return out;
}

// Udemy keeps every version of a quiz. The newest version and the request
// without a version usually agree. If they do not, or both are empty, the
// older versions are tried too, and the version with most questions wins.
async function getBestAssessments(quiz) {
    let latest = quiz.version || null;
    if (!latest) {
        try { latest = (await afoApiGet(`${AFO_API}/quizzes/${quiz.id}/?fields[quiz]=version`)).version || null; } catch (e) { /* no version */ }
    }
    let best = [];
    const seen = [];
    const tryVersions = async (versions) => {
        for (const v of versions) {
            try {
                const list = await getQuizAssessments(quiz.id, v);
                seen.push(list.length);
                if (list.length > best.length) best = list;
            } catch (e) { seen.push(-1); }
        }
    };
    await tryVersions(latest ? [latest, null] : [null]);
    if (latest && (seen[0] !== seen[1] || best.length === 0)) {
        const older = [];
        for (let v = 1; v < latest; v++) older.push(v);
        await tryVersions(older);
    }
    return best;
}

function afoCorrectIndexes(cr) {
    const set = new Set();
    (cr || []).forEach((v) => {
        v = String(v).trim();
        if (/^\d+$/.test(v)) set.add(parseInt(v, 10) - 1);
        else if (/^[a-zA-Z]$/.test(v)) set.add(v.toLowerCase().charCodeAt(0) - 97);
    });
    return [...set];
}

function quizLabel(quiz) {
    const kind = quiz.type === 'practice-test' ? 'Practice Test' : 'Quiz';
    return `${kind} ${quiz.object_index || ''}`.trim() + ' - ' + (quiz.title || 'Untitled');
}

// Self-contained script that runs inside every exported quiz file.
// It is serialized with toString(), so it must not use outside names.
function afoQuizRuntime() {
    var data = window.__QUIZ_DATA__;
    var root = document.getElementById('quiz-root');
    var total = data.questions.length;
    var status = {};
    function updateScore() {
        var answered = 0, correct = 0;
        Object.keys(status).forEach(function (k) { answered++; if (status[k]) correct++; });
        document.getElementById('score').textContent = 'Score ' + correct + ' / ' + total + ' · answered ' + answered;
    }
    data.questions.forEach(function (q, qi) {
        var multi = q.type === 'multiple-select';
        var card = document.createElement('div');
        card.className = 'q';
        card.innerHTML = '<div class="qh">Question ' + (qi + 1) + (multi ? ' · select all that apply' : '') +
            '</div><div class="qt">' + q.question + '</div>';
        var form = document.createElement('div');
        q.answers.forEach(function (ans, ai) {
            var lab = document.createElement('label');
            lab.className = 'opt';
            lab.setAttribute('data-ai', ai);
            lab.innerHTML = '<input type="' + (multi ? 'checkbox' : 'radio') + '" name="q' + qi + '" value="' + ai + '"><span>' + ans + '</span>';
            form.appendChild(lab);
        });
        card.appendChild(form);
        var btn = document.createElement('button');
        btn.className = 'check-btn';
        btn.textContent = 'Check answer';
        card.appendChild(btn);
        var result = document.createElement('div');
        result.className = 'result';
        card.appendChild(result);
        function check() {
            var selected = [];
            form.querySelectorAll('input').forEach(function (inp) { if (inp.checked) selected.push(parseInt(inp.value, 10)); });
            form.querySelectorAll('.opt').forEach(function (lab) {
                var ai = parseInt(lab.getAttribute('data-ai'), 10);
                var isCorrect = q.correct.indexOf(ai) > -1, isSelected = selected.indexOf(ai) > -1;
                lab.classList.remove('correct', 'wrong');
                if (isCorrect) lab.classList.add('correct'); else if (isSelected) lab.classList.add('wrong');
                var old = lab.querySelector('.fb'); if (old) old.remove();
                if (q.feedbacks[ai]) {
                    var fb = document.createElement('div');
                    fb.className = 'fb' + (isCorrect ? ' fbc' : '');
                    fb.innerHTML = '<b>' + (isCorrect ? 'Correct: ' : 'Incorrect: ') + '</b>' + q.feedbacks[ai];
                    lab.appendChild(fb);
                }
            });
            var ok = q.correct.length === selected.length && q.correct.every(function (c) { return selected.indexOf(c) > -1; });
            result.innerHTML = '<div class="verdict ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Correct' : 'Incorrect') + '</div>' +
                (q.explanation ? '<div class="exp"><b>Explanation:</b> ' + q.explanation + '</div>' : '');
            result.style.display = 'block';
            status[qi] = ok;
            updateScore();
        }
        btn.addEventListener('click', check);
        card._check = check;
        root.appendChild(card);
    });
    document.getElementById('all-btn').addEventListener('click', function () {
        root.querySelectorAll('.q').forEach(function (c) { if (c._check) c._check(); });
    });
    document.getElementById('reset-btn').addEventListener('click', function () { location.reload(); });
    updateScore();
}

function buildQuizHtml(quiz, assessments) {
    const data = {
        title: quiz.title,
        index: quiz.object_index || '',
        type: quiz.type || 'simple-quiz',
        questions: assessments.map((a) => {
            const p = a.prompt || {};
            return {
                type: a.assessment_type || 'multiple-choice',
                question: p.question || a.question_plain || '',
                answers: p.answers || [],
                correct: afoCorrectIndexes(a.correct_response),
                feedbacks: p.feedbacks || [],
                explanation: p.explanation || ''
            };
        })
    };
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const title = esc(quizLabel(quiz));
    const json = JSON.stringify(data).replace(/</g, '\\u003c');
    const css =
        'body{font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-width:860px;margin:0 auto;padding:24px;color:#0F172A;background:#F1F5F9}' +
        'h1{font-size:24px;margin:0 0 16px;padding-bottom:10px;border-bottom:3px solid #14B8A6}' +
        '.bar{position:sticky;top:0;z-index:5;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px;background:#0F172A;color:#E2E8F0;border-radius:12px}' +
        '.bar button{background:#14B8A6;color:#042F2E;border:0;padding:8px 14px;border-radius:8px;font-weight:700;cursor:pointer}' +
        '#reset-btn{background:#334155;color:#E2E8F0}#score{margin-left:auto;font-weight:700}' +
        '.q{background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:18px;margin:16px 0}' +
        '.qh{font-size:13px;font-weight:700;color:#0D9488;text-transform:uppercase;letter-spacing:.04em}.qt{font-weight:600;margin:8px 0 12px}' +
        '.opt{display:block;padding:10px 12px;margin:6px 0;border:1px solid #CBD5E1;border-radius:10px;cursor:pointer}.opt:hover{background:#F0FDFA}' +
        '.opt input{margin-right:8px}.opt.correct{background:#DCFCE7;border-color:#16A34A}.opt.wrong{background:#FFE4E6;border-color:#E11D48}' +
        '.fb{margin:8px 0 0 26px;font-size:.9em;background:#FEF3C7;padding:6px 10px;border-radius:8px}.fb.fbc{background:#DCFCE7}' +
        '.check-btn{margin-top:10px;background:#0F172A;color:#fff;border:0;padding:8px 16px;border-radius:8px;font-weight:700;cursor:pointer}' +
        '.result{display:none;margin-top:12px}.verdict{font-weight:800}.verdict.ok{color:#16A34A}.verdict.no{color:#E11D48}' +
        '.exp{margin-top:8px;padding:10px 12px;background:#F0FDFA;border-left:4px solid #14B8A6;border-radius:8px}' +
        'pre,code{white-space:pre-wrap;font-family:ui-monospace,Consolas,monospace}img{max-width:100%}';
    return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
        '<meta name="viewport" content="width=device-width,initial-scale=1">' +
        `<title>${title}</title><style>${css}</style></head><body>` +
        `<h1>${title}</h1>` +
        '<div class="bar"><button id="all-btn">Reveal all answers</button><button id="reset-btn">Reset</button><span id="score"></span></div>' +
        '<div id="quiz-root"></div>' +
        '<script>window.__QUIZ_DATA__=' + json + ';<\/script>' +
        '<script>(' + afoQuizRuntime.toString() + ')();<\/script>' +
        '</body></html>';
}

// Save one quiz or practice test as an interactive HTML file.
// Returns the number of questions saved (0 when none were found).
async function saveQuizViaApi(quiz, courseName) {
    const assessments = await getBestAssessments(quiz);
    if (!assessments.length) return 0;
    const html = buildQuizHtml(quiz, assessments);
    const filename = quizLabel(quiz).replace(/[<>:"/\\|?*]/g, '_').slice(0, 90) + '.html';
    await downloadTextViaBackground(html, filename, courseName, sectionFolderName(quiz.section), 'text/html');
    return assessments.length;
}

// Save the quiz on the current page through the API.
async function saveCurrentQuiz(courseId, courseName) {
    const ref = getCurrentItemRef();
    if (!ref || ref.kind !== 'quiz') return null;
    const items = await getCurriculum(courseId);
    const quiz = (items || []).find((i) => i._class === 'quiz' && String(i.id) === ref.id) || { id: ref.id, title: extractVideoTitle() };
    const count = await saveQuizViaApi(quiz, courseName);
    return { quiz, count };
}

// Save every quiz and practice test of the course, without opening them.
async function saveAllQuizzes() {
    const btn = document.querySelector('#afo-quizzes-button');
    if (btn) { btn.disabled = true; btn.classList.add('afo-loading'); }
    try {
        const courseId = await getCourseId();
        const courseName = extractCourseName();
        const quizzes = (await getCurriculum(courseId)).filter((i) => i._class === 'quiz');
        if (!quizzes.length) {
            showNotification('This course has no quizzes or practice tests', 'info');
            return;
        }
        let saved = 0, questions = 0;
        for (const quiz of quizzes) {
            showStatusBar(`Quiz ${saved + 1} of ${quizzes.length}: ${quiz.title}`);
            try {
                const n = await saveQuizViaApi(quiz, courseName);
                if (n) { saved++; questions += n; }
            } catch (e) {
                console.warn('Quiz export failed:', quiz.title, e);
            }
        }
        hideStatusBar();
        showNotification(`Saved ${saved} of ${quizzes.length} quizzes (${questions} questions)`, saved ? 'success' : 'error');
    } catch (e) {
        hideStatusBar();
        console.error('saveAllQuizzes error:', e);
        showNotification('Could not read the quizzes: ' + e.message, 'error');
    } finally {
        if (btn) { btn.disabled = false; btn.classList.remove('afo-loading'); }
    }
}

// ── Transcripts ────────────────────────────────────────────────────────

// Turn a WebVTT subtitle file into plain paragraphs of text.
function vttToText(vtt) {
    const lines = [];
    let last = '';
    vtt.replace(/\r/g, '').split('\n').forEach((line) => {
        const t = line.trim();
        if (!t || t === 'WEBVTT' || /^(NOTE|STYLE|REGION)\b/.test(t) || /^\d+$/.test(t) || t.includes('-->')) return;
        const clean = t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
        if (clean && clean !== last) lines.push(clean);
        last = clean;
    });
    // Start a new paragraph after each sentence that ends a cue.
    return lines.join(' ').replace(/([.!?])\s+(?=[A-Z])/g, '$1\n').trim() + '\n';
}

function getSyncSettings(keys) {
    return new Promise((resolve) => {
        try { chrome.storage.sync.get(keys, (r) => resolve(chrome.runtime.lastError ? {} : (r || {}))); }
        catch (e) { resolve({}); }
    });
}

// Save the subtitle file (.vtt) and a plain text transcript (.txt) of a
// video lecture, next to the video. Returns true when a transcript was saved.
// What a video lecture download saves: "both", "transcript" or "video".
// Older versions stored saveTranscripts=false for "video only".
async function getDownloadMode() {
    const s = await getSyncSettings(['downloadMode', 'saveTranscripts']);
    if (s.downloadMode) return s.downloadMode;
    return s.saveTranscripts === false ? 'video' : 'both';
}

async function saveTranscript(courseId, lectureId, videoTitle, courseName, sectionName) {
    const settings = await getSyncSettings(['transcriptLang']);
    if ((await getDownloadMode()) === 'video') return false;
    const lang = settings.transcriptLang || 'en';

    const data = await afoApiGet(`${AFO_API}/users/me/subscribed-courses/${courseId}/lectures/${lectureId}/` +
        '?fields[lecture]=asset&fields[asset]=captions');
    const captions = (data.asset && data.asset.captions) || [];
    if (!captions.length) return false;

    // Prefer the chosen language, then English, then the first one.
    // Within a language, prefer captions written by people over auto ones.
    const rank = (c) => {
        const loc = (c.locale_id || '').toLowerCase();
        const langScore = loc.startsWith(lang.toLowerCase()) ? 0 : loc.startsWith('en') ? 1 : 2;
        return langScore * 2 + (c.source === 'auto' ? 1 : 0);
    };
    const caption = [...captions].sort((a, b) => rank(a) - rank(b))[0];
    if (!caption || !caption.url) return false;

    const locale = caption.locale_id || 'sub';
    await safeSendMessage({
        action: 'afo_downloadVideo',
        url: caption.url,
        title: `${videoTitle}.${locale}.vtt`,
        courseName,
        sectionName
    });

    const vtt = await new Promise((resolve) => {
        chrome.runtime.sendMessage({ action: 'afo_fetchText', url: caption.url }, (res) => {
            resolve(!chrome.runtime.lastError && res && res.success ? res.text : '');
        });
    });
    if (vtt) {
        await downloadTextViaBackground(vttToText(vtt), `${videoTitle} - transcript.txt`, courseName, sectionName);
    }
    return true;
}

// ── Download queue status and controls ────────────────────────────────

let afoQueuePaused = false;
function renderQueue(queue, paused) {
    afoQueuePaused = !!paused;
    const box = document.querySelector('#afo-downloader-floating-widget .afo-queue');
    if (!box) return;
    const count = (queue || []).length;
    box.hidden = count === 0;
    if (!count) return;
    const name = String((queue[0] && queue[0].filename) || '').split('/').pop();
    const text = box.querySelector('.afo-queue-text');
    text.textContent = paused ? `Paused · ${count} left` : `${count} in queue`;
    const small = document.createElement('small');
    small.textContent = paused ? 'Next: ' + name : 'Now: ' + name;
    text.appendChild(small);
    box.querySelector('.afo-queue-pause').textContent = paused ? 'Resume' : 'Pause';
}
function refreshQueue() {
    try {
        chrome.storage.local.get(['downloadQueue', 'queuePaused'], (r) => renderQueue(r.downloadQueue, r.queuePaused));
    } catch (e) { /* extension reloaded */ }
}
try {
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local' && (changes.downloadQueue || changes.queuePaused)) refreshQueue();
        // Stop pressed in the popup or in another tab.
        if (area === 'local' && changes.stopRequestedAt && isAutoDownloading) {
            isAutoDownloading = false;
            updateAutoButton('', false);
            hideStatusBar();
        }
    });
} catch (e) { /* not available */ }

// Stop: end the whole-course run, empty the queue, cancel the running file.
async function stopEverything() {
    if (isAutoDownloading) {
        isAutoDownloading = false;
        updateAutoButton('', false);
        hideStatusBar();
    }
    await safeSendMessage({ action: 'afo_queueClear' });
    showNotification('Stopped. The download queue is empty.', 'success');
}

// Show the chosen mode in the dock: the switch and the main button label.
let afoMode = 'both';
function primaryLabel() {
    return afoMode === 'transcript' ? 'Save transcript' : 'Download this lecture';
}
function applyDownloadMode(mode) {
    afoMode = mode || 'both';
    const dock = document.getElementById('afo-downloader-floating-widget');
    if (!dock) return;
    dock.querySelectorAll('.afo-seg button').forEach((b) => {
        b.setAttribute('aria-checked', String(b.dataset.mode === afoMode));
    });
    const btn = dock.querySelector('#afo-downloader-header-button');
    if (btn && !btn.disabled) btn.querySelector('.ud-btn-label').textContent = primaryLabel();
}
// Keep the dock in step when the mode changes in the popup.
try {
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'sync' && changes.downloadMode) applyDownloadMode(changes.downloadMode.newValue);
    });
} catch (e) { /* not available */ }

function setDownloadButtonLoading(isLoading) {
    const btn = document.querySelector('#afo-downloader-header-button');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.classList.toggle('afo-loading', isLoading);
    const label = btn.querySelector('.ud-btn-label');
    if (label) label.textContent = isLoading ? 'Reading lecture…' : primaryLabel();
}

// Prevent duplicate spam
const recentlyQueuedUrls = new Set();

// Helper to send message with error tracking for resources
function safeSendMessage(message) {
    return new Promise((resolve) => {
        chrome.runtime.sendMessage(message, response => {
            if (chrome.runtime.lastError) {
                console.error('safeSendMessage error:', chrome.runtime.lastError);
                if (!window._hasShownMsgError) {
                    showNotification('Background connection error. Try reloading.', 'error');
                    window._hasShownMsgError = true;
                }
                resolve(false);
            } else if (response && !response.success) {
                console.error('safeSendMessage background error:', response.error);
                resolve(false);
            } else {
                resolve(true);
            }
        });
    });
}

// Handle download button click
function handleDownloadClick() {
    return new Promise(async (resolve, reject) => {
        setDownloadButtonLoading(true);
        const originalResolve = resolve;
        resolve = (value) => {
            setDownloadButtonLoading(false);
            originalResolve(value);
        };
        try {
            console.log('Starting download process...');
            showNotification('Extracting content...', 'info');

            const courseName = extractCourseName();
            const courseId = await getCourseId();
            const sectionName = await resolveSectionName(courseId);
            const pageType = detectPageType();

            console.log('Page type detected:', pageType);

            // ── QUIZ ──────────────────────────────────────────────────────────
            if (pageType === 'quiz') {
                showNotification('Reading quiz questions...', 'info');
                try {
                    const apiQuiz = await saveCurrentQuiz(courseId, courseName);
                    if (apiQuiz && apiQuiz.count > 0) {
                        showNotification(`Saved ${quizLabel(apiQuiz.quiz)} (${apiQuiz.count} questions)`, 'success');
                        return resolve(true);
                    }
                } catch (e) {
                    console.warn('Quiz API export failed, trying the page instead:', e);
                }
                const quizResult = await extractFullQuiz(courseName, sectionName);

                if (!quizResult) {
                    // Quiz already finished or unrecognized state — fall back to start-page text
                    const quizContainer = document.querySelector('.quiz-view--container--Mgl-c');
                    const hasStartBtn = quizContainer && quizContainer.querySelector('button[data-purpose="start-or-resume-quiz"]');
                    if (!hasStartBtn) {
                        // Fully finished / results page
                        showNotification('Quiz already completed. Questions unavailable.', 'error');
                        return resolve(false);
                    }
                    // Could not extract for another reason — save description fallback
                    const titleEl = document.querySelector('.quiz-view--container--Mgl-c .ud-heading-xxl') ||
                                    document.querySelector('[data-purpose="item-title"]');
                    const title = titleEl ? titleEl.textContent.trim() : 'Quiz';
                    const quizText = extractQuizText();
                    showNotification('Saving quiz description: ' + title, 'info');
                    await downloadTextViaBackground(quizText, title + '.txt', courseName, sectionName);
                    showNotification('Quiz description saved: ' + title, 'success');
                    return resolve(true);
                }

                const filename = quizResult.title + '.txt';
                showNotification('Saving quiz: ' + quizResult.title, 'info');
                await downloadTextViaBackground(quizResult.content, filename, courseName, sectionName);
                showNotification('Quiz saved: ' + quizResult.title + ' (' + filename + ')', 'success');
                return resolve(true);
            }

            // ── TEXT LECTURE ──────────────────────────────────────────────────
            if (pageType === 'text') {
                const textContent = await extractTextContent();
                if (!textContent) {
                    showNotification('Text content not found', 'error');
                    return resolve(false);
                }
                const textTitle = extractVideoTitle();
                showNotification('Saving text: '+ textTitle, 'info');
                const ok = await downloadTextViaBackground(textContent, textTitle + '.txt', courseName, sectionName);
                showNotification(ok ? 'Text saved: '+ textTitle : 'Text save failed', ok ? 'success' : 'error');

                // Also grab resources for text lectures (from sidebar DOM)
                try {
                    const lectureTitle = extractVideoTitle();
                    const domRes = await extractDOMResources();
                    // Save external links as a txt file
                    await saveExternalLinksAsFile(domRes.links, lectureTitle, courseName, sectionName);
                    // Download any actual file attachments
                    for (const res of domRes.fileUrls) {
                        if (recentlyQueuedUrls.has(res.url)) continue;
                        recentlyQueuedUrls.add(res.url);
                        setTimeout(() => recentlyQueuedUrls.delete(res.url), 30000);
                        
                        safeSendMessage({
                            action: 'afo_downloadVideo',
                            url: res.url,
                            title: lectureTitle + '/' + res.title,
                            courseName: courseName,
                            sectionName: sectionName
                        });
                        console.log('Queuing resource file:', res.title);
                    }
                } catch(e) { console.warn('Resource extraction error:', e); }

                return resolve(ok);
            }

            // ── VIDEO ─────────────────────────────────────────────────────────
            // Transcript only: skip the video and its resources.
            if ((await getDownloadMode()) === 'transcript' && getCurrentItemRef()?.kind === 'lecture') {
                const title = extractVideoTitle();
                try {
                    const ok = await saveTranscript(courseId, getLectureId(), title, courseName, sectionName);
                    showNotification(ok ? 'Transcript saved: ' + title : 'No transcript for this lecture', ok ? 'success' : 'info');
                    // A lecture without captions is not a failure, so the
                    // whole-course run moves on instead of retrying.
                    return resolve(true);
                } catch (e) {
                    console.warn('Transcript download failed:', e);
                    showNotification('Transcript failed: ' + title, 'error');
                    return resolve(false);
                }
            }

            const videoUrl = await extractVideoUrl();

            if (!videoUrl) {
                // If this was detected as a video page (has <video> element), don't
                // silently fall back to downloading a .txt file — that's the bug.
                // Only try text fallback if there's genuinely no video element.
                if (pageType === 'video') {
                    console.error('Video element present but could not extract downloadable URL.');
                    showNotification('Could not extract video URL. The video may be DRM-protected.', 'error');
                    return resolve(false);
                }
                // For unknown page types, try text as a last resort
                const textContent = await extractTextContent();
                if (textContent) {
                    const textTitle = extractVideoTitle();
                    const ok = await downloadTextViaBackground(textContent, textTitle + '.txt', courseName, sectionName);
                    showNotification(ok ? 'Text saved' : 'Save failed', ok ? 'success' : 'error');
                    return resolve(ok);
                }
                showNotification('Could not extract content', 'error');
                return resolve(false);
            }

            const videoTitle = extractVideoTitle();
            const fullFilename = videoTitle + '.mp4';
            
            // Duplicate prevention
            if (recentlyQueuedUrls.has(videoUrl)) {
                console.log('Video already queued recently:', videoUrl);
                showNotification('Video already queued', 'info');
                return resolve(true);
            }
            recentlyQueuedUrls.add(videoUrl);
            setTimeout(() => recentlyQueuedUrls.delete(videoUrl), 30000);
            
            console.log('Sending video download:', { videoUrl, fullFilename, courseName, sectionName });

            // Download the video
            chrome.runtime.sendMessage({
                action: 'afo_downloadVideo',
                url: videoUrl,
                title: fullFilename,
                courseName: courseName,
                sectionName: sectionName
            }, response => {
                if (chrome.runtime.lastError) {
                    console.error('Error sending message:', chrome.runtime.lastError);
                    showNotification('Error starting download', 'error');
                    recentlyQueuedUrls.delete(videoUrl);
                    resolve(false);
                } else if (response && response.error) {
                    console.error('Download error:', response.error);
                    if (!response.error.includes('USER_CANCELED')) {
                        showNotification('Download error: '+ response.error, 'error');
                    }
                    recentlyQueuedUrls.delete(videoUrl);
                    resolve(false);
                } else if (response && response.canceled) {
                    recentlyQueuedUrls.delete(videoUrl);
                    resolve(false);
                } else {
                    showNotification('Video queued: '+ videoTitle, 'success');
                    resolve(true);
                    saveTranscript(courseId, getLectureId(), videoTitle, courseName, sectionName)
                        .then((ok) => { if (ok) showNotification('Transcript saved: ' + videoTitle, 'success'); })
                        .catch((e) => console.warn('Transcript download failed:', e));
                }
            });

            // Grab resources from both DOM and API to ensure we don't miss anything
            try {
                const videoTitle2 = extractVideoTitle();
                const currentLectureId = getLectureId();
                const currentCourseId = await getCourseId();
                const [domRes, apiRes] = await Promise.all([
                    extractDOMResources(),
                    extractAPIResources(currentCourseId, currentLectureId)
                ]);
                
                // Merge DOM and API resources, deduplicating by URL
                const mergedLinks = [];
                const mergedFiles = [];
                const seenUrls = new Set();
                
                [...domRes.links, ...apiRes.links].forEach(res => {
                    if (!seenUrls.has(res.url)) {
                        seenUrls.add(res.url);
                        mergedLinks.push(res);
                    }
                });
                
                [...domRes.fileUrls, ...apiRes.fileUrls].forEach(res => {
                    if (!seenUrls.has(res.url)) {
                        seenUrls.add(res.url);
                        mergedFiles.push(res);
                    }
                });

                if (mergedLinks.length > 0 || mergedFiles.length > 0) {
                    console.log(` Total Unique Resources Found: ${mergedFiles.length} files, ${mergedLinks.length} links`);
                    
                    // Save external links as a companion txt file
                    if (mergedLinks.length > 0) {
                        await saveExternalLinksAsFile(mergedLinks, videoTitle2, courseName, sectionName);
                    }
                    
                    // Queue any actual file attachments for download
                    mergedFiles.forEach(res => {
                        if (recentlyQueuedUrls.has(res.url)) return;
                        recentlyQueuedUrls.add(res.url);
                        setTimeout(() => recentlyQueuedUrls.delete(res.url), 30000);
                        
                        safeSendMessage({
                            action: 'afo_downloadVideo',
                            url: res.url,
                            title: videoTitle2 + '/' + res.title,
                            courseName: courseName,
                            sectionName: sectionName
                        });
                        showNotification('Resource: '+ res.title, 'info');
                    });
                }
            } catch(e) { console.warn('Resource extraction error:', e); }

        } catch (error) {
            console.error('Error in handleDownloadClick:', error);
            showNotification('Error downloading content', 'error');
            resolve(false);
        }
    });
}

let isAutoDownloading = false;
let autoDownloadCount = 0;

// Wait until a condition function returns true, with a timeout
function waitFor(conditionFn, timeoutMs = 10000, intervalMs = 500) {
    return new Promise((resolve) => {
        const start = Date.now();
        const check = () => {
            if (conditionFn()) return resolve(true);
            if (Date.now() - start >= timeoutMs) return resolve(false);
            setTimeout(check, intervalMs);
        };
        check();
    });
}

// Get the current lecture URL for change detection
function getCurrentLectureUrl() {
    return window.location.href;
}

// Find the next lecture button in the sidebar (fallback for quizzes where the main Next button is hidden)
async function getNextSidebarLectureBtn() {
    const currentLi = document.querySelector('li[aria-current="true"]');
    if (!currentLi) return null;
    
    // 1. Try next sibling in current section
    let nextLi = currentLi.nextElementSibling;
    if (nextLi) {
        return nextLi.querySelector('[data-purpose^="curriculum-item-"]');
    }
    
    // 2. Try first item in next section
    let currentSection = currentLi.closest('[data-purpose^="section-panel"]');
    if (!currentSection) return null;
    
    let nextSection = currentSection.nextElementSibling;
    while (nextSection) {
        // Check if this section is expanded
        const toggleBtn = nextSection.querySelector('.js-panel-toggler');
        const isExpanded = toggleBtn && toggleBtn.getAttribute('aria-expanded') === 'true';
        
        if (!isExpanded && toggleBtn) {
            console.log('Opening next section accordion to find next lecture...');
            simulateClick(toggleBtn);
            // Wait up to 3 seconds for React to render the list items inside the section
            await waitForDom(() => !!nextSection.querySelector('li [data-purpose^="curriculum-item-"]'), 3000, 150);
        }

        const firstItem = nextSection.querySelector('li [data-purpose^="curriculum-item-"]');
        if (firstItem) {
            return firstItem;
        }
        nextSection = nextSection.nextElementSibling;
    }
    
    return null;
}

// The course button turns into a Stop button while the course downloads.
// The text argument is kept for the existing callers but is not used.
function updateAutoButton(text, isActive) {
    const btn = document.querySelector('#afo-downloader-auto-button');
    if (!btn) return;
    btn.classList.toggle('afo-btn-stop', isActive);
    btn.querySelector('.afo-btn-icon').innerHTML = isActive ? ICONS.stop : ICONS.course;
    btn.querySelector('.ud-btn-label').textContent = isActive ? 'Stop' : 'Download whole course';
    btn.setAttribute('aria-pressed', String(isActive));
}

async function startAutoDownload() {
    if (isAutoDownloading) {
        isAutoDownloading = false;
        updateAutoButton('Auto Download', false);
        hideStatusBar();
        showNotification('Auto Download Stopped', 'info');
        return;
    }
    
    const settings = await new Promise(resolve => {
        try {
            chrome.storage.sync.get(['autoDLDelay'], (res) => {
                if (chrome.runtime.lastError) resolve({});
                else resolve(res || {});
            });
        } catch (e) {
            resolve({});
        }
    });
    const delayMs = (parseInt(settings.autoDLDelay) || 3) * 1000;
    
    isAutoDownloading = true;
    autoDownloadCount = 0;
    
    // Estimate total lectures from sidebar
    const totalLecturesEl = document.querySelectorAll('[data-purpose="curriculum-item-title"]');
    const totalLectures = totalLecturesEl.length > 0 ? totalLecturesEl.length : '?';
    autoTotalLectures = totalLecturesEl.length;

    updateAutoButton('Stop Auto Download', true);
    showNotification(`Downloading the whole course (about ${totalLectures} lectures)`, 'success');
    showStatusBar('Starting…');
    
    while (isAutoDownloading) {
        // Wait for page content to stabilise
        await new Promise(r => setTimeout(r, 2000));
        
        if (!isAutoDownloading) break;
        
        // Wait for the video element or text content to appear (up to 12s)
        const hasContent = await waitFor(() => {
            return !!document.querySelector('video') || 
                   !!document.querySelector('.text-viewer--container--TFOCA') ||
                   !!document.querySelector('[data-purpose="text-viewer"]') ||
                   !!document.querySelector('[data-purpose="curriculum-item-0-0"]');
        }, 12000);

        if (!hasContent) {
            console.warn('Timed out waiting for lecture content, trying to download anyway...');
        }

        autoDownloadCount++;
        const lecTitle = extractVideoTitle();
        showStatusBar(`Queuing lecture ${autoDownloadCount} of ${totalLectures}: ${lecTitle}`);
        showNotification(`Lecture ${autoDownloadCount} of ${totalLectures}: ${lecTitle}`, 'info');
        
        // Trigger download for current lecture (blocking until queued)
        let success = await handleDownloadClick();
        
        // Simple 1-attempt retry on failure
        if (!success && isAutoDownloading) {
            console.warn(`Lecture ${autoDownloadCount} failed. Retrying in 5s...`);
            showStatusBar(`Retrying lecture ${autoDownloadCount}...`);
            await new Promise(r => setTimeout(r, 5000));
            if (!isAutoDownloading) break;
            success = await handleDownloadClick();
            if (!success) {
                console.error(`Lecture ${autoDownloadCount} failed again. Skipping.`);
                showNotification(`Skipped lecture ${autoDownloadCount} (Extraction failed)`, 'error');
            }
        }
        
        if (!isAutoDownloading) break;
        
        // Cooldown Mode: Prevent rate limits by pausing every 25 lectures
        if (autoDownloadCount > 0 && autoDownloadCount % 25 === 0) {
            showStatusBar(`Cooldown: Waiting 60s to prevent rate limits...`);
            showNotification(`Cooldown Mode Activated (60s pause)`, 'info');
            await new Promise(r => setTimeout(r, 60000));
        }

        if (!isAutoDownloading) break;
        
        // Pause before navigating based on user settings + human jitter (0-5s random)
        const jitter = Math.random() * 5000;
        await new Promise(r => setTimeout(r, delayMs + jitter));
        
        if (!isAutoDownloading) break;
        
        // Check if there is a next lecture and it is not disabled
        let nextBtn = document.querySelector('button[data-purpose="go-to-next"], div[data-purpose="go-to-next"]');
        
        // Also check if Udemy is showing the "Course Completed" progress state
        const progressEl = document.querySelector('[data-purpose="progress-popover-text"]');
        const isCompletedByProgress = progressEl && (progressEl.textContent.includes('100%') || 
            (progressEl.textContent.match(/(\d+) of \1 complete/)));

        let isDisabled = nextBtn && (
            nextBtn.disabled || 
            nextBtn.getAttribute('aria-disabled') === 'true' || 
            nextBtn.classList.contains('disabled') ||
            nextBtn.parentElement.classList.contains('disabled')
        );

        if (!nextBtn || isDisabled || isCompletedByProgress) {
            // Fallback: Try to find the next lecture in the sidebar (crucial for quizzes where go-to-next is hidden)
            const sidebarNextBtn = await getNextSidebarLectureBtn();
            
            if (sidebarNextBtn && !isCompletedByProgress) {
                console.log('No go-to-next button found (likely in quiz). Falling back to sidebar navigation.');
                nextBtn = sidebarNextBtn;
                isDisabled = false;
            } else {
                isAutoDownloading = false;
                updateAutoButton('Auto Download', false);
                hideStatusBar();
                showNotification('All ' + autoDownloadCount + ' lectures queued! Course Completed.', 'success');
                break;
            }
        }
        
        // Record current URL to detect successful navigation
        const urlBefore = getCurrentLectureUrl();
        
        showNotification('Going to next lecture...', 'info');
        simulateClick(nextBtn);
        
        // Wait for URL to change (Udemy SPA navigation) — up to 10s
        const navigated = await waitFor(() => getCurrentLectureUrl() !== urlBefore, 10000);
        
        if (!navigated) {
            // URL didn't change — we may already be on the last lecture
            console.warn('URL did not change after clicking Next. Stopping auto-download.');
            isAutoDownloading = false;
            updateAutoButton('Auto Download', false);
            hideStatusBar();
            showNotification('Auto Download finished (' + autoDownloadCount + ' lectures).', 'success');
            break;
        }
    }
    
    // Ensure button and status bar are reset if loop exits for any other reason
    if (!isAutoDownloading) {
        updateAutoButton('Auto Download', false);
        hideStatusBar();
    }
}



// Add the dock (panel with the two download buttons) to the page.
// The user can drag it by its header and minimize it to a round button.
// Both the position and the minimized state are kept in localStorage.
function addDownloadButton() {
    if (document.querySelector('#afo-downloader-floating-widget')) return;

    const dock = document.createElement('div');
    dock.id = 'afo-downloader-floating-widget';
    dock.setAttribute('role', 'region');
    dock.setAttribute('aria-label', 'Udemy All For One');
    dock.innerHTML = `
        <div class="afo-head">
            <span class="afo-mark"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.download}</svg></span>
            <span class="afo-title">All For One</span>
            <button type="button" class="afo-icon-btn afo-minimize" aria-label="Minimize" title="Minimize">
                <svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.minimize}</svg>
            </button>
        </div>
        <div class="afo-body">
            <div class="afo-status" aria-live="polite">
                <div class="afo-status-row">
                    <span class="afo-dot" aria-hidden="true"></span>
                    <span class="afo-status-text">Ready on this lecture</span>
                    <span class="afo-count"></span>
                </div>
                <div class="afo-progress"><div class="afo-progress-fill"></div></div>
            </div>
            <div class="afo-queue" hidden>
                <span class="afo-queue-text" aria-live="polite"></span>
                <button type="button" class="afo-mini afo-queue-pause">Pause</button>
                <button type="button" class="afo-mini afo-mini-danger afo-queue-stop">Stop</button>
            </div>
            <div class="afo-seg" role="radiogroup" aria-label="What to save">
                <button type="button" role="radio" data-mode="both" aria-checked="true">Video + text</button>
                <button type="button" role="radio" data-mode="transcript" aria-checked="false">Text only</button>
                <button type="button" role="radio" data-mode="video" aria-checked="false">Video</button>
            </div>
            <button type="button" id="afo-downloader-header-button" class="afo-btn afo-btn-primary">
                <span class="afo-spinner" aria-hidden="true"></span>
                <svg class="afo-btn-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS.download}</svg>
                <span class="ud-btn-label">Download this lecture</span>
            </button>
            <button type="button" id="afo-downloader-auto-button" class="afo-btn afo-btn-secondary" aria-pressed="false">
                <svg class="afo-btn-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS.course}</svg>
                <span class="ud-btn-label">Download whole course</span>
            </button>
            <button type="button" id="afo-quizzes-button" class="afo-btn afo-btn-secondary">
                <span class="afo-spinner" aria-hidden="true"></span>
                <svg class="afo-btn-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS.quiz}</svg>
                <span class="ud-btn-label">Save all quizzes</span>
            </button>
            <p class="afo-hint">Saved to <code>Downloads/Udemy/&lt;course&gt;/Section NN - &lt;name&gt;</code></p>
        </div>
        <button type="button" class="afo-fab" aria-label="Open All For One" title="Open All For One">
            <svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.download}</svg>
        </button>
    `;

    dock.querySelector('#afo-downloader-header-button').addEventListener('click', (e) => {
        e.preventDefault();
        handleDownloadClick();
    });
    dock.querySelectorAll('.afo-seg button').forEach((b) => {
        b.addEventListener('click', () => {
            try { chrome.storage.sync.set({ downloadMode: b.dataset.mode }); } catch (e) { /* extension reloaded */ }
            applyDownloadMode(b.dataset.mode);
        });
    });
    getDownloadMode().then(applyDownloadMode);

    // Queue controls. Stop asks for a second click within 3 seconds.
    dock.querySelector('.afo-queue-pause').addEventListener('click', () => {
        safeSendMessage({ action: afoQueuePaused ? 'afo_queueResume' : 'afo_queuePause' });
    });
    const stopBtn = dock.querySelector('.afo-queue-stop');
    let stopTimer = null;
    stopBtn.addEventListener('click', () => {
        if (!stopBtn.classList.contains('afo-confirm')) {
            stopBtn.classList.add('afo-confirm');
            stopBtn.textContent = 'Clear all?';
            stopTimer = setTimeout(() => { stopBtn.classList.remove('afo-confirm'); stopBtn.textContent = 'Stop'; }, 3000);
            return;
        }
        clearTimeout(stopTimer);
        stopBtn.classList.remove('afo-confirm');
        stopBtn.textContent = 'Stop';
        stopEverything();
    });
    refreshQueue();

    dock.querySelector('#afo-quizzes-button').addEventListener('click', (e) => {
        e.preventDefault();
        saveAllQuizzes();
    });
    dock.querySelector('#afo-downloader-auto-button').addEventListener('click', (e) => {
        e.preventDefault();
        startAutoDownload();
    });

    const setCollapsed = (collapsed) => {
        dock.classList.toggle('afo-collapsed', collapsed);
        localStorage.setItem('afoDockCollapsed', collapsed ? '1' : '0');
    };
    dock.querySelector('.afo-minimize').addEventListener('click', () => setCollapsed(true));
    dock.querySelector('.afo-fab').addEventListener('click', () => {
        setCollapsed(false);
        if (dock.style.left) placeAt(parseFloat(dock.style.left), parseFloat(dock.style.top));
    });
    if (localStorage.getItem('afoDockCollapsed') === '1') dock.classList.add('afo-collapsed');

    // Restore the saved position, kept inside the visible window.
    const placeAt = (x, y) => {
        const maxX = window.innerWidth - dock.offsetWidth - 8;
        const maxY = window.innerHeight - dock.offsetHeight - 8;
        dock.style.left = Math.max(8, Math.min(x, maxX)) + 'px';
        dock.style.top = Math.max(8, Math.min(y, maxY)) + 'px';
        dock.style.right = 'auto';
        dock.style.bottom = 'auto';
    };

    // Drag by the header. A click on a header button does not start a drag.
    const head = dock.querySelector('.afo-head');
    head.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || e.target.closest('button')) return;
        const rect = dock.getBoundingClientRect();
        const dx = e.clientX - rect.left;
        const dy = e.clientY - rect.top;
        head.setPointerCapture(e.pointerId);
        const onMove = (ev) => placeAt(ev.clientX - dx, ev.clientY - dy);
        const onUp = () => {
            head.removeEventListener('pointermove', onMove);
            head.removeEventListener('pointerup', onUp);
            const r = dock.getBoundingClientRect();
            localStorage.setItem('afoDockPos', JSON.stringify({ x: r.left, y: r.top }));
        };
        head.addEventListener('pointermove', onMove);
        head.addEventListener('pointerup', onUp);
    });

    document.body.appendChild(dock);

    try {
        const saved = JSON.parse(localStorage.getItem('afoDockPos') || 'null');
        if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) placeAt(saved.x, saved.y);
    } catch (e) { /* ignore a broken saved value */ }

    // Udemy can rebuild the page while the course downloads. Show the
    // running state again on the new dock.
    if (isAutoDownloading) {
        updateAutoButton('', true);
        showStatusBar(`Lecture ${autoDownloadCount}`);
    }

    console.log('All For One dock added');
}

// Create debounced version of addDownloadButton
const debouncedAddButton = debounce(addDownloadButton, 500);

// Monitor DOM changes to re-add button if page updates
function observePageChanges() {
    console.log('Setting up DOM observer');
    
    // Create single observer for DOM changes
    const observer = new MutationObserver((mutations) => {
        // Check for the floating widget
        const widget = document.querySelector('#afo-downloader-floating-widget');
        
        // If no widget exists and we're on a lecture page, re-add buttons
        if (!widget && isUdemyLecturePage()) {
            console.log('Download widget not found after DOM change, re-adding');
            debouncedAddButton();
        }
    });
    
    // Start monitoring
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
    
    console.log('DOM observer started');
}

// Main function
function init() {
    console.log('Udemy Downloader Extension initialized');
    
    // Check if current page is a Udemy lecture page
    if (isUdemyLecturePage()) {
        console.log('Udemy lecture page detected');
        
        // Add download button
        addDownloadButton();
        
        // Multiple attempts to ensure elements are loaded
        setTimeout(addDownloadButton, 1000);
        setTimeout(addDownloadButton, 2000);
        setTimeout(addDownloadButton, 3000);
        
        // Add observer for DOM changes
        observePageChanges();
    } else {
        console.log('Not a Udemy lecture page, skipping button addition');
    }
}

// Execute main function when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
