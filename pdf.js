"use strict";
/* PadhNotes text-based handbook PDF engine. Credit: Apurba Laskar.
   No html2canvas / no screenshot: notes data se seedha jsPDF text PDF banta hai,
   isliye iPhone par blank page / canvas memory wala jhanjhat nahi hota. */
(function (global) {
  var PAGE_W = 210, PAGE_H = 297, MARGIN = 16;
  var CONTENT_W = PAGE_W - MARGIN * 2;
  var TOP = 24, BOTTOM = PAGE_H - 18;
  var INK = [28, 25, 19], MUTED = [113, 105, 91], TEAL = [15, 118, 110];
  var AMBER = [245, 197, 24], BROWN = [180, 83, 9], PAPER = [255, 253, 247];
  var LINE = [229, 221, 207];

  /* ---------- Devanagari -> Roman (jsPDF standard font Devanagari nahi dikhata,
     isliye Hindi caption text Roman mein aata hai, blank kabhi nahi) ---------- */
  var DEV_VOWEL = {"अ":"a","आ":"aa","इ":"i","ई":"ee","उ":"u","ऊ":"oo","ऋ":"ri","ए":"e","ऐ":"ai","ओ":"o","औ":"au","अं":"am","अः":"ah","ऑ":"o","ऍ":"e","ऎ":"e","ऒ":"o","ॲ":"a"};
  var DEV_MATRA = {"ा":"aa","ि":"i","ी":"ee","ु":"u","ू":"oo","ृ":"ri","े":"e","ै":"ai","ो":"o","ौ":"au","ं":"n","ँ":"n","ः":"h","ॅ":"e","ॉ":"o"};
  var DEV_CONS = {"क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"ng","च":"ch","छ":"chh","ज":"j","झ":"jh","ञ":"ny",
    "ट":"t","ठ":"th","ड":"d","ढ":"dh","ण":"n","त":"t","थ":"th","द":"d","ध":"dh","न":"n",
    "प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","व":"v",
    "श":"sh","ष":"sh","स":"s","ह":"h","क़":"q","ख़":"kh","ग़":"g","ज़":"z","ड़":"r","ढ़":"rh","फ़":"f",
    /* Nukta wale akshar aksar ek hi precomposed codepoint mein aate hain
       (jaise U+095B), isliye unhe alag se map karo warna woh Devanagari
       mein hi reh jaate hain: hai + U+095B = haiz, pa + U+095C + egaa = paregaa */
    "\u0958":"q","\u0959":"kh","\u095A":"g","\u095B":"z","\u095C":"r","\u095D":"rh","\u095E":"f","\u095F":"y",
    "\u0902":"n","\u0903":"h","\u0901":"n","\u0950":"om","\u093D":"'","\u090D":"e","\u090F":"e"};
  var DEV_DIGIT = {"०":"0","१":"1","२":"2","३":"3","४":"4","५":"5","६":"6","७":"7","८":"8","९":"9"};
  function transliterateDevanagari(s) {
    var chars = Array.from(String(s || ""));
    var out = "";
    for (var i = 0; i < chars.length; i++) {
      var c = chars[i], next = chars[i + 1] || "";
      var pair = c + next;
      if (next === "\u093C" && DEV_CONS[pair]) { // nukta wale akshar (do codepoint)
        out += DEV_CONS[pair];
        var after = chars[i + 2] || "";
        var pairWordEnd = !after || /[\s.,;:!?()\[\]"']/.test(after);
        if (after !== "्" && !DEV_MATRA[after] && !pairWordEnd) out += "a";
        i++; continue;
      }
      if (DEV_CONS[c]) {
        out += DEV_CONS[c];
        // Shabd ke aakhir mein inherent "a" nahi bolte: अनुपात = anupaat
        var wordEnd = !next || /[\s.,;:!?()\[\]"']/.test(next);
        if (next !== "्" && !DEV_MATRA[next] && !(wordEnd && c !== "य")) out += "a";
        continue;
      }
      if (DEV_VOWEL[c]) { out += DEV_VOWEL[c]; continue; }
      if (DEV_MATRA[c]) { out += DEV_MATRA[c]; continue; }
      if (DEV_DIGIT[c]) { out += DEV_DIGIT[c]; continue; }
      if (c === "्" || c === "़") continue;
      if (c === "।" || c === "॥") { out += ". "; continue; }
      /* Koi bhi bacha hua Devanagari akshar kabhi bahar nahi jayega:
         Apu Devanagari padh nahi sakta, isliye preview/PDF hamesha Roman. */
      if (c >= "\u0900" && c <= "\u097F") continue;
      out += c;
    }
    return out;
  }

  function sanitizeText(s) {
    var x = transliterateDevanagari(String(s == null ? "" : s));
    x = x.replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
      .replace(/[–—]/g, "-").replace(/•/g, "-").replace(/·/g, "-")
      .replace(/₹/g, "Rs. ").replace(/√/g, "sqrt ").replace(/°/g, " deg")
      .replace(/×/g, "x").replace(/÷/g, "/").replace(/→/g, "->").replace(/←/g, "<-")
      .replace(/[★☆]/g, "*").replace(/[✓✔]/g, "[done]").replace(/☐/g, "[ ]")
      .replace(/∞/g, "unlimited").replace(/✎/g, "").replace(/⬇/g, "")
      .replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/≠/g, "!=")
      .replace(/π/g, "pi").replace(/θ/g, "theta").replace(/α/g, "alpha").replace(/β/g, "beta")
      .replace(/\u00a0/g, " ");
    // jsPDF Helvetica (WinAnsi) ke bahar ke akshar hatao, taaki blank/garble na ho
    x = x.replace(/[^\x09\x0A\x0D\x20-\x7E\xA1-\xFF]/g, " ");
    return x.replace(/[ \t]+/g, " ").trim();
  }

  function asArray(v) { return Array.isArray(v) ? v.filter(function (x) { return x != null && String(x).trim(); }) : []; }
  function normWordSet(text) {
    return new Set(sanitizeText(text).toLowerCase().replace(/[^a-z0-9%\s]/g, " ").split(/\s+/).filter(Boolean));
  }
  function textSimilarity(a, b) {
    var A = normWordSet(a), B = normWordSet(b);
    if (!A.size || !B.size) return 0;
    var inter = 0; A.forEach(function (w) { if (B.has(w)) inter++; });
    return inter / Math.min(A.size, B.size);
  }
  var PDF_FORMULA_RE = /([A-Za-z0-9%)\]]\s*=\s*[^.;]{2,60}|[0-9]+\s*:\s*[0-9]+|[0-9]+(\.[0-9]+)?\s*%|sqrt\s*[0-9]+)/i;
  var PDF_RULE_RE = /(rule hai|rule yaad|formula|shortcut|trick|always|never|must|should|hamesha|kabhi nahi|yaad rakho|note karo|is called|means|bhoolna)/i;
  function shortRule(text) {
    var x = sanitizeText(text);
    var isTime = /\b(baje|am|pm|time|class|batch)\b/i.test(x);
    var m = isTime ? null : x.match(/[^.;]{0,60}(?:[A-Za-z0-9%)\]]\s*=\s*[^.;]{2,60}|[0-9]+\s*:\s*[0-9]+(?:\s*:\s*[0-9]+)?|[0-9]+(?:\.[0-9]+)?\s*%|sqrt\s*[0-9]+)[^.;]{0,40}/i);
    if (m) x = m[0].trim();
    else {
      x = x.replace(/^.*?\brule hai ki\b\s*/i, "")
        .replace(/^(hamesha\s+)?yaad rakho[,\s]*/i, "")
        .replace(/^kabhi nahi bhoolna[,\s]*/i, "");
      var clauses = x.split(/[,;]|\baur\b/i).map(function (c) { return c.trim(); }).filter(function (c) { return c.length >= 14; });
      if (clauses.length > 1) {
        var best = clauses.filter(function (c) { return PDF_RULE_RE.test(c); })[0] ||
          clauses.sort(function (a, b) { return b.length - a.length; })[0];
        if (best.length >= x.length * 0.45) x = best;
      }
      x = "Rule: " + x.charAt(0).toUpperCase() + x.slice(1);
    }
    if (x.length > 90) x = x.slice(0, 87).replace(/\s+\S*$/, "") + ".";
    return x;
  }
  function isRepeatOfPoint(fragment, point) {
    return textSimilarity(fragment, point) >= 0.85 && fragment.length >= point.length * 0.7;
  }
  /* Quick Revision: sirf formula/rule short, Key Points ka repeat nahi */
  function revisionFor(points, given) {
    var source = asArray(given).length ? asArray(given).map(sanitizeText)
      : points.filter(function (pt) { return PDF_FORMULA_RE.test(pt) || PDF_RULE_RE.test(pt); }).map(shortRule);
    var out = [];
    source.forEach(function (item) {
      var frag = item.length > 95 ? shortRule(item) : item;
      if (!frag || frag.length < 14) return;
      if (points.some(function (pt) { return isRepeatOfPoint(frag, pt); })) return;
      if (out.some(function (x) { return textSimilarity(x, frag) >= 0.72; })) return;
      out.push(frag);
    });
    return out.slice(0, 3);
  }

  /* Notes data hamesha complete rakho: purani history / aadha data bhi PDF dega. */
  function ensureNotesData(input) {
    var n = Object.assign({}, input || {});
    n.title = sanitizeText(n.title) || "My Class Notes";
    n.subject = sanitizeText(n.subject) || "Class Notes";
    n.notice = sanitizeText(n.notice || "");
    n.createdAt = n.createdAt || new Date().toISOString();
    n.include = Object.assign({ summary: true, formulas: true, examples: true, questions: true }, n.include || {});
    n.formulas = asArray(n.formulas).map(sanitizeText).filter(Boolean).slice(0,8);
    n.examples = asArray(n.examples).map(sanitizeText).filter(Boolean).slice(0,4);
    n.summary = asArray(n.summary).map(sanitizeText).filter(Boolean).slice(0,5);
    n.questions = asArray(n.questions).map(sanitizeText).filter(Boolean).slice(0,11);
    n.sections = asArray(n.sections).map(function (sec) {
      var points = asArray(sec && sec.points).map(sanitizeText).filter(Boolean).slice(0, 7);
      return { heading: sanitizeText(sec && sec.heading) || "Key Points",
               points: points, revision: revisionFor(points, sec && sec.revision) };
    }).filter(function (sec) { return sec.points.length; }).slice(0, 12);

    if (!n.sections.length && n.markdown) n.sections = sectionsFromMarkdown(n.markdown);
    if (!n.sections.length && n.html) n.sections = sectionsFromHtml(n.html);
    if (!n.sections.length) {
      n.sections = [{ heading: "Lecture Overview", points: [
        "Lecture: " + n.title + ".",
        "Watch the lecture once fully, then revise topic by topic.",
        "Write every formula and shortcut on one page and revise it daily.",
        "Solve practice questions notes-closed, then check your mistakes."
      ]}];
    }
    n.sections.forEach(function (sec) {
      if (!sec.revision) sec.revision = revisionFor(sec.points, null);
    });
    // Appendix summary mein Key Points/formulas/examples ka repeat nahi
    var seenTexts = [];
    n.sections.forEach(function (sec) { seenTexts = seenTexts.concat(sec.points); });
    seenTexts = seenTexts.concat(n.formulas, n.examples);
    n.summary = n.summary.filter(function (item) {
      return !seenTexts.some(function (x) { return textSimilarity(x, item) >= 0.6; });
    });
    if (!n.questions.length) {
      n.questions = n.sections.slice(0, 8).map(function (sec) {
        return "Explain the main points of " + sec.heading + " in your own words.";
      });
      n.questions.push("Solve 10 practice questions from this topic notes-closed and note your mistakes.");
    }
    return n;
  }
  function sectionsFromMarkdown(md) {
    var sections = [], cur = null;
    String(md).split(/\n+/).forEach(function (raw) {
      var line = raw.trim();
      var h = line.match(/^#{1,3}\s+(.+)$/);
      if (h) {
        if (/^#\s/.test(line) && !cur && !sections.length) return; // title
        cur = { heading: sanitizeText(h[1].replace(/^\d+\.\s*/, "")), points: [] };
        sections.push(cur); return;
      }
      var p = line.replace(/^[-*]\s+/, "").replace(/^\d+[.)]\s+/, "").trim();
      if (p && !/^---+$/.test(p) && !/^>/.test(p)) {
        if (!cur) { cur = { heading: "Key Points", points: [] }; sections.push(cur); }
        cur.points.push(sanitizeText(p));
      }
    });
    return sections.filter(function (s) { return s.points.length; });
  }
  function sectionsFromHtml(html) {
    var text = String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<\/(p|li|h1|h2|h3|tr|section|article)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");
    var lines = text.split(/\n+/).map(sanitizeText).filter(function (x) { return x.length > 12; });
    var points = [];
    lines.forEach(function (x) {
      if (/padhnotes handbook|credit: apurba|page \d+ \/ \d+|table of contents|quick revision table/i.test(x)) return;
      if (points.indexOf(x) === -1) points.push(x);
    });
    var sections = [];
    for (var i = 0; i < points.length; i += 8) {
      sections.push({ heading: "Key Points " + (sections.length + 1), points: points.slice(i, i + 8) });
    }
    return sections;
  }

  /* ---------- Layout: pehle pages ke draw-ops, phir render (page numbers sahi) ---------- */
  function Builder(doc) {
    this.doc = doc; this.pages = []; this.ops = null; this.y = TOP;
  }
  Builder.prototype.newPage = function () {
    this.ops = []; this.pages.push(this.ops); this.y = TOP;
  };
  Builder.prototype.ensure = function (h) {
    if (this.y + h > BOTTOM) this.newPage();
  };
  Builder.prototype.wrap = function (text, width, size, style) {
    this.doc.setFont("helvetica", style || "normal");
    this.doc.setFontSize(size);
    var lines = this.doc.splitTextToSize(sanitizeText(text) || " ", width);
    return lines.length ? lines : [""];
  };
  Builder.prototype.text = function (text, opts) {
    opts = opts || {};
    var size = opts.size || 11, style = opts.style || "normal";
    var x = opts.x == null ? MARGIN : opts.x;
    var width = opts.width || (PAGE_W - MARGIN - x);
    var lh = opts.lineHeight || size * 0.52;
    var lines = this.wrap(text, width, size, style);
    var self = this;
    lines.forEach(function (line) {
      self.ensure(lh);
      self.ops.push({ type: "text", x: x, y: self.y, line: line, size: size, style: style,
        color: opts.color || INK, align: opts.align || "left" });
      self.y += lh;
    });
    if (opts.after) this.y += opts.after;
    return lines.length;
  };
  Builder.prototype.bullet = function (text, opts) {
    opts = opts || {};
    var size = opts.size || 11, lh = size * 0.54;
    var x = opts.x == null ? MARGIN : opts.x;
    var lines = this.wrap(text, PAGE_W - MARGIN - x - 7, size, opts.style || "normal");
    var self = this;
    lines.forEach(function (line, i) {
      self.ensure(lh);
      if (i === 0) self.ops.push({ type: "text", x: x + 1, y: self.y, line: "-", size: size,
        style: "bold", color: BROWN, align: "left" });
      self.ops.push({ type: "text", x: x + 7, y: self.y, line: line, size: size,
        style: opts.style || "normal", color: opts.color || INK, align: "left" });
      self.y += lh;
    });
    this.y += opts.after == null ? 1.6 : opts.after;
  };
  Builder.prototype.rect = function (x, y, w, h, fill, stroke) {
    this.ops.push({ type: "rect", x: x, y: y, w: w, h: h, fill: fill || null, stroke: stroke || null });
  };
  Builder.prototype.line = function (x1, y1, x2, y2, color, width) {
    this.ops.push({ type: "line", x1: x1, y1: y1, x2: x2, y2: y2, color: color || LINE, width: width || 0.25 });
  };
  Builder.prototype.heading = function (kicker, title) {
    this.ensure(30);
    if (kicker) this.text(kicker.toUpperCase(), { size: 8.5, style: "bold", color: BROWN, after: 5.5 });
    this.text(title, { size: 20, style: "bold", lineHeight: 9, after: 3 });
    this.line(MARGIN, this.y, MARGIN + 22, this.y, AMBER, 1.1);
    this.y += 7;
  };
  Builder.prototype.diagram = function (n) {
    var labels = n.sections.slice(0, 4).map(function (s) { return s.heading.split(" - ")[0].slice(0, 26); });
    while (labels.length < 3) labels.push(["Concept", "Formula", "Practice"][labels.length]);
    this.ensure(42);
    this.text("Concept Map", { size: 13, style: "bold", align: "center", x: PAGE_W / 2, width: CONTENT_W, after: 4 });
    var gap = 7, bw = (CONTENT_W - gap * (labels.length - 1)) / labels.length, bh = 20, y = this.y;
    var fills = [[254, 243, 199], [204, 251, 241], [219, 234, 254], [252, 231, 243]];
    var self = this;
    labels.forEach(function (label, i) {
      var x = MARGIN + i * (bw + gap);
      self.rect(x, y, bw, bh, fills[i % 4], INK);
      var lines = self.wrap(label, bw - 5, 9, "bold").slice(0, 3);
      lines.forEach(function (line, j) {
        self.ops.push({ type: "text", x: x + bw / 2, y: y + 8 + j * 4.6, line: line,
          size: 9, style: "bold", color: INK, align: "center" });
      });
      if (i < labels.length - 1) {
        self.line(x + bw + 1, y + bh / 2, x + bw + gap - 1, y + bh / 2, INK, 0.6);
        self.ops.push({ type: "text", x: x + bw + gap - 2.4, y: y + bh / 2 + 1.4, line: ">",
          size: 10, style: "bold", color: INK, align: "left" });
      }
    });
    this.y = y + bh + 5;
    this.text("The main ideas of this chapter at a glance - concept first, then formula, then practice.",
      { size: 9, color: MUTED, align: "center", x: PAGE_W / 2, width: CONTENT_W, after: 4 });
  };
  Builder.prototype.table = function (points) {
    var rows = points.slice(0, 3).map(function(x){ return x.length>110 ? x.slice(0,107).replace(/\s+\S*$/,'')+'.' : x; });
    if (!rows.length) return;
    this.ensure(24);
    this.text("Quick Revision Table", { size: 13, style: "bold", after: 3 });
    var colNo = 10, colDone = 16, colPoint = CONTENT_W - colNo - colDone;
    var self = this;
    function header() {
      self.ensure(10);
      var y = self.y;
      self.rect(MARGIN, y, CONTENT_W, 9, INK, INK);
      [["#", MARGIN + 3], ["Formula / Rule to remember", MARGIN + colNo + 3], ["Done", MARGIN + colNo + colPoint + 3]]
        .forEach(function (c) {
          self.ops.push({ type: "text", x: c[1], y: y + 6.2, line: c[0], size: 10,
            style: "bold", color: [255, 255, 255], align: "left" });
        });
      self.y = y + 9;
    }
    header();
    rows.forEach(function (point, idx) {
      var lines = self.wrap(point, colPoint - 6, 10.5, "normal");
      var start = 0;
      while (start < lines.length) {
        var fit = Math.max(1, Math.floor((BOTTOM - self.y - 4) / 5.2));
        if (fit < 1 || BOTTOM - self.y < 12) { self.newPage(); header(); continue; }
        var chunk = lines.slice(start, start + fit);
        var h = Math.max(10, chunk.length * 5.2 + 4);
        var y = self.y;
        self.rect(MARGIN, y, CONTENT_W, h, idx % 2 ? [251, 246, 234] : [255, 255, 255], LINE);
        self.line(MARGIN + colNo, y, MARGIN + colNo, y + h, LINE, 0.25);
        self.line(MARGIN + colNo + colPoint, y, MARGIN + colNo + colPoint, y + h, LINE, 0.25);
        if (start === 0) {
          self.ops.push({ type: "text", x: MARGIN + 3, y: y + 6.5, line: String(idx + 1),
            size: 10.5, style: "bold", color: INK, align: "left" });
          self.rect(MARGIN + colNo + colPoint + 4.5, y + 3, 5, 5, null, INK);
        }
        chunk.forEach(function (line, j) {
          self.ops.push({ type: "text", x: MARGIN + colNo + 3, y: y + 6.5 + j * 5.2, line: line,
            size: 10.5, style: "normal", color: INK, align: "left" });
        });
        self.y = y + h;
        start += chunk.length;
        if (start < lines.length) { self.newPage(); header(); }
      }
    });
    this.y += 6;
  };
  Builder.prototype.boxedList = function (title, items, fill, accent) {
    if (!items.length) return;
    this.ensure(22);
    this.text(title, { size: 14, style: "bold", color: accent, after: 3 });
    var self = this;
    items.forEach(function (item) {
      var y0 = self.y, page0 = self.pages.length;
      self.bullet(item, { x: MARGIN + 4, size: 11 });
      // Left accent bar (agar item page badal de toh sirf pehle page par)
      if (self.pages.length === page0) {
        self.ops.push({ type: "rect", x: MARGIN, y: y0 - 4.4, w: 1.6,
          h: Math.max(6, self.y - y0 - 0.6), fill: accent, stroke: null });
      }
    });
    this.y += 5;
  };

  function buildPdf(input, JsPDF) {
    if (!JsPDF) throw new Error("jsPDF library load nahi hui");
    var n = ensureNotesData(input);
    var doc = new JsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: false });
    if (doc.setProperties) doc.setProperties({
      title: n.title, author: "Apurba Laskar", creator: "PadhNotes",
      subject: n.subject + " class notes handbook"
    });
    var b = new Builder(doc);
    var date = "";
    try {
      date = new Date(n.createdAt).toLocaleDateString("en-IN",
        { day: "numeric", month: "long", year: "numeric" });
    } catch (e) { date = ""; }
    var appendixParts = [];
    if (n.include.formulas && n.formulas.length) appendixParts.push("Formulas");
    if (n.include.examples && n.examples.length) appendixParts.push("Examples");
    if (n.include.summary && n.summary.length) appendixParts.push("Summary");
    var appendixTitle = appendixParts.join(", ").replace(/, ([^,]*)$/, " & $1");
    var hasAppendix = appendixParts.length > 0;
    var hasPractice = n.include.questions && n.questions.length;
    var tocEntries = n.sections.length + (hasAppendix ? 1 : 0) + (hasPractice ? 1 : 0);
    var tocPages = Math.max(1, Math.ceil(tocEntries / 24));

    /* Cover */
    b.newPage();
    b.y = 52;
    b.text("PADHNOTES - CLASS NOTES HANDBOOK", { size: 10, style: "bold", color: BROWN,
      align: "center", x: PAGE_W / 2, width: CONTENT_W, after: 8 });
    var titleSize = n.title.length > 90 ? 20 : n.title.length > 55 ? 24 : 28;
    b.text(n.title, { size: titleSize, style: "bold", align: "center", x: PAGE_W / 2,
      width: CONTENT_W - 8, lineHeight: titleSize * 0.52, after: 6 });
    b.rect(PAGE_W / 2 - 14, b.y, 28, 1.8, AMBER, null);
    b.y += 12;
    // Lecture play-card (thumbnail ki jagah simple shape: cross-origin blank risk nahi)
    b.rect(PAGE_W / 2 - 42, b.y, 84, 42, [28, 25, 19], null);
    b.ops.push({ type: "text", x: PAGE_W / 2, y: b.y + 27, line: ">", size: 30,
      style: "bold", color: AMBER, align: "center" });
    b.y += 54;
    b.text(n.subject + (date ? "  •  " + date : ""), { size: 13, style: "bold",
      align: "center", x: PAGE_W / 2, width: CONTENT_W, after: 4 });
    if (n.video && n.video.author) b.text("Source: " + sanitizeText(n.video.author),
      { size: 11, color: MUTED, align: "center", x: PAGE_W / 2, width: CONTENT_W, after: 3 });
    if (n.video && n.video.url) b.text(sanitizeText(n.video.url),
      { size: 9.5, color: MUTED, align: "center", x: PAGE_W / 2, width: CONTENT_W - 10, after: 8 });
    b.text("Apurba Laskar", { size: 15, style: "bold", align: "center", x: PAGE_W / 2,
      width: CONTENT_W, after: 3 });
    b.text("PadhNotes - Unlimited notes PDF - No login", { size: 10.5, color: MUTED,
      align: "center", x: PAGE_W / 2, width: CONTENT_W, after: 8 });
    if (n.notice) {
      b.ensure(30);
      var ny = b.y;
      b.text(n.notice, { x: MARGIN + 6, width: CONTENT_W - 12, size: 10, color: [120, 53, 15] });
      b.ops.push({ type: "rect", x: MARGIN, y: ny - 5, w: CONTENT_W,
        h: b.y - ny + 7, fill: null, stroke: BROWN });
      b.y += 6;
    }

    /* TOC ke liye jagah reserve; page numbers body layout ke baad bharenge */
    var tocStart = b.pages.length;
    for (var tp = 0; tp < tocPages; tp++) b.newPage();

    /* Chapters */
    var sectionPages = [], appendixPage = 0, practicePage = 0;
    n.sections.forEach(function (sec, i) {
      b.newPage();
      sectionPages.push(b.pages.length); // 1-based page number
      b.heading("Chapter " + (i + 1), sec.heading);
      b.text("Key Points", { size: 13, style: "bold", after: 3 });
      sec.points.forEach(function (point) { b.bullet(point); });
      b.y += 4;
      if (sec.revision && sec.revision.length) b.table(sec.revision);
      /* Concept Map sirf Contents page par hai; Chapter 1 mein dobara
         wahi diagram repeat nahi hoga. */
    });

    if (hasAppendix) {
      b.newPage(); appendixPage = b.pages.length;
      b.heading("Appendix A", appendixTitle);
      if (n.include.formulas) b.boxedList("Formulas / Shortcuts", n.formulas, [238, 247, 244], TEAL);
      if (n.include.examples) b.boxedList("Examples", n.examples, [255, 248, 230], [217, 119, 6]);
      if (n.include.summary) b.boxedList("Summary - at a glance", n.summary, [241, 245, 249], INK);
    }
    if (hasPractice) {
      b.newPage(); practicePage = b.pages.length;
      b.heading("Appendix B", "Practice Questions");
      b.text("Close the notes and try yourself. Re-read the chapter where you get stuck.",
        { size: 11, color: MUTED, after: 5 });
      n.questions.forEach(function (q, i) {
        b.bullet((i + 1) + ".  " + q, { after: 2.4 });
      });
      b.y += 6;
      b.text("Made with PadhNotes - Credit: Apurba Laskar",
        { size: 11, style: "bold", color: BROWN, align: "center", x: PAGE_W / 2, width: CONTENT_W });
    }

    /* TOC bharo */
    var tocBuilder = new Builder(doc);
    tocBuilder.pages = b.pages;
    tocBuilder.ops = b.pages[tocStart];
    tocBuilder.y = TOP;
    tocBuilder.heading("Contents", "Table of Contents");
    var entries = n.sections.map(function (sec, i) {
      return { no: String(i + 1).padStart(2, "0"), title: sec.heading, page: sectionPages[i] };
    });
    if (hasAppendix) entries.push({ no: "A", title: appendixTitle, page: appendixPage });
    if (hasPractice) entries.push({ no: "B", title: "Practice Questions", page: practicePage });
    var perPage = Math.ceil(entries.length / tocPages);
    entries.forEach(function (entry, i) {
      var pageIdx = tocStart + Math.floor(i / perPage);
      if (tocBuilder.ops !== b.pages[pageIdx]) {
        tocBuilder.ops = b.pages[pageIdx]; tocBuilder.y = TOP;
        tocBuilder.text("Table of Contents (continued)", { size: 15, style: "bold", after: 6 });
      }
      var y = tocBuilder.y;
      tocBuilder.ops.push({ type: "text", x: MARGIN, y: y, line: entry.no, size: 11,
        style: "bold", color: BROWN, align: "left" });
      var titleLines = tocBuilder.wrap(entry.title, CONTENT_W - 30, 11, "normal").slice(0, 2);
      titleLines.forEach(function (line, j) {
        tocBuilder.ops.push({ type: "text", x: MARGIN + 14, y: y + j * 5.4, line: line,
          size: 11, style: "normal", color: INK, align: "left" });
      });
      tocBuilder.ops.push({ type: "text", x: PAGE_W - MARGIN, y: y, line: String(entry.page),
        size: 11, style: "bold", color: INK, align: "right" });
      tocBuilder.y = y + Math.max(9.5, titleLines.length * 5.4 + 4);
      tocBuilder.line(MARGIN, y + Math.max(4.2, titleLines.length * 5.4), PAGE_W - MARGIN, y + Math.max(4.2, titleLines.length * 5.4), LINE, 0.2);
    });
    // Diagram TOC ke aakhiri page par, jagah ho toh
    tocBuilder.ops = b.pages[tocStart + tocPages - 1];
    if (tocBuilder.y < BOTTOM - 48) tocBuilder.diagram(n);

    /* Render */
    var total = b.pages.length;
    b.pages.forEach(function (ops, pageIdx) {
      if (pageIdx > 0) doc.addPage();
      doc.setFillColor(PAPER[0], PAPER[1], PAPER[2]);
      doc.rect(0, 0, PAGE_W, PAGE_H, "F");
      // Watermark
      doc.setFont("helvetica", "bold"); doc.setFontSize(34);
      doc.setTextColor(238, 232, 218);
      doc.text("Apurba Laskar", PAGE_W / 2, PAGE_H / 2, { align: "center", angle: 28 });
      // Header / footer
      doc.setFont("helvetica", "bold"); doc.setFontSize(8);
      doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
      doc.text("PADHNOTES HANDBOOK", MARGIN, 14);
      doc.text(sanitizeText(n.subject).toUpperCase().slice(0, 42), PAGE_W - MARGIN, 14, { align: "right" });
      doc.setDrawColor(LINE[0], LINE[1], LINE[2]); doc.setLineWidth(0.25);
      doc.line(MARGIN, 17, PAGE_W - MARGIN, 17);
      doc.line(MARGIN, PAGE_H - 14, PAGE_W - MARGIN, PAGE_H - 14);
      doc.text("Credit: Apurba Laskar", MARGIN, PAGE_H - 9);
      doc.text("Page " + (pageIdx + 1) + " / " + total, PAGE_W - MARGIN, PAGE_H - 9, { align: "right" });
      // Page ops (rect pehle taaki text upar rahe)
      ops.filter(function (o) { return o.type === "rect"; }).forEach(function (o) {
        if (o.fill) doc.setFillColor(o.fill[0], o.fill[1], o.fill[2]);
        if (o.stroke) doc.setDrawColor(o.stroke[0], o.stroke[1], o.stroke[2]);
        doc.setLineWidth(0.3);
        doc.rect(o.x, o.y, o.w, o.h, o.fill && o.stroke ? "FD" : o.fill ? "F" : "S");
      });
      ops.filter(function (o) { return o.type !== "rect"; }).forEach(function (o) {
        if (o.type === "line") {
          doc.setDrawColor(o.color[0], o.color[1], o.color[2]);
          doc.setLineWidth(o.width || 0.25);
          doc.line(o.x1, o.y1, o.x2, o.y2);
        } else if (o.type === "text") {
          doc.setFont("helvetica", o.style || "normal");
          doc.setFontSize(o.size || 11);
          var c = o.color || INK;
          doc.setTextColor(c[0], c[1], c[2]);
          doc.text(o.line, o.x, o.y, { align: o.align || "left" });
        }
      });
    });
    doc.__padhnotesPages = total;
    doc.__padhnotesSectionPages = sectionPages;
    doc.__padhnotesAppendixPage = appendixPage;
    doc.__padhnotesPracticePage = practicePage;
    return doc;
  }

  var api = { buildPdf: buildPdf, ensureNotesData: ensureNotesData,
    sanitizeText: sanitizeText, transliterateDevanagari: transliterateDevanagari };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.PadhPdf = api;
})(typeof window !== "undefined" ? window : globalThis);
