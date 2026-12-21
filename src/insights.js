// ===== Import from the Baby Tracker app (CSV export) and Insights =====
// Spliced into app.js by build.py together with care.js. Uses the same shared helpers.

// ---------- reading the export ----------
// Minimal ZIP reader (stored or deflated entries) using the browser's DecompressionStream.
async function cxUnzip(buf) {
  let dv = new DataView(buf),
    out = [],
    eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--)
    if (dv.getUint32(i, !0) === 0x06054b50) {
      eocd = i;
      break;
    }
  if (eocd < 0) throw new Error("That doesn't look like a zip file.");
  let count = dv.getUint16(eocd + 10, !0),
    off = dv.getUint32(eocd + 16, !0),
    dec = new TextDecoder();
  for (let k = 0; k < count; k++) {
    if (dv.getUint32(off, !0) !== 0x02014b50) break;
    let method = dv.getUint16(off + 10, !0),
      csize = dv.getUint32(off + 20, !0),
      nlen = dv.getUint16(off + 28, !0),
      xlen = dv.getUint16(off + 30, !0),
      clen = dv.getUint16(off + 32, !0),
      lho = dv.getUint32(off + 42, !0),
      name = dec.decode(new Uint8Array(buf, off + 46, nlen));
    off += 46 + nlen + xlen + clen;
    if (!/\.csv$/i.test(name) || /(^|\/)__MACOSX\//.test(name)) continue;
    let start = lho + 30 + dv.getUint16(lho + 26, !0) + dv.getUint16(lho + 28, !0),
      data = new Uint8Array(buf, start, csize),
      bytes;
    if (method === 0) bytes = data;
    else if (method === 8) {
      if (typeof DecompressionStream > "u") throw new Error("This browser can't open zip files \u2014 unzip it and pick the CSV files instead.");
      bytes = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    } else continue;
    out.push({ name: name.split("/").pop(), text: dec.decode(bytes) });
  }
  return out;
}
function cxCsv(text) {
  text = text.replace(/^\uFEFF/, "");
  let rows = [],
    row = [],
    f = "",
    q = !1;
  for (let i = 0; i < text.length; i++) {
    let c = text[i];
    if (q) c === '"' ? (text[i + 1] === '"' ? ((f += '"'), i++) : (q = !1)) : (f += c);
    else if (c === '"') q = !0;
    else if (c === ",") (row.push(f), (f = ""));
    else if (c === "\n" || c === "\r") {
      c === "\r" && text[i + 1] === "\n" && i++;
      row.push(f);
      rows.push(row);
      row = [];
      f = "";
    } else f += c;
  }
  (f || row.length) && (row.push(f), rows.push(row));
  let head = (rows.shift() || []).map((h) => h.trim());
  return rows
    .filter((r) => r.length > 1 || (r[0] && r[0].trim()))
    .map((r) => {
      let o = {};
      head.forEach((h, j) => (o[h] = (r[j] || "").trim()));
      return o;
    });
}
// "12/17/26, 11:32 AM" (the app's export format; also copes with day/month order and 24h times)
function cxParseTime(s, dmy) {
  let m = String(s || "")
    .replace(/[\u202f\u00a0]/g, " ")
    .match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp]\.?[Mm]\.?)?/);
  if (!m) {
    let d = new Date(s);
    return isNaN(d) ? null : d;
  }
  let a = +m[1],
    b = +m[2],
    y = +m[3],
    h = +m[4];
  y < 100 && (y += 2e3);
  m[6] && (h = (h % 12) + (/p/i.test(m[6]) ? 12 : 0));
  return dmy ? new Date(y, b - 1, a, h, +m[5]) : new Date(y, a - 1, b, h, +m[5]);
}
var cxKinds = ["formula", "expressed", "nursing", "sleep", "diaper", "growth", "supplement", "temperature", "medication", "other_activity"];
function cxFileInfo(name) {
  let m = name.match(/^(.*)_([a-z_]+)\.csv$/i);
  if (!m) return null;
  let kind = m[2].toLowerCase();
  return cxKinds.includes(kind) ? { baby: m[1].trim(), kind: kind } : null;
}
function cxBabiesIn(files) {
  let s = new Set();
  files.forEach((f) => {
    let i = cxFileInfo(f.name);
    i && s.add(i.baby);
  });
  return [...s];
}
function cxNum(v) {
  let n = parseFloat(String(v || "").replace(",", "."));
  return isFinite(n) ? n : null;
}
// Turn the export's CSV files for one baby into app entries. Ids are derived from the data,
// so importing a newer export later only adds what's new.
function cxConvert(files, baby) {
  let log = [],
    growth = [],
    foods = {},
    counts = {},
    span = [null, null],
    all = [];
  files.forEach((f) => {
    let i = cxFileInfo(f.name);
    i && i.baby.toLowerCase() === baby.toLowerCase() && all.push({ ...i, rows: cxCsv(f.text) });
  });
  let dmy = all.some((f) => f.rows.some((r) => +String(r.Time || "").split("/")[0] > 12));
  all.forEach(({ kind, rows }) => {
    rows.forEach((r) => {
      let t = cxParseTime(r.Time, dmy);
      if (!t) return;
      let iso = t.toISOString(),
        id = "bt:" + kind + ":" + iso,
        note = (r.Note || "").trim(),
        e = null;
      if (kind === "formula" || kind === "expressed") {
        let ml = cxNum(r["Amount (ml)"]);
        ml > 0 && (e = { id: id + ":" + ml, t: iso, type: "feed", sub: "bottle", ml: ml, note: kind === "formula" ? "Formula" : "Breast milk" });
      } else if (kind === "nursing") {
        let L = cxNum(r["Left duration (min)"]) || 0,
          R = cxNum(r["Right duration (min)"]) || 0,
          tot = cxNum(r["Total Duration (min)"]) || L + R;
        e = { id: id, t: iso, type: "feed", sub: /right/i.test(r["Start Side"]) ? "breast-r" : "breast-l", mins: tot || void 0, note: "L " + L + " \xB7 R " + R + " min" };
      } else if (kind === "sleep") {
        let mins = cxNum(r["Duration(minutes)"]);
        mins > 0 && (e = { id: id, t: new Date(t.getTime() + mins * 6e4).toISOString(), start: iso, type: "sleep", mins: mins });
      } else if (kind === "diaper") {
        let s = (r.Status || "").toLowerCase(),
          sub = s === "wet" ? "wet" : s === "dirty" ? "dirty" : s === "mixed" || s === "both" ? "both" : null;
        sub && (e = { id: id, t: iso, type: "diaper", sub: sub });
      } else if (kind === "supplement") {
        let food = (r["Other Food"] || "").trim();
        food &&
          ((e = { id: id + ":" + food, t: iso, type: "feed", sub: "solids", note: food + (r.Amount ? " (" + r.Amount + " " + (r.Unit || "").toLowerCase() + ")" : "") }),
          (!foods[food.toLowerCase()] || foods[food.toLowerCase()].date > ei(t)) && (foods[food.toLowerCase()] = { id: "bt:food:" + food.toLowerCase(), name: food, date: ei(t) }));
      } else if (kind === "temperature") {
        let v = cxNum(r.Temperature);
        v && (/F/.test(r.Temperature) && !/C/.test(r.Temperature) && (v = Math.round(((v - 32) * 50) / 9) / 10), (e = { id: id, t: iso, type: "temp", value: v }));
      } else if (kind === "medication") {
        let n = (r.Medication || "").trim();
        n && (e = { id: id + ":" + n, t: iso, type: "med", name: n, amount: r.Amount ? r.Amount + " " + (r.Unit || "") : "" });
      } else if (kind === "other_activity") {
        let n = (r["Other activity"] || "").trim();
        n && (e = { id: id + ":" + n, t: iso, type: "activity", name: n, mins: cxNum(r["Duration(minutes)"]) || void 0 });
      } else if (kind === "growth") {
        let kg = cxNum(r["Weight (kg)"]),
          cm = cxNum(r["Length (cm)"]),
          hd = cxNum(r["Head size (cm)"]);
        (kg || cm || hd) &&
          (growth.push({ id: id, date: ei(t), kg: kg ? String(kg) : null, cm: cm ? String(cm) : null, head: hd ? String(hd) : null, src: "bt" }),
          (counts.growth = (counts.growth || 0) + 1));
      }
      if (e) {
        note && kind !== "nursing" && (e.note = e.note ? e.note + " \xB7 " + note : note);
        e.src = "bt";
        log.push(e);
        counts[kind] = (counts[kind] || 0) + 1;
      }
      (!span[0] || t < span[0]) && (span[0] = t);
      (!span[1] || t > span[1]) && (span[1] = t);
    });
  });
  return { log: log, growth: growth, foods: Object.values(foods), counts: counts, span: span };
}
var cxKindLabel = {
  formula: "formula bottles",
  expressed: "breast-milk bottles",
  nursing: "nursing sessions",
  sleep: "sleeps",
  diaper: "diapers",
  growth: "measurements",
  supplement: "solid foods",
  temperature: "temperatures",
  medication: "medicines",
  other_activity: "activities",
};

// ---------- analysis ----------
function cxDayKey(d) {
  return ei(d);
}
function cxAddDays(d, n) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}
function cxShort(d) {
  return d.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
}
// Bottles given within 30 minutes of each other (e.g. breast milk topped up with formula) count as one feed.
function cxFeedSessions(feeds) {
  let s = [];
  feeds
    .slice()
    .sort((a, b) => a.time - b.time)
    .forEach((f) => {
      let last = s[s.length - 1];
      last && f.time - last.time <= 30 * 6e4 ? (last.ml += f.ml || 0) : s.push({ time: f.time, ml: f.ml || 0 });
    });
  return s;
}
function cxMean(a) {
  return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
}
function cxWeeklyGainBand(months) {
  return months < 3 ? [150, 200] : months < 6 ? [100, 150] : [70, 90];
}
function cxAnalyse({ log, growth, profile, birth, now }) {
  let sex = profile.sex === "girl" ? "girl" : "boy",
    he = ie.f("he"),
    He = ie.f("He"),
    his = ie.f("his"),
    name = ie.name,
    months = Math.max(0, U0(birth, now)),
    today = new Date(now.getFullYear(), now.getMonth(), now.getDate()),
    entries = log.map((e) => ({ ...e, time: new Date(e.t).getTime() })),
    feeds = entries.filter((e) => e.type === "feed" && (e.sub === "bottle" ? e.ml > 0 : /breast/.test(e.sub))),
    sleeps = entries.filter((e) => e.type === "sleep" && e.mins > 0).map((e) => ({ ...e, startT: e.start ? new Date(e.start).getTime() : e.time - e.mins * 6e4 })),
    diapers = entries.filter((e) => e.type === "diaper"),
    lastOf = (arr, key) => arr.reduce((m, e) => Math.max(m, key ? e[key] : e.time), 0),
    // window: the 7 full days before today, or the last 7 days that have data if tracking stopped
    windowFor = (lastT) => {
      let end = cxAddDays(today, -1);
      lastT && lastT < end.getTime() && (end = new Date(new Date(lastT).getFullYear(), new Date(lastT).getMonth(), new Date(lastT).getDate()));
      return end;
    },
    days = (end, n) => Array.from({ length: n }, (_, i) => cxAddDays(end, -(n - 1) + i)),
    cards = [],
    series = {};

  // ----- milk -----
  let bottles = feeds.filter((e) => e.sub === "bottle"),
    milkByDay = {},
    sessByDay = {};
  bottles.forEach((e) => {
    let k = cxDayKey(new Date(e.time));
    milkByDay[k] = (milkByDay[k] || 0) + e.ml;
  });
  cxFeedSessions(feeds.map((e) => ({ time: e.time, ml: e.ml }))).forEach((s) => {
    let k = cxDayKey(new Date(s.time));
    sessByDay[k] = (sessByDay[k] || 0) + 1;
  });
  if (bottles.length) {
    let end = windowFor(lastOf(bottles)),
      w = days(end, 7).map((d) => milkByDay[cxDayKey(d)] || 0),
      prev = days(cxAddDays(end, -28), 7).map((d) => milkByDay[cxDayKey(d)] || 0),
      avg = cxMean(w),
      pAvg = cxMean(prev.filter((x) => x > 0)),
      feedsPerDay = cxMean(days(end, 7).map((d) => sessByDay[cxDayKey(d)] || 0)),
      latestKg = growth
        .filter((g1) => g1.kg)
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .map((g1) => Number(g1.kg))[0],
      ref,
      tone = "ok",
      stale = end < cxAddDays(today, -1);
    if (months < 6 && latestKg) {
      let r = Math.min(950, Math.round((150 * latestKg) / 10) * 10);
      ref = "Formula and milk guides suggest about " + r + " ml a day for " + his + " weight (about 150 ml per kg), up to about 950 ml.";
      avg > 1050 && (tone = "watch");
    } else if (months >= 6) {
      ref = "From 6 months most babies take about 700\u2013950 ml (24\u201332 oz) a day as solids start. Much more than about 950 ml can leave less room for solids.";
      avg > 960 ? (tone = "watch") : avg < 500 && (tone = "watch");
    }
    let change = pAvg ? Math.round(((avg - pAvg) / pAvg) * 100) : null;
    cards.push({
      id: "milk",
      tone: tone,
      color: "#2F6BD1",
      icon: cxI.bottle,
      title: "Milk intake",
      value: Math.round(avg) + " ml/day",
      detail:
        "Average over the 7 days to " + cxShort(end) + (stale ? " (the last week with bottles logged)" : "") + ", about " + feedsPerDay.toFixed(1) + " feeds a day" +
        (change !== null ? ", " + (change >= 0 ? "up " : "down ") + Math.abs(change) + "% on 4 weeks earlier" : "") + ". " + (ref || "") +
        (tone === "watch" && months >= 6 ? " Worth mentioning at " + his + " next checkup." : ""),
    });
    series.milk = days(end, 56).map((d) => ({ d: d, v: milkByDay[cxDayKey(d)] || 0 }));
    series.milkBand = months >= 6 ? [700, 950] : null;

    // longest overnight stretch between feeds (gap starting 6pm-6am)
    let sess = cxFeedSessions(feeds.map((e) => ({ time: e.time, ml: e.ml }))),
      nights = days(end, 7).map((d) => {
        let a = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 18).getTime(),
          b = a + 12 * 36e5,
          best = 0;
        for (let i = 1; i < sess.length; i++) sess[i - 1].time >= a && sess[i - 1].time < b && (best = Math.max(best, sess[i].time - sess[i - 1].time));
        return best / 6e4;
      }).filter((x) => x > 0);
    nights.length &&
      cards.push({
        id: "night",
        tone: "ok",
        color: "#5B37B8",
        icon: cxI.moon,
        title: "Longest night stretch without a feed",
        value: cxDur(cxMean(nights)),
        detail: "Average of the longest overnight gap between feeds on each of the last " + nights.length + " nights logged (longest: " + cxDur(Math.max(...nights)) + "). Many babies " + (months >= 6 ? "this age go 6\u20138 hours or more, but plenty still wake to feed." : "under 6 months still feed every 3\u20134 hours overnight."),
      });
  }

  // ----- sleep -----
  if (sleeps.length) {
    let byDay = {},
      naps = {},
      end = windowFor(lastOf(sleeps, "startT"));
    sleeps.forEach((s) => {
      let d = new Date(s.startT),
        k = cxDayKey(d);
      byDay[k] = (byDay[k] || 0) + s.mins;
      let h = d.getHours();
      h >= 7 && h < 19 && s.mins < 240 && (naps[k] = (naps[k] || 0) + 1);
    });
    let w = days(end, 7),
      avg = cxMean(w.map((d) => byDay[cxDayKey(d)] || 0)),
      prevAvg = cxMean(days(cxAddDays(end, -28), 7).map((d) => byDay[cxDayKey(d)] || 0)),
      longest = Math.max(...sleeps.filter((s) => s.startT > cxAddDays(end, -6).getTime() && s.startT < cxAddDays(end, 1).getTime()).map((s) => s.mins), 0),
      band = months < 4 ? [14, 17] : [12, 16],
      hrs = avg / 60,
      tone = hrs >= band[0] - 1 && hrs <= band[1] + 1 ? "ok" : "info";
    cards.push({
      id: "sleep",
      tone: tone,
      color: "#7C4DDB",
      icon: cxI.moon,
      title: "Sleep logged",
      value: hrs.toFixed(1) + " h/day",
      detail:
        "Over the 7 days to " + cxShort(end) + ", with about " + cxMean(w.map((d) => naps[cxDayKey(d)] || 0)).toFixed(1) + " daytime naps a day and a longest stretch of " + cxDur(longest) + "." +
        (prevAvg ? " Four weeks earlier it was " + (prevAvg / 60).toFixed(1) + " h." : "") + " Typical at this age: " + band[0] + "\u2013" + band[1] + " hours in 24, naps included (only sleep that was logged is counted).",
    });
    series.sleep = days(end, 56).map((d) => ({ d: d, v: (byDay[cxDayKey(d)] || 0) / 60 }));
    series.sleepBand = band;
  }

  // ----- weight -----
  let ws = growth
    .filter((g1) => g1.kg && Number(g1.kg) > 0)
    .map((g1) => ({ date: new Date(g1.date + "T12:00:00"), kg: Number(g1.kg) }))
    .sort((a, b) => a.date - b.date);
  if (ws.length) {
    let L = ws[ws.length - 1],
      Lm = U0(birth, L.date),
      pc = (x) => sg(x.kg, U0(birth, x.date), sex, "kg"),
      Lp = pc(L),
      prev = ws.filter((x) => (L.date - x.date) / 864e5 >= 14 && (L.date - x.date) / 864e5 <= 45).pop() || ws.filter((x) => x.date < L.date).pop(),
      band = cxWeeklyGainBand(Lm),
      tone = "ok",
      parts = [],
      flat = ws.filter((x) => (L.date - x.date) / 864e5 <= 42 && Math.abs(x.kg - L.kg) <= 0.05)[0];
    if (prev) {
      let wk = (L.date - prev.date) / 864e5 / 7,
        gain = ((L.kg - prev.kg) * 1e3) / wk;
      parts.push(
        (gain < 15 ? "Little or no gain since " + cxShort(prev.date) + " (" + (gain < 0 ? "\u2212" : "") + Math.abs(Math.round(gain)) + " g a week)" : "Gaining about " + Math.round(gain) + " g a week since " + cxShort(prev.date)) +
          "; typical at this age is " + band[0] + "\u2013" + band[1] + " g a week.",
      );
      gain < band[0] * 0.5 && (tone = "watch");
    }
    flat &&
      flat !== L &&
      (L.date - flat.date) / 864e5 >= 18 &&
      ((tone = "watch"), parts.push("Weight has stayed at about " + L.kg + " kg since " + cxShort(flat.date) + "."));
    let early = ws.find((x) => (x.date - birth) / 864e5 >= 14);
    if (early && early !== L) {
      let Ep = pc(early);
      parts.push("Percentile: about " + ordinal(Ep) + " on " + cxShort(early.date) + ", now about " + ordinal(Lp) + ".");
      Ep - Lp >= 30 && (tone = "watch");
    }
    tone === "watch" && parts.push("Worth a weight check with " + his + " doctor. Slow stretches happen, but the doctor will want to see the trend.");
    cards.push({
      id: "weight",
      tone: tone,
      color: "#12A27E",
      icon: Nc,
      title: "Weight",
      value: L.kg + " kg \xB7 ~" + ordinal(Lp),
      detail: "Measured " + cxShort(L.date) + ". " + parts.join(" "),
    });
    series.weightPct = ws.filter((x) => (x.date - birth) / 864e5 >= 7).map((x) => ({ m: U0(birth, x.date), v: pc(x), kg: x.kg, date: x.date }));
  }
  let lc = growth.filter((g1) => g1.cm).sort((a, b) => (a.date < b.date ? 1 : -1))[0],
    hc = growth.filter((g1) => g1.head).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  (lc || hc) &&
    cards.push({
      id: "size",
      tone: "ok",
      color: "#3D6BE0",
      icon: Hc,
      title: "Length & head",
      value: [lc && lc.cm + " cm", hc && "head " + hc.head + " cm"].filter(Boolean).join(" \xB7 "),
      detail: [
        lc && "Length about the " + ordinal(sg(Number(lc.cm), U0(birth, new Date(lc.date + "T12:00:00")), sex, "cm")) + " percentile (" + cxShort(new Date(lc.date + "T12:00:00")) + ")",
        hc && "head about the " + ordinal(sg(Number(hc.head), U0(birth, new Date(hc.date + "T12:00:00")), sex, "head")) + " (" + cxShort(new Date(hc.date + "T12:00:00")) + ")",
      ]
        .filter(Boolean)
        .join("; ") + ". A steady curve matters more than the number.",
    });

  // ----- diapers -----
  if (diapers.length) {
    let last = lastOf(diapers),
      lastD = new Date(last);
    if (now - last > 7 * 864e5)
      cards.push({
        id: "diaper",
        tone: "info",
        color: "#0C93B5",
        icon: cxI.drop,
        title: "Diapers",
        value: "Not logged since " + cxShort(lastD),
        detail: "Diapers are worth tracking for a few days when " + he + "'s unwell or feeding less: 6 or more wet diapers a day is reassuring.",
      });
    else {
      let end = windowFor(last),
        w = days(end, 7),
        wet = cxMean(w.map((d) => diapers.filter((e) => cxDayKey(new Date(e.time)) === cxDayKey(d) && (e.sub === "wet" || e.sub === "both")).length));
      cards.push({
        id: "diaper",
        tone: wet >= 5 ? "ok" : "watch",
        color: "#0C93B5",
        icon: cxI.drop,
        title: "Wet diapers",
        value: wet.toFixed(1) + " a day",
        detail: "Average over the last 7 days. 6 or more wet diapers a day usually means " + he + "'s getting enough to drink.",
      });
    }
  }

  // ----- nursing, temperature, medicine -----
  let nurse = feeds.filter((e) => /breast/.test(e.sub) && now - e.time < 30 * 864e5);
  nurse.length &&
    cards.push({
      id: "nurse",
      tone: "ok",
      color: "#D03E6A",
      icon: cxI.pulse,
      title: "Nursing",
      value: nurse.length + " sessions in 30 days",
      detail: "Average " + Math.round(cxMean(nurse.map((e) => e.mins || 0).filter(Boolean))) + " min a session. The most recent one was " + cxShort(new Date(lastOf(nurse))) + ".",
    });
  let temps = entries.filter((e) => e.type === "temp" && now - e.time < 60 * 864e5),
    hot = temps.filter((e) => e.value >= 38);
  temps.length &&
    cards.push({
      id: "temp",
      tone: hot.length ? "watch" : "ok",
      color: "#C2263B",
      icon: cxI.thermo,
      title: "Temperatures",
      value: hot.length ? hot.length + " reading" + (hot.length > 1 ? "s" : "") + " of 38\u00B0C or more" : "No fevers logged",
      detail: "In the last 60 days. See Guides \u2192 Sick baby for what to do at " + his + " age.",
    });
  let tw = { watch: 0, info: 1, ok: 2 };
  cards.sort((a, b) => tw[a.tone] - tw[b.tone]);
  return { cards: cards, series: series, months: months, he: he, He: He, name: name };
}

// ---------- charts ----------
function cxBarChart({ data, band, unit, color, max, fmt }) {
  let W = 320,
    H = 140,
    L = 30,
    B = 18,
    top = Math.max(max || 0, ...data.map((x) => x.v), band ? band[1] * 1.1 : 0) || 1,
    y = (v) => H - B - (v / top) * (H - B - 8),
    bw = (W - L - 4) / data.length,
    ticks = [0, top / 2, top].map((v) => Math.round(v)),
    monthTicks = data.map((x, i) => [x, i]).filter(([x, i]) => i % 14 === 0 || i === data.length - 1);
  return (0, o.jsx)("svg", {
    viewBox: "0 0 " + W + " " + H,
    style: { width: "100%", display: "block" },
    role: "img",
    "aria-label": "Daily " + unit + " chart, last " + data.length + " days",
    children: [
      band && (0, o.jsx)("rect", { x: L, y: y(band[1]), width: W - L - 4, height: y(band[0]) - y(band[1]), fill: color, opacity: 0.14 }, "band"),
      ...ticks.map((v) =>
        (0, o.jsx)(
          "g",
          {
            children: [
              cxH("line", { x1: L, x2: W - 4, y1: y(v), y2: y(v), stroke: g.line }),
              cxH("text", { x: L - 4, y: y(v) + 3, fontSize: 8.5, fontWeight: 700, fill: g.muted, textAnchor: "end" }, fmt ? fmt(v) : String(v)),
            ],
          },
          "t" + v,
        ),
      ),
      ...data.map((x, i) =>
        (0, o.jsx)(
          "rect",
          { x: L + i * bw + 0.5, y: y(x.v), width: Math.max(1, bw - 1), height: Math.max(0, H - B - y(x.v)), rx: 1.2, fill: color, opacity: i >= data.length - 7 ? 1 : 0.55, children: cxH("title", null, cxShort(x.d) + ": " + (fmt ? fmt(x.v) : Math.round(x.v)) + " " + unit) },
          "b" + i,
        ),
      ),
      ...(band || []).map((v) => (0, o.jsx)("line", { x1: L, x2: W - 4, y1: y(v), y2: y(v), stroke: color, strokeWidth: 1.2, strokeDasharray: "4 3" }, "bl" + v)),
      ...monthTicks.map(([x, i]) =>
        (0, o.jsx)("text", { x: L + i * bw + bw / 2, y: H - 5, fontSize: 8.5, fontWeight: 700, fill: g.muted, textAnchor: i === data.length - 1 ? "end" : i === 0 ? "start" : "middle", children: cxShort(x.d) }, "m" + i),
      ),
    ],
  });
}
function cxPctChart({ data }) {
  let W = 320,
    H = 150,
    L = 30,
    B = 18,
    maxM = Math.max(1, ...data.map((d) => d.m)),
    x = (m) => L + (m / maxM) * (W - L - 10),
    y = (v) => 8 + (1 - v / 100) * (H - B - 8);
  return (0, o.jsx)("svg", {
    viewBox: "0 0 " + W + " " + H,
    style: { width: "100%", display: "block" },
    role: "img",
    "aria-label": "Weight percentile at each measurement",
    children: [
      cxH("rect", { x: L, y: y(85), width: W - L - 10, height: y(15) - y(85), fill: "#12A27E", opacity: 0.08 }),
      ...[3, 15, 50, 85, 97].map((v) =>
        (0, o.jsx)(
          "g",
          {
            children: [
              cxH("line", { x1: L, x2: W - 10, y1: y(v), y2: y(v), stroke: g.line, strokeDasharray: v === 50 ? "4 3" : void 0 }),
              cxH("text", { x: L - 4, y: y(v) + 3, fontSize: 8.5, fontWeight: 700, fill: g.muted, textAnchor: "end" }, ordinal(v)),
            ],
          },
          "p" + v,
        ),
      ),
      cxH("path", { d: data.map((d, i) => (i ? "L" : "M") + x(d.m).toFixed(1) + " " + y(d.v).toFixed(1)).join(" "), fill: "none", stroke: "#12A27E", strokeWidth: 2.5, strokeLinejoin: "round" }),
      ...data.map((d, i) =>
        (0, o.jsx)("circle", { cx: x(d.m), cy: y(d.v), r: 3.5, fill: "#fff", stroke: "#12A27E", strokeWidth: 2, children: cxH("title", null, cxShort(d.date) + ": " + d.kg + " kg, ~" + ordinal(d.v)) }, i),
      ),
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        .filter((m) => m <= maxM && (maxM < 7 || m % 2 === 0))
        .map((m) => (0, o.jsx)("text", { x: x(m), y: H - 5, fontSize: 8.5, fontWeight: 700, fill: g.muted, textAnchor: m === 0 ? "start" : "middle", children: m + "mo" }, "x" + m)),
    ],
  });
}

// ---------- Insights tab ----------
var cxToneStyle = {
  watch: ["#FFF4E0", "#E8A33A", "#8A5A00", "Worth a look"],
  info: ["#EEF3FC", "#9DB5E6", "#2F4F8F", "Note"],
  ok: ["#E6F6EF", "#86D1B3", "#1F6B52", "On track"],
};
function cxInsightCard(c) {
  let [bg, bd, ink, label] = cxToneStyle[c.tone];
  return (0, o.jsx)(
    Ye,
    {
      style: { ...tint(c.color), padding: "14px 16px" },
      children: [
        cxH(mt, { Icon: c.icon, color: c.color, right: cxH("span", { style: { fontSize: 11, fontWeight: 800, background: bg, color: ink, border: "1px solid " + bd, borderRadius: 999, padding: "3px 10px", whiteSpace: "nowrap" } }, label) }, c.title),
        cxH("div", { style: { fontSize: 22, fontWeight: 800, color: g.ink } }, c.value),
        cxH("p", { style: { margin: "6px 0 0", fontSize: 13.5, lineHeight: 1.55, color: g.ink } }, c.detail),
      ],
    },
    c.id,
  );
}
function CxInsights({ log, growth, profile, birth, now, care, onImport, onClearImport }) {
  let [busy, setBusy] = U.useState(!1),
    [msg, setMsg] = U.useState(""),
    [pending, setPending] = U.useState(null),
    a = U.useMemo(() => cxAnalyse({ log: log, growth: growth, profile: profile, birth: birth, now: now }), [log, growth, profile, birth, Math.floor(now / 36e5)]),
    imp = care.imported,
    babyName = ((profile.name || "").trim() || "Baby").toLowerCase(),
    run = (files, baby) => {
      let r = cxConvert(files, baby);
      if (!r.log.length && !r.growth.length) return setMsg("No entries for " + baby + " were found in those files.");
      onImport(r, baby);
      setPending(null);
      setMsg(
        "Imported for " + baby + ": " + Object.keys(r.counts).map((k) => r.counts[k] + " " + (cxKindLabel[k] || k)).join(", ") + ". Already-imported entries were skipped, so you can import a newer export any time.",
      );
    },
    pick = async (ev) => {
      let list = [...(ev.target.files || [])];
      ev.target.value = "";
      if (!list.length) return;
      setBusy(!0);
      setMsg("");
      try {
        let files = [];
        for (let f of list)
          /\.zip$/i.test(f.name) || f.type === "application/zip" ? files.push(...(await cxUnzip(await f.arrayBuffer()))) : /\.csv$/i.test(f.name) && files.push({ name: f.name, text: await f.text() });
        let babies = cxBabiesIn(files),
          match = babies.find((b) => b.toLowerCase() === babyName);
        if (!babies.length) setMsg("No Baby Tracker CSV files found. Export from Baby Tracker as CSV and pick the zip it makes.");
        else if (match) run(files, match);
        else if (babies.length === 1 && profile.name === Uc.name) run(files, babies[0]);
        else setPending({ files: files, babies: babies });
      } catch (e) {
        setMsg(e && e.message ? e.message : "Couldn't read that file.");
      }
      setBusy(!1);
    },
    s = a.series;
  return cxH(
    "main",
    { className: "bm-fade", style: { maxWidth: 920, margin: "22px auto 0", padding: "0 16px 48px", display: "grid", gap: 14 } },
    // import
    cxH(
      Ye,
      { style: { background: "linear-gradient(135deg, #EAF2FF, #F3ECFF 55%, #FFF1E6)", border: "1px solid #CFDAF5" } },
      cxH(mt, { Icon: ag, color: g.accent, right: imp ? (0, o.jsx)(zt, { tone: "ok", children: "Imported " + Kt(new Date(imp.at)) }) : null }, "Import from Baby Tracker"),
      cxH(
        "p",
        { style: { margin: "0 0 10px", fontSize: 13.5, lineHeight: 1.55 } },
        "In the Baby Tracker app, export your data as CSV, then pick the zip file here (or the CSV files inside it). Only ",
        cxH("b", null, ie.name, "'s"),
        " records are imported. Everything is read on this phone and nothing is uploaded.",
      ),
      cxH(
        "div",
        { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" } },
        cxH(
          "label",
          { className: "bm-btn", style: { ...Zn, background: "linear-gradient(135deg, #2F6BD1, #7C4DDB)", color: "#fff", borderColor: "transparent", opacity: busy ? 0.6 : 1 } },
          (0, o.jsx)(ag, { size: 15 }),
          busy ? " Reading\u2026" : imp ? " Import a newer export" : " Choose export file",
          cxH("input", { type: "file", multiple: !0, accept: ".zip,.csv,application/zip,text/csv", onChange: pick, disabled: busy, style: { display: "none" } }),
        ),
        imp &&
          cxH(
            "button",
            {
              className: "bm-btn",
              onClick: () => {
                window.confirm("Remove everything imported from Baby Tracker? Entries you added in this app stay.") && (onClearImport(), setMsg("Imported data removed."));
              },
              style: { ...Zn, fontSize: 12.5, padding: "8px 12px" },
            },
            "Remove imported data",
          ),
      ),
      pending &&
        cxH(
          "div",
          { style: { marginTop: 10, fontSize: 13.5 } },
          "Which baby is ",
          ie.name,
          "? ",
          pending.babies.map((b) => (0, o.jsx)("button", { className: "bm-btn", onClick: () => run(pending.files, b), style: { ...cxChip(!1, g.accent), marginLeft: 6 }, children: b }, b)),
        ),
      msg && cxH("p", { role: "status", style: { margin: "10px 0 0", fontSize: 13, fontWeight: 700, color: "#1F4F8F", lineHeight: 1.5 } }, msg),
      imp && !msg && cxH("p", { style: { margin: "10px 0 0", fontSize: 12.5, color: g.muted, lineHeight: 1.5 } }, "Last import covered " + Kt(new Date(imp.from)) + " \u2013 " + Kt(new Date(imp.to)) + ". The Log, Growth and Guides tabs use this data too."),
    ),
    a.cards.length === 0
      ? cxH(Ye, null, cxH("p", { style: { margin: 0, fontSize: 14, color: g.muted, lineHeight: 1.55 } }, "No data yet. Import from Baby Tracker above, or start logging feeds, sleep and diapers in the Log tab, and trends will appear here."))
      : cxH(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))", gap: 14 } },
          a.cards.map(cxInsightCard),
        ),
    s.milk &&
      cxH(
        Ye,
        null,
        cxH(mt, { Icon: cxI.bottle, color: "#2F6BD1" }, "Milk per day \xB7 last 8 weeks"),
        (0, o.jsx)(cxBarChart, { data: s.milk, band: s.milkBand, unit: "ml", color: "#2F6BD1" }),
        cxH("div", { style: { fontSize: 11, color: g.muted, fontWeight: 700, marginTop: 2 } }, "Bottles (formula + breast milk). The darker bars are the latest 7 days", s.milkBand ? "; the shaded band is the typical 700\u2013950 ml range." : "."),
      ),
    s.sleep &&
      cxH(
        Ye,
        null,
        cxH(mt, { Icon: cxI.moon, color: "#7C4DDB" }, "Sleep per day \xB7 last 8 weeks"),
        (0, o.jsx)(cxBarChart, { data: s.sleep, band: s.sleepBand, unit: "h", color: "#7C4DDB", fmt: (v) => (Math.round(v * 10) / 10).toString() }),
        cxH("div", { style: { fontSize: 11, color: g.muted, fontWeight: 700, marginTop: 2 } }, "Hours of logged sleep. The shaded band is the typical " + s.sleepBand[0] + "\u2013" + s.sleepBand[1] + " h a day."),
      ),
    s.weightPct &&
      s.weightPct.length > 1 &&
      cxH(
        Ye,
        null,
        cxH(mt, { Icon: Nc, color: "#12A27E" }, "Weight percentile over time"),
        (0, o.jsx)(cxPctChart, { data: s.weightPct }),
        cxH("div", { style: { fontSize: 11, color: g.muted, fontWeight: 700, marginTop: 2 } }, "Each dot is a weigh-in, compared with WHO " + (profile.sex === "girl" ? "girls'" : "boys'") + " standards. Following one line is ideal; a slow drift across lines is something to show the doctor."),
      ),
    cxH("p", { style: { margin: "4px 4px 0", fontSize: 12, lineHeight: 1.6, color: g.muted } }, "Insights are worked out from what's been logged, so missed entries make totals look lower. Reference ranges: WHO growth standards, AAP (HealthyChildren.org), and the American Academy of Sleep Medicine. General information, not medical advice; take questions to your doctor."),
  );
}

// ---------- Today card ----------
function CxTrackingCard({ log, growth, profile, birth, now, setView }) {
  let a = U.useMemo(() => cxAnalyse({ log: log, growth: growth, profile: profile, birth: birth, now: now }), [log, growth, profile, birth, Math.floor(now / 36e5)]);
  if (!a.cards.length) return null;
  return cxH(
    "div",
    { style: { maxWidth: 920, margin: "-34px auto 0", padding: "0 16px 48px" } },
    cxH(
      Ye,
      { style: tint("#2F6BD1") },
      cxH(mt, { Icon: Nc, color: "#2F6BD1" }, "How things are tracking"),
      cxH(
        "ul",
        { style: { margin: 0, padding: 0, listStyle: "none", display: "grid", gap: 8 } },
        a.cards.slice(0, 4).map((c) =>
          (0, o.jsx)(
            "li",
            {
              style: { display: "flex", gap: 10, alignItems: "center", fontSize: 14 },
              children: [
                cxH("span", { style: { width: 10, height: 10, borderRadius: "50%", flex: "0 0 auto", background: c.tone === "watch" ? "#E8A33A" : c.tone === "ok" ? "#12A27E" : "#9DB5E6" } }),
                cxH("span", { style: { flex: 1 } }, cxH("b", null, c.title), " \u2014 ", c.value),
              ],
            },
            c.id,
          ),
        ),
      ),
      cxH("button", { className: "bm-btn", onClick: () => setView("insights"), style: { ...Zn, marginTop: 12, padding: "6px 10px", fontSize: 12 } }, "See insights"),
    ),
  );
}
