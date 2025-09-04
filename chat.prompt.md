# Prompt File: CodeBuffy\_Angular20.prompt

You are an expert Angular architect and frontend engineer.
Generate a **complete Angular 20 frontend project** called **Code Buffy** with the following specifications.
Output the project structure and all file contents in plain text (use `--- file: path/to/file ---` separators).

## 🎯 Goal

Build a **modern chatbot application** for developers with:

* Angular 20 (standalone components + `inject()` API)
* TailwindCSS (glassmorphism + multi-theme support: Glass, Light, Dark, High-Contrast)
* Internal chat API integration (SSE streaming + REST fallback)
* Google Cloud Speech-to-Text integration (with Web Speech API fallback)
* Voice input with **live transcript** before sending
* Streaming bot replies with **typewriter effect**
* Markdown rendering with syntax highlighting for code blocks
* Chat history persistence in IndexedDB
* Settings panel for API keys & preferences
* Developer-friendly branding as **Code Buffy**

## 🧩 Deliverables

Generate all project files, including:

* `README.md` with setup instructions, environment variables, and security notes
* `package.json`, `angular.json`, `tsconfig.json`
* Tailwind setup: `tailwind.config.cjs`, `postcss.config.cjs`, `src/styles.css`
* `src/main.ts`, `src/index.html`, global styles
* Standalone components:

  * `HeaderComponent` (branding + theme + settings)
  * `SidebarComponent` (conversations, search, import/export)
  * `ChatShellComponent` (main layout)
  * `MessageListComponent` (streaming messages, markdown rendering)
  * `MessageBubbleComponent` (glassmorphic bubbles, actions: copy/edit/delete)
  * `ComposerComponent` (text input + mic toggle + live transcript + prompt templates)
  * `SettingsPanelComponent` (API base URL, speech config, theme, toggles)
  * `ThemePreviewComponent` (theme previews)
* Services:

  * `ChatService` (SSE streaming + REST fallback)
  * `SpeechService` (Google Cloud STT proxy + Web Speech fallback)
  * `ThemeService` (theme management + persistence)
  * `StorageService` (IndexedDB wrapper for history & settings)
  * `MarkdownService` (safe markdown + syntax highlighting)
  * `HotkeysService` (keyboard shortcuts)
* Utilities: types (`Message`, `Conversation`, `StreamEvent`), helpers for streaming & formatting
* Assets: logo (SVG), favicons, sample JSON templates
* `.env.example` with placeholders: `API_BASE_URL`, `GOOGLE_PROJECT_ID`

## 🔑 Features

* **Branding**: Name + logo **Code Buffy** in header
* **Themes**: Glass (default), Light, Dark, High-Contrast with Tailwind tokens
* **Chat**: Streaming bot replies, markdown rendering, code highlighting, message actions
* **Voice**: Mic toggle → live transcript → editable → send as text
* **History**: Saved to IndexedDB with import/export JSON
* **Prompt Templates**: Developer helpers (Explain Angular error, Refactor code, Suggest optimizations)
* **Accessibility**: ARIA labels, keyboard navigation, WCAG contrast in High-Contrast mode
* **Shortcuts**: `Ctrl/Cmd+Enter` send, `/` focus composer, `Alt+T` toggle theme, `Esc` close modals
* **Error Handling**: Toast notifications, retry/backoff, graceful fallback

## 📡 API Contracts

### Chat API

* SSE endpoint: `POST /api/chat/stream` → streams `event: message` and `event: done`
* REST endpoint: `POST /api/chat` → returns full JSON reply

### Speech API

* Proxy endpoint: `POST /api/speech` (forward audio chunks to Google STT)
* Web Speech API fallback for browsers

## 📦 Output Format

Output the full Angular project in plain text. Use separators:

```
--- file: path/to/file ---
<file content>
```

Ensure:

* Code compiles in Angular 20
* Tailwind applied correctly
* Services have placeholders & comments for backend keys and proxies
* README clearly explains setup, env vars, and how to connect APIs

Now generate the **complete Angular 20 project files** for **Code Buffy** exactly as specified.
