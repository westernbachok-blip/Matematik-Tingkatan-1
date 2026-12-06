# Matematik Tingkatan 1 (KSSM) — Local & Hosting Guide

## 1. Run Locally (Development)

**Prerequisites:** Node.js 20+ (Node 22 recommended) and a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` from `.env.example`:**
   - macOS / Linux:
     ```bash
     cp .env.example .env
     ```
   - Windows (PowerShell):
     ```powershell
     Copy-Item .env.example .env
     ```
   Open `.env` and set your API key:
   ```env
   GEMINI_API_KEY="your_actual_gemini_api_key"
   ```
   *(Optional: if your API key uses a different model ID, set `GEMINI_MODEL` / `GEMINI_LIVE_MODEL` in `.env`.)*

3. **Start the local server:**
   ```bash
   npm run dev
   ```
   Open **http://localhost:3000** in your browser.

---

## 2. Run Locally (Production Build)

```bash
npm run build:all
npx tsx server.ts --prod
```
Or, using the compiled `server.js`:
```bash
NODE_ENV=production node server.js
```

---

## 3. Deploy to cPanel (Setup Node.js App)

1. Build locally first:
   ```bash
   npm install
   npm run build:all
   ```
2. Upload `dist/`, `server.js`, `app.cjs`, and `package.json` to a folder outside `public_html` (e.g. `/home/username/matematik-app`).
3. In **cPanel → Setup Node.js App → Create Application**:
   - **Node.js version**: 20.x or 22.x
   - **Application mode**: `Production`
   - **Application root**: `matematik-app`
   - **Application startup file**: `app.cjs`
   - **Environment variables**: `GEMINI_API_KEY` and `NODE_ENV=production`
4. Click **Run NPM Install**, then **Restart**.
5. Ensure **HTTPS (AutoSSL)** is enabled so browser microphone access works.
