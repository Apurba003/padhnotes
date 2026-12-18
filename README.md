# PadhNotes — by Apurba Laskar

Paste a YouTube lecture link, tap **Generate Notes**, get an English handbook-style A4 PDF.
Unlimited generation, no login.

## How to use
1. Paste the YouTube link.
2. Tap **Generate Notes**.
3. Wait for the progress steps, then tap **PDF download**.
   On iPhone, if the download does not start, tap **Open PDF**, then
   Share → Save to Files.

That is all. Generate always gives notes — it never blocks:
- Full captions found → full handbook notes.
- Short/partial captions → notes from those, clearly labelled, plus a study checklist.
- No captions → outline notes from the video title, description and chapter
  timestamps, clearly labelled on the cover page.

Advanced options (transcript paste, style, subject) are optional, only if you
want fuller notes from your own text.

## Features
- English only, unlimited generation and PDF downloads
- Automatic caption fetching with several parallel routes (transcript service,
  YouTube timedtext + track list, player captions, caption/subtitle mirrors and
  backup routes); the longest partial result is used if that is all that loads
- Video description, keywords and chapter timestamps are also fetched for
  outline notes when captions are unavailable
- Handbook PDF: cover, contents, chapters, tables, formulas, diagrams,
  practice questions, page numbers, Apurba Laskar watermark
- PDF is generated as real text directly from the notes data (`pdf.js` + jsPDF),
  never as a page screenshot, so it does not come out blank on iPhone.
  Hindi (Devanagari) caption text is written in Roman script in the PDF.
- Board-style or clean style, saved history in the browser, sample demo

## Honest limit
YouTube sometimes blocks caption fetching from browsers. PadhNotes never stops
for that: you still get notes (partial-caption or outline notes, clearly
labelled). For fuller notes on such a video, paste the transcript in Advanced
options and generate again. Notes generation itself is client-side and unlimited.

## Deploy (GitHub Pages)
Upload `index.html`, `styles.css`, `app.js`, `pdf.js`, `README.md` to the repo root,
then Settings → Pages → Deploy from branch → `main` / `(root)`.

## Simple design
One screen: paste YouTube link -> Generate Notes -> PDF Download / Open PDF. History is a small link below. English only, unlimited, no login.
