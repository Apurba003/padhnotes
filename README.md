# PadhNotes — Start making notes

**Credit: Apurba Laskar**

YouTube lecture, transcript, study image ya voice topic se structured class notes
aur handbook-style A4 PDF banao. Roman Hindi / English, **unlimited, bina login**.

## App layout

- Left icon rail: logo, New task, Language, Projects, Tasks/History, Support,
  Settings aur Guest profile — click karke expand hota hai
- Top model pill: **PadhNotes MARK2** (detailed handbook) / **MARK1** (fast short)
- Serif hero: “Start making notes” + YouTube link → Class Notes PDF pill
- Bottom composer: link/topic paste karo, `+` se study image, mic se voice input,
  language pill, send button
- Settings: font size, voice language, default model, clear all data

## Handbook PDF style

Har PDF ek chhoti handbook jaisi banti hai:

1. A4 cover page — title, subject, source, Apurba Laskar credit
2. Table of contents + concept-map diagram
3. Chapter pages — key points + quick revision table
4. Appendix — formulas/shortcuts, examples, summary
5. Practice questions
6. Har page par header, footer, page number aur halka Apurba Laskar watermark

Board-style aur clean handbook style dono milte hain.

## Features

- YouTube link se title + thumbnail (oEmbed), captions laane ki koshish
- Transcript paste ya `.txt` / `.srt` / `.vtt` / `.md` upload
- Study image OCR (Tesseract.js CDN); text na nikle toh paste fallback
- Mic voice input (Web Speech API, browser support par nirbhar)
- Client-side generator: chapters, key points, tables, formulas, examples,
  summary, practice questions
- A4 PDF download (har handbook page alag PDF page) + print fallback
- Copy notes, `.md` download, history localStorage mein — unlimited

## Kaise chalaye (GitHub Pages)

Static site hai — koi build step nahi. `index.html`, `styles.css`, `app.js`
repo root mein daalo, phir **Settings → Pages → Branch: main / (root)**.

Local test:

```bash
cd apu-notes-web
python3 -m http.server 8000
# http://localhost:8000
```

## Sachchai / limits

- **Captions auto-fetch hamesha kaam nahi karta.** YouTube browser se direct
  caption download ko CORS se rok deta hai; pakka tareeka hai YouTube ke
  **“...” → “Open transcript”** se copy-paste.
- OCR aur voice input browser/CDN support par nirbhar hain; fallback hamesha
  text paste/type hai.
- Generator extractive hai (lecture ke important sentences chunta hai), koi AI
  server nahi — isliye free aur unlimited hai, quality transcript par nirbhar hai.
- Notes apni padhai ke liye banao; video content uske creator ka hai.

## Files

| File | Kaam |
|---|---|
| `index.html` | App layout: sidebar, hero, composer, workspace, settings |
| `styles.css` | App design + handbook A4 pages + print CSS |
| `app.js` | Generator, captions, OCR, voice, PDF, history, settings |
