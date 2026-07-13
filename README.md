# OmniTranslate - Next-Gen Translation Studio

A premium, interactive, client-side Language Translation web application built using HTML, modern Vanilla CSS (with glassmorphism and animated effects), and Vanilla Javascript.

## Key Features

- 🌐 **Multi-API Translators**:
  - **Google Translate API (Free)**: Works out-of-the-box client-side without registration or keys.
  - **MyMemory API**: Reliable translation utility backup.
  - **LibreTranslate**: Fully configurable options to use any public or self-hosted LibreTranslate instances.
- ⚙️ **Language Auto-Detection**: Auto-detects source languages during inputs and labels the output clearly.
- 🎤 **Voice Input (Speech-to-Text)**: Click the microphone icon to dictate source text in real time (using browser Web Speech Recognition).
- 🔊 **Text-to-Speech Playback**: Click the speaker icon to hear translations spoken aloud in native accents (using browser Web Speech Synthesis).
- ⭐ **Starred & Saved Panel**: Star important translations to add them to your persistent "Saved" drawer shelf.
- 📜 **Interactive History**: View recent translations in the "History" panel. Clicking on any card automatically reloads its languages and text back into the studio workspace.
- 🌓 **Dynamic Theme System**: Toggle between dark space theme and soft light theme. Saves preferences to browser storage.
- 📱 **Fully Responsive Glassmorphic UI**: Adaptable grids designed to work on desktops, tablets, and phones.

---

## Getting Started / How to Run

No complex setups, package installs, or build compilations are needed. You can host and run the application using the local Python server:

1. Open a terminal/command prompt in this folder.
2. Run the server script:
   ```bash
   python server.py
   ```
3. The server will start and automatically open the application in your default web browser at `http://localhost:8000`.

*Alternatively, you can open the `index.html` file directly in any web browser by double-clicking it, though Speech Recognition functions are more reliable when served over HTTP (`localhost`).*

---

## Directory Structure

```
c:\Users\Dell\Desktop\Language Translation Tool\
├── index.html         # Workspace UI structure & component layouts
├── style.css          # Color themes, glassmorphism, responsive grids, and animations
├── app.js             # API request wrappers, storage logic, and speech handlers
├── server.py          # Python dev server runner
└── README.md          # User manual & project specs (this file)
```
