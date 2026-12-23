// Global variables
let lastSelectedPath = '';
let isProcessingQueue = false;
let currentDownloadId = null;
let totalDownloaded = 0;
let totalErrors = 0;
let queueUpdatePromise = Promise.resolve();

// Cross-browser support
const browserApi = typeof browser !== 'undefined' ? browser : chrome;

// Storage queue helpers
async function getQueue() {
    return new Promise(resolve => {
        chrome.storage.local.get(['downloadQueue'], (result) => {
            resolve(result.downloadQueue || []);
        });
    });
}

async function setQueue(queue) {
    return new Promise(resolve => {
        chrome.storage.local.set({ downloadQueue: queue }, resolve);
    });
}

function addToQueue(item) {
    queueUpdatePromise = queueUpdatePromise.then(async () => {
        const queue = await getQueue();
        queue.push(item);
        await setQueue(queue);
        processDownloadQueue(); // Start processing if not already
    });
    return queueUpdatePromise;
}

// Queue pause flag, kept in storage so the popup and the page can show it.
async function isQueuePaused() {
    return new Promise(resolve => {
        chrome.storage.local.get(['queuePaused'], (r) => resolve(!!r.queuePaused));
    });
}

// Log when background script starts
console.log('Background script loaded - Udemy One Click Course Downloader v1.1.1');
processDownloadQueue(); // Resume any pending downloads on wake up

// Clean folder name for safe path
function sanitizeFolderName(name) {
    if (!name) return 'Unknown';
    let clean = name.replace(/[<>:"/\\|?*]/g, '_').trim();
    return clean.length > 50 ? clean.substring(0, 50).trim() : clean;
}

// Clean filename for safe download (single filename)
function sanitizeFileName(name) {
    if (!name) return 'video';
    
    // Extract extension - handle all common resource types
    const extensionMatch = name.match(/\.(mp4|txt|html?|vtt|srt|md|json|pdf|zip|rar|docx?|xlsx?|pptx?|mp3|png|jpe?g|gif|svg|csv)$/i);
    const extension = extensionMatch ? extensionMatch[0] : '.mp4';
    
    // Remove extension temporarily
    let baseName = name.replace(/\.(mp4|txt|html?|vtt|srt|md|json|pdf|zip|rar|docx?|xlsx?|pptx?|mp3|png|jpe?g|gif|svg|csv)$/i, '');
    
    // Replace invalid characters with space or underscore
    let cleanName = baseName
        .replace(/[<>:"/\\|?*]/g, '_')  // Replace completely invalid chars with _
        .replace(/\s+/g, ' ')           // Normalize spaces
        .trim();

    // Limit length to 100 characters (leaving room for folder and extension)
    if (cleanName.length > 80) {
        cleanName = cleanName.substring(0, 100).trim();
    }

    // Remove leading/trailing dots and spaces
    cleanName = cleanName.replace(/^[\s.]+|[\s.]+$/g, '');
    
    // Ensure we have a valid name
    if (!cleanName) {
        cleanName = 'video';
    }

    // Add extension
    return cleanName + extension;
}

// Clean full path containing slashes
function sanitizeFilePath(path) {
    if (!path) return 'Udemy/Udemy_Video.mp4';
    
    const parts = path.split('/');
    const sanitizedParts = parts.map((part, index) => {
        if (index === parts.length - 1) {
            return sanitizeFileName(part); // Last part is filename
        }
        return sanitizeFolderName(part);   // Other parts are folders
    });
    
    return sanitizedParts.join('/');
}


// Wait for specified duration
function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Update statistics: add one finished file of fileSize bytes, or only an
// error when failed is true. The popup reads these values from storage.
async function updateStats(fileSize, failed = false) {
    try {
        const stats = await new Promise(resolve => {
            chrome.storage.local.get(['downloadCount', 'downloadSize', 'errorCount'], resolve);
        });

        const newStats = {
            downloadCount: (stats.downloadCount || 0) + (failed ? 0 : 1),
            downloadSize: (stats.downloadSize || 0) + (fileSize || 0),
            errorCount: (stats.errorCount || 0) + (failed ? 1 : 0)
        };
        
        await new Promise(resolve => {
            chrome.storage.local.set(newStats, resolve);
        });

        console.log('Download Statistics:');
        console.log(`- Files Downloaded: ${newStats.downloadCount}`);
        console.log(`- Total Size: ${(newStats.downloadSize / (1024 * 1024)).toFixed(2)} MB`);
        console.log(`- Total Errors: ${newStats.errorCount}`);
    } catch (error) {
        console.error('Error updating statistics:', error);
    }
}

// Show progress percentage
function showProgress(current, total) {
    const percentage = Math.round((current / total) * 100);
    const progressBar = '█'.repeat(Math.floor(percentage / 5)) + '░'.repeat(20 - Math.floor(percentage / 5));
    console.log(`\nProgress: ${progressBar} ${percentage}%`);
    console.log(`Downloaded ${current} of ${total} files`);
    if (totalErrors > 0) {
        console.log(`Errors: ${totalErrors}`);
    }
}

// Function to convert HLS URL to MP4 URL
async function getMP4Url(url) {
    if (url.includes('hls-c.udemycdn.com')) {
        // Extract MP4 URL from HLS URL
        const baseUrl = url.split('/hls-c.udemycdn.com/')[0];
        const videoId = url.split('/video-')[1]?.split('/')[0];
        if (videoId) {
            return `${baseUrl}/mp4-c.udemycdn.com/video-${videoId}/1080.mp4`;
        }
    }
    return url;
}

// Basic download function
async function downloadFile(url, filename, retryCount = 0) {
    const maxRetries = 3;
    const retryDelay = 3000;

    return new Promise(async (resolve, reject) => {
        try {
            // Convert HLS URL to direct MP4 URL if needed
            const actualUrl = await getMP4Url(url);

            // Clean the filename
            const cleanedFilename = sanitizeFilePath(filename);
            console.log('Starting download for:', cleanedFilename);
            console.log('Original filename:', filename);
            console.log('URL:', actualUrl);

            // Configure download options
            const downloadOptions = {
                url: actualUrl,
                filename: cleanedFilename,
                conflictAction: 'uniquify',
                saveAs: false  // Don't show save dialog, use the filename directly
            };

            console.log('Starting chrome download with options:', downloadOptions);
            console.log('Tip: If download is canceled, check Chrome download settings or disable "Ask where to save each file"');

            chrome.downloads.download(downloadOptions, (downloadId) => {
                currentDownloadId = downloadId;
                if (chrome.runtime.lastError) {
                    console.error('Download error:', chrome.runtime.lastError);
                    reject(chrome.runtime.lastError);
                    return;
                }

                if (downloadId === undefined) {
                    console.error('Download failed - invalid download ID');
                    reject(new Error('Invalid download ID'));
                    return;
                }

                chrome.downloads.onChanged.addListener(function onChanged(delta) {
                    if (delta.id === downloadId) {
                        if (delta.state && delta.state.current === 'complete') {
                            chrome.downloads.onChanged.removeListener(onChanged);
                            console.log('Successfully downloaded:', cleanedFilename);
                            // Read the real file size for the popup statistics.
                            chrome.downloads.search({ id: downloadId }, (items) => {
                                const size = (items && items[0] && items[0].fileSize) || 0;
                                resolve({ size });
                            });
                        } else if (delta.error) {
                            chrome.downloads.onChanged.removeListener(onChanged);
                            
                            // Extract error message properly
                            let errorMessage = 'Unknown error';
                            if (typeof delta.error === 'object' && delta.error !== null) {
                                errorMessage = delta.error.current || JSON.stringify(delta.error);
                            } else if (typeof delta.error === 'string') {
                                errorMessage = delta.error;
                            }
                            
                            // Check if error is user cancellation
                            if (errorMessage === 'USER_CANCELED') {
                                console.log('ℹ️ Download was canceled by the user');
                                resolve({ canceled: true });
                            } else {
                                console.error('Download error:', errorMessage);
                                reject(new Error(`Download failed: ${errorMessage}`));
                            }
                        }
                    }
                });
            });

        } catch (error) {
            console.error('Error in download process:', error);
            if (retryCount < maxRetries) {
                console.log(`Retrying download (${retryCount + 1}/${maxRetries})...`);
                await new Promise(r => setTimeout(r, retryDelay));
                // Wait for the retry to complete and resolve/reject the current promise
                try {
                    const result = await downloadFile(url, filename, retryCount + 1);
                    resolve(result);
                } catch (e) {
                    reject(e);
                }
                return;
            }
            reject(error);
        }
    });
}

// Process download queue
async function processDownloadQueue() {
    if (isProcessingQueue) return;
    if (await isQueuePaused()) return;
    isProcessingQueue = true;

    let queue = await getQueue();
    if (queue.length === 0) {
        isProcessingQueue = false;
        return;
    }

    totalDownloaded = 0;
    totalErrors = 0;
    
    console.log(`\n Starting persistent download queue. Items: ${queue.length}`);

    while (queue.length > 0) {
        // Pause: the file that is running finishes, the next one waits.
        if (await isQueuePaused()) {
            console.log('Queue paused with', queue.length, 'items left');
            break;
        }
        const item = queue[0];
        
        try {
            console.log(`\n Downloading from queue: ${item.filename}`);
            const result = await downloadFile(item.url, item.filename);
            if (result && result.canceled) {
                console.log('Download canceled in Chrome, skipping');
                continue; // the finally block still removes the item
            }
            console.log(`Successfully downloaded`);
            totalDownloaded++;
            await updateStats(result && result.size);
            
            // showProgress is defined elsewhere, we can pass queue lengths
            showProgress(totalDownloaded, totalDownloaded + queue.length - 1);
            
            // Wait between downloads slightly
            if (queue.length > 1) {
                await wait(2000);
            }
        } catch (error) {
            if (error.message === 'USER_CANCELED') {
                console.log('Download canceled by user. Clearing queue.');
                queue = [];
                await setQueue(queue);
                break; // Stop download if canceled intentionally
            }
            console.error(`Error downloading:`, error.message || error);
            totalErrors++;
            await updateStats(0, true);
        } finally {
            // Get fresh queue from storage to avoid overwriting newly added items
            let currentQueue = await getQueue();
            if (currentQueue.length > 0) {
                currentQueue.shift();
                await setQueue(currentQueue);
            }
            queue = currentQueue;
        }
    }
    
    isProcessingQueue = false;

    if (totalErrors === 0 && totalDownloaded > 0) {
        console.log('\n All files downloaded successfully!');
    } else if (totalDownloaded === 0) {
        console.log('\n️ Download canceled');
    } else {
        console.log(`\n️ Download completed with ${totalErrors} errors`);
    }
}

// Message handler
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('Background: Message received:', request);

    if (request.action === 'afo_downloadVideo') {
        console.log('Background: Processing downloadVideo request');
        
        const { url, title, courseName, sectionName } = request;
        
        if (!url) {
            console.error('Background: No URL provided');
            sendResponse({ success: false, error: 'No URL provided' });
            return false;
        }

        let filename = title;
        if (courseName && sectionName) {
            const cleanCourseName = sanitizeFolderName(courseName);
            const cleanSectionName = sanitizeFolderName(sectionName);
            filename = `Udemy/${cleanCourseName}/${cleanSectionName}/${title}`;
        }

        console.log('Background: Queuing download:', { url, filename });
        
        addToQueue({ url, filename }).then(() => {
            console.log('Background: Queued successfully');
            sendResponse({ success: true });
        }).catch(error => {
            console.error('Background: Queue failed:', error);
            sendResponse({ success: false, error: error.message });
        });

        // Return true to indicate response will be sent asynchronously
        console.log('Background: Returning true for async response');
        return true;
    } else if (request.action === 'afo_queuePause') {
        chrome.storage.local.set({ queuePaused: true }, () => sendResponse({ success: true }));
        return true;
    } else if (request.action === 'afo_queueResume') {
        chrome.storage.local.set({ queuePaused: false }, () => {
            processDownloadQueue();
            sendResponse({ success: true });
        });
        return true;
    } else if (request.action === 'afo_queueClear') {
        // Empty the queue first, then cancel the running file, so the
        // queue loop finds nothing left when the cancel arrives.
        queueUpdatePromise = queueUpdatePromise.then(async () => {
            await setQueue([]);
            // stopRequestedAt tells every open lecture tab to end its whole-course run.
            await new Promise(r => chrome.storage.local.set({ queuePaused: false, stopRequestedAt: Date.now() }, r));
            if (currentDownloadId !== null) {
                chrome.downloads.cancel(currentDownloadId, () => void chrome.runtime.lastError);
            }
        });
        queueUpdatePromise.then(() => sendResponse({ success: true }));
        return true;
    } else if (request.action === 'afo_fetchText') {
        // Subtitle files live on udemycdn.com. The extension may read them
        // (host permission); the page itself may not, because of CORS.
        if (!/^https:\/\/[a-z0-9.-]+\.udemycdn\.com\//.test(request.url || '')) {
            sendResponse({ success: false, error: 'Only udemycdn.com is allowed' });
            return false;
        }
        fetch(request.url)
            .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
            .then((text) => sendResponse({ success: true, text }))
            .catch((e) => sendResponse({ success: false, error: e.message }));
        return true;
    }
});

