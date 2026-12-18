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
  notesSheet: $("notesSheet"), pdfBtn: $("pdfBtn"), openPdfBtn: $("openPdfBtn"), printBtn: $("printBtn"),
  quickPdfBar: $("quickPdfBar"), quickPdfBtn: $("quickPdfBtn"), quickOpenPdfBtn: $("quickOpenPdfBtn"),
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
  els.videoTitle.textContent = videoMeta.title || "(type the title)";
  els.videoAuthor.textContent = videoMeta.author ? "Channel: " + videoMeta.author : "";
  els.videoIdLine.textContent = "Video ID: " + id;
  els.videoCard.classList.remove("hidden");
  if (videoMeta.title && !els.notesTitle.value.trim()) els.notesTitle.value = videoMeta.title;
  if (videoMeta.title) setStatus(els.metaStatus,
    "✓ Video found. Generating notes…", "ok");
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

/* Threshold bahut low: short/partial captions bhi chalenge, kabhi block nahi. */
function validCaption(text){ return !!(text && text.trim().length>=15 && text.trim().split(/\s+/).filter(Boolean).length>=3); }
function anyCaption(text){ return !!(text && text.trim().length>=3); }
let captionBest=""; // race ke dauraan mila sabse lamba partial text
let captionRunSeq=0; // har race ka number: purani race ka late result naye video mein nahi ghusega
function isJunkCaption(t){
  return /verifying your browser|attention required|just a moment|checking your browser|sign in to confirm|are you a robot|captcha|cloudflare|enable javascript|access denied|403 forbidden|endpoint disabled/i.test(t)
    || /\{[^}]*:[^}]*;[^}]*\}/.test(t.slice(0,600))           // CSS junk
    || (t.match(/https?:\/\//g)||[]).length > 8;               // link-dump junk
}
/* ---- Galat-video guard: har route ko apni pehchan saabit karni hogi ----
   Route jo title/channel/videoId de, woh link wale video se match kare;
   caption URL mein jo videoId ho wohi link wala ho; aur jis route ke paas
   koi pehchan nahi (proxy timedtext), uska transcript title ke topic
   shabdon se match kare. Mismatch = reject, notes outline se banenge,
   galat video ke notes kabhi nahi. */
const IDENTITY_STOP=new Set("the a an and or of to in for on with by at from this that it is are was were be been as class lecture video complete full part chapter topic study studies exam exams bank banking ssc railway upsc board live marathon session special".split(/\s+/));
function identityTokens(s){
  return [...new Set(normWords(s||"").filter(w=>w.length>=3&&!/^\d+$/.test(w)))];
}
function tokenOverlap(a,b){
  const A=new Set(a),B=new Set(b);
  if(!A.size||!B.size) return 0;
  let inter=0; for(const w of A) if(B.has(w)) inter++;
  return inter/Math.min(A.size,B.size);
}
function identityMismatch(expected,actual){
  if(!expected||!actual) return false;
  const e=identityTokens(expected),a=identityTokens(actual);
  if(!e.length||!a.length) return false;
  return tokenOverlap(e,a)<0.34;
}
function verifyRouteIdentity(id,meta,ctx){
  if(!meta) return true;
  const routeId=meta.videoId||meta.id||(meta.url?parseVideoId(meta.url):null);
  if(routeId&&routeId!==id) return false;
  const expTitle=(ctx&&ctx.title)||(videoMeta&&videoMeta.id===id?videoMeta.title:"");
  const expAuthor=(ctx&&ctx.author)||(videoMeta&&videoMeta.id===id?videoMeta.author:"");
  if(identityMismatch(expTitle,meta.title)) return false;
  if(identityMismatch(expAuthor,meta.author||meta.channel||meta.uploader)) return false;
  return true;
}
function idsInUrl(url){
  let s=String(url||"");
  try{ s=decodeURIComponent(s); }catch(e){}
  const ids=new Set();
  const patterns=[/[?&]v=([A-Za-z0-9_-]{11})/g,/\/captions\/([A-Za-z0-9_-]{11})/g,
    /\/streams\/([A-Za-z0-9_-]{11})/g,/\/videos\/([A-Za-z0-9_-]{11})/g,
    /\/vi\/([A-Za-z0-9_-]{11})\//g,/youtu\.be\/([A-Za-z0-9_-]{11})/g,
    /\/(?:live|shorts|embed)\/([A-Za-z0-9_-]{11})/g];
  for(const p of patterns){ let m; while((m=p.exec(s))) ids.add(m[1]); }
  return ids;
}
function verifyCaptionUrl(url,id,allowOpaque){
  const ids=idsInUrl(url);
  if(ids.size) return ids.size===1&&ids.has(id); // URL mein doosra videoId = galat video
  return !!allowOpaque; // opaque URL sirf tab, jab parent response pehchan de chuka ho
}
function skeletonWord(w){ return w.replace(/(.)\1+/g,"$1"); } // error/eror, grammar/gramar ek jaise
function transcriptMatchesVideo(text,id,ctx){
  const expTitle=(ctx&&ctx.title)||(videoMeta&&videoMeta.id===id?videoMeta.title:"");
  const expAuthor=(ctx&&ctx.author)||(videoMeta&&videoMeta.id===id?videoMeta.author:"");
  const topic=identityTokens(expTitle).filter(w=>w.length>=4&&!IDENTITY_STOP.has(w));
  if(!topic.length) return false; // pehchan hi nahi toh bina-pehchan route par bharosa nahi
  if(!text||text.trim().length<1200) return false; // chhota text topic saabit nahi kar sakta
  const words=new Set(normWords(text).map(skeletonWord));
  const hits=topic.filter(w=>words.has(skeletonWord(w))).length;
  const authorHits=identityTokens(expAuthor).filter(w=>w.length>=4&&words.has(skeletonWord(w))).length;
  return hits>=2||(hits>=1&&authorHits>=1);
}
function recordCaption(text,ctx){
  const t=(text||"").trim();
  if(ctx&&ctx.run!==captionRunSeq) return ""; // purani race ka late result: phenk do
  if(t&&!isJunkCaption(t)&&t.length>captionBest.length) captionBest=t;
  return (t&&!isJunkCaption(t))?t:"";
}
/* verified=true: route ne videoId/title/channel match karke dikhaya.
   verified=false: sirf topic-match par hi transcript chalega. */
function acceptCaption(text,id,ctx,verified){
  const t=(text||"").trim();
  if(!t||isJunkCaption(t)) return "";
  if(ctx&&ctx.run!==captionRunSeq) return "";
  if(!verified&&!transcriptMatchesVideo(t,id,ctx)) return "";
  return recordCaption(t,ctx);
}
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
async function captionsFromTracks(tracks,id,ctx){
  for(const tr of (tracks||[]).slice(0,4)){
    if(!tr.baseUrl) continue;
    // Track URL mein link wala videoId hona hi chahiye, warna galat video ka track hai
    if(!verifyCaptionUrl(tr.baseUrl,id,false)) continue;
    for(const fmt of ["json3","vtt",""]){
      const raw=await fetchText(tr.baseUrl+(fmt?"&fmt="+fmt:""),null,12000);
      const text=acceptCaption(parseCaptionText(raw),id,ctx,true); if(validCaption(text)) return text;
    }
    // English translation of any track
    const raw=await fetchText(tr.baseUrl+"&fmt=json3&tlang=en",null,12000);
    const text=acceptCaption(parseCaptionText(raw),id,ctx,true); if(validCaption(text)) return text;
  }
  return "";
}
async function strategyTimedtext(id,ctx){
  // URL mein videoId hum khud daal rahe hain: request hi pehchan hai
  const urls=[];
  for(const l of ["en","en-IN","hi","hi-IN"]) for(const kind of ["","&kind=asr"]){
    urls.push(`https://www.youtube.com/api/timedtext?v=${id}&lang=${l}${kind}&fmt=json3`);
    urls.push(`https://video.google.com/timedtext?v=${id}&lang=${l}${kind}`);
  }
  const results=await Promise.all(urls.map(u=>fetchText(u,null,10000)));
  for(const raw of results){ const text=acceptCaption(parseCaptionText(raw),id,ctx,true); if(validCaption(text)) return text; }
  throw new Error("timedtext-empty");
}
async function strategyInnertube(id,ctx){
  const body={context:{client:{clientName:"ANDROID",clientVersion:"19.09.37",androidSdkVersion:30,hl:"en",gl:"IN"}},videoId:id};
  const raw=await fetchText("https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
    {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)},15000);
  let j=null; try{ j=JSON.parse(raw); }catch(e){}
  const v=(j&&j.videoDetails)||{};
  // Player response ki pehchan link wale video se match kare tabhi tracks chalenge
  if(!verifyRouteIdentity(id,{videoId:v.videoId,title:v.title,author:v.author},ctx))
    throw new Error("innertube-mismatch");
  const text=await captionsFromTracks(captionTracksFromPlayer(raw),id,ctx);
  if(validCaption(text)) return text; throw new Error("innertube-empty");
}
function watchPageIdentity(raw,id,ctx){
  // Watch page tabhi sach, jab usme link wala videoId aur title/channel match kare
  if(!raw) return false;
  const hasId=raw.includes('"videoId":"'+id+'"')||raw.includes("watch?v="+id);
  if(!hasId) return false;
  const tm=raw.match(/"videoDetails":\{[^}]*?"title":"((?:\\.|[^"\\])*)"/);
  const am=raw.match(/"videoDetails":\{[^}]*?"author":"((?:\\.|[^"\\])*)"/);
  let title="",author="";
  try{ if(tm) title=JSON.parse('"'+tm[1]+'"'); }catch(e){}
  try{ if(am) author=JSON.parse('"'+am[1]+'"'); }catch(e){}
  return verifyRouteIdentity(id,{videoId:id,title,author},ctx);
}
async function strategyProxies(id,ctx){
  const targets=[
    {kind:"timedtext",url:`https://www.youtube.com/api/timedtext?v=${id}&lang=en&fmt=json3`},
    {kind:"timedtext",url:`https://www.youtube.com/api/timedtext?v=${id}&lang=hi&fmt=json3`},
    {kind:"watch",url:`https://www.youtube.com/watch?v=${id}`},
  ];
  const proxies=[
    u=>"https://api.allorigins.win/raw?url="+encodeURIComponent(u),
    u=>"https://api.codetabs.com/v1/proxy?quest="+encodeURIComponent(u),
    u=>"https://corsproxy.io/?url="+encodeURIComponent(u),
    u=>"https://proxy.cors.sh/"+u,
  ];
  const jobs=[];
  for(const t of targets) for(const px of proxies)
    jobs.push(fetchText(px(t.url),null,15000).then(raw=>({kind:t.kind,raw})));
  const results=await Promise.all(jobs);
  for(const {kind,raw} of results){
    if(!raw) continue;
    if(kind==="watch"){
      // Page ki pehchan match na ho toh uske captionTracks bhi nahi chalenge
      // (recommended/doosre video ke tracks yahi se ghuste the)
      if(!watchPageIdentity(raw,id,ctx)) continue;
      const m=raw.match(/"captionTracks":(\[.*?\])/s);
      if(m){ try{ const text=await captionsFromTracks(JSON.parse(m[1]),id,ctx); if(validCaption(text)) return text; }catch(e){} }
      continue;
    }
    if(/^\s*(\{|<\?xml|WEBVTT)/.test(raw) || raw.includes("<text") || raw.includes("-->")){
      // Proxy timedtext ke paas pehchan nahi: topic-match par hi chalega
      const text=acceptCaption(parseCaptionText(raw),id,ctx,false); if(validCaption(text)) return text;
    }
  }
  throw new Error("proxy-empty");
}
async function strategyInvidious(id,ctx){
  let hosts=["https://yt.chocolatemoo53.com","https://yewtu.be","https://inv.nadeko.net","https://invidious.nerdvpn.de","https://invidious.jing.rocks","https://invidious.privacyredirect.com"];
  try{
    const raw=await fetchText("https://api.invidious.io/instances.json?sort_by=type,users",null,8000);
    const list=JSON.parse(raw).filter(x=>x[1]&&x[1].type==="https"&&x[1].api).slice(0,8).map(x=>x[1].uri);
    hosts=[...new Set([...list,...hosts])];
  }catch(e){}
  const jobs=hosts.map(async host=>{
    const raw=await fetchText(`${host}/api/v1/captions/${id}`,null,12000);
    if(!raw||!raw.trim().startsWith("{")) throw new Error("inv-empty");
    const j=JSON.parse(raw);
    if(j.videoId&&j.videoId!==id) throw new Error("inv-mismatch");
    const caps=(j.captions||[]).sort((a,b)=>(((b.languageCode||b.language_code)||"").startsWith("en")?1:0)-(((a.languageCode||a.language_code)||"").startsWith("en")?1:0));
    for(const cap of caps.slice(0,3)){
      if(!cap.url) continue;
      const fileUrl=cap.url.startsWith("http")?cap.url:host+cap.url;
      // Caption file ke URL mein link wala videoId hona hi chahiye
      if(!verifyCaptionUrl(fileUrl,id,false)) continue;
      const file=await fetchText(fileUrl,null,12000);
      const text=acceptCaption(parseCaptionText(file),id,ctx,true); if(validCaption(text)) return text;
    }
    throw new Error("inv-no-file");
  });
  return Promise.any(jobs);
}
async function strategyPiped(id,ctx){
  const apis=["https://pipedapi.kavin.rocks","https://pipedapi.adminforge.de","https://api.piped.yt","https://pipedapi.reallyaweso.me","https://pipedapi.leptons.xyz","https://pipedapi-libre.kavin.rocks"];
  const jobs=apis.map(async api=>{
    const raw=await fetchText(`${api}/streams/${id}`,null,12000);
    const j=JSON.parse(raw);
    // Streams response ka title/channel link wale video se match kare tabhi subtitles
    if(!verifyRouteIdentity(id,{videoId:j.videoId||j.id,title:j.title,author:j.uploader},ctx))
      throw new Error("piped-mismatch");
    const subs=(j.subtitles||[]).sort((a,b)=>((b.code||"").startsWith("en")?1:0)-((a.code||"").startsWith("en")?1:0));
    for(const sub of subs.slice(0,3)){
      if(!sub.url) continue;
      // Subtitle URL opaque ho sakta hai (parent pehchan de chuka), par doosra videoId nahi chalega
      if(!verifyCaptionUrl(sub.url,id,true)) continue;
      const file=await fetchText(sub.url,null,12000);
      const text=acceptCaption(parseCaptionText(file),id,ctx,true); if(validCaption(text)) return text;
    }
    throw new Error("piped-empty");
  });
  return Promise.any(jobs);
}
async function strategyTranscribeApi(id,ctx){
  // Free no-key transcript API. Browser CORS kabhi roke toh baaki routes hain.
  // Iska title/channel link wale video se match na ho toh transcript phenk do
  // (galat video ke notes yahi se aaye the).
  const raw=await fetchText("https://transcribeyoutube.com/api/transcript",
    {method:"POST",headers:{"Content-Type":"application/json"},
     body:JSON.stringify({url:"https://www.youtube.com/watch?v="+id,lang:"en"})},30000);
  if(!raw) throw new Error("transcribe-empty");
  const j=JSON.parse(raw);
  const meta={videoId:j.videoId||j.id||j.video_id,url:j.url,title:j.title,author:j.channel||j.author};
  if(!verifyRouteIdentity(id,meta,ctx)) throw new Error("transcribe-mismatch");
  const hasIdentity=!!(meta.videoId||meta.url||meta.title||meta.author);
  if(j.title && videoMeta && videoMeta.id===id && !videoMeta.title) videoMeta.title=j.title;
  if(j.channel && videoMeta && videoMeta.id===id && !videoMeta.author) videoMeta.author=j.channel;
  const text=acceptCaption((j.transcript||[]).map(x=>x.text||"").join(" "),id,ctx,hasIdentity);
  if(validCaption(text)) return text;
  throw new Error("transcribe-empty");
}
async function strategyTimedtextList(id,ctx){
  const raw=await fetchText(`https://www.youtube.com/api/timedtext?type=list&v=${id}`,null,10000);
  if(!raw) throw new Error("list-empty");
  const doc=new DOMParser().parseFromString(raw,"text/xml");
  const tracks=[...doc.querySelectorAll("track")].map(n=>({
    lang:n.getAttribute("lang_code")||"", name:n.getAttribute("name")||""}))
    .sort((a,b)=>(b.lang.startsWith("en")?1:0)-(a.lang.startsWith("en")?1:0));
  for(const tr of tracks.slice(0,4)){
    for(const extra of ["",`&name=${encodeURIComponent(tr.name)}`,"&tlang=en"]){
      const file=await fetchText(`https://www.youtube.com/api/timedtext?v=${id}&lang=${tr.lang}${extra}&fmt=json3`,null,10000);
      const text=acceptCaption(parseCaptionText(file),id,ctx,true);
      if(validCaption(text)) return text;
    }
  }
  throw new Error("list-empty");
}
/* Video description + chapter timestamps (outline notes ke liye) */
function parseChaptersFromText(desc){
  const out=[];
  for(const line of String(desc||"").split(/\n+/)){
    const m=line.trim().match(/^(?:\[)?(\d{1,2}:\d{2}(?::\d{2})?)(?:\])?\s*[-–—:.)]*\s+(.{3,90})$/);
    if(m) out.push({time:m[1],title:m[2].trim()});
  }
  return out.slice(0,40);
}
function mergeVideoDetails(id,d){
  if(!d) return false;
  // Title/channel/videoId mismatch wala details (description/chapters bhi) reject
  if(!verifyRouteIdentity(id,d)) return false;
  // Purane video ka late details naye video ka meta na badle
  if(videoMeta && videoMeta.id!==id) return false;
  if(!videoMeta) videoMeta={id,title:"",author:"",thumb:"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg",url:"https://www.youtube.com/watch?v="+id};
  if(d.title && !videoMeta.title) videoMeta.title=d.title;
  if(d.author && !videoMeta.author) videoMeta.author=d.author;
  if(d.description && (!videoMeta.description || d.description.length>videoMeta.description.length)) videoMeta.description=d.description;
  if(d.keywords && d.keywords.length) videoMeta.keywords=[...new Set([...(videoMeta.keywords||[]),...d.keywords])].slice(0,30);
  if(d.duration && !videoMeta.duration) videoMeta.duration=d.duration;
  const chapters=(d.chapters&&d.chapters.length)?d.chapters:parseChaptersFromText(videoMeta.description);
  if(chapters.length && !(videoMeta.chapters&&videoMeta.chapters.length)) videoMeta.chapters=chapters;
  return true;
}
async function fetchVideoDetails(id){
  const jobs=[];
  // InnerTube player: description, keywords, duration, chapters
  jobs.push((async()=>{
    const body={context:{client:{clientName:"ANDROID",clientVersion:"19.09.37",androidSdkVersion:30,hl:"en",gl:"IN"}},videoId:id};
    const raw=await fetchText("https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
      {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)},15000);
    const j=JSON.parse(raw); const v=j.videoDetails||{};
    let chapters=[];
    const panels=JSON.stringify(j.engagementPanels||[]).match(/"chapterRenderer":\{"title":\{"simpleText":"([^"]+)"\},"timeRangeStartMillis":(\d+)/g)||[];
    chapters=panels.map(x=>{const m=x.match(/"simpleText":"([^"]+)".*?(\d+)$/);if(!m)return null;
      const sec=Math.round(+m[2]/1000);const mm=String(Math.floor(sec/60)).padStart(2,"0"),ss=String(sec%60).padStart(2,"0");
      return {time:mm+":"+ss,title:m[1]};}).filter(Boolean);
    mergeVideoDetails(id,{videoId:v.videoId,title:v.title,author:v.author,description:v.shortDescription,
      keywords:v.keywords||[],duration:v.lengthSeconds?Math.round(v.lengthSeconds/60)+" min":"",chapters});
  })().catch(()=>{}));
  // Piped mirrors: description + chapters
  for(const api of ["https://pipedapi.kavin.rocks","https://pipedapi.adminforge.de","https://api.piped.yt","https://pipedapi.reallyaweso.me"]){
    jobs.push((async()=>{
      const j=JSON.parse(await fetchText(`${api}/streams/${id}`,null,12000));
      mergeVideoDetails(id,{videoId:j.videoId||j.id,title:j.title,author:j.uploader,description:j.description,
        duration:j.duration?Math.round(j.duration/60)+" min":"",
        chapters:(j.chapters||[]).map(c=>({time:String(Math.floor((c.start||0)/60)).padStart(2,"0")+":"+String((c.start||0)%60).padStart(2,"0"),title:c.title}))});
    })().catch(()=>{}));
  }
  // Invidious mirrors: description + keywords
  for(const host of ["https://yt.chocolatemoo53.com","https://yewtu.be","https://inv.nadeko.net","https://invidious.nerdvpn.de","https://invidious.privacyredirect.com"]){
    jobs.push((async()=>{
      const j=JSON.parse(await fetchText(`${host}/api/v1/videos/${id}`,null,12000));
      mergeVideoDetails(id,{videoId:j.videoId,title:j.title,author:j.author,description:j.description,
        keywords:j.keywords||[],duration:j.lengthSeconds?Math.round(j.lengthSeconds/60)+" min":""});
    })().catch(()=>{}));
  }
  // Watch page via backup routes: shortDescription nikaalo
  for(const px of [u=>"https://api.allorigins.win/raw?url="+encodeURIComponent(u),
                   u=>"https://api.codetabs.com/v1/proxy?quest="+encodeURIComponent(u)]){
    jobs.push((async()=>{
      const raw=await fetchText(px("https://www.youtube.com/watch?v="+id),null,15000);
      if(!watchPageIdentity(raw,id)) return; // page hi doosre video ka hai toh description bhi usi ka hoga
      const m=raw&&raw.match(/"shortDescription":"((?:\\.|[^"\\])*)"/);
      if(m) mergeVideoDetails(id,{description:JSON.parse('"'+m[1]+'"')});
      const km=raw&&raw.match(/"keywords":\[([^\]]*)\]/);
      if(km) mergeVideoDetails(id,{keywords:JSON.parse("["+km[1]+"]")});
    })().catch(()=>{}));
  }
  await Promise.race([Promise.allSettled(jobs),new Promise(r=>setTimeout(r,16000))]);
  return videoMeta;
}
async function fetchCaptionsRace(id,onProgress){
  const strategies=[
    ["Transcript service",strategyTranscribeApi],
    ["YouTube captions",strategyTimedtext],["Caption track list",strategyTimedtextList],
    ["YouTube player captions",strategyInnertube],
    ["Caption mirrors",strategyInvidious],["Subtitle mirrors",strategyPiped],["Backup routes",strategyProxies],
  ];
  captionBest="";
  const ctx={id,run:++captionRunSeq,
    title:(videoMeta&&videoMeta.id===id?videoMeta.title:"")||"",
    author:(videoMeta&&videoMeta.id===id?videoMeta.author:"")||""};
  let done=0;
  return await new Promise((resolve)=>{
    let settled=false;
    const finish=(text)=>{ if(!settled){ settled=true;
      const out=text||captionBest||"";
      captionRunSeq++; // race khatam: late aane wale results ab kahin nahi ghusenge
      resolve(out); } };
    // Zyada se zyada itna wait; uske baad jo mila (partial bhi) usi se notes banenge
    const cap=setTimeout(()=>finish(captionBest),22000);
    const jobs=strategies.map(([name,fn])=>fn(id,ctx).then(text=>{
        if(ctx.run===captionRunSeq) recordCaption(text,ctx);
        if(text && text.trim().length>=1200){ clearTimeout(cap); if(onProgress)onProgress(name+" found"); finish(text); }
        return text;
      }).catch(e=>{ done++; if(onProgress)onProgress(`Trying captions… (${done}/${strategies.length} routes checked)`); return ""; }));
    Promise.allSettled(jobs).then(()=>{ clearTimeout(cap); finish(captionBest); });
  });
}
async function fetchCaptions() {
  const id = parseVideoId(els.ytUrl.value);
  if (!id) { setStatus(els.metaStatus, "Paste a valid YouTube link first.", "err"); return ""; }
  if (!videoMeta || videoMeta.id !== id) await fetchMeta();
  setStatus(els.metaStatus, "Fetching captions automatically…");
  const [text] = await Promise.all([
    fetchCaptionsRace(id,(m)=>setStatus(els.metaStatus,m)),
    fetchVideoDetails(id),
  ]);
  if (videoMeta && videoMeta.id !== id) return ""; // beech mein naya link aa gaya: purana result phenk do
  if (anyCaption(text)) { captionsOk(text); return text; }
  // Captions na milein toh bhi koi block nahi: outline notes banenge
  setStatus(els.metaStatus, "Captions were not available, so outline notes will be made from the video title, description and chapters.", "ok");
  return "";
}
function captionsOk(text) {
  els.transcript.value = text;
  updateStats();
  setStatus(els.metaStatus, "✓ Captions found. Generating your notes…", "ok");
}

els.fetchCaptionsBtn.addEventListener("click", fetchCaptions);

/* ---------------- Transcript saaf karna ---------------- */
function toRoman(text) {
  let x = String(text || "");
  if (window.PadhPdf && window.PadhPdf.transliterateDevanagari) {
    x = window.PadhPdf.transliterateDevanagari(x);
  }
  // Common ASR spellings -> readable Roman Hinglish / English terms
  const fixes = [
    [/\breshiyo\b/gi,"ratio"],[/\bresho\b/gi,"ratio"],[/\bparsent\b/gi,"percent"],
    [/\bparsentage\b/gi,"percentage"],[/\bpratishat\b/gi,"percent"],
    [/\bsamaanu?paat\b/gi,"proportion"],[/\banupaat\b/gi,"ratio"],
    [/\bsavaal\b/gi,"sawaal"],[/\bjavaab\b/gi,"jawaab"],[/\bmatalab\b/gi,"matlab"],
    [/\bsamajh\b/gi,"samajh"],[/\bdhayaan\b/gi,"dhyaan"],[/\bdekhi?ye\b/gi,"dekhiye"],
    [/\bkarate\b/gi,"karte"],[/\bhotaa\b/gi,"hota"],[/\bhotee\b/gi,"hoti"],
    [/\bchaahi?ye\b/gi,"chahiye"],[/\bliye\b/gi,"liye"],[/\bkyaa\b/gi,"kya"],
    [/\bnahi[mn]?\b/gi,"nahi"],[/\bhai[mn]\b/gi,"hai"],[/\bme[mn]\b/gi,"mein"],
    [/\bse[mn]\b/gi,"se"],[/\bko[mn]\b/gi,"ko"],[/\baur\b/gi,"aur"],
    [/\bpaart\b/gi,"part"],[/\bseshan\b/gi,"session"],[/\bproporshan\b/gi,"proportion"],
    [/\binakam\b/gi,"income"],[/\beksapendichar\b/gi,"expenditure"],[/\bvailyoo\b/gi,"value"],
    [/\byoonitaree\b/gi,"unitary"],[/\bmethad\b/gi,"method"],[/\bkveshchan\b/gi,"question"],
    [/\bsapoj\b/gi,"suppose"],[/\bthard\b/gi,"third"],[/\bphorth\b/gi,"fourth"],
    [/\beliment\b/gi,"element"],[/\bvaatar\b/gi,"water"],[/\bleetar\b/gi,"litre"],
    [/\btopik\b/gi,"topic"],[/\baproch\b/gi,"approach"],[/\bsolv\b/gi,"solve"],
    [/\btaaim\b/gi,"time"],[/\bknpleet\b/gi,"complete"],[/\bchenj\b/gi,"change"],
    [/\bbailensing\b/gi,"balancing"],[/\bgoldan\b/gi,"golden"],[/\brools\b/gi,"rules"],
    [/\bmaijik\b/gi,"magic"],[/\bvet\b/gi,"weight"],[/\bsinpal\b/gi,"simple"],
    [/\bmeening\b/gi,"meaning"],[/\bsevings\b/gi,"savings"],[/\bphlor\b/gi,"floor"],[/\btophee\b/gi,"toffee"],[/\bprodakt\b/gi,"product"],[/\bstaarta\b/gi,"start"],[/\bdephineshan\b/gi,"definition"],[/\bdiskas\b/gi,"discuss"],[/\bsailaree\b/gi,"salary"],[/\bphiksd\b/gi,"fixed"],[/\bsevan\b/gi,"seven"],[/\bproporshanal\b/gi,"proportional"],[/\bpraais\b/gi,"price"],[/\bprophit\b/gi,"profit"],[/\bkejee\b/gi,"kg"],[/\bleval\b/gi,"level"],[/\bbesik\b/gi,"basic"],[/\bedavaans\b/gi,"advanced"],[/\bsinpala?\b/gi,"simple"],[/\bkainsil\b/gi,"cancel"],[/\bgalat\b/gi,"galat"],[/\b Oph\b/g," of"],[/\boph\b/gi,"of"],
    [/\baartikal\b/gi,"article"],[/\bpronaauna?\b/gi,"pronoun"],[/\bvarb\b/gi,"verb"],
    [/\bnaaun\b/gi,"noun"],[/\bsabjekt\b/gi,"subject"],[/\bprep[aa]?\w*ishan\b/gi,"preposition"],
    [/\bknjakshan\b/gi,"conjunction"],[/\bjarnd\b/gi,"gerund"],[/\bnyoomaral\b/gi,"numeral"],
    [/\bobjektiv\b/gi,"objective"],[/\bsabjektiv\b/gi,"subjective"],[/\bsingyular\b/gi,"singular"],
    [/\bplyural\b/gi,"plural"],[/\badjektiv\b/gi,"adjective"],[/\bera[ar]\b/gi,"error"],
    [/\bdetekshan\b/gi,"detection"],[/\bgraamar\b/gi,"grammar"],[/\bsentens\b/gi,"sentence"],
    [/\bklaaj\b/gi,"clause"],[/\bphrej\b/gi,"phrase"],[/\binfintiv\b/gi,"infinitive"],
    [/\brijalt\b/gi,"result"],[/\bknpanee\b/gi,"company"],[/\bekyooresee\b/gi,"accuracy"],
    [/\bvedanesade\b/gi,"wednesday"],[/\bklaas\b/gi,"class"],[/\bbaich\b/gi,"batch"],
    [/\bsingal\b/gi,"single"],[/\bentitee\b/gi,"entity"],[/\bbitaveen\b/gi,"between"],
    [/\bnegetiv\b/gi,"negative"],[/\bphorm\b/gi,"form"],[/\baaee\s+enajee\b/gi,"ing"],
    [/\bprepa\s+ishan\b/gi,"preposition"],[/prepa.ishan/gi,"preposition"],
    [/\bsaaid\b/gi,"side"],[/\bvarba\b/gi,"verb"],[/\bsinpalee\b/gi,"simply"],
    [/\btebal\b/gi,"table"],[/\bsheyar\b/gi,"share"],[/\bholdars\b/gi,"holders"],
    [/\bchailenjes\b/gi,"challenges"],[/\bkesa\b/gi,"case"],
  ];
  for (const [re, rep] of fixes) x = x.replace(re, rep);
  /* Safety: koi bhi bacha hua Devanagari akshar preview mein kabhi na dikhe */
  x = x.replace(/[\u0900-\u097F]/g, "");
  return x.replace(/\s+/g, " ").trim();
}
function normWords(text) {
  return toRoman(text).toLowerCase().replace(/[^a-z0-9%\s]/g, " ").split(/\s+/).filter(Boolean);
}
function cleanTranscript(raw) {
  let s = String(raw || "");
  s = s.replace(/^\uFEFF/, "");
  s = s.replace(/^WEBVTT.*$/gm, "");
  s = s.replace(/^(Kind|Language):.*$/gm, "");
  s = s.replace(/^\d+\s*$/gm, "");
  s = s.replace(/\d{1,2}:\d{2}(:\d{2})?([.,]\d+)?\s*-->\s*\d{1,2}:\d{2}(:\d{2})?([.,]\d+)?/g, " ");
  s = s.replace(/\[\d{1,2}:\d{2}(:\d{2})?\]/g, " ");
  s = s.replace(/(^|\n)\s*\d{1,2}:\d{2}(:\d{2})?\s+/g, "$1");
  s = s.replace(/<[^>]+>/g, " ");
  s = s.replace(/\[(music|applause|laughter|inaudible)\]/gi, " ");
  s = s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");

  /* Rolling ASR captions: har nayi line pichli line ko dohrati hai.
     Word-stream banao aur suffix/prefix overlap hata kar sirf naye shabd jodo. */
  const lines = s.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  let stream = [];
  const seenLines = new Set();
  for (const rawLine of lines) {
    const line = toRoman(rawLine);
    const words = line.split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    const key = words.join(" ").toLowerCase();
    if (seenLines.has(key)) continue;
    seenLines.add(key);
    // Sabse lamba overlap: stream ka suffix == nayi line ka prefix
    let overlap = 0;
    const normTok = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/(.)\1+/g, "$1").replace(/a$/, "");
    const maxOv = Math.min(stream.length, words.length);
    for (let k = maxOv; k >= 2; k--) {
      const suf = stream.slice(-k).map(normTok).join(" ");
      const pre = words.slice(0, k).map(normTok).join(" ");
      if (suf === pre) { overlap = k; break; }
    }
    // Line ka bada hissa stream ke aakhir mein pehle se hai (ASR revision) toh
    // sirf woh shabd jodo jo stream mein nahi hain
    if (!overlap && words.length >= 6) {
      const tail = new Set(stream.slice(-40).map(normTok));
      const fresh = words.filter((w) => !tail.has(normTok(w)));
      if (fresh.length <= 2) continue;
    }
    // Nayi line poori stream ke andar pehle aa chuki hai toh skip
    if (overlap === words.length) continue;
    stream = stream.concat(words.slice(overlap));
  }
  s = stream.join(" ");
  // Consecutive duplicate words aur repeated phrases hatao
  s = s.replace(/\b(\w+)(\s+\1\b)+/gi, "$1");
  for (let n = 6; n >= 3; n--) {
    const re = new RegExp("\\b((?:\\w+\\s+){" + (n - 1) + "}\\w+)(\\s+\\1\\b)+", "gi");
    s = s.replace(re, "$1");
  }
  s = removeRepeatedPhrases(s);
  return toRoman(s);
}
function removeRepeatedPhrases(text) {
  // ASR revision: "behatareen aur gajab ke ... behatareen aur gajab ke ..."
  // Paas-paas dohraaya gaya 4+ shabd ka hissa ek baar rakho (dusra, poora wala).
  let words = String(text || "").split(/\s+/).filter(Boolean);
  const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/(.)\1+/g, "$1").replace(/a$/, "");
  let changed = true, guard = 0;
  while (changed && guard++ < 6) {
    changed = false;
    outer:
    for (let i = 0; i < words.length; i++) {
      for (let j = i + 4; j < Math.min(words.length, i + 28); j++) {
        let k = 0;
        while (j + k < words.length && norm(words[i + k]) === norm(words[j + k]) && norm(words[i + k])) k++;
        if (k >= 4) { words.splice(i, j - i); changed = true; break outer; }
      }
    }
  }
  return words.join(" ");
}
const CLAUSE_START = /^(lekin|magar|aur|toh|to|matlab|yaani|yani|example|for example|maan lo|suppose|isliye|kyunki|kyunki|agar|jab|phir|ab|dekho|samjho|note|important|formula|shortcut|trick|rule|pehle|dusra|teesra|first|second|finally|however|therefore|because|if|when|so)\b/i;
function splitSentences(text) {
  const rawParts = String(text || "")
    .replace(/([.!?])\s+/g, "$1\n")
    .split(/\n+/)
    .map((x) => x.trim())
    .filter((x) => x.length > 2);
  const out = [];
  for (const part of rawParts) {
    const words = part.split(/\s+/).filter(Boolean);
    if (words.length <= 34) { out.push(part); continue; }
    /* Bina full-stop ASR: clause markers par todo, 16-30 shabd ke
       complete-ish sentences banao, beech se kata fragment nahi. */
    let cur = [];
    const flush = () => { if (cur.length >= 5) out.push(cur.join(" ")); cur = []; };
    for (let i = 0; i < words.length; i++) {
      const rest = words.slice(i, i + 3).join(" ");
      if (cur.length >= 16 && CLAUSE_START.test(rest)) flush();
      cur.push(words[i]);
      if (cur.length >= 30) {
        // Agle clause marker tak badhao (max 38) taaki sentence adhoora na kate
        let j = i + 1;
        while (j < words.length && cur.length < 38 && !CLAUSE_START.test(words.slice(j, j + 3).join(" "))) {
          cur.push(words[j]); j++;
        }
        i = j - 1; flush();
      }
    }
    if (cur.length) {
      if (cur.length < 8 && out.length) out[out.length - 1] += " " + cur.join(" ");
      else flush();
    }
  }
  // Short fragments ko agle sentence se jodo; exact/near duplicates hatao
  const merged = [];
  for (const snt of out) {
    const w = snt.split(/\s+/).length;
    if (w < 6 && merged.length) merged[merged.length - 1] += " " + snt;
    else merged.push(snt);
  }
  const seen = new Set(), uniq = [];
  for (const snt of merged) {
    const key = normWords(snt).join(" ");
    if (!key || seen.has(key)) continue;
    seen.add(key); uniq.push(snt);
  }
  return uniq;
}
function similarity(a, b) {
  const A = new Set(normWords(a)), B = new Set(normWords(b));
  if (!A.size || !B.size) return 0;
  let inter = 0; for (const w of A) if (B.has(w)) inter++;
  return inter / Math.min(A.size, B.size);
}
function dedupeSimilar(items, threshold) {
  const out = [];
  for (const item of items) {
    if (!item) continue;
    if (out.some((x) => similarity(x, item) >= (threshold || 0.72))) continue;
    out.push(item);
  }
  return out;
}
function capText(text, max) {
  const x = toRoman(text);
  if (x.length <= max) return x;
  const cut = x.slice(0, max);
  const at = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(", "), cut.lastIndexOf(" "));
  return (at > max * 0.55 ? cut.slice(0, at) : cut).trim().replace(/[,;:]$/, "") + ".";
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
  "matlab yani jaise dekho samjho dhyaan do baat cheez tarah tarike se dosto doston bhai sir ji haan theek achha accha bilkul suno batao bolo samjha aaya gaya raha wala wali agar main bhee aap aapako aapakaa aapake yah yahaan vahaan gayaa hogaa sakataa sakatee jaaegaa jaaegee naheen vaalaa vaalee vaale karataa karate hotaa hotee chaahe kyonki isalie isakaa isakee isake usakaa unakaa unake jisa jise kise kyaa kab kahaan kitanaa kitanee kitane saare sabhee kuchh koee har sabase baraa chhotaa liyaa diyaa kiyaa huaa huee rahaa rahee chalaa chalee aataa aatee jaataa jaatee letaa letee detaa detee bolataa kahataa kahatee samajhataa maanaa maan leke cheej mujhe hoon chaahie chahiye beech saal phir baraabar baithe karenge isako usako inako unako jisko kisko meraa meree teraa teree hamaraa hamaaraa tumhaaraa apanaa apanee apane doosaraa doosaree teesaraa pehalaa pehalee aakhiree vaala vaalee jyaadaa isamen lekin itanaa donon rahegaa rahegee kahaa aise thaa thee baad paas oopar neeche andar baahar peeche aage samane").split(/\s+/));
const CUE = /(important|dhyaan|note karo|yaad rakho|formula|shortcut|trick|rule|definition|matlab|kehte hain|kaha jata|is called|means|always|hamesha|kabhi nahi|exam mein|exam me|question aata|dhyan)/i;
const EXAMPLE_RE = /(example|for instance|maan lo|maan lijiye|suppose|jaise ki|udahaaran|udaharan|let us take|lets take)/i;
const FORMULA_RE = /([A-Za-z0-9%)\]]\s*=\s*[^.;]{2,60}|[0-9]+\s*:\s*[0-9]+|[0-9]+(\.[0-9]+)?\s*%|√\s*[0-9]+|[A-Za-z]\s*\/\s*[A-Za-z0-9]+|x\s*=\s*[0-9]+)/;
function hasFormula(s){
  const x=String(s||"");
  if(/[A-Za-z0-9%)\]]\s*=\s*[^.;]{2,60}/.test(x)) return true;
  if(/√\s*[0-9]+|sqrt\s*[0-9]+/i.test(x)) return true;
  // Ratio 2:3 hai, time 1:30 baje nahi
  const ratio=x.match(/\b(\d{1,3})\s*:\s*(\d{1,3})\b/);
  if(ratio&&+ratio[1]<=30&&+ratio[2]<=30&&!/\b(baje|am|pm|o'clock|time|class|batch)\b/i.test(x)) return true;
  if(/[0-9]+(\.[0-9]+)?\s*%/.test(x)&&/(=|\bof\b|percent|pratishat|ka matlab)/i.test(x)) return true;
  return false;
}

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
  if (words.length < 7) score -= 12;
  if (words.length > 34) score -= 10;
  if (words.length >= 11 && words.length <= 30) score += 5;
  if (/^(aur|lekin|toh|to|phir|ab|yeh|ye|wo|woh)\b/i.test(s.trim())) score -= 4;
  if (/\b(dosto|doston|bhai|samajh aaya|theek hai na|hai na)\b/i.test(s)) score -= 8;
  return score;
}
const HEADING_FILLER=new Set(("mainne aapa aap hum tum aaee enajee pareshaan aapane aapako aapake aapakaa aapakee sakate sakataa sakatee dekhaa dekhe dekho aaegaa aaega aaegee aaegaa hogaa hogee hoga hogi karataa karatee karate rakhanaa lenaa chaahate sirph sab kuchh yah vo jo jab tab agar hee bhee naheen mein kaa kee thaa thee hotaa hotee rahaa rahee gayaa gayee aataa aatee jaataa jaatee letaa letee detaa detee bolataa kahataa samajhataa maanaa cheej mujhe hoon chaahie beech saal phir baraabar karenge isako usako inako unako meraa meree teraa teree hamaraa hamaaraa tumhaaraa apanaa apanee apane doosaraa doosaree pehalaa pehalee aakhiree jyaadaa isamen lekin itanaa donon rahegaa rahegee kahaa aise baad paas oopar neeche andar baahar peeche aage samane klaas baich test baje din samay chalie chaliye sara oke sahee dikhoge dikhegaa lagegaa milegaa padegaa karnaa karnee hone honaa vaalaa vaalee vaale vaala chaahe kyonki isalie isakaa isakee isake usakaa unakaa unake jisa jise kise kyaa kab kahaan kitanaa kitanee kitane saare sabhee koee sabase baraa chhotaa liyaa diyaa kiyaa huaa huee chalaa chalee question questions answer answers example examples lecture class video chapter topic topics point points thing things way ways time times day days student students dost dosto doston bhai sir madam dekhiye suniye bataiye samjhiye dhyaan dhyan matlab yaani yani jaise tarah tarike pehle dusra dusri teesra aakhiri phir abhi yahan wahan kahan kab kya kyun kaise kitna kitni kitne sawaal jawaab baat baatein cheez cheezein log aadmi banda wala wali wale hota hoti hote hoga hogi raha rahi rahe gaya gayi karna karte karta karti karke lena lene dena aana aata aati jaana jaata jaati bolna bolte kehta kehti samajh samjha aaya aayi theek achha accha bilkul haan nahi hai hain tha thi hoga sakta sakti chahiye padega milega hoga honge").split(/\s+/));
const TOPIC_VOCAB=new Set(("error detection grammar subject verb pronoun article preposition conjunction gerund numeral noun adjective adverb tense clause phrase sentence singular plural objective subjective case rule rules ratio proportion percentage percent average profit loss interest speed distance work partnership mixture number series coding decoding puzzle seating blood relation direction inequality syllogism simplification quadratic approximation interpretation banking awareness computer english reasoning quant vocabulary synonym antonym spelling comprehension passage para jumble cloze voice narration degree comparative superlative infinitive participle modal auxiliary determiner quantifier").split(/\s+/));
function isTopicWord(w){
  if(w.length<4||!/^[a-z][a-z-]*$/.test(w)||STOP.has(w)||HEADING_FILLER.has(w)) return false;
  // Transliterated Hindi shabd aksar aa/ee/oo par khatam hote hain; topic shabd nahi
  if(/(aa|ee|oo)$/.test(w)&&!TOPIC_VOCAB.has(w)) return false;
  return true;
}
function titleCaseWords(words){
  return words.map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(" ");
}
function headingFor(chunk, freq, index, opts){
  /* Chapter title chunk ke topic shabdon se: do-shabd wale topic phrase
     (Subject Verb, Error Detection, Ratio Proportion) sabse upar, phir
     title se milte shabd, phir zyada aane wale topic shabd. Filler/Hindi
     bol-chaal ke shabd heading mein kabhi nahi. */
  opts=opts||{};
  const used=opts.used||new Set();
  const titleWords=new Set(normWords(opts.title||"").filter(isTopicWord));
  const uni=new Map(), bi=new Map(), firstAt=new Map();
  let pos=0;
  for(const snt of chunk){
    const words=normWords(snt);
    words.forEach((w,i)=>{
      if(isTopicWord(w)){
        uni.set(w,(uni.get(w)||0)+1);
        if(!firstAt.has(w)) firstAt.set(w,pos);
      }
      const next=words[i+1];
      if(next&&isTopicWord(w)&&isTopicWord(next)){
        const key=w+" "+next;
        bi.set(key,(bi.get(key)||0)+1);
        if(!firstAt.has(key)) firstAt.set(key,pos);
      }
      pos++;
    });
  }
  const globalMax=Math.max(1,...[...(freq?freq.values():[1])]);
  const candidates=[];
  for(const [key,count] of bi){
    const words=key.split(" ");
    const titleBonus=words.filter(w=>titleWords.has(w)).length*3;
    const vocabBonus=words.filter(w=>TOPIC_VOCAB.has(w)).length*4;
    if(count>=2||titleBonus>0||vocabBonus>0)
      candidates.push({heading:titleCaseWords(words),score:count*3+titleBonus+vocabBonus-firstAt.get(key)/100000});
  }
  const topUni=[...uni.entries()]
    .map(([w,count])=>({w,count,score:count+(titleWords.has(w)?3:0)+(TOPIC_VOCAB.has(w)?4:0)-((freq&&freq.get(w)>globalMax*0.6)?2:0)}))
    .sort((a,b)=>b.score-a.score||firstAt.get(a.w)-firstAt.get(b.w));
  if(topUni.length>=2){
    const words=topUni.slice(0,3).map(x=>x.w)
      .sort((a,b)=>firstAt.get(a)-firstAt.get(b));
    // Do shabd kaafi hain jab teesra kamzor ho
    const chosen=(topUni[2]&&topUni[2].score>=topUni[0].score*0.6)?words:words.slice(0,2);
    candidates.push({heading:titleCaseWords(chosen),score:topUni[0].score+1});
  }else if(topUni.length===1){
    candidates.push({heading:titleCaseWords([topUni[0].w]),score:topUni[0].score});
  }
  candidates.sort((a,b)=>b.score-a.score);
  for(const c of candidates){
    if(c.heading&&!used.has(c.heading.toLowerCase())) return c.heading;
  }
  if(candidates.length) return candidates[0].heading;
  return t("docPart")+" "+(index+1);
}
const RULE_RE=/(rule hai|rule yaad|formula|shortcut|trick|always|never|must|should|hamesha|kabhi nahi|yaad rakho|note karo|dhyaan do|dhyan do|kehte hain|is called|means|bhoolna)/i;
function shortRuleFragment(s){
  const x=toRoman(s);
  if(hasFormula(x)) return capText(formulaFragment(x),90);
  // Intro hatao, sirf rule wala hissa rakho: poora sentence repeat nahi hoga
  let core=x
    .replace(/^.*?\brule hai ki\b\s*/i,"")
    .replace(/^.*?\bmatlab hai ki\b\s*/i,"")
    .replace(/^(hamesha\s+)?yaad rakho[,\s]*/i,"")
    .replace(/^rule yaad rakho[,\s]*/i,"")
    .replace(/^kabhi nahi bhoolna[,\s]*/i,"")
    .replace(/^(dhyaan do|dhyan do|note karo)[,\s]*/i,"")
    .replace(/^(aur|toh|to|phir|ab|dekho|samjho|dosto|doston)\b[,\s]*/i,"");
  const clauses=core.split(/[,;]|\blekin\b|\bmagar\b|\baur\b/i).map(c=>c.trim()).filter(c=>c.length>=14);
  if(clauses.length>1){
    const best=clauses.find(c=>RULE_RE.test(c))||clauses.sort((a,b)=>b.length-a.length)[0];
    if(best.length>=core.length*0.45) core=best;
  }
  core=core.charAt(0).toUpperCase()+core.slice(1);
  return tidySentence(capText("Rule: "+core,90));
}
function isRepeatOfPoint(fragment,point){
  // Chhota formula/rule extract repeat nahi hai; lagbhag poora point hi repeat hai
  return similarity(fragment,point)>=0.85&&fragment.length>=point.length*0.7;
}
function revisionForSection(chunk,points){
  /* Quick Revision Table: sirf formula/rule short mein, Key Points ka repeat nahi.
     Formula/rule na ho toh table hi nahi banti. */
  const candidates=(chunk||[])
    .filter(s=>hasFormula(s)||RULE_RE.test(s))
    .map(shortRuleFragment)
    .filter(x=>x&&x.length>=14);
  return dedupeSimilar(candidates,0.72)
    .filter(frag=>!(points||[]).some(pt=>isRepeatOfPoint(frag,pt)))
    .slice(0,3);
}
function nonRepeatSummary(summary,sections,formulas,examples){
  const seen=[...(sections||[]).flatMap(sec=>sec.points||[]),...(formulas||[]),...(examples||[])];
  return (summary||[]).filter(item=>!seen.some(x=>similarity(x,item)>=0.6));
}
function tidySentence(s) {
  let x = capText(s, 300);
  if (!x) return "";
  x = x.charAt(0).toUpperCase() + x.slice(1);
  if (!/[.!?]$/.test(x)) x += ".";
  return x;
}
function formulaFragment(s) {
  const x = toRoman(s);
  const m = x.match(/[^.;]{0,70}(?:[A-Za-z0-9%)\]]\s*=\s*[^.;]{2,70}|[0-9]+\s*:\s*[0-9]+(?:\s*:\s*[0-9]+)?|[0-9]+(?:\.[0-9]+)?\s*%|sqrt\s*[0-9]+)[^.;]{0,50}/i);
  return tidySentence(m ? m[0] : x);
}
function makePracticeQuestions(sections, formulas, examples, sentences, title) {
  const qs = [], answers = []; let ratioQ = 0, percentQ = 0;
  /* Math wale sawal sirf math lecture mein: English/GK lecture ke number
     (rule no, price, time) se ratio/percent sawal banana galat hai. */
  const titleText = String(title || "");
  const isLanguage = /english|grammar|error detection|vocab|comprehension|para ?jumble|cloze|descriptive|essay/i.test(titleText);
  const isMath = !isLanguage && /ratio|proportion|percent|quant|math|arithmetic|algebra|number system|profit|interest|speed|time and work|mixture|average|data interpretation|simplification|quadratic|geometry|mensuration/i.test(titleText);
  const pool = isMath
    ? formulas.concat(examples).concat(sentences.filter((x) => /\d/.test(x)).slice(0, 40))
    : [];
  const used = new Set();
  for (const item of pool) {
    if (qs.length >= 7) break;
    const text = toRoman(item);
    let m;
    // Ratio a:b -> parts of a total
    if (ratioQ < 2 && (m = text.match(/\b(\d{1,3})\s*:\s*(\d{1,3})\b/)) && !used.has("r" + m[0])) {
      const a = +m[1], b = +m[2];
      if (a > 0 && b > 0 && a !== b) {
        used.add("r" + m[0]); ratioQ++;
        const total = (a + b) * 20;
        qs.push("Two quantities are in the ratio " + a + " : " + b + ". If their total is " + total + ", find each quantity.");
        answers.push((total * a / (a + b)) + " and " + (total * b / (a + b)));
        continue;
      }
    }
    // Percent p% of N
    if (percentQ < 2 && (m = text.match(/\b(\d{1,3}(?:\.\d+)?)\s*%/)) && !used.has("p" + m[1])) {
      const p = parseFloat(m[1]);
      if (p > 0 && p < 100) {
        used.add("p" + m[1]); percentQ++;
        const base = 800;
        qs.push("Find " + p + "% of " + base + ". Show the shortcut you use.");
        answers.push(String(Math.round(base * p) / 100));
        continue;
      }
    }
    // Equation with numbers: ask to verify / solve variant
    if ((m = text.match(/\b([A-Za-z])\s*=\s*(\d+(?:\.\d+)?)\s*([+\-*/x])\s*(\d+(?:\.\d+)?)/)) && !used.has("e" + m[0])) {
      used.add("e" + m[0]);
      const a = parseFloat(m[2]), b = parseFloat(m[4]);
      const val = m[3] === "+" ? a + b : m[3] === "-" ? a - b : m[3] === "/" ? (b ? a / b : 0) : a * b;
      qs.push("Using the relation " + m[1] + " = " + m[2] + " " + m[3] + " " + m[4] + " from the lecture, calculate the value of " + m[1] + ".");
      answers.push(String(Math.round(val * 100) / 100));
      continue;
    }
    // Any two numbers: difference / sum practice tied to lecture numbers
    const nums = (text.match(/\b\d{2,5}\b/g) || []).map(Number).filter((n) => n > 0);
    if (nums.length >= 2 && qs.length < 5 && !used.has("n" + nums[0] + "-" + nums[1])) {
      used.add("n" + nums[0] + "-" + nums[1]);
      const big = Math.max(nums[0], nums[1]), small = Math.min(nums[0], nums[1]);
      if (big !== small) {
        qs.push("In the lecture the numbers " + big + " and " + small + " appear. Write them as a ratio in simplest form and find their difference.");
        const g = (function gcd(a, b) { return b ? gcd(b, a % b) : a; })(big, small);
        answers.push((big / g) + " : " + (small / g) + "; difference " + (big - small));
      }
    }
  }
  // Concept questions tied to actual headings (not generic, har chapter alag)
  const templates = isLanguage ? [
    (h) => "Chapter \"" + h + "\": write the main rule in your own words, then write one correct sentence using it.",
    (h) => "Chapter \"" + h + "\": write one wrong sentence on this rule, correct it, and write why it was wrong.",
    (h) => "Chapter \"" + h + "\": which mistake do students make most in this topic? Write the mistake and its correction.",
    (h) => "Chapter \"" + h + "\": make two exam-style error-detection sentences from this chapter and mark the wrong part.",
  ] : [
    (h) => "Chapter \"" + h + "\": write the main rule or formula from this chapter and solve one example using it.",
    (h) => "Chapter \"" + h + "\": explain this topic in 3 lines, then solve one question without seeing the notes.",
    (h) => "Chapter \"" + h + "\": which step is most important in this topic, and what mistake should you avoid?",
    (h) => "Chapter \"" + h + "\": write one question of your own from this chapter and solve it fully.",
  ];
  sections.forEach((sec, idx) => {
    if (qs.length >= 9) return;
    if (sec.points && sec.points.length) {
      qs.push(templates[idx % templates.length](sec.heading));
      answers.push("See chapter: " + sec.heading);
    }
  });
  if (qs.length < 4) {
    qs.push("Write the main formula or rule of " + title + " and solve one example with it.");
    answers.push("See Formulas section");
  }
  // Question + answer hamesha pair mein dedupe karo, warna answer key galat hogi
  const pairs = [];
  qs.forEach((q, i) => {
    if (pairs.some((pr) => similarity(pr.q, q) >= 0.92)) return;
    pairs.push({ q, a: answers[i] || "" });
  });
  const finalQs = pairs.slice(0, 9).map((pr) => pr.q);
  const finalAns = pairs.slice(0, 9).map((pr) => pr.a).filter(Boolean);
  if (finalAns.length) {
    finalQs.push("Answer key: " + pairs.slice(0, 9).map((pr, i) => (i + 1) + ") " + (pr.a && pr.a.length < 40 ? pr.a : "see notes")).join("  "));
  }
  return finalQs.slice(0, 10);
}
function outlineSections(title) {
  const meta = videoMeta || {};
  const sections = [];
  const descLines = String(meta.description || "").split(/\n+/)
    .map((x) => x.trim())
    .filter((x) => x.length > 25 && !/https?:\/\//.test(x) && !/^#/.test(x));
  const descSentences = splitSentences(cleanTranscript(descLines.join(" "))).slice(0, 8);
  const overview = [];
  overview.push("Lecture: " + title + (meta.author ? " by " + meta.author : "") +
    (meta.duration ? " (" + meta.duration + ")" : "") + ".");
  for (const d of descSentences) overview.push(tidySentence(d));
  if (overview.length === 1) overview.push("Watch the lecture once fully, then revise topic by topic using the checklist below.");
  sections.push({ heading: "Lecture Overview", points: overview });

  const chapters = (meta.chapters && meta.chapters.length) ? meta.chapters
    : parseChaptersFromText(meta.description || "");
  for (let i = 0; i < chapters.length; i += 8) {
    sections.push({
      heading: chapters.length > 8 ? "Lecture Chapters " + (Math.floor(i / 8) + 1) : "Lecture Chapters (Timestamps)",
      points: chapters.slice(i, i + 8).map((c) =>
        c.time + " — " + c.title + ": watch this part and note the rule, formula and one example."),
    });
  }
  const topics = [...new Set([...(meta.keywords || []),
    ...title.split(/[^A-Za-z0-9]+/).filter((w) => w.length > 3 && !STOP.has(w.toLowerCase()))])].slice(0, 10);
  if (topics.length) {
    sections.push({ heading: "Key Topics to Revise", points: topics.map((topic) =>
      topic + ": write its definition in your own words, the main rule or formula, and solve one example.") });
  }
  sections.push({ heading: "Study Checklist", points: [
    "Watch the full lecture once without pausing, only to understand the flow.",
    "Watch again topic by topic and add your own points under each heading above.",
    "Write every formula and shortcut on one page and revise it daily.",
    "Solve practice questions notes-closed, then check your mistakes.",
    "Revise these notes after 1 day, 3 days and 7 days.",
  ]});
  return sections;
}

function clearPreview() {
  currentNotes = null;
  if (els.notesSheet) els.notesSheet.innerHTML = '<div class="empty-state"><p class="empty-icon">&#9998;</p><p>Your notes will appear here.</p></div>';
  const box = document.getElementById("previewBox");
  if (box) box.classList.add("hidden-box");
  if (els.quickPdfBar) els.quickPdfBar.classList.add("hidden");
  [els.pdfBtn, els.openPdfBtn, els.printBtn, els.copyBtn, els.mdBtn].forEach((b) => { if (b) b.disabled = true; });
  if (els.pdfStatus) els.pdfStatus.textContent = "";
}
function generateNotes() {
  /* Kabhi block nahi: short/partial captions se bhi notes, aur kuch na mile
     toh title + description + chapters se outline notes. Hamesha notes milenge. */
  clearPreview();
  const raw = els.transcript.value.trim();
  const text = cleanTranscript(raw);
  const title = toRoman(els.notesTitle.value.trim() ||
    (videoMeta && videoMeta.title) || "My Class Notes");
  const detail = els.detail.value;
  const sentences = text ? splitSentences(text) : [];
  let sections = [], formulas = [], examples = [], summary = [], questions = [];
  let notice = "", sourceKind = "captions";

  if (sentences.length) {
    // Lambe lecture par hazaaron pages na banein (iPhone preview blank/crash hota tha):
    // sections cap rakho, chunk bada karke best points chuno.
    const maxSections = detail === "short" ? 8 : detail === "detailed" ? 12 : 10;
    const basePerSection = detail === "short" ? 14 : detail === "detailed" ? 7 : 10;
    const perSection = Math.max(basePerSection, Math.ceil(sentences.length / maxSections));
    const pointsPerSection = detail === "short" ? 4 : detail === "detailed" ? 7 : 6;
    const usedPoints = [];
    const usedHeadings = new Set();
    const freq = wordFreq(sentences);
    for (let i = 0; i < sentences.length; i += perSection) {
      const chunk = sentences.slice(i, i + perSection);
      const rankedAll = chunk.map((x, j) => ({ s: x, j, score: scoreSentence(x, freq) }))
        .sort((a, b) => b.score - a.score);
      const picked = [];
      for (const r of rankedAll) {
        if (picked.length >= pointsPerSection) break;
        const point = tidySentence(r.s);
        if (!point || point.split(/\s+/).length < 6) continue;
        if (usedPoints.some((u) => similarity(u, point) >= 0.65)) continue;
        picked.push({ ...r, point }); usedPoints.push(point);
      }
      picked.sort((a, b) => a.j - b.j);
      if (picked.length) {
        let heading = toRoman(headingFor(chunk, freq, sections.length, { title, used: usedHeadings }));
        if (usedHeadings.has(heading.toLowerCase())) heading += " - Part " + (sections.length + 1);
        usedHeadings.add(heading.toLowerCase());
        const points = picked.map((r) => r.point);
        sections.push({ heading, points, revision: revisionForSection(chunk, points) });
      }
    }
    formulas = dedupeSimilar(sentences.filter((x) => hasFormula(x)).map(formulaFragment).filter(Boolean), 0.7).slice(0, 8);
    examples = dedupeSimilar(sentences.filter((x) => EXAMPLE_RE.test(x) && /\d/.test(x)).map(tidySentence).filter(Boolean), 0.7).slice(0, 4);
    if (!examples.length) examples = dedupeSimilar(sentences.filter((x) => EXAMPLE_RE.test(x)).map(tidySentence).filter(Boolean), 0.7).slice(0, 4);
    const summaryCount = detail === "short" ? 4 : 5;
    const summaryRanked = sentences.map((x, j) => ({ s: x, j, score: scoreSentence(x, freq) }))
      .sort((a, b) => b.score - a.score);
    summary = [];
    for (const r of summaryRanked) {
      if (summary.length >= summaryCount) break;
      const point = tidySentence(r.s);
      // Summary mein Key Points/formulas/examples ka repeat nahi: naya point hi chalega
      if (usedPoints.some((u) => similarity(u, point) >= 0.6)) continue;
      if (formulas.some((u) => similarity(u, point) >= 0.6)) continue;
      if (examples.some((u) => similarity(u, point) >= 0.6)) continue;
      if (summary.some((u) => similarity(u, point) >= 0.6)) continue;
      summary.push(point);
    }
    if (text.length < 800) {
      sourceKind = "partial-captions";
      notice = "Note: These notes were made from the captions available for this video (partial captions). " +
        "Watch the lecture and add your own points to complete them.";
      // Partial captions ke saath outline checklist bhi jod do, notes poore lagein
      const extra = outlineSections(title).filter((sec) => sec.heading !== "Lecture Overview");
      sections = sections.concat(extra).slice(0, 12);
    }
  } else {
    sourceKind = "outline";
    sections = outlineSections(title);
    summary = []; // overview points ka repeat summary mein nahi
    notice = "Note: Full captions were not available for this video, so these are outline notes made from " +
      "the video title, description and chapter timestamps. Watch the lecture and add your own points under each heading.";
  }
  if (!sections.length || !sections[0].points.length) {
    sections = outlineSections(title); sourceKind = "outline";
    if (!notice) notice = "Note: These are outline notes. Watch the lecture and add your own points under each heading.";
  }

  questions = makePracticeQuestions(sections, formulas, examples, sentences, title);

  const styleEl = document.querySelector('input[name="style"]:checked');
  const include = {
    summary: $("incSummary").checked, formulas: $("incFormulas").checked,
    examples: $("incExamples").checked, questions: $("incQuestions").checked,
  };
  const notes = { title, subject: els.subject.value, style: styleEl ? styleEl.value : "board",
    sections, formulas, examples, summary, questions, include, video: videoMeta, lang,
    notice, sourceKind, createdAt: new Date().toISOString(),
    wordCount: text ? text.split(/\s+/).length : 0 };
  notes.html = renderNotesHtml(notes);
  notes.markdown = renderNotesMarkdown(notes);
  currentNotes = notes;
  showNotes(notes);
  saveToHistory(notes);
  setStatus(els.genStatus, sourceKind === "outline"
    ? "✓ Outline notes are ready! Download the PDF or print."
    : "✓ Notes are ready! Download the PDF or print.", "ok");
  return notes;
}
els.generateBtn.addEventListener("click", generateNotes);

function handbookPage(n, pageNo, total, inner, cls) {
  return '<section class="handbook-page ' + (cls || "") + '">' +
    '<div class="page-header"><span>PadhNotes Handbook</span><span>' + esc(n.subject || "Class Notes") + '</span></div>' +
    '<div class="notes-doc">' + inner + '</div>' +
    '<div class="page-footer"><span>Credit: Apurba Laskar</span><span>Section ' + pageNo + ' / ' + total + '</span></div>' +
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
    '<figcaption>The main ideas of this chapter at a glance — concept first, then formula, then practice.</figcaption></figure>';
}
function renderNotesHtml(n) {
  const date = new Date(n.createdAt).toLocaleDateString("en-IN",
    { day: "numeric", month: "long", year: "numeric" });
  const cleanSummary = nonRepeatSummary(n.summary, n.sections, n.formulas, n.examples);
  const appendixParts = [];
  if (n.include.formulas && n.formulas.length) appendixParts.push("Formulas");
  if (n.include.examples && n.examples.length) appendixParts.push("Examples");
  if (n.include.summary && cleanSummary.length) appendixParts.push("Summary");
  const appendixTitle = appendixParts.join(", ").replace(/, ([^,]*)$/, " & $1");
  const hasAppendix = appendixParts.length > 0;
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
    '<p class="cover-credit">Apurba Laskar<span>PadhNotes • Unlimited notes PDF • No login</span></p>' +
    (n.notice ? '<p class="source-notice">' + esc(n.notice) + '</p>' : '');
  h += handbookPage(n, page++, total, cover, "cover-page");

  // Table of contents
  let toc = '<p class="chapter-no">Contents</p><h2>Table of Contents</h2><ol class="toc-list">';
  n.sections.forEach((sec, i) => {
    toc += '<li><b>' + String(i + 1).padStart(2, "0") + '</b><span>' + esc(sec.heading) + '</span><i></i><span>Ch ' + (i + 1) + '</span></li>';
  });
  if (hasAppendix) toc += '<li><b>A</b><span>' + esc(appendixTitle) + '</span><i></i><span>App A</span></li>';
  if (hasPractice) toc += '<li><b>B</b><span>Practice Questions</span><i></i><span>App B</span></li>';
  toc += '</ol>' + conceptDiagram(n);
  h += handbookPage(n, page++, total, toc, "toc-page");

  // Chapter pages
  n.sections.forEach((sec, i) => {
    let body = '<p class="chapter-no">Chapter ' + (i + 1) + '</p><h2>' + esc(sec.heading) + '</h2>';
    body += '<h3>' + t("docKeyPoints") + '</h3><ul>';
    for (const point of sec.points) body += '<li>' + esc(point) + '</li>';
    body += '</ul>';
    const revision = (sec.revision && sec.revision.length) ? sec.revision : revisionForSection(sec.points, sec.points);
    if (revision.length) {
      const rows = revision.slice(0, 3).map((item, j) =>
        '<tr><td>' + (j + 1) + '</td><td>' + esc(capText(item, 110)) + '</td><td>☐</td></tr>').join("");
      body += '<h3>Quick Revision Table</h3><table class="key-table"><thead><tr><th>#</th><th>Formula / Rule to remember</th><th>Done</th></tr></thead><tbody>' + rows + '</tbody></table>';
    }
    /* Concept Map sirf Contents page par; Chapter 1 mein repeat nahi */
    h += handbookPage(n, page++, total, body, "chapter-page");
  });

  // Appendix: formulas / examples / summary
  if (hasAppendix) {
    let body = '<p class="chapter-no">Appendix A</p><h2>' + esc(appendixTitle) + '</h2>';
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
    if (n.include.summary && cleanSummary.length) {
      body += '<div class="summary-box"><h3>' + t("docSummary") + '</h3><ul>';
      for (const item of cleanSummary) body += '<li>' + esc(item) + '</li>';
      body += '</ul></div>';
    }
    h += handbookPage(n, page++, total, body, "appendix-page");
  }

  // Practice questions
  if (hasPractice) {
    let body = '<p class="chapter-no">Appendix B</p><h2>Practice Questions</h2>' +
      '<p>Close the notes and try yourself. Re-read the chapter where you get stuck.</p><div class="q-box"><ol>';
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
  if (n.notice) m += "\n> " + n.notice + "\n";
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
  const mdSummary = nonRepeatSummary(n.summary, n.sections, n.formulas, n.examples);
  if (n.include.summary && mdSummary.length) {
    m += "\n## " + t("docSummary") + "\n";
    for (const s of mdSummary) m += "- " + s + "\n";
  }
  if (n.include.questions && n.questions.length) {
    m += "\n## " + t("docQuestions") + "\n";
    n.questions.forEach((q, i) => { m += (i + 1) + ". " + q + "\n"; });
  }
  m += "\n---\n" + t("docMadeWith") + "\n";
  return m;
}
function showNotes(n) {
  // Purani history mein html/sections aadhe ho sakte hain: pehle data poora karo,
  // taaki preview blank na dikhe aur PDF hamesha bane.
  if (window.PadhPdf && (!n.sections || !n.sections.length)) {
    const full = window.PadhPdf.ensureNotesData(n);
    n.sections = full.sections;
    if (!n.formulas) n.formulas = full.formulas;
    if (!n.examples) n.examples = full.examples;
    if (!n.summary) n.summary = full.summary;
    if (!n.questions || !n.questions.length) n.questions = full.questions;
    if (!n.include) n.include = full.include;
  }
  // Purani history ke Devanagari notes bhi Roman mein dikhao
  n.title = toRoman(n.title || "My Class Notes");
  if (n.sections) n.sections = n.sections.slice(0, 12).map((sec) => {
    const points = dedupeSimilar((sec.points || []).map(tidySentence).filter(Boolean), 0.75).slice(0, 7);
    const revision = (sec.revision && sec.revision.length)
      ? dedupeSimilar(sec.revision.map((x) => capText(x, 95)).filter(Boolean), 0.72)
          .filter((frag) => !points.some((pt) => isRepeatOfPoint(frag, pt))).slice(0, 3)
      : revisionForSection(points, points);
    return { heading: toRoman(sec.heading || "Key Points"), points, revision };
  }).filter((sec) => sec.points.length);
  for (const k of ["formulas", "examples", "summary"]) {
    if (Array.isArray(n[k])) n[k] = dedupeSimilar(n[k].map((x) => capText(x, 300)).filter(Boolean), 0.8);
  }
  /* Questions par similarity-dedupe NAHI: chapter sawal milte-julte hote hain,
     dedupe se sawal kam ho jaate the lekin Answer key purani ginti par reh
     jaati thi (4 sawal, 7 answer). Sirf exact duplicate hatao, jodi salamat. */
  if (Array.isArray(n.questions)) {
    const seenQ = new Set();
    n.questions = n.questions.map((x) => capText(x, 600)).filter((x) => {
      if (!x || seenQ.has(x.toLowerCase())) return false;
      seenQ.add(x.toLowerCase()); return true;
    }).slice(0, 10);
  }
  n.html = n.sections && n.sections.length ? renderNotesHtml(n) : n.html;
  n.markdown = n.sections && n.sections.length ? renderNotesMarkdown(n) : n.markdown;
  els.notesSheet.className = "sheet " + (n.style === "board" ? "sheet-board" : "sheet-clean");
  els.notesSheet.innerHTML = n.html || '<div class="empty-state"><p>Notes ready.</p><p class="muted">Tap PDF download below.</p></div>';
  els.pdfBtn.disabled = els.printBtn.disabled = els.copyBtn.disabled = els.mdBtn.disabled = false;
  if (els.openPdfBtn) els.openPdfBtn.disabled = false;
  if (els.quickPdfBar) els.quickPdfBar.classList.remove("hidden");
  // Asli PDF page count batao (preview sections hain, pages nahi)
  try {
    if (window.PadhPdf && window.jspdf && window.jspdf.jsPDF) {
      const doc = window.PadhPdf.buildPdf(n, window.jspdf.jsPDF);
      const pages = doc.__padhnotesPages || (doc.getNumberOfPages && doc.getNumberOfPages());
      const ps = document.getElementById("pdfStatus");
      if (ps && pages) ps.textContent = "Notes ready: " + n.sections.length + " chapters \u2022 PDF " + pages + " pages. Tap PDF Download.";
      n.pdfPages = pages;
    }
  } catch (e) { /* PDF count na mile toh bhi preview chalega */ }
  // Preview ke head (PDF buttons) par le jao, beech ke blank hisse par nahi
  const panel = els.notesSheet.closest(".preview-panel") || els.notesSheet;
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
}
document.querySelectorAll('input[name="style"]').forEach((r) =>
  r.addEventListener("change", () => {
    if (currentNotes) { currentNotes.style = r.value; showNotes(currentNotes); }
  }));

/* ---------------- PDF / print / copy / download ---------------- */
function safeFileName(title) {
  return (title || "PadhNotes").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 70) || "PadhNotes";
}
/* Text-based PDF: notes data se seedha jsPDF, koi screenshot/canvas nahi.
   Isi liye iPhone par blank PDF nahi aata. Generation synchronous hai,
   taaki tap ka user-gesture download/open ke liye zinda rahe. */
function buildCurrentPdf() {
  if (!currentNotes) throw new Error("Pehle notes generate karo");
  if (!window.PadhPdf) throw new Error("PDF engine load nahi hua");
  if (!window.jspdf || !window.jspdf.jsPDF) throw new Error("jsPDF library load nahi hui");
  const doc = window.PadhPdf.buildPdf(currentNotes, window.jspdf.jsPDF);
  const blob = doc.output("blob");
  if (!blob || blob.size < 800) throw new Error("PDF khaali bana");
  return { blob, fileName: safeFileName(currentNotes.title) + ".pdf",
           pages: doc.__padhnotesPages || 0 };
}
function triggerBlobDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.target = "_blank";           // iPhone Safari: PDF preview khulega, wahan Share > Save to Files
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 60000);
  return url;
}
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
async function ensureJsPdf() {
  if (window.jspdf && window.jspdf.jsPDF) return true;
  // Pehla CDN fail ho toh doosra CDN try karo (page load par bhi preload hota hai)
  for (const src of [
    "https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js",
    "https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js",
  ]) {
    try {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src; script.onload = resolve; script.onerror = reject;
        document.head.appendChild(script);
      });
      if (window.jspdf && window.jspdf.jsPDF) return true;
    } catch (e) { /* agla CDN */ }
  }
  return false;
}
async function downloadPdf() {
  if (!currentNotes) return;
  setStatus(els.pdfStatus, "Making your handbook PDF…");
  try {
    if (!(window.jspdf && window.jspdf.jsPDF)) await ensureJsPdf();
    const { blob, fileName, pages } = buildCurrentPdf();
    triggerBlobDownload(blob, fileName);
    setStatus(els.pdfStatus, IS_IOS
      ? "✓ PDF ready (" + pages + " pages). Agar download shuru na ho toh Open PDF dabao, phir Share > Save to Files."
      : "✓ Handbook PDF downloaded (" + pages + " pages).", "ok");
  } catch (e) {
    setStatus(els.pdfStatus,
      "PDF nahi bana (" + (e && e.message ? e.message : "error") + "). Page refresh karke phir PDF download dabao, ya Print > Save as PDF karo.", "err");
  }
}
async function openPdf() {
  if (!currentNotes) return;
  setStatus(els.pdfStatus, "Opening your handbook PDF…");
  try {
    if (!(window.jspdf && window.jspdf.jsPDF)) await ensureJsPdf();
    const { blob, pages } = buildCurrentPdf();
    const url = URL.createObjectURL(blob);
    const win = window.open(url, "_blank");
    if (!win) window.location.href = url; // popup block ho toh isi tab mein kholo
    setTimeout(() => URL.revokeObjectURL(url), 120000);
    setStatus(els.pdfStatus, IS_IOS
      ? "✓ PDF khul gaya (" + pages + " pages). Save karne ke liye Share > Save to Files dabao."
      : "✓ PDF opened in a new tab (" + pages + " pages).", "ok");
  } catch (e) {
    setStatus(els.pdfStatus,
      "PDF nahi khula (" + (e && e.message ? e.message : "error") + "). Page refresh karke phir try karo.", "err");
  }
}
els.pdfBtn.addEventListener("click", downloadPdf);
if (els.openPdfBtn) els.openPdfBtn.addEventListener("click", openPdf);
if (els.quickPdfBtn) els.quickPdfBtn.addEventListener("click", downloadPdf);
if (els.quickOpenPdfBtn) els.quickOpenPdfBtn.addEventListener("click", openPdf);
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
  // Structured data save karo (html nahi): preview dobara ban jayega aur
  // text-PDF ke liye sections/formulas/questions hamesha milenge.
  const item = { id: Date.now().toString(36), title: notes.title, subject: notes.subject,
    style: notes.style, markdown: notes.markdown,
    sections: notes.sections, formulas: notes.formulas, examples: notes.examples,
    summary: notes.summary, questions: notes.questions, include: notes.include,
    createdAt: notes.createdAt, video: notes.video, wordCount: notes.wordCount, notice: notes.notice, sourceKind: notes.sourceKind,
    videoId: notes.video && notes.video.id ? notes.video.id : "",
    contentTitle: notes.title };
  const list = [item, ...loadHistory().filter((x) =>
    !(item.videoId && (x.videoId === item.videoId || (x.video && x.video.id === item.videoId))) &&
    (x.title !== item.title || x.createdAt !== item.createdAt))];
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
    '<article class="history-card"><h3>' + esc((n.video && n.video.title) || n.contentTitle || n.title) + "</h3>" +
    "<p>" + esc(n.subject || "") + " • " + new Date(n.createdAt).toLocaleDateString("en-IN",
      { day: "numeric", month: "short", year: "numeric" }) + "</p>" +
    '<div class="btn-row"><button class="btn" data-open="' + esc(n.id) + '">' +
      (lang === "hi" ? "Kholo" : "Open") + '</button>' +
    '<button class="btn btn-ghost" data-del="' + esc(n.id) + '">' +
      (lang === "hi" ? "Hatao" : "Delete") + "</button></div></article>"
  ).join("");
  els.historyList.querySelectorAll("[data-open]").forEach((b) =>
    b.addEventListener("click", () => {
      const found = loadHistory().find((x) => x.id === b.dataset.open);
      if (!found) return;
      const n = JSON.parse(JSON.stringify(found));
      // Title/content mismatch guard: video/content title hi sach hai,
      // purani mixed history ka galat title preview/PDF mein na jaye.
      const trueTitle = (n.video && n.video.title) || n.contentTitle || n.title;
      if (trueTitle) n.title = trueTitle;
      if (n.markdown && n.sections && n.sections.length) n.markdown = ""; // showNotes sections se dobara banayega
      if (n.html && n.sections && n.sections.length) n.html = "";
      clearPreview();
      currentNotes = n;
      videoMeta = n.video || null;
      els.transcript.value = "";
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
  /* Link + tap = notes hamesha. Captions milein toh unse, short/partial milein
     toh unhi se, kuch na mile toh title/description/chapters se outline notes. */
  const value = shellEls.composerInput.value.trim();
  const id = parseVideoId(value);
  clearPreview();
  shellEls.sendBtn.disabled = true;
  const oldLabel = shellEls.sendBtn.textContent;
  shellEls.sendBtn.textContent = "Generating…";
  try {
    if (id) {
      const sameVideo = videoMeta && videoMeta.id === id;
      if (!sameVideo) { els.transcript.value = ""; els.notesTitle.value = ""; videoMeta = null; }
      els.ytUrl.value = value;
      setProgress("link"); setComposerStatus("Link received. Starting…");
      setProgress("info"); await fetchMeta();
      if (!(sameVideo && anyCaption(els.transcript.value))) {
        setProgress("captions"); setComposerStatus("Fetching captions automatically…");
        const text = await fetchCaptions();
        if (!anyCaption(text)) els.transcript.value = ""; // outline notes banenge, block nahi
      }
    } else if (value && !anyCaption(els.transcript.value)) {
      // Link ki jagah topic/text likha hai toh usi se notes
      if (!els.notesTitle.value.trim()) els.notesTitle.value = value.slice(0, 90);
      els.transcript.value = value;
    }
    setProgress("notes"); setComposerStatus("Generating your English handbook…");
    await new Promise((r) => setTimeout(r, 30));
    const notes = generateNotes();
    setProgress("done");
    setComposerStatus(notes && notes.sourceKind === "outline"
      ? "✓ Outline notes ready (captions were not available for this video). Tap PDF download below — unlimited."
      : "✓ Notes ready. Tap PDF download below — unlimited.");
  } catch (e) {
    // Kuch bhi ho jaye, notes toh milenge hi
    try { generateNotes(); setProgress("done"); setComposerStatus("✓ Notes ready. Tap PDF download below — unlimited."); }
    catch (e2) { setComposerStatus("Tap Generate Notes again."); }
  } finally { shellEls.sendBtn.disabled = false; shellEls.sendBtn.textContent = oldLabel; }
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
    if (!text) throw new Error("ocr-empty");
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
// jsPDF CDN page load par hi check kar lo, taaki PDF tap par wait/gesture-loss na ho
if (!(window.jspdf && window.jspdf.jsPDF)) ensureJsPdf();
