# Stepwise · Show it once

The webpage has a sandbox. Click Start recording, choose a task and reviewer, and move the task to review. Edit, reorder or remove steps before exporting Markdown or JSON.

For real pages, download the source, unpack the folder and open chrome://extensions in desktop Chrome 116+. Enable Developer mode, choose Load unpacked and select the folder containing manifest.json. Click the toolbar icon on a permitted HTTPS page and **Start recording** in the side panel. Stop with the page badge or panel. After navigation, reauthorize using the toolbar icon and start again to append to your guide.

The extension requests activeTab, scripting, storage and sidePanel. There is no persistent host grant. Recording is opt-in for the active document only. It records control labels on supported clicks and select changes. It skips forms, editable regions and data-private containers. No screenshots, typed values, keystrokes or page URLs. Sensitive text can still appear on buttons. Use only with permission, review before sharing and clear local extension storage with New guide. Full page loads stop capture. Embedded frames, browser-internal pages, custom canvas controls and desktop apps are outside scope.

## Preview

![Product screenshot](preview.png)

To run the smoke test on Linux, install Chromium and Python Playwright. Start `python3 -m http.server 8792 --bind 127.0.0.1` in this directory and run `python3 test_guide.py` from a second terminal. It checks the editor and capture handler with a mock port. Test real toolbar grants and the side panel separately in Chrome.
