# PadhNotes — YouTube Lecture se Notes PDF

**Credit: Apurba Laskar**

Kisi bhi YouTube lecture ko structured class notes aur print-ready A4 PDF mein badlo.
Roman Hindi / English, board-style / clean style, **unlimited, bina login**.
Banking, SSC, Railway, UPSC, State PCS, Teaching aur Board exam students ke liye.

## Features

- YouTube link se video title + thumbnail (oEmbed)
- Captions laane ki koshish (timedtext + public Invidious endpoints), na milein toh
  transcript paste / `.txt` `.srt` `.vtt` file upload
- Client-side notes generator: headings, key points, formulas/shortcuts,
  examples, summary, revision questions
- Board-style (sir ke board jaisa) aur clean printed style
- A4 PDF download (jsPDF + html2canvas) + print CSS (`Save as PDF` fallback)
- Copy notes, `.md` download
- History browser ke localStorage mein — unlimited notes
- Sample demo, mobile responsive, Roman Hindi / English toggle

## Kaise chalaye (GitHub Pages)

Ye ek static site hai — koi build step nahi.

1. Is folder ki files ek GitHub repo mein daalo (`index.html`, `styles.css`, `app.js`).
2. Repo **Settings → Pages → Branch: main / (root)** select karo.
3. Kuch minute mein site `https://<username>.github.io/<repo>/` par live ho jayegi.

Local test:

```bash
cd apu-notes-web
python3 -m http.server 8000
# browser mein http://localhost:8000 kholo
```

## Sachchai / limits

- **Captions auto-fetch hamesha kaam nahi karta.** YouTube browser se direct
  caption download ko CORS se rok deta hai; isliye site kai endpoints try karti
  hai, lekin pakka tareeka yahi hai: YouTube par video ke neeche
  **“...” → “Open transcript”** se text copy karke paste kar do.
- Notes generator extractive hai (lecture ke hi important sentences chunta hai),
  koi AI server nahi hai — isliye bilkul free aur unlimited hai, lekin notes ki
  quality transcript ki quality par depend karti hai.
- Notes apni padhai ke liye banao. Video ka content uske creator ka hai;
  unki permission ke bina notes bechna/baantna sahi nahi hai.

## Files

| File | Kaam |
|---|---|
| `index.html` | Page structure |
| `styles.css` | Design + A4 print CSS |
| `app.js` | Saara logic (oEmbed, captions, generator, PDF, history) |
