<p align="center">
  <img src="images/icon128.png" width="96" height="96" alt="Udemy All For One logo">
</p>

<h1 align="center">Udemy All For One</h1>

<p align="center">
  Save the lectures, transcripts, quizzes and resources of Udemy courses that you bought, for offline study.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.2.0-14B8A6" alt="Version 1.2.0">
  <img src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white" alt="Chrome Manifest V3">
  <img src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/dependencies-none-0F172A" alt="No dependencies">
  <img src="https://img.shields.io/badge/license-MIT-22C55E" alt="MIT License">
  <img src="https://img.shields.io/badge/use-personal%20only-F43F5E" alt="Personal use only">
</p>

> [!IMPORTANT]
> **Personal use only.** Use this extension only for courses that you bought, with your own Udemy account, for your own offline study. Do not share, upload, sell or publish the files that you save. Do not use it for courses that you do not own. Read [Personal use only](#personal-use-only) before you install it.

<p align="center">
  <img src="docs/panel.png" width="300" alt="The All For One panel on a Udemy lecture page, downloading a course">
  &nbsp;&nbsp;
  <img src="docs/popup.png" width="300" alt="The extension popup with settings, queue and statistics">
</p>

## Contents

- [What it does](#what-it-does)
- [Use cases](#use-cases)
- [Install](#install)
- [How to use](#how-to-use)
- [Privacy and safety](#privacy-and-safety)
- [Limits](#limits)
- [Personal use only](#personal-use-only)
- [Built with](#built-with)
- [Credits](#credits)
- [License](#license)

## What it does

The extension adds a small panel to every Udemy lecture page. From that panel you can save:

| Content | File | Notes |
|---|---|---|
| Video lectures | `.mp4` | In the quality that you choose, from 360p to the highest that Udemy offers. |
| Transcripts | `.vtt` and `.txt` | The `.vtt` file is a subtitle file for video players. The `.txt` file is plain text to read or search. |
| Quizzes and practice tests | `.html` | An interactive page with every question, the correct answers and the explanations. |
| Text lectures | `.txt` | The text of article lectures. |
| Resources | original file | Lecture attachments, such as PDF and ZIP files. Links go into a `.txt` file. |

What makes it different:

- One click saves one lecture. One more button saves the whole course.
- Files go into one folder for each course section, in the same order as on Udemy.
- Quizzes are read from Udemy directly. You do not have to start or finish the quiz, and the newest version of each practice test is used.
- You can save transcripts only, without the videos.
- The download queue shows its progress. You can pause it, resume it, or stop it.
- The extension sends no data to anyone except Udemy. It has no account, no server, no analytics and no ads. See [Privacy and safety](#privacy-and-safety).
- It uses no libraries and no build step. The source is five small files that you can read.

## Use cases

- You travel or have a slow connection, and you want to watch your courses offline.
- You want to search the transcript of a course, or read it instead of watching.
- You prepare for a certification exam and want to practice the course quizzes again, with answers and explanations.
- You keep personal notes and want the lecture text next to them.
- You want a personal backup of a course that you bought, in case it is removed from Udemy.

## Install

The extension is not in the Chrome Web Store. You install it from this folder.

1. Download this repository. On GitHub, click **Code**, then **Download ZIP**.
2. Unzip the file to a folder that you will keep. Chrome loads the extension from that folder.
3. In Chrome, open `chrome://extensions`.
4. Turn on **Developer mode** in the top-right corner.
5. Click **Load unpacked**.
6. Select the folder that contains `manifest.json`.
7. Click the puzzle icon in the toolbar, then pin **Udemy All For One**.

The extension also works in other Chromium browsers, such as Edge, Brave and Opera. In Edge, open `edge://extensions` instead.

To update the extension, replace the files in the folder. Then click the reload icon on the extension card in `chrome://extensions`, and reload your Udemy tab.

> [!TIP]
> If Chrome asks where to save each file, every lecture opens a dialog. To prevent this, open `chrome://settings/downloads` and turn off **Ask where to save each file before downloading**.

## How to use

### Save one lecture

1. Sign in to Udemy and open a course that you bought.
2. Open a lecture. The **All For One** panel appears on the page.
3. Click **Download this lecture**.

The file goes into your Downloads folder, in this structure:

```
Downloads/
└── Udemy/
    └── <course name>/
        ├── Section 01 - Getting Started/
        │   ├── 1. Welcome.mp4
        │   ├── 1. Welcome.en_US.vtt
        │   ├── 1. Welcome - transcript.txt
        │   └── Quiz 1 - Let's Start.html
        └── Section 02 - <section name>/
            └── ...
```

If a video player finds a `.vtt` file with the same name as the video, it can load the subtitles. VLC does this automatically.

### Save the whole course

1. Open the first lecture of the course.
2. Click **Download whole course**.

The extension opens each lecture in turn and adds it to the download queue. The panel shows the lecture number and a progress bar. After every 25 lectures, it waits 60 seconds to avoid putting too much load on Udemy. To end the run, click **Stop** on the same button.

### Choose what to save

Use the switch in the panel or in the popup:

- **Video + text**: the video and its transcript.
- **Text only**: the transcript only. The main button changes to **Save transcript**.
- **Video**: the video only.

The panel and the popup use the same setting. Choose the transcript language in the popup. If that language is not available, the extension uses English, then any other language.

### Save quizzes and practice tests

- To save one quiz, open the quiz and click **Download this lecture**.
- To save every quiz and practice test of the course, click **Save all quizzes**. You do not have to open them.

Open the `.html` file in your browser. Select an answer and click **Check answer**, or click **Reveal all answers**.

### Pause or stop the downloads

Videos download one at a time. While files wait, the panel and the popup show a line such as `12 in queue`.

- Click **Pause** to hold the queue. The file that is downloading finishes, and the next one waits. Click **Resume** to continue.
- Click **Stop**, then click **Clear all?** within 3 seconds. This cancels the current file, empties the queue, and ends a whole-course run.

If you close the browser, the queue is kept. If you open Chrome again and the queue is not paused, the downloads continue.

### Move or hide the panel

- To move the panel, drag its header.
- To make it small, click the minus button. Click the round button to open it again.

The extension remembers both choices.

### Settings

Open the popup from the toolbar icon.

| Setting | What it does |
|---|---|
| Video quality | The quality to download: Highest, a fixed height (2160p to 360p), or Lowest. |
| Pause between lectures | Seconds to wait between lectures in a whole-course run. A small random delay is added. |
| What to save | Video + text, Text only, or Video. |
| Transcript language | The preferred language of the transcript. |

The popup also shows how many files you saved, their total size, and how many failed.

## Privacy and safety

The extension talks only to Udemy. It does not collect, send or sell any data.

### What the extension can access

These are all the permissions in [`manifest.json`](manifest.json):

| Permission | Why it is needed |
|---|---|
| `downloads` | To save files into your Downloads folder. |
| `storage` | To keep your settings, the download queue and the download counters. |
| `activeTab` | To read the address of the current tab. The popup uses it to show whether the tab is a lecture. |
| `https://www.udemy.com/*` | To read course, lecture, quiz and caption data from the Udemy API with your own session. |
| `https://*.udemycdn.com/*` | To download the video, subtitle and resource files from Udemy's file servers. |

The extension cannot read other websites, your browsing history, your passwords or your other tabs.

### What it does not do

- It sends no data to any server except `udemy.com` and `udemycdn.com`.
- It has no analytics, no tracking, no ads and no affiliate links.
- It does not open tabs or windows by itself.
- It does not load code from the internet. All code is in this folder.
- It does not read or store your Udemy password or your payment details.
- It does not remove or break DRM (copy protection). See [Limits](#limits).

### What it stores, and where

| Data | Where | Who can see it |
|---|---|---|
| Settings: quality, delay, mode, language | `chrome.storage.sync` | You. If Chrome sync is on, Chrome copies these four settings to your other computers through your Google account. |
| Download queue, pause state, counters | `chrome.storage.local` | Only this browser. |
| Panel position, panel minimized | `localStorage` of `udemy.com` | Only this browser. |
| Saved files | Your Downloads folder | Only you. |

To remove all of it, remove the extension in `chrome://extensions`. Your saved files stay in your Downloads folder.

### Check it yourself

You do not have to trust this README. You can check the code yourself.

1. List every web address in the code. Run this command in the extension folder:

   ```bash
   grep -rhoE "https?://[a-zA-Z0-9.*-]+" --include=*.js --include=*.html --include=*.json . | sort | uniq -c
   ```

   The result contains only `https://www.udemy.com` and `https://*.udemycdn.com`.

2. List every network call in the code:

   ```bash
   grep -nE "fetch\(|XMLHttpRequest|sendBeacon|WebSocket|tabs\.create|window\.open" *.js
   ```

   Each `fetch` call goes to the Udemy API, or to a Udemy subtitle file. There is no `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `tabs.create` or `window.open`.

3. Watch the traffic while you use the extension:
   1. Open `chrome://extensions`.
   2. On the extension card, click **service worker** to open its DevTools.
   3. Open the **Network** tab.
   4. Download a lecture.
   5. Look at the **Domain** column. It shows only Udemy addresses.

## Limits

- The extension saves only what Udemy itself serves to your account. Some courses protect their videos with DRM (encrypted streams). The extension does not break DRM, so it cannot save those videos. It shows the message "The video may be DRM-protected".
- You must be enrolled in the course and signed in to Udemy.
- Udemy can change its website or its API at any time. A change can stop some features from working until the extension is updated.
- Quiz files contain only questions that Udemy shows to students. Some lectures have no transcript.
- Assignments and coding exercises are not saved.

## Personal use only

This extension is for personal, private and non-commercial use.

- Use it only for courses that you bought, with your own Udemy account.
- Keep the files for yourself. Do not share, upload, sell, stream or publish them. This includes videos, transcripts and quiz questions.
- The instructors own their courses. Saving a course for offline study does not give you any right to distribute it.
- The [Udemy Terms of Use](https://www.udemy.com/terms/) can limit downloading. You are responsible for how you use this extension and for following those terms and the laws of your country.
- The authors of this extension accept no liability for misuse.

This project is not affiliated with, endorsed by or sponsored by Udemy, Inc. "Udemy" is a trademark of Udemy, Inc., used here only to describe what the extension works with.

## Built with

| Part | Technology |
|---|---|
| Extension platform | Chrome Extensions, Manifest V3 |
| Code | Vanilla JavaScript, with no libraries and no build step |
| User interface | HTML and CSS, in a dark navy and teal theme |
| Data source | The Udemy web API, called with the user's own session |
| Downloads | The `chrome.downloads` API |
| Storage | `chrome.storage.sync`, `chrome.storage.local` and `localStorage` |

Project files:

| File | Purpose |
|---|---|
| `manifest.json` | Extension name, version and permissions. |
| `background.js` | The download queue: start, pause, resume, stop and counters. |
| `content.js` | The panel on the lecture page, and reading from the Udemy API. |
| `popup.html`, `popup.js` | The toolbar popup: status, queue, settings and statistics. |
| `images/` | Extension icons. |
| `docs/` | Screenshots for this README. |

## Credits

This extension combines and changes code from these projects:

- **Udemy One-Click Course Downloader** v1.1.3 by Ashrafee: the base for video, text and resource downloads, and for the whole-course run.
- **[udemy-quiz-exporter](https://github.com/eminkrky/udemy-quiz-exporter)** by eminkrky: the quiz export and the interactive quiz page. Used under the MIT License. See [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

Changes in this version:

- A new interface.
- Section folders.
- Transcripts.
- Quiz export through the Udemy API.
- Pause and stop for the download queue.
- Correct download statistics.
- No affiliate links and no third-party proxy code. The base project had both.

## License

This project is released under the [MIT License](LICENSE).

The MIT License covers the code and the changes written for this project. Code that comes from the projects in [Credits](#credits) keeps the license that its authors chose. The quiz export code from udemy-quiz-exporter is also under the MIT License, see [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

The license applies to the source code only. It gives no rights to any Udemy course content. See [Personal use only](#personal-use-only).
