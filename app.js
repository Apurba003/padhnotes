"use strict";
/* PadhNotes — YouTube lecture se notes PDF. Credit: Apurba Laskar.
   100% client-side: koi server nahi, koi login nahi, unlimited. */
const $ = (id) => document.getElementById(id);
const els = {
  ytUrl: $("ytUrl"), fetchMetaBtn: $("fetchMetaBtn"), fetchCaptionsBtn: $("fetchCaptionsBtn"),
  metaStatus: $("metaStatus"), videoCard: $("videoCard"), videoThumb: $("videoThumb"),
  videoTitle: $("videoTitle"), videoAuthor: $("videoAuthor"), videoIdLine: $("videoIdLine"),
  notesTitle: $("notesTitle"), transcript: $("transcript"), sampleBtn: $("sampleBtn"),
  fileInput: $("fileInput"), clearBtn: $("clearBtn"), textStats: $("textStats"),
  subject: $("subject"), detail: $("detail"), generateBtn: $("generateBtn"), genStatus: $("genStatus"),
  notesSheet: $("notesSheet"), pdfBtn: $("pdfBtn"), printBtn: $("printBtn"),
  copyBtn: $("copyBtn"), mdBtn: $("mdBtn"), pdfStatus: $("pdfStatus"),
  historyList: $("historyList"), clearHistoryBtn: $("clearHistoryBtn"),
};
const lang = "en"; // English only, per Apu
let videoMeta = null;      // {id,title,author,thumb,url}
let currentNotes = null;   // {title,subject,style,html,markdown,createdAt,video}

const I18N = {
  hi: {
    navMaker:"Notes banao", navHistory:"Mere notes", navHow:"Kaise kaam karta hai",
    eyebrow:"Banking • SSC • Railway • UPSC • Board — sabke liye",
    heroTitle:"Lecture dekho, notes PDF ready pao.",
    heroSub:"YouTube link daalo, transcript laao, aur ek click mein structured class notes banao — headings, key points, formulas, examples, summary aur revision questions ke saath. Print-ready A4 PDF, bilkul unlimited, bina login.",
    badge1:"∞ Unlimited PDF", badge2:"Login nahi chahiye", badge3:"Board-style + Clean style", badge4:"Phone par bhi chalega",
    step1:"YouTube link daalo", ytLabel:"YouTube video link", fetchBtn:"Video ki jaankari laao",
    captionsBtn:"Captions laane ki koshish karo", step2:"Transcript / lecture text daalo",
    transcriptHint:"Captions na milein toh YouTube par video ke neeche “...” → “Open transcript” se text copy karke yahan paste kar do. Apne likhe hue points bhi chalenge.",
    titleLabel:"Notes ka title", transcriptLabel:"Transcript / text", sampleBtn:"Sample demo dekho",
    uploadBtn:".txt / .srt / .vtt file kholo", clearBtn:"Saaf karo",
    step3:"Style chuno, notes banao", subjectLabel:"Subject", detailLabel:"Notes kitne detail mein?",
    detailShort:"Short revision notes", detailNormal:"Normal class notes", detailDetailed:"Detailed notes",
    styleLegend:"Notes style", styleBoard:"Board-style (sir ke board jaisa)", styleClean:"Clean printed style",
    includeLegend:"Notes mein kya-kya rakhein?", incSummary:"Summary", incFormulas:"Formulas / shortcuts",
    incExamples:"Examples", incQuestions:"Revision questions", generateBtn:"✎ Notes banao",
    previewTitle:"Notes preview (A4)", pdfBtn:"⬇ PDF download", printBtn:"Print karo", copyBtn:"Copy",
    emptyTitle:"Tumhare notes yahan dikhenge.",
    emptySub:"Link + transcript daalo, phir “Notes banao” dabao. Ya pehle sample demo dekh lo.",
    historyTitle:"Mere saved notes", clearHistory:"Saari history saaf karo",
    historyHint:"Notes isi phone/browser mein save hote hain. Unlimited — jitne chaaho banao.",
    howTitle:"Kaise kaam karta hai?",
    how1:"YouTube link se video ka title aur thumbnail apne aap aa jata hai.",
    how2:"Captions laane ki koshish hoti hai. Na milein toh YouTube ke “Open transcript” se copy-paste kar do — 1 minute lagta hai.",
    how3:"Headings, key points, formulas, examples, summary aur revision questions ke saath A4 PDF download karo. Board-style ya clean — jo pasand ho.",
    fairUse:"Dhyaan do: notes apni padhai ke liye banao. Video ka content uske creator ka hai — unki permission ke bina notes bechna ya baantna sahi nahi hai.",
    footerMade:"banaya hai", footerFor:"ne, students ke liye. Unlimited, bina login.",
    // notes document headings
    docKeyPoints:"Key Points", docFormulas:"Formulas / Shortcuts", docExamples:"Examples",
    docSummary:"Summary — ek nazar mein", docQuestions:"Revision Questions (khud try karo)",
    docPart:"Part", docSource:"Source video", docMadeWith:"PadhNotes se banaya gaya • Credit: Apurba Laskar",
  },
  en: {
    navMaker:"Make notes", navHistory:"My notes", navHow:"How it works",
    eyebrow:"Banking • SSC • Railway • UPSC • Board — for everyone",
    heroTitle:"Watch the lecture, get a notes PDF.",
    heroSub:"Paste a YouTube link, bring the transcript, and make structured class notes in one click — headings, key points, formulas, examples, summary and revision questions. Print-ready A4 PDF, truly unlimited, no login.",
    badge1:"∞ Unlimited PDFs", badge2:"No login needed", badge3:"Board-style + Clean style", badge4:"Works on phone",
    step1:"Paste the YouTube link", ytLabel:"YouTube video link", fetchBtn:"Fetch video info",
    captionsBtn:"Try to fetch captions", step2:"Add transcript / lecture text",
    transcriptHint:"If captions do not load, open the video on YouTube, tap “...” → “Open transcript”, copy the text and paste it here. Your own written points also work.",
    titleLabel:"Notes title", transcriptLabel:"Transcript / text", sampleBtn:"See a sample demo",
    uploadBtn:"Open .txt / .srt / .vtt file", clearBtn:"Clear",
    step3:"Pick a style, make notes", subjectLabel:"Subject", detailLabel:"How detailed?",
    detailShort:"Short revision notes", detailNormal:"Normal class notes", detailDetailed:"Detailed notes",
    styleLegend:"Notes style", styleBoard:"Board-style (like the teacher's board)", styleClean:"Clean printed style",
    includeLegend:"What should the notes include?", incSummary:"Summary", incFormulas:"Formulas / shortcuts",
    incExamples:"Examples", incQuestions:"Revision questions", generateBtn:"✎ Make notes",
    previewTitle:"Notes preview (A4)", pdfBtn:"⬇ Download PDF", printBtn:"Print", copyBtn:"Copy",
    emptyTitle:"Your notes will appear here.",
    emptySub:"Add a link + transcript, then tap “Make notes”. Or try the sample demo first.",
    historyTitle:"My saved notes", clearHistory:"Clear all history",
    historyHint:"Notes are saved in this phone/browser. Unlimited — make as many as you like.",
    howTitle:"How does it work?",
    how1:"The video title and thumbnail come automatically from the YouTube link.",
    how2:"We try to fetch captions. If that fails, copy-paste from YouTube's “Open transcript” — it takes a minute.",
    how3:"Download an A4 PDF with headings, key points, formulas, examples, summary and revision questions. Board-style or clean — your choice.",
    fairUse:"Note: make notes for your own study. The video content belongs to its creator — do not sell or redistribute notes without their permission.",
    footerMade:"made by", footerFor:"for students. Unlimited, no login.",
    docKeyPoints:"Key Points", docFormulas:"Formulas / Shortcuts", docExamples:"Examples",
    docSummary:"Summary — at a glance", docQuestions:"Revision Questions (try yourself)",
    docPart:"Part", docSource:"Source video", docMadeWith:"Made with PadhNotes • Credit: Apurba Laskar",
  },
};
const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.hi[k] || k;

function applyLang() {
  document.documentElement.lang = "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  renderHistory();
}

function setStatus(el, msg, kind) {
  el.textContent = msg || "";
  el.className = "status" + (kind ? " " + kind : "");
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}

/* ---------------- YouTube link + metadata (oEmbed) ---------------- */
function parseVideoId(url) {
  if (!url) return null;
  const s = url.trim();
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /\/shorts\/([A-Za-z0-9_-]{11})/,
    /\/live\/([A-Za-z0-9_-]{11})/,
    /\/embed\/([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/,
  ];
  for (const p of patterns) { const m = s.match(p); if (m) return m[1]; }
  return null;
}
async function fetchMeta() {
  const id = parseVideoId(els.ytUrl.value);
  if (!id) {
    setStatus(els.metaStatus, lang === "hi"
      ? "Sahi YouTube link daalo bhai — jaise https://youtu.be/xxxxxxxxxxx"
      : "Please paste a valid YouTube link.", "err");
    return null;
  }
  setStatus(els.metaStatus, lang === "hi" ? "Video ki jaankari la raha hoon..." : "Fetching video info...");
  const watchUrl = "https://www.youtube.com/watch?v=" + id;
  try {
    const r = await fetch("https://www.youtube.com/oembed?url=" + encodeURIComponent(watchUrl) + "&format=json");
    if (!r.ok) throw new Error("oembed " + r.status);
    const d = await r.json();
    videoMeta = { id, title: d.title || "", author: d.author_name || "",
      thumb: "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg", url: watchUrl };
  } catch (e) {
    // oEmbed fail ho toh bhi thumbnail ID se mil jata hai
    videoMeta = { id, title: "", author: "",
      thumb: "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg", url: watchUrl };
    setStatus(els.metaStatus, lang === "hi"
      ? "Title nahi mila, lekin video ID mil gaya. Title khud likh do, notes ban jayenge."
      : "Title could not be fetched, but the video ID was found. Type the title yourself.", "err");
  }
  els.videoThumb.src = videoMeta.thumb;
  els.videoTitle.textContent = videoMeta.title || "(title khud likho)";
  els.videoAuthor.textContent = videoMeta.author ? "Channel: " + videoMeta.author : "";
  els.videoIdLine.textContent = "Video ID: " + id;
  els.videoCard.classList.remove("hidden");
  if (videoMeta.title && !els.notesTitle.value.trim()) els.notesTitle.value = videoMeta.title;
  if (videoMeta.title) setStatus(els.metaStatus,
    lang === "hi" ? "✓ Video mil gaya. Ab transcript laao." : "✓ Video found. Now add the transcript.", "ok");
  return videoMeta;
}
els.fetchMetaBtn.addEventListener("click", fetchMeta);
els.ytUrl.addEventListener("change", () => { if (parseVideoId(els.ytUrl.value)) fetchMeta(); });

/* ---------------- Captions fetch (best-effort, CORS par nirbhar) ---------------- */
function parseCaptionText(raw) {
  if (!raw) return "";
  let s = raw.trim();
  // JSON3 format
  if (s.startsWith("{")) {
    try {
      const j = JSON.parse(s);
      if (Array.isArray(j.events)) {
        return j.events.map((ev) => (ev.segs || []).map((x) => x.utf8 || "").join(""))
          .join(" ").replace(/\s+/g, " ").trim();
      }
    } catch (e) { /* fall through */ }
  }
  // XML timedtext
  if (s.includes("<text")) {
    const doc = new DOMParser().parseFromString(s, "text/xml");
    const nodes = [...doc.querySelectorAll("text")];
    if (nodes.length) return nodes.map((n) => n.textContent).join(" ")
      .replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  }
  // VTT / SRT / plain
  return cleanTranscript(s);
}
async function tryFetch(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) return "";
    return await r.text();
  } catch (e) { return ""; }
  finally { clearTimeout(timer); }
}

function validCaption(text){ return text && text.trim().length>200 && text.trim().split(/\s+/).length>35; }
async function fetchText(url,opts,ms){
  const ctrl=new AbortController(); const timer=setTimeout(()=>ctrl.abort(),ms||12000);
  try{ const r=await fetch(url,{...(opts||{}),signal:ctrl.signal}); if(!r.ok) return ""; return await r.text(); }
  catch(e){ return ""; } finally{ clearTimeout(timer); }
}
function captionTracksFromPlayer(jsonText){
  try{ const j=typeof jsonText==="string"?JSON.parse(jsonText):jsonText;
    const tracks=j?.captions?.playerCaptionsTracklistRenderer?.captionTracks||[];
    return tracks.sort((a,b)=>((b.languageCode||"").startsWith("en")?1:0)-((a.languageCode||"").startsWith("en")?1:0));
  }catch(e){ return []; }
}
async function captionsFromTracks(tracks){
  for(const tr of tracks.slice(0,4)){
    if(!tr.baseUrl) continue;
    for(const fmt of ["json3","vtt",""]){
      const raw=await fetchText(tr.baseUrl+(fmt?"&fmt="+fmt:""),null,12000);
      const text=parseCaptionText(raw); if(validCaption(text)) return text;
    }
    // English translation of any track
    const raw=await fetchText(tr.baseUrl+"&fmt=json3&tlang=en",null,12000);
    const text=parseCaptionText(raw); if(validCaption(text)) return text;
  }
  return "";
}
async function strategyTimedtext(id){
  const urls=[];
  for(const l of ["en","en-IN","hi","hi-IN"]) for(const kind of ["","&kind=asr"]){
    urls.push(`https://www.youtube.com/api/timedtext?v=${id}&lang=${l}${kind}&fmt=json3`);
    urls.push(`https://video.google.com/timedtext?v=${id}&lang=${l}${kind}`);
  }
  const results=await Promise.all(urls.map(u=>fetchText(u,null,10000)));
  for(const raw of results){ const text=parseCaptionText(raw); if(validCaption(text)) return text; }
  throw new Error("timedtext-empty");
}
async function strategyInnertube(id){
  const body={context:{client:{clientName:"ANDROID",clientVersion:"19.09.37",androidSdkVersion:30,hl:"en",gl:"IN"}},videoId:id};
  const raw=await fetchText("https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
    {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)},15000);
  const text=await captionsFromTracks(captionTracksFromPlayer(raw));
  if(validCaption(text)) return text; throw new Error("innertube-empty");
}
async function strategyProxies(id){
  const targets=[
    `https://www.youtube.com/api/timedtext?v=${id}&lang=en&fmt=json3`,
    `https://www.youtube.com/api/timedtext?v=${id}&lang=hi&fmt=json3`,
    `https://www.youtube.com/watch?v=${id}`,
  ];
  const proxies=[
    u=>"https://api.allorigins.win/raw?url="+encodeURIComponent(u),
    u=>"https://api.codetabs.com/v1/proxy?quest="+encodeURIComponent(u),
    u=>"https://corsproxy.io/?url="+encodeURIComponent(u),
    u=>"https://proxy.cors.sh/"+u,
  ];
  const jobs=[];
  for(const t of targets) for(const px of proxies) jobs.push(fetchText(px(t),null,15000));
  const results=await Promise.all(jobs);
  for(const raw of results){
    if(!raw) continue;
    const m=raw.match(/"captionTracks":(\[.*?\])/s);
    if(m){ try{ const text=await captionsFromTracks(JSON.parse(m[1])); if(validCaption(text)) return text; }catch(e){} }
    const text=parseCaptionText(raw); if(validCaption(text)) return text;
  }
  throw new Error("proxy-empty");
}
async function strategyInvidious(id){
  let hosts=["https://yewtu.be","https://inv.nadeko.net","https://invidious.nerdvpn.de","https://invidious.jing.rocks","https://invidious.privacyredirect.com"];
  try{
    const raw=await fetchText("https://api.invidious.io/instances.json?sort_by=type,users",null,8000);
    const list=JSON.parse(raw).filter(x=>x[1]&&x[1].type==="https"&&x[1].api).slice(0,8).map(x=>x[1].uri);
    hosts=[...new Set([...list,...hosts])];
  }catch(e){}
  const jobs=hosts.map(async host=>{
    const raw=await fetchText(`${host}/api/v1/captions/${id}`,null,12000);
    if(!raw) throw new Error("inv-empty");
    if(raw.trim().startsWith("{")){
      const j=JSON.parse(raw);
      const caps=(j.captions||[]).sort((a,b)=>((b.language_code||"").startsWith("en")?1:0)-((a.language_code||"").startsWith("en")?1:0));
      for(const cap of caps.slice(0,3)){
        if(!cap.url) continue;
        const file=await fetchText(cap.url.startsWith("http")?cap.url:host+cap.url,null,12000);
        const text=parseCaptionText(file); if(validCaption(text)) return text;
      }
      throw new Error("inv-no-file");
    }
    const text=parseCaptionText(raw); if(validCaption(text)) return text; throw new Error("inv-empty");
  });
  return Promise.any(jobs);
}
async function strategyPiped(id){
  const apis=["https://pipedapi.kavin.rocks","https://pipedapi.adminforge.de","https://api.piped.yt","https://pipedapi.reallyaweso.me","https://pipedapi.leptons.xyz","https://pipedapi-libre.kavin.rocks"];
  const jobs=apis.map(async api=>{
    const raw=await fetchText(`${api}/streams/${id}`,null,12000);
    const j=JSON.parse(raw);
    const subs=(j.subtitles||[]).sort((a,b)=>((b.code||"").startsWith("en")?1:0)-((a.code||"").startsWith("en")?1:0));
    for(const sub of subs.slice(0,3)){
      if(!sub.url) continue;
      const file=await fetchText(sub.url,null,12000);
      const text=parseCaptionText(file); if(validCaption(text)) return text;
    }
    throw new Error("piped-empty");
  });
  return Promise.any(jobs);
}
async function fetchCaptionsRace(id,onProgress){
  const strategies=[
    ["YouTube captions",strategyTimedtext],["YouTube player captions",strategyInnertube],
    ["Caption mirrors",strategyInvidious],["Subtitle mirrors",strategyPiped],["Backup routes",strategyProxies],
  ];
  let done=0;
  const jobs=strategies.map(([name,fn])=>fn(id).then(text=>{ if(onProgress)onProgress(name+" found"); return text; })
    .catch(e=>{ done++; if(onProgress)onProgress(`Trying captions… (${done}/${strategies.length} routes checked)`); throw e; }));
  try{ return await Promise.any(jobs); }catch(e){ return ""; }
}
async function fetchCaptions() {
  const id = parseVideoId(els.ytUrl.value);
  if (!id) { setStatus(els.metaStatus, "Paste a valid YouTube link first.", "err"); return ""; }
  if (!videoMeta || videoMeta.id !== id) await fetchMeta();
  setStatus(els.metaStatus, "Fetching captions automatically…");
  const text = await fetchCaptionsRace(id,(m)=>setStatus(els.metaStatus,m));
  if (validCaption(text)) { captionsOk(text); return text; }
  setStatus(els.metaStatus, "Auto captions could not be fetched for this video. Open Advanced options below, paste the transcript once, then tap Generate Notes again.", "err");
  const adv=$("advancedBox"); if(adv) adv.open=true;
  return "";
}
function captionsOk(text) {
  els.transcript.value = text;
  updateStats();
  setStatus(els.metaStatus, "✓ Captions found. Generating your notes…", "ok");
}

els.fetchCaptionsBtn.addEventListener("click", fetchCaptions);

/* ---------------- Transcript saaf karna ---------------- */
function cleanTranscript(raw) {
  let s = String(raw || "");
  s = s.replace(/^\uFEFF/, "");
  s = s.replace(/^WEBVTT.*$/gm, "");
  s = s.replace(/^\d+\s*$/gm, "");                                   // SRT numbers
  s = s.replace(/\d{1,2}:\d{2}(:\d{2})?([.,]\d+)?\s*-->\s*\d{1,2}:\d{2}(:\d{2})?([.,]\d+)?/g, " ");
  s = s.replace(/\[\d{1,2}:\d{2}(:\d{2})?\]/g, " ");                 // [12:34]
  s = s.replace(/(^|\n)\s*\d{1,2}:\d{2}(:\d{2})?\s+/g, "$1");        // line-start timestamps
  s = s.replace(/<[^>]+>/g, " ");                                    // html tags
  s = s.replace(/\[(music|applause|laughter|inaudible)\]/gi, " ");
  s = s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  // Auto-captions ki dohraai hui lines hatao
  const lines = s.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  const dedup = [];
  for (const line of lines) {
    if (!dedup.length || dedup[dedup.length - 1].toLowerCase() !== line.toLowerCase()) dedup.push(line);
  }
  s = dedup.join(" ");
  s = s.replace(/\s+/g, " ").trim();
  return s;
}
function splitSentences(text) {
  const parts = text
    .replace(/([.!?।])\s+/g, "$1\n")
    .split(/\n+/)
    .map((x) => x.trim())
    .filter((x) => x.length > 12);
  // Bina full-stop wale lambe transcript ko shabdon se todo
  const out = [];
  for (const p of parts) {
    const words = p.split(/\s+/);
    if (words.length <= 45) { out.push(p); continue; }
    for (let i = 0; i < words.length; i += 32) {
      const chunk = words.slice(i, i + 32).join(" ");
      if (chunk.length > 12) out.push(chunk);
    }
  }
  return out;
}
function updateStats() {
  const words = els.transcript.value.trim() ? els.transcript.value.trim().split(/\s+/).length : 0;
  els.textStats.textContent = words
    ? (lang === "hi"
        ? words.toLocaleString("en-IN") + " shabd • lagbhag " + Math.max(1, Math.round(words / 130)) + " minute ka lecture text"
        : words.toLocaleString("en-IN") + " words • about " + Math.max(1, Math.round(words / 130)) + " minutes of lecture text")
    : "";
}
els.transcript.addEventListener("input", updateStats);
els.fileInput.addEventListener("change", async () => {
  const f = els.fileInput.files[0];
  if (!f) return;
  els.transcript.value = cleanTranscript(await f.text());
  if (!els.notesTitle.value.trim()) els.notesTitle.value = f.name.replace(/\.[^.]+$/, "");
  updateStats();
  setStatus(els.genStatus, lang === "hi" ? "✓ File khul gayi. Ab notes banao." : "✓ File loaded. Now make notes.", "ok");
});
els.clearBtn.addEventListener("click", () => {
  els.transcript.value = ""; updateStats();
});

/* ---------------- Notes generator (client-side, extractive) ---------------- */
const STOP = new Set(("the a an and or of to in is are was were be been for on with as by at from this that it its " +
  "hai hain tha thi ko ka ki ke mein me se par aur ya bhi nahi toh to hum aap ye yeh woh wo ek do teen " +
  "kar karo karke hoga hogi hote hota hoti raha rahi rahe gaya gayi gaye liye wala wali wale " +
  "you we they he she i my your our their will would can could should do does did have has had not but if then so " +
  "matlab yani jaise dekho samjho dhyaan do baat cheez tarah tarike se").split(/\s+/));
const CUE = /(important|dhyaan|note karo|yaad rakho|formula|shortcut|trick|rule|definition|matlab|kehte hain|kaha jata|is called|means|always|hamesha|kabhi nahi|exam mein|exam me|question aata|dhyan)/i;
const EXAMPLE_RE = /(example|for instance|maan lo|maan lijiye|suppose|jaise ki|udahaaran|udaharan|let us take|lets take)/i;
const FORMULA_RE = /([A-Za-z0-9%)\]]\s*=\s*[^.;]{2,60}|[0-9]+\s*:\s*[0-9]+|[0-9]+(\.[0-9]+)?\s*%|√\s*[0-9]+|[A-Za-z]\s*\/\s*[A-Za-z0-9]+|x\s*=\s*[0-9]+)/;

function wordFreq(sentences) {
  const freq = new Map();
  for (const s of sentences) {
    for (const w of s.toLowerCase().replace(/[^a-z0-9\u0900-\u097F\s]/g, " ").split(/\s+/)) {
      if (w.length > 2 && !STOP.has(w)) freq.set(w, (freq.get(w) || 0) + 1);
    }
  }
  return freq;
}
function scoreSentence(s, freq) {
  let score = 0;
  const words = s.toLowerCase().replace(/[^a-z0-9\u0900-\u097F\s]/g, " ").split(/\s+/).filter(Boolean);
  for (const w of words) if (freq.has(w)) score += Math.min(freq.get(w), 6);
  score = words.length ? score / Math.sqrt(words.length) : 0;
  if (CUE.test(s)) score += 14;
  if (FORMULA_RE.test(s)) score += 10;
  if (/\d/.test(s)) score += 4;
  if (words.length < 5) score -= 8;
  if (words.length > 42) score -= 6;
  return score;
}
function headingFor(chunk, freq, index) {
  // Chunk ke sabse zyada aane wale 2-3 topic shabd se heading
  const local = new Map();
  for (const s of chunk) {
    for (const w of s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)) {
      if (w.length > 3 && !STOP.has(w) && !/^\d+$/.test(w)) local.set(w, (local.get(w) || 0) + 1);
    }
  }
  const top = [...local.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w]) =>
    w.charAt(0).toUpperCase() + w.slice(1));
  if (top.length >= 2) return top.join(" • ");
  return t("docPart") + " " + (index + 1);
}
function tidySentence(s) {
  let x = s.replace(/\s+/g, " ").trim();
  x = x.charAt(0).toUpperCase() + x.slice(1);
  if (!/[.!?।]$/.test(x)) x += ".";
  return x;
}
function generateNotes() {
  const raw = els.transcript.value.trim();
  if (raw.length < 120) {
    setStatus(els.genStatus, lang === "hi"
      ? "Transcript bahut chhota hai bhai — kam se kam kuch paragraphs daalo, ya sample demo dekho."
      : "Transcript is too short — add at least a few paragraphs, or try the sample demo.", "err");
    return;
  }
  const text = cleanTranscript(raw);
  const sentences = splitSentences(text);
  if (sentences.length < 4) {
    setStatus(els.genStatus, lang === "hi" ? "Text se sentences nahi bane. Thoda aur text daalo." : "Could not split the text into sentences. Add more text.", "err");
    return;
  }
  const detail = els.detail.value;
  const perSection = detail === "short" ? 14 : detail === "detailed" ? 7 : 10;
  const pointsPerSection = detail === "short" ? 4 : detail === "detailed" ? 9 : 6;
  const freq = wordFreq(sentences);

  const sections = [];
  for (let i = 0; i < sentences.length; i += perSection) {
    const chunk = sentences.slice(i, i + perSection);
    const ranked = chunk.map((s, j) => ({ s, j, score: scoreSentence(s, freq) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, pointsPerSection)
      .sort((a, b) => a.j - b.j);
    sections.push({ heading: headingFor(chunk, freq, sections.length),
      points: ranked.map((r) => tidySentence(r.s)) });
  }
  const formulas = [...new Set(sentences.filter((s) => FORMULA_RE.test(s)).map(tidySentence))].slice(0, 14);
  const examples = [...new Set(sentences.filter((s) => EXAMPLE_RE.test(s)).map(tidySentence))].slice(0, 10);
  const summaryCount = detail === "short" ? 4 : detail === "detailed" ? 9 : 6;
  const summary = sentences.map((s, j) => ({ s, j, score: scoreSentence(s, freq) }))
    .sort((a, b) => b.score - a.score).slice(0, summaryCount)
    .sort((a, b) => a.j - b.j).map((r) => tidySentence(r.s));

  const questions = [];
  for (const sec of sections.slice(0, 8)) {
    questions.push(lang === "hi"
      ? sec.heading.replace(/ • /g, ", ") + " — is topic ke main points apne shabdon mein samjhao."
      : "Explain the main points of " + sec.heading.replace(/ • /g, ", ") + " in your own words.");
  }
  for (const f of formulas.slice(0, 4)) {
    questions.push(lang === "hi"
      ? "Is formula ko ek apne example se solve karke dikhao: " + f
      : "Solve one example of your own using: " + f);
  }
  const definitions = sentences.filter((s) => /(kehte hain|kaha jata hai|is called|means|matlab hota)/i.test(s)).slice(0, 4);
  for (const d of definitions) {
    questions.push((lang === "hi" ? "Definition yaad karo aur bina dekhe likho: " : "Recall and write without looking: ") + tidySentence(d));
  }

  const title = els.notesTitle.value.trim() ||
    (videoMeta && videoMeta.title) || (lang === "hi" ? "Mere Class Notes" : "My Class Notes");
  const style = document.querySelector('input[name="style"]:checked').value;
  const include = {
    summary: $("incSummary").checked, formulas: $("incFormulas").checked,
    examples: $("incExamples").checked, questions: $("incQuestions").checked,
  };
  const notes = { title, subject: els.subject.value, style, sections, formulas, examples,
    summary, questions, include, video: videoMeta, lang,
    createdAt: new Date().toISOString(), wordCount: text.split(/\s+/).length };
  notes.html = renderNotesHtml(notes);
  notes.markdown = renderNotesMarkdown(notes);
  currentNotes = notes;
  showNotes(notes);
  saveToHistory(notes);
  setStatus(els.genStatus, lang === "hi"
    ? "✓ Notes taiyaar hain! PDF download karo ya print karo."
    : "✓ Notes are ready! Download the PDF or print.", "ok");
}
els.generateBtn.addEventListener("click", generateNotes);

function handbookPage(n, pageNo, total, inner, cls) {
  return '<section class="handbook-page ' + (cls || "") + '">' +
    '<div class="page-header"><span>PadhNotes Handbook</span><span>' + esc(n.subject || "Class Notes") + '</span></div>' +
    '<div class="notes-doc">' + inner + '</div>' +
    '<div class="page-footer"><span>Credit: Apurba Laskar</span><span>Page ' + pageNo + ' / ' + total + '</span></div>' +
    '</section>';
}
function conceptDiagram(n) {
  const labels = n.sections.slice(0, 4).map((sec) => sec.heading.split(" • ")[0].slice(0, 18));
  while (labels.length < 3) labels.push(["Concept", "Formula", "Practice"][labels.length]);
  const boxes = labels.map((label, i) => {
    const x = 35 + i * 145;
    return '<g><rect x="' + x + '" y="58" width="118" height="58" rx="14" fill="' +
      ["#fef3c7", "#ccfbf1", "#dbeafe", "#fce7f3"][i % 4] + '" stroke="#1c1913" stroke-width="2"/>' +
      '<text x="' + (x + 59) + '" y="92" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="700" fill="#1c1913">' + esc(label) + '</text></g>' +
      (i < labels.length - 1 ? '<path d="M' + (x + 120) + ' 87 H' + (x + 143) + '" stroke="#1c1913" stroke-width="3" marker-end="url(#arrow)"/>' : "");
  }).join("");
  return '<figure class="diagram-box"><svg viewBox="0 0 640 170" role="img" aria-label="Concept map diagram">' +
    '<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0 0 L7 3 L0 6 Z" fill="#1c1913"/></marker></defs>' +
    '<text x="320" y="30" text-anchor="middle" font-family="Georgia,serif" font-size="20" font-weight="700">Concept Map</text>' + boxes + '</svg>' +
    '<figcaption>Chapter ke main ideas ek nazar mein — pehle concept, phir formula, phir practice.</figcaption></figure>';
}
function renderNotesHtml(n) {
  const date = new Date(n.createdAt).toLocaleDateString("en-IN",
    { day: "numeric", month: "long", year: "numeric" });
  const hasAppendix = (n.include.formulas && n.formulas.length) ||
    (n.include.examples && n.examples.length) || (n.include.summary && n.summary.length);
  const hasPractice = n.include.questions && n.questions.length;
  const total = 2 + n.sections.length + (hasAppendix ? 1 : 0) + (hasPractice ? 1 : 0);
  let page = 1;
  let h = '<article class="handbook">';

  // Cover page
  let cover = '<p class="cover-kicker">PadhNotes • Class Notes Handbook</p>' +
    '<h1>' + esc(n.title) + '</h1><div class="cover-rule"></div>' +
    (n.video && n.video.thumb ? '<img class="cover-thumb" src="' + esc(n.video.thumb) + '" alt="Lecture thumbnail" crossorigin="anonymous">' : "") +
    '<p class="cover-meta"><strong>' + esc(n.subject) + '</strong> • ' + esc(date) +
    (n.video && n.video.author ? '<br>Source: ' + esc(n.video.author) : "") +
    (n.video && n.video.url ? '<br>' + esc(n.video.url) : "") + '</p>' +
    '<p class="cover-credit">Apurba Laskar<span>PadhNotes • Unlimited notes PDF • Bina login</span></p>';
  h += handbookPage(n, page++, total, cover, "cover-page");

  // Table of contents
  let toc = '<p class="chapter-no">Contents</p><h2>Table of Contents</h2><ol class="toc-list">';
  n.sections.forEach((sec, i) => {
    toc += '<li><b>' + String(i + 1).padStart(2, "0") + '</b><span>' + esc(sec.heading) + '</span><i></i><span>' + (i + 3) + '</span></li>';
  });
  if (hasAppendix) toc += '<li><b>A</b><span>Formulas, Examples & Summary</span><i></i><span>' + (n.sections.length + 3) + '</span></li>';
  if (hasPractice) toc += '<li><b>B</b><span>Practice Questions</span><i></i><span>' + total + '</span></li>';
  toc += '</ol>' + conceptDiagram(n);
  h += handbookPage(n, page++, total, toc, "toc-page");

  // Chapter pages
  n.sections.forEach((sec, i) => {
    let body = '<p class="chapter-no">Chapter ' + (i + 1) + '</p><h2>' + esc(sec.heading) + '</h2>';
    body += '<h3>' + t("docKeyPoints") + '</h3><ul>';
    for (const point of sec.points) body += '<li>' + esc(point) + '</li>';
    body += '</ul>';
    const rows = sec.points.slice(0, 4).map((point, j) =>
      '<tr><td>' + (j + 1) + '</td><td>' + esc(point) + '</td><td>☐</td></tr>').join("");
    body += '<h3>Quick Revision Table</h3><table class="key-table"><thead><tr><th>#</th><th>Yaad karne wala point</th><th>Done</th></tr></thead><tbody>' + rows + '</tbody></table>';
    if (i === 0) body += conceptDiagram(n);
    h += handbookPage(n, page++, total, body, "chapter-page");
  });

  // Appendix: formulas / examples / summary
  if (hasAppendix) {
    let body = '<p class="chapter-no">Appendix A</p><h2>Formulas, Examples & Summary</h2>';
    if (n.include.formulas && n.formulas.length) {
      body += '<div class="formula-box"><h3>★ ' + t("docFormulas") + '</h3><ul>';
      for (const f of n.formulas) body += '<li>' + esc(f) + '</li>';
      body += '</ul></div>';
    }
    if (n.include.examples && n.examples.length) {
      body += '<div class="example-box"><h3>✎ ' + t("docExamples") + '</h3><ul>';
      for (const e of n.examples) body += '<li>' + esc(e) + '</li>';
      body += '</ul></div>';
    }
    if (n.include.summary && n.summary.length) {
      body += '<div class="summary-box"><h3>' + t("docSummary") + '</h3><ul>';
      for (const item of n.summary) body += '<li>' + esc(item) + '</li>';
      body += '</ul></div>';
    }
    h += handbookPage(n, page++, total, body, "appendix-page");
  }

  // Practice questions
  if (hasPractice) {
    let body = '<p class="chapter-no">Appendix B</p><h2>Practice Questions</h2>' +
      '<p>Notes band karke khud try karo. Jo atke, us chapter ko dobara padho.</p><div class="q-box"><ol>';
    for (const q of n.questions) body += '<li>' + esc(q) + '</li>';
    body += '</ol></div><p class="credit">' + t("docMadeWith") + '</p>';
    h += handbookPage(n, page++, total, body, "appendix-page");
  }
  h += '</article>';
  return h;
}
function renderNotesMarkdown(n) {
  let m = "# " + n.title + "\n\n" + n.subject + " • " + new Date(n.createdAt).toLocaleDateString("en-IN") + "\n";
  if (n.video && n.video.url) m += t("docSource") + ": " + n.video.url + "\n";
  n.sections.forEach((sec, i) => {
    m += "\n## " + (i + 1) + ". " + sec.heading + "\n";
    for (const p of sec.points) m += "- " + p + "\n";
  });
  if (n.include.formulas && n.formulas.length) {
    m += "\n## " + t("docFormulas") + "\n";
    for (const f of n.formulas) m += "- " + f + "\n";
  }
  if (n.include.examples && n.examples.length) {
    m += "\n## " + t("docExamples") + "\n";
    for (const e of n.examples) m += "- " + e + "\n";
  }
  if (n.include.summary && n.summary.length) {
    m += "\n## " + t("docSummary") + "\n";
    for (const s of n.summary) m += "- " + s + "\n";
  }
  if (n.include.questions && n.questions.length) {
    m += "\n## " + t("docQuestions") + "\n";
    n.questions.forEach((q, i) => { m += (i + 1) + ". " + q + "\n"; });
  }
  m += "\n---\n" + t("docMadeWith") + "\n";
  return m;
}
function showNotes(n) {
  els.notesSheet.className = "sheet " + (n.style === "board" ? "sheet-board" : "sheet-clean");
  els.notesSheet.innerHTML = n.html;
  els.pdfBtn.disabled = els.printBtn.disabled = els.copyBtn.disabled = els.mdBtn.disabled = false;
  els.notesSheet.scrollIntoView({ behavior: "smooth", block: "start" });
}
document.querySelectorAll('input[name="style"]').forEach((r) =>
  r.addEventListener("change", () => {
    if (currentNotes) { currentNotes.style = r.value; showNotes(currentNotes); }
  }));

/* ---------------- PDF / print / copy / download ---------------- */
function safeFileName(title) {
  return (title || "PadhNotes").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 70) || "PadhNotes";
}
async function downloadPdf() {
  if (!currentNotes) return;
  const fileName = safeFileName(currentNotes.title) + ".pdf";
  const pages = [...els.notesSheet.querySelectorAll(".handbook-page")];
  if (window.html2canvas && window.jspdf && window.jspdf.jsPDF && pages.length) {
    setStatus(els.pdfStatus, lang === "hi" ? "Handbook PDF ban raha hai, thoda ruko..." : "Making your handbook PDF, please wait...");
    try {
      const pdf = new window.jspdf.jsPDF("p", "mm", "a4");
      for (let i = 0; i < pages.length; i++) {
        const canvas = await window.html2canvas(pages[i],
          { scale: 2, useCORS: true, backgroundColor: "#fffdf7" });
        const img = canvas.toDataURL("image/jpeg", 0.92);
        if (i > 0) pdf.addPage();
        pdf.addImage(img, "JPEG", 0, 0, 210, 297);
      }
      pdf.save(fileName);
      setStatus(els.pdfStatus, lang === "hi" ? "✓ Handbook PDF download ho gaya." : "✓ Handbook PDF downloaded.", "ok");
      return;
    } catch (e) { /* print fallback */ }
  }
  setStatus(els.pdfStatus, lang === "hi"
    ? "Direct PDF nahi bana — print window khul raha hai, wahan “Save as PDF” chuno."
    : "Direct PDF failed — opening print, choose “Save as PDF” there.", "err");
  window.print();
}
els.pdfBtn.addEventListener("click", downloadPdf);
els.printBtn.addEventListener("click", () => window.print());
els.copyBtn.addEventListener("click", async () => {
  if (!currentNotes) return;
  try {
    await navigator.clipboard.writeText(currentNotes.markdown);
    setStatus(els.pdfStatus, lang === "hi" ? "✓ Notes copy ho gaye." : "✓ Notes copied.", "ok");
  } catch (e) {
    setStatus(els.pdfStatus, lang === "hi" ? "Copy nahi hua — .md download kar lo." : "Copy failed — download the .md instead.", "err");
  }
});
els.mdBtn.addEventListener("click", () => {
  if (!currentNotes) return;
  const blob = new Blob([currentNotes.markdown], { type: "text/markdown;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = safeFileName(currentNotes.title) + ".md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
});

/* ---------------- History (localStorage, unlimited) ---------------- */
const HISTORY_KEY = "padhnotes-history-v1";
function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); }
  catch (e) { return []; }
}
function saveToHistory(notes) {
  const item = { id: Date.now().toString(36), title: notes.title, subject: notes.subject,
    style: notes.style, html: notes.html, markdown: notes.markdown,
    createdAt: notes.createdAt, video: notes.video, wordCount: notes.wordCount };
  const list = [item, ...loadHistory().filter((x) => x.title !== item.title || x.createdAt !== item.createdAt)];
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 200))); }
  catch (e) {
    // Storage full ho toh sabse purane hata kar phir try karo
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 40))); } catch (e2) { /* ignore */ }
  }
  renderHistory();
}
function renderHistory() {
  const list = loadHistory();
  if (!list.length) {
    els.historyList.innerHTML = '<p class="muted">' +
      (lang === "hi" ? "Abhi koi notes save nahi hain. Pehla notes banao!" : "No saved notes yet. Make your first one!") + "</p>";
    return;
  }
  els.historyList.innerHTML = list.map((n) =>
    '<article class="history-card"><h3>' + esc(n.title) + "</h3>" +
    "<p>" + esc(n.subject || "") + " • " + new Date(n.createdAt).toLocaleDateString("en-IN",
      { day: "numeric", month: "short", year: "numeric" }) + "</p>" +
    '<div class="btn-row"><button class="btn" data-open="' + esc(n.id) + '">' +
      (lang === "hi" ? "Kholo" : "Open") + '</button>' +
    '<button class="btn btn-ghost" data-del="' + esc(n.id) + '">' +
      (lang === "hi" ? "Hatao" : "Delete") + "</button></div></article>"
  ).join("");
  els.historyList.querySelectorAll("[data-open]").forEach((b) =>
    b.addEventListener("click", () => {
      const n = loadHistory().find((x) => x.id === b.dataset.open);
      if (!n) return;
      currentNotes = n;
      els.notesTitle.value = n.title;
      showNotes(n);
    }));
  els.historyList.querySelectorAll("[data-del]").forEach((b) =>
    b.addEventListener("click", () => {
      localStorage.setItem(HISTORY_KEY,
        JSON.stringify(loadHistory().filter((x) => x.id !== b.dataset.del)));
      renderHistory();
    }));
}
els.clearHistoryBtn.addEventListener("click", () => {
  if (confirm(lang === "hi" ? "Saari saved history saaf kar dun?" : "Clear all saved history?")) {
    localStorage.removeItem(HISTORY_KEY);
    renderHistory();
  }
});

/* ---------------- Sample demo ---------------- */
const SAMPLE = {
  title: "Ratio and Proportion — Complete Chapter (Sample)",
  text: [
    "Dosto aaj hum ratio and proportion ka complete chapter padhenge aur ye banking exam ke liye bahut important topic hai.",
    "Ratio ka matlab hota hai do quantities ki comparison, aur ratio ko a : b likhte hain jiska matlab a/b hota hai.",
    "Dhyaan do, ratio mein dono quantities ki unit same honi chahiye, warna pehle unit convert karo.",
    "Agar ratio ke dono terms ko same number se multiply ya divide kar do toh ratio ki value nahi badalti, ye sabse important rule hai.",
    "Example ke liye maan lo ratio 2 : 3 hai, toh ye 4 : 6 bhi hai aur 6 : 9 bhi hai, kyunki teeno ka matlab 2/3 hai.",
    "Formula yaad rakho, agar a : b = c : d ho toh ad = bc hota hai, isko cross multiplication kehte hain.",
    "Proportion ka matlab hota hai do ratios ka barabar hona, jaise 2 : 3 = 4 : 6 ek proportion hai.",
    "Exam mein question aata hai ki do numbers ka ratio 3 : 5 hai aur unka sum 64 hai, toh numbers nikalo.",
    "Maan lo numbers 3x aur 5x hain, toh 3x + 5x = 64, isse 8x = 64 aur x = 8 milta hai, isliye numbers 24 aur 40 hain.",
    "Shortcut ye hai ki ratio ke parts ko add karo, total ko parts se divide karo, phir har part se multiply kar do.",
    "Percentage se ratio ka seedha relation hai, kyunki 25% ka matlab 1 : 4 hota hai aur 20% ka matlab 1 : 5 hota hai.",
    "Hamesha yaad rakho, ratio ko simplest form mein likhna chahiye, jaise 10 : 15 ko 2 : 3 likhenge.",
    "Ek aur example lete hain, agar A aur B ki income ka ratio 5 : 7 hai aur A ki income 25000 hai, toh B ki income 35000 hogi.",
    "Galti wahan hoti hai jahan students ratio ke order ko ulta kar dete hain, isliye question ko dhyaan se padho ki kiska ratio pehle diya hai.",
    "Partnership wale questions mein profit ka ratio investment aur time dono par depend karta hai, formula hai profit ratio = investment x time.",
    "Revision ke liye teen cheezein pakki karo, ratio ka matlab, cross multiplication ad = bc, aur x maan kar solve karna.",
  ].join(" "),
};
els.sampleBtn.addEventListener("click", () => {
  els.notesTitle.value = SAMPLE.title;
  els.transcript.value = SAMPLE.text;
  els.subject.value = "Quant";
  updateStats();
  generateNotes();
});


/* ---------------- App shell: sidebar, composer, voice, image, settings ---------------- */
const shellEls = {
  sidebar: $("sidebar"), sidebarToggle: $("sidebarToggle"), newTaskBtn: $("newTaskBtn"),
  settingsBtn: $("settingsBtn"), topSettingsBtn: $("topSettingsBtn"),
  guestBtn: $("guestBtn"), modelPill: $("modelPill"), modelMenu: $("modelMenu"), modelName: $("modelName"),
  composerInput: $("composerInput"), sendBtn: $("generateNotesBtn"), sampleQuickBtn: $("sampleQuickBtn"), progressSteps: $("progressSteps"), micBtn: $("micBtn"),
  imageInput: $("imageInput"), attachmentBar: $("attachmentBar"),
  composerStatus: $("composerStatus"),
  settingsModal: $("settingsModal"), settingsClose: $("settingsClose"),
  fontSizeSetting: $("fontSizeSetting"), voiceSetting: $("voiceSetting"),
  modelSetting: $("modelSetting"), clearDataBtn: $("clearDataBtn"),
};
let currentModel = localStorage.getItem("padhnotes-model") || "MARK2";
function setComposerStatus(msg) { if (shellEls.composerStatus) shellEls.composerStatus.textContent = msg || ""; }
function applyModel(model, save) {
  currentModel = model === "MARK1" ? "MARK1" : "MARK2";
  shellEls.modelName.textContent = "PadhNotes " + currentModel;
  shellEls.modelSetting.value = currentModel;
  els.detail.value = currentModel === "MARK1" ? "short" : "detailed";
  if (save !== false) localStorage.setItem("padhnotes-model", currentModel);
}
shellEls.sidebarToggle.addEventListener("click", () => shellEls.sidebar.classList.toggle("expanded"));
document.querySelectorAll("[data-scroll]").forEach((b) => b.addEventListener("click", () => {
  const target = $(b.dataset.scroll);
  if (target) target.scrollIntoView({ behavior: "smooth" });
}));
shellEls.newTaskBtn.addEventListener("click", () => {
  els.ytUrl.value = ""; els.notesTitle.value = ""; els.transcript.value = "";
  shellEls.composerInput.value = ""; videoMeta = null;
  els.videoCard.classList.add("hidden"); updateStats(); setComposerStatus("");
  window.scrollTo({ top: 0, behavior: "smooth" }); shellEls.composerInput.focus();
});
shellEls.guestBtn.addEventListener("click", () => {
  setComposerStatus(lang === "hi" ? "Guest mode: unlimited, login nahi chahiye." : "Guest mode: unlimited, no login needed.");
  shellEls.sidebar.classList.toggle("expanded");
});
shellEls.modelPill.addEventListener("click", () => {
  const open = shellEls.modelMenu.classList.toggle("hidden") === false;
  shellEls.modelPill.setAttribute("aria-expanded", String(open));
});
shellEls.modelMenu.querySelectorAll("[data-model]").forEach((b) => b.addEventListener("click", () => {
  applyModel(b.dataset.model); shellEls.modelMenu.classList.add("hidden");
  setComposerStatus(b.dataset.model === "MARK1" ? "MARK1: fast short notes" : "MARK2: detailed handbook");
}));
document.addEventListener("click", (e) => {
  if (!e.target.closest(".model-wrap")) shellEls.modelMenu.classList.add("hidden");
});
document.querySelectorAll("[data-quick]").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll("[data-quick]").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  if (b.dataset.quick === "sample") { els.sampleBtn.click(); return; }
  
  shellEls.composerInput.focus();
  setComposerStatus(lang === "hi" ? "YouTube link paste karke ↑ dabao." : "Paste a YouTube link and press ↑.");
}));

/* One-tap flow: paste link -> Generate Notes -> done */
function setProgress(step){
  const box=shellEls.progressSteps; if(!box) return;
  box.classList.remove("hidden");
  const order=["link","info","captions","notes","done"]; const idx=order.indexOf(step);
  box.querySelectorAll("li").forEach(li=>{
    const i=order.indexOf(li.dataset.step);
    li.classList.toggle("done",i<idx||step==="done");
    li.classList.toggle("active",i===idx&&step!=="done");
  });
}
async function composerSend() {
  const value = shellEls.composerInput.value.trim();
  const id = parseVideoId(value);
  if (!id && els.transcript.value.trim().length < 120) {
    setComposerStatus("Paste a valid YouTube link, then tap Generate Notes.");
    shellEls.composerInput.focus(); return;
  }
  shellEls.sendBtn.disabled = true;
  const oldLabel=shellEls.sendBtn.textContent;
  shellEls.sendBtn.textContent="Generating…";
  try {
    if (id) {
      const sameVideo = videoMeta && videoMeta.id===id;
      els.ytUrl.value = value;
      setProgress("link"); setComposerStatus("Link received. Starting…");
      setProgress("info"); await fetchMeta();
      // Reuse transcript already fetched/pasted for this same video
      if (!(sameVideo && els.transcript.value.trim().length>=120)) {
        setProgress("captions"); setComposerStatus("Fetching captions automatically…");
        const text = await fetchCaptions();
        if (!validCaption(text)) { setComposerStatus("Auto captions failed for this video. Paste the transcript in Advanced options, then tap Generate Notes again."); return; }
      }
    }
    setProgress("notes"); setComposerStatus("Generating your English handbook…");
    await new Promise(r=>setTimeout(r,30));
    generateNotes();
    if (currentNotes) { setProgress("done"); setComposerStatus("✓ Notes ready. Tap PDF download below — unlimited."); }
  } finally { shellEls.sendBtn.disabled=false; shellEls.sendBtn.textContent=oldLabel; }
}
shellEls.sendBtn.addEventListener("click", composerSend);
if (shellEls.sampleQuickBtn) shellEls.sampleQuickBtn.addEventListener("click",()=>els.sampleBtn.click());
shellEls.composerInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); composerSend(); }
});

/* Study image: OCR via Tesseract CDN, fallback paste text */
function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    if ([...document.scripts].some((x) => x.src === src)) return resolve();
    const script = document.createElement("script");
    script.src = src; script.onload = resolve; script.onerror = reject;
    document.head.appendChild(script);
  });
}
shellEls.imageInput.addEventListener("change", async () => {
  const file = shellEls.imageInput.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  shellEls.attachmentBar.classList.remove("hidden");
  shellEls.attachmentBar.innerHTML = '<img alt="Study image"><span></span>';
  shellEls.attachmentBar.querySelector("img").src = url;
  shellEls.attachmentBar.querySelector("span").textContent = file.name;
  setComposerStatus(lang === "hi" ? "Image padh raha hoon (OCR)…" : "Reading image (OCR)…");
  try {
    await loadScriptOnce("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js");
    const result = await window.Tesseract.recognize(file, lang === "hi" ? "hin+eng" : "eng");
    const text = cleanTranscript(result && result.data ? result.data.text : "");
    if (text.length < 30) throw new Error("ocr-empty");
    els.transcript.value = (els.transcript.value.trim() ? els.transcript.value.trim() + "\n" : "") + text;
    if (!els.notesTitle.value.trim()) els.notesTitle.value = file.name.replace(/\.[^.]+$/, "");
    updateStats();
    setComposerStatus(lang === "hi" ? "✓ Image ka text mil gaya. ↑ dabao, handbook banega." : "✓ Image text extracted. Press ↑ to make the handbook.");
    shellEls.composerInput.focus();
  } catch (e) {
    setComposerStatus(lang === "hi"
      ? "Image se text nahi nikla. Photo saaf lo, ya text khud paste kar do neeche."
      : "Could not read text from the image. Retake it clearly, or paste the text below.");
    $("maker").scrollIntoView({ behavior: "smooth" }); els.transcript.focus();
  }
});

/* Mic: Web Speech API */
let recognition = null;
shellEls.micBtn.addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    setComposerStatus(lang === "hi"
      ? "Is browser mein voice input nahi hai. Chrome mein kholo, ya type kar do."
      : "Voice input is not available in this browser. Try Chrome, or type instead.");
    return;
  }
  if (recognition) { recognition.stop(); return; }
  recognition = new SpeechRecognition();
  recognition.lang = shellEls.voiceSetting.value || (lang === "hi" ? "hi-IN" : "en-IN");
  recognition.interimResults = true;
  recognition.continuous = false;
  shellEls.micBtn.classList.add("listening");
  setComposerStatus(lang === "hi" ? "Sun raha hoon… bolo." : "Listening… speak now.");
  recognition.onresult = (event) => {
    let text = "";
    for (const result of event.results) text += result[0].transcript;
    shellEls.composerInput.value = text;
  };
  recognition.onerror = () => setComposerStatus(lang === "hi" ? "Awaaz nahi mili, phir try karo." : "Could not hear that, try again.");
  recognition.onend = () => { shellEls.micBtn.classList.remove("listening"); recognition = null; };
  recognition.start();
});

/* Settings modal */
function openSettings() { shellEls.settingsModal.classList.remove("hidden"); }
function closeSettings() { shellEls.settingsModal.classList.add("hidden"); }
shellEls.settingsBtn.addEventListener("click", openSettings);
shellEls.topSettingsBtn.addEventListener("click", openSettings);
shellEls.settingsClose.addEventListener("click", closeSettings);
shellEls.settingsModal.addEventListener("click", (e) => { if (e.target === shellEls.settingsModal) closeSettings(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSettings(); });
function applySettings() {
  const fontSize = localStorage.getItem("padhnotes-font-size") || "16";
  const voice = localStorage.getItem("padhnotes-voice") || "en-IN";
  shellEls.fontSizeSetting.value = fontSize;
  shellEls.voiceSetting.value = voice;
  document.documentElement.style.setProperty("--font-size", fontSize + "px");
  applyModel(currentModel, false);
}
shellEls.fontSizeSetting.addEventListener("change", () => {
  localStorage.setItem("padhnotes-font-size", shellEls.fontSizeSetting.value); applySettings();
});
shellEls.voiceSetting.addEventListener("change", () =>
  localStorage.setItem("padhnotes-voice", shellEls.voiceSetting.value));
shellEls.modelSetting.addEventListener("change", () => applyModel(shellEls.modelSetting.value));
shellEls.clearDataBtn.addEventListener("click", () => {
  if (!confirm(lang === "hi" ? "Saara saved data saaf kar dun?" : "Clear all saved data?")) return;
  ["padhnotes-history-v1", "padhnotes-model", "padhnotes-font-size", "padhnotes-voice"]
    .forEach((k) => localStorage.removeItem(k));
  renderHistory(); closeSettings();
  setComposerStatus(lang === "hi" ? "✓ Data saaf ho gaya." : "✓ Data cleared.");
});
applySettings();

/* ---------------- Init ---------------- */
applyLang();
updateStats();
