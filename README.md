# Setu (सेतु) — Universal Emergency & Care Bridge

**Setu** (meaning *"bridge"*) is a mobile-first, multimodal web app powered by the **Google Gemini API** that turns messy, unstructured real-world inputs into structured, verified, life-saving actions.

> **Safety Notice:** This is decision support, not a medical diagnosis. In an emergency call **112**.

---

## Problem

During medical emergencies, medication confusion, or extreme weather events, people rarely have clean, structured information. Instead, families and bystanders deal with:
- Panicked mixed-language messages (English, Hindi, Hinglish, Marathi)
- Blurry photos of handwritten prescriptions, medicine strips, or accident scenes
- Long, contradictory medical histories or pasted disaster alerts
- Critical blind spots: duplicate drugs, allergy clashes, missing dosages, and unclear urgency

Important details get lost between the person in distress and the doctor, paramedic, or responder who needs the facts in 10 seconds.

---

## Solution

Setu bridges messy human input and urgent real-world systems using **Gemini multimodal reasoning (`gemini-2.5-flash`)** with **strict JSON `responseSchema` enforcement**:

1. **Accepts any real-world input**:
   - Free text (English, Hindi, Hinglish, Marathi)
   - Voice dictation via the browser **Web Speech API** (`en-IN`, `hi-IN`, `mr-IN`)
   - Up to 4 uploaded or camera-captured photos (prescriptions, medicine strips, reports, handwritten notes, scene photos)
   - Pasted medical histories or weather/disaster alert piles
2. **Extracts & verifies with provenance**:
   - Classifies urgency (`CRITICAL`, `URGENT`, `ROUTINE`)
   - Extracts symptoms, medicines, allergies, conditions, location, and urgency clues
   - Attaches a **Confidence Level** (`HIGH`, `MEDIUM`, `LOW`) and **Source Tag** (`from text`, `from photo`, `assumed`) to every extracted fact
   - Flags drug interactions, contradictions across inputs, missing details (with clarifying questions), and anything illegible or unverified
3. **Renders high-contrast, accessible action cards**:
   - Color-coded **Urgency Banner**
   - **"Do This Now"** numbered steps, simplest first
   - **Who to Call** with tap-to-call India emergency links (`112`, `108`, and context-relevant helplines)
   - **Key Facts Extracted** table (Conditions, Medicines, Allergies + Symptoms, Location, Urgency Clues)
   - **Warnings & Unverified Items** panel
   - **10-Second Doctor / Paramedic Handoff Summary** (copyable, shareable, and printable as a clean 1-page PDF)
   - **On-demand translation** between **English**, **हिन्दी (Hindi)**, and **मराठी (Marathi)**

---

## How to Run

### Prerequisites
- **Node.js 18+** (includes `npm`)
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)

### Setup & Launch

1. **Navigate to the project directory:**
   ```bash
   cd setu
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure your API key:**
   Copy `.env.example` to `.env` and replace `your_key_here` with your real Gemini API key:
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```
   Edit `.env`:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   PORT=3000
   GEMINI_MODEL=gemini-2.5-flash
   ```

4. **Start the server:**
   ```bash
   npm start
   ```

5. **Open in your browser:**
   Visit `http://localhost:3000`

> Your `GEMINI_API_KEY` stays strictly on the Node/Express backend and is never exposed to browser JavaScript.

---

## Sample Test Inputs

The `/samples` folder contains realistic test cases (also loadable in one click from the top of the app):
- `samples/01-hinglish-chest-pain.txt` — Hinglish urgent cardiac distress with partial medicine recall
- `samples/02-medicine-clash-history.txt` — Duplicate paracetamol + NSAID/dengue risk + penicillin allergy contradiction
- `samples/03-monsoon-flood-alert-pile.txt` — Pasted IMD/BMC flood alerts + elderly family emergency
- `samples/04-prescription-handwritten-notes.txt` — Smudged/unclear pediatric prescription testing uncertainty handling

---

## Project Structure

```text
setu/
├── .env.example          # Template environment config (no real keys)
├── .gitignore            # Excludes .env, node_modules, logs
├── package.json          # Express, Multer, dotenv, @google/genai
├── server.js             # Express server, static UI, /api/analyze & /api/translate
├── src/
│   ├── geminiService.js  # Gemini multimodal client + safety post-checks
│   └── safetySchema.js   # Strict responseSchema + truth/safety prompts
├── public/
│   ├── index.html        # Accessible, mobile-first semantic HTML
│   ├── styles.css        # High-contrast responsive + 1-page print styles
│   └── app.js            # Voice (Web Speech), photo upload, safe DOM rendering
└── samples/              # Ready-to-run messy test inputs
```

---

## Screenshots

_Add screenshots of your running Setu app here (keep images compressed so the repository stays well under 10 MB):_

- **Input & Multimodal Capture** (`[screenshot: mobile/desktop input with voice & photo preview]`)
- **Critical Urgency Banner & Tap-to-Call 112/108** (`[screenshot: red CRITICAL banner and Do This Now cards]`)
- **Verified Facts Table & Drug Conflict Warnings** (`[screenshot: confidence + source badges and interaction warnings]`)
- **10-Second Paramedic Handoff & Hindi/Marathi Output** (`[screenshot: shareable 1-page handoff card]`)
