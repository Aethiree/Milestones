// ===== Daily log, practical guides and quick help =====
// Spliced into app.js by build.py (at the "@extensions" marker), so it can use the app's
// shared helpers: o (JSX runtime), U (React), g (palette), X (icon factory), Ye (card),
// mt (section header), zt (badge), Zn (button style), tint(), ie (name/pronouns), ei(), za(), U0(), Kt().

function cxH(t, p, ...c) {
  return (0, o.jsx)(t, { ...(p || {}), children: c.length === 0 ? void 0 : c.length === 1 ? c[0] : c });
}
var cxI = {
  bottle: X(
    '<path d="M10 2h4"/><path d="M9 6h6"/><path d="M9 6c0 1.5-2 2.5-2 5v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9c0-2.5-2-3.5-2-5"/><path d="M7 13h10"/>',
  ),
  drop: X(
    '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  ),
  clock: X('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  phone: X(
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  ),
  shield: X('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
  thermo: X('<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>'),
  apple: X(
    '<path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/>',
  ),
  tooth: X(
    '<path d="M7 3c-2 0-4 1.5-4 4.5 0 3 1.5 5 2 8s1 6.5 2.5 6.5S9.5 17 12 17s3 5 4.5 5 2-3.5 2.5-6.5 2-5 2-8C21 4.5 19 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>',
  ),
  pulse: X(
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
  ),
  moon: X('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
  trash: X(
    '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  ),
  check: X('<path d="M20 6 9 17l-5-5"/>'),
};

function cxTime(d) {
  return d.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" });
}
function cxAgo(t, now) {
  let m = (now - new Date(t)) / 6e4;
  return m < 1 ? "just now" : cxDur(m) + " ago";
}
function cxDur(mins) {
  mins = Math.max(0, Math.round(mins));
  let h = Math.floor(mins / 60),
    m = mins % 60;
  return h ? h + "h" + (m ? " " + m + "m" : "") : m + "m";
}
// "HH:MM" picked in a time box -> a Date today (or yesterday, if that time hasn't happened yet today).
function cxStamp(hhmm) {
  let n = new Date();
  if (!hhmm) return n;
  let [hh, mm] = hhmm.split(":").map(Number),
    d = new Date(n.getFullYear(), n.getMonth(), n.getDate(), hh || 0, mm || 0);
  return d.getTime() > n.getTime() + 6e4 ? new Date(d.getTime() - 864e5) : d;
}
function cxId() {
  return String(Date.now()) + Math.random().toString(36).slice(2, 6);
}
var cxFeedKinds = [
  ["breast-l", "Breast (L)"],
  ["breast-r", "Breast (R)"],
  ["bottle", "Bottle"],
  ["solids", "Solids"],
];
function cxDescribe(e) {
  if (e.type === "feed") {
    let k = (cxFeedKinds.find((f) => f[0] === e.sub) || [0, "Feed"])[1];
    return k + (e.ml ? " \xB7 " + e.ml + " ml" : "") + (e.mins ? " \xB7 " + e.mins + " min" : "") + (e.note ? " \xB7 " + e.note : "");
  }
  if (e.type === "diaper") return "Diaper \xB7 " + (e.sub === "both" ? "wet + dirty" : e.sub);
  if (e.type === "temp") return "Temperature \xB7 " + e.value + "\u00B0C";
  if (e.type === "med") return "Medicine \xB7 " + e.name + (e.amount ? " \xB7 " + e.amount : "");
  if (e.type === "activity") return e.name + (e.mins ? " \xB7 " + e.mins + " min" : "");
  if (e.type === "sleep") return "Sleep \xB7 " + cxDur(e.mins) + (e.start ? " from " + cxTime(new Date(e.start)) : "");
  return e.type;
}
var cxTypeColor = { feed: "#2F6BD1", diaper: "#0C93B5", sleep: "#7C4DDB" };

function cxDayStats(entries) {
  let feeds = entries.filter((e) => e.type === "feed");
  return {
    feeds: feeds.length,
    ml: feeds.reduce((a, e) => a + (Number(e.ml) || 0), 0),
    wet: entries.filter((e) => e.type === "diaper" && (e.sub === "wet" || e.sub === "both")).length,
    dirty: entries.filter((e) => e.type === "diaper" && (e.sub === "dirty" || e.sub === "both")).length,
    sleep: entries.filter((e) => e.type === "sleep").reduce((a, e) => a + (Number(e.mins) || 0), 0),
  };
}

var cxField = {
  border: "1px solid #E3E9F2",
  borderRadius: 10,
  padding: "9px 10px",
  fontFamily: "inherit",
  fontSize: 14,
  fontWeight: 700,
  color: "#22304A",
  background: "#fff",
  width: "100%",
};
var cxLabel = {
  display: "grid",
  gap: 4,
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: "#66748C",
};
function cxChip(on, color) {
  return {
    ...Zn,
    padding: "7px 12px",
    fontSize: 12.5,
    borderRadius: 999,
    background: on ? color : "#fff",
    color: on ? "#fff" : "#22304A",
    borderColor: on ? color : "#E3E9F2",
  };
}

// ---------- Log tab ----------
function CxLog({ log, onAdd, onDelete, sleepStart, onSleepStart, onSleepStop, now, birth }) {
  let [kind, setKind] = U.useState("breast-l"),
    [amt, setAmt] = U.useState(""),
    [note, setNote] = U.useState(""),
    [at, setAt] = U.useState(""),
    [napAt, setNapAt] = U.useState(""),
    [napMins, setNapMins] = U.useState(""),
    [flash, setFlash] = U.useState(""),
    today = ei(now),
    sorted = log.slice().sort((a, b) => new Date(b.t) - new Date(a.t)),
    todays = sorted.filter((e) => ei(new Date(e.t)) === today),
    st = cxDayStats(todays),
    sleepingFor = sleepStart ? (now.getTime() - new Date(sleepStart).getTime()) / 6e4 : 0,
    lastFeed = sorted.find((e) => e.type === "feed"),
    lastDiaper = sorted.find((e) => e.type === "diaper"),
    ageDays = (now.getTime() - birth.getTime()) / 864e5,
    done = (msg) => {
      setFlash(msg);
      setTimeout(() => setFlash(""), 2200);
    },
    addFeed = () => {
      let n = Number(amt) || null,
        e = { id: cxId(), t: cxStamp(at).toISOString(), type: "feed", sub: kind };
      kind === "bottle" ? n && (e.ml = n) : kind !== "solids" && n && (e.mins = n);
      note.trim() && (e.note = note.trim());
      onAdd(e);
      setAmt("");
      setNote("");
      setAt("");
      done("Feed logged");
    },
    addDiaper = (sub) => {
      onAdd({ id: cxId(), t: cxStamp(at).toISOString(), type: "diaper", sub: sub });
      setAt("");
      done("Diaper logged");
    },
    addNap = () => {
      let m = Number(napMins);
      if (!m) return;
      let start = cxStamp(napAt),
        end = new Date(start.getTime() + m * 6e4);
      onAdd({ id: cxId(), t: end.toISOString(), type: "sleep", start: start.toISOString(), mins: m });
      setNapAt("");
      setNapMins("");
      done("Sleep logged");
    },
    tiles = [
      ["Feeds", st.feeds + (st.ml ? " \xB7 " + st.ml + " ml" : ""), "#2F6BD1", cxI.bottle],
      ["Wet", st.wet, "#0C93B5", cxI.drop],
      ["Dirty", st.dirty, "#B86A0A", cxI.drop],
      ["Sleep", cxDur(st.sleep + sleepingFor), "#7C4DDB", cxI.moon],
    ],
    days = Array.from({ length: 7 }, (_, i) => {
      let d = za(new Date(now.getFullYear(), now.getMonth(), now.getDate()), -i),
        k = ei(d);
      return { d: d, s: cxDayStats(log.filter((e) => ei(new Date(e.t)) === k)) };
    }),
    maxFeeds = Math.max(1, ...days.map((x) => x.s.feeds)),
    maxSleep = Math.max(60, ...days.map((x) => x.s.sleep)),
    timeBox = (v, set, label) =>
      cxH(
        "label",
        { style: cxLabel },
        label,
        cxH("input", { type: "time", value: v, onChange: (e) => set(e.target.value), style: cxField, "aria-label": label }),
      );
  return cxH(
    "main",
    { className: "bm-fade", style: { maxWidth: 920, margin: "22px auto 0", padding: "0 16px 48px", display: "grid", gap: 14 } },
    // status strip
    cxH(
      Ye,
      { style: { background: "linear-gradient(135deg, #E9F0FF, #F4ECFF 60%, #E6F8F4)", border: "1px solid #CFDAF5" } },
      cxH(
        "div",
        { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10 } },
        tiles.map(([label, val, col, Ic]) =>
          (0, o.jsx)(
            "div",
            {
              style: { background: "#fff", borderRadius: 14, padding: "10px 12px", border: "1px solid " + col + "33", borderTop: "3px solid " + col },
              children: [
                cxH(
                  "div",
                  { style: { display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", color: col } },
                  (0, o.jsx)(Ic, { size: 13 }),
                  label,
                  " today",
                ),
                cxH("div", { style: { fontSize: 22, fontWeight: 800, marginTop: 2 } }, String(val)),
              ],
            },
            label,
          ),
        ),
      ),
      cxH(
        "div",
        { style: { fontSize: 13, color: g.ink, marginTop: 10, lineHeight: 1.6 } },
        lastFeed
          ? cxH("div", null, "Last feed ", cxH("b", null, cxAgo(lastFeed.t, now)), " \u2014 ", cxDescribe(lastFeed), " at ", cxTime(new Date(lastFeed.t)))
          : cxH("div", null, "No feeds logged yet."),
        lastDiaper && cxH("div", null, "Last diaper ", cxH("b", null, cxAgo(lastDiaper.t, now))),
        sleepStart && cxH("div", { style: { color: "#5B37B8", fontWeight: 800 } }, "\uD83C\uDF19 Sleeping for ", cxDur(sleepingFor)),
      ),
    ),
    flash && cxH("div", { role: "status", className: "bm-fade", style: { textAlign: "center", fontSize: 13, fontWeight: 800, color: "#0E8A6B" } }, "\u2713 ", flash),
    cxH(
      "div",
      { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 } },
      // feed
      cxH(
        Ye,
        { style: tint("#2F6BD1") },
        cxH(mt, { Icon: cxI.bottle, color: "#2F6BD1" }, "Log a feed"),
        cxH(
          "div",
          { style: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 } },
          cxFeedKinds.map(([k, l]) => (0, o.jsx)("button", { className: "bm-btn", onClick: () => (setKind(k), setAmt("")), style: cxChip(kind === k, "#2F6BD1"), "aria-pressed": kind === k, children: l }, k)),
        ),
        cxH(
          "div",
          { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 } },
          kind !== "solids"
            ? cxH(
                "label",
                { style: cxLabel },
                kind === "bottle" ? "Amount (ml)" : "Minutes (optional)",
                cxH("input", { inputMode: "numeric", value: amt, onChange: (e) => setAmt(e.target.value.replace(/[^0-9]/g, "").slice(0, 4)), style: cxField, placeholder: kind === "bottle" ? "e.g. 120" : "e.g. 15" }),
              )
            : cxH(
                "label",
                { style: cxLabel },
                "What did they eat?",
                cxH("input", { value: note, onChange: (e) => setNote(e.target.value.slice(0, 80)), style: cxField, placeholder: "e.g. iron cereal, avocado" }),
              ),
          timeBox(at, setAt, "Time (blank = now)"),
        ),
        kind === "bottle" &&
          cxH(
            "div",
            { style: { display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 } },
            [60, 90, 120, 150, 180].map((n) => (0, o.jsx)("button", { className: "bm-btn", onClick: () => setAmt(String(n)), style: cxChip(Number(amt) === n, "#5B8DEF"), children: n + " ml" }, n)),
          ),
        kind !== "solids" &&
          cxH("input", { value: note, onChange: (e) => setNote(e.target.value.slice(0, 80)), style: { ...cxField, marginTop: 8 }, placeholder: "Note (optional)", "aria-label": "Feed note" }),
        cxH("button", { className: "bm-btn", onClick: addFeed, style: { ...Zn, marginTop: 10, background: "linear-gradient(135deg, #2F6BD1, #5B8DEF)", color: "#fff", borderColor: "transparent" } }, (0, o.jsx)(cxI.check, { size: 15 }), " Add feed"),
      ),
      // diaper + sleep
      cxH(
        "div",
        { style: { display: "grid", gap: 14 } },
        cxH(
          Ye,
          { style: tint("#0C93B5") },
          cxH(mt, { Icon: cxI.drop, color: "#0C93B5" }, "Log a diaper"),
          cxH(
            "div",
            { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
            [
              ["wet", "Wet", "#0C93B5"],
              ["dirty", "Dirty", "#B86A0A"],
              ["both", "Both", "#7C4DDB"],
            ].map(([k, l, c]) =>
              (0, o.jsx)("button", { className: "bm-btn", onClick: () => addDiaper(k), style: { ...Zn, background: c, color: "#fff", borderColor: "transparent", flex: "1 1 80px", justifyContent: "center" }, children: l }, k),
            ),
          ),
          cxH(
            "p",
            { style: { fontSize: 12, color: g.muted, margin: "10px 0 0", lineHeight: 1.5 } },
            ageDays < 6
              ? "First days: expect about one wet diaper per day of age (day 3 \u2248 3), then 6+ a day from about day 6."
              : "Typical after the first week: 6+ wet diapers a day. Far fewer than usual, with a dry mouth or no tears, can mean dehydration \u2014 call your doctor.",
          ),
        ),
        cxH(
          Ye,
          { style: tint("#7C4DDB") },
          cxH(mt, { Icon: cxI.moon, color: "#7C4DDB" }, "Sleep"),
          sleepStart
            ? cxH(
                "div",
                null,
                cxH("div", { style: { fontSize: 14, marginBottom: 8 } }, "Asleep since ", cxH("b", null, cxTime(new Date(sleepStart))), " (", cxDur(sleepingFor), ")"),
                cxH("button", { className: "bm-btn", onClick: () => (onSleepStop(), done("Sleep logged")), style: { ...Zn, background: "linear-gradient(135deg, #FFB347, #FFC56E)", borderColor: "transparent" } }, "\u2600\uFE0F Woke up"),
              )
            : cxH("button", { className: "bm-btn", onClick: onSleepStart, style: { ...Zn, background: "linear-gradient(135deg, #5B37B8, #7C4DDB)", color: "#fff", borderColor: "transparent" } }, "\uD83C\uDF19 Fell asleep now"),
          cxH(
            "div",
            { style: { display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, alignItems: "end", marginTop: 12 } },
            timeBox(napAt, setNapAt, "Past nap from"),
            cxH(
              "label",
              { style: cxLabel },
              "Minutes",
              cxH("input", { inputMode: "numeric", value: napMins, onChange: (e) => setNapMins(e.target.value.replace(/[^0-9]/g, "").slice(0, 3)), style: cxField, placeholder: "45" }),
            ),
            cxH("button", { className: "bm-btn", onClick: addNap, disabled: !Number(napMins), style: { ...Zn, padding: "9px 12px" } }, "Add"),
          ),
        ),
      ),
    ),
    // today's entries
    cxH(
      Ye,
      null,
      cxH(mt, { Icon: cxI.clock, color: g.accent, right: (0, o.jsx)(zt, { tone: "info", children: todays.length + " today" }) }, "Today's entries"),
      todays.length === 0
        ? cxH("p", { style: { margin: 0, fontSize: 13.5, color: g.muted } }, "Nothing logged yet today. Tap a button above \u2014 everything stays on this phone.")
        : cxH(
            "ul",
            { style: { margin: 0, padding: 0, listStyle: "none", display: "grid", gap: 2 } },
            todays.map((e) =>
              (0, o.jsx)(
                "li",
                {
                  style: { display: "flex", alignItems: "center", gap: 10, padding: "7px 0", borderBottom: "1px solid " + g.line, fontSize: 14 },
                  children: [
                    cxH("span", { style: { width: 10, height: 10, borderRadius: "50%", background: cxTypeColor[e.type] || g.muted, flex: "0 0 auto" } }),
                    cxH("span", { style: { minWidth: 70, fontWeight: 800, color: g.muted, fontSize: 12.5 } }, cxTime(new Date(e.t))),
                    cxH("span", { style: { flex: 1 } }, cxDescribe(e)),
                    cxH("button", { className: "bm-btn", onClick: () => onDelete(e.id), "aria-label": "Delete entry", style: { background: "transparent", border: "none", cursor: "pointer", color: g.muted, display: "inline-flex", padding: 4 } }, (0, o.jsx)(cxI.trash, { size: 14 })),
                  ],
                },
                e.id,
              ),
            ),
          ),
    ),
    // 7 day view
    cxH(
      Ye,
      null,
      cxH(mt, { Icon: Nc, color: "#0E8A6B" }, "Last 7 days"),
      cxH(
        "div",
        { style: { display: "grid", gap: 6 } },
        days.map(({ d, s }, i) =>
          (0, o.jsx)(
            "div",
            {
              style: { display: "grid", gridTemplateColumns: "64px 1fr 1fr 70px", gap: 8, alignItems: "center", fontSize: 12.5 },
              children: [
                cxH("span", { style: { fontWeight: 800, color: i === 0 ? g.accent : g.muted } }, i === 0 ? "Today" : d.toLocaleDateString("en-CA", { weekday: "short", day: "numeric" })),
                cxH(
                  "div",
                  { title: s.feeds + " feeds", style: { background: "#EEF3FC", borderRadius: 6, height: 16, position: "relative" } },
                  cxH("div", { style: { width: (s.feeds / maxFeeds) * 100 + "%", height: "100%", borderRadius: 6, background: "linear-gradient(90deg, #2F6BD1, #5B8DEF)" } }),
                  cxH("span", { style: { position: "absolute", left: 6, top: 0, fontSize: 11, fontWeight: 800, lineHeight: "16px", color: s.feeds ? "#fff" : g.muted } }, s.feeds + " feeds"),
                ),
                cxH(
                  "div",
                  { title: cxDur(s.sleep) + " sleep", style: { background: "#F1ECFB", borderRadius: 6, height: 16, position: "relative" } },
                  cxH("div", { style: { width: (s.sleep / maxSleep) * 100 + "%", height: "100%", borderRadius: 6, background: "linear-gradient(90deg, #5B37B8, #9B7BEA)" } }),
                  cxH("span", { style: { position: "absolute", left: 6, top: 0, fontSize: 11, fontWeight: 800, lineHeight: "16px", color: s.sleep ? "#fff" : g.muted } }, cxDur(s.sleep)),
                ),
                cxH("span", { style: { color: g.muted, fontWeight: 700 } }, s.wet + "\uD83D\uDCA7 " + s.dirty + "\uD83D\uDCA9"),
              ],
            },
            i,
          ),
        ),
      ),
      cxH("p", { style: { fontSize: 12, color: g.muted, margin: "10px 0 0", lineHeight: 1.5 } }, "Feeds \xB7 logged sleep \xB7 wet/dirty diapers. Handy for checkups \u2014 doctors often ask about feeds and diapers."),
    ),
  );
}

// ---------- Guides ----------
var cxAllergens = [
  ["peanut", "Peanut", "Smooth peanut butter thinned with water or milk, or peanut powder in cereal \u2014 never whole nuts"],
  ["egg", "Egg", "Well-cooked egg (hard-boiled, mashed or scrambled)"],
  ["milk", "Cow's milk products", "Yogurt, cheese \u2014 milk as a drink waits until 9\u201312 months"],
  ["sesame", "Sesame", "Tahini stirred into food"],
  ["soy", "Soy", "Tofu, soy yogurt"],
  ["wheat", "Wheat", "Infant wheat cereal, soft toast strips, pasta"],
  ["fish", "Fish", "Flaked, boneless cooked fish (salmon, trout)"],
  ["shellfish", "Shellfish", "Finely chopped cooked shrimp"],
  ["treenut", "Tree nuts", "Smooth almond or cashew butter, thinned \u2014 never whole nuts"],
];
var cxAvoid = [
  "Honey (raw, pasteurized or baked in) before 12 months \u2014 risk of infant botulism",
  "Cow's milk as the main drink before 9\u201312 months; breast milk or formula stays the main drink all year",
  "Whole nuts, popcorn, hard candy, gum, raw hard vegetables and apple chunks",
  "Whole grapes, cherry tomatoes and blueberries \u2014 cut lengthwise into quarters or squash flat",
  "Hot dogs and sausages in rounds; spoonfuls of thick nut butter",
  "Added salt and sugar; juice and sweetened drinks",
  "Raw or undercooked egg, meat and fish; unpasteurized milk and cheese",
  "Fish high in mercury (fresh/frozen tuna, shark, swordfish, marlin)",
];
var cxSolidsSteps = [
  ["Around 6 months", "Start with iron-rich foods (meat, fish, egg, tofu, beans, lentils, iron-fortified cereal) at least twice a day. Offer mashed, minced, lumpy and soft finger foods \u2014 smooth purees aren't required."],
  ["7\u20139 months", "Move quickly to more textures: lumpy, minced, soft pieces. 2\u20133 meals plus snacks. Offer small sips of water from an open cup."],
  ["9\u201312 months", "Chopped family foods, finger foods, self-feeding. Homogenized (3.25%) cow's milk can start once iron-rich foods are eaten every day."],
];
var cxReady = [
  "Holds head steady and sits up with little or no support",
  "Opens mouth when food comes and can close lips on a spoon",
  "No longer pushes food straight back out with the tongue",
  "Shows interest in what you eat and can bring things to the mouth",
];
var cxSafety = [
  {
    id: "s0",
    from: 0,
    to: 4,
    title: "Newborn to 4 months",
    items: [
      ["s0a", "Back to sleep for every sleep, on a firm, flat crib or bassinet mattress with a fitted sheet only"],
      ["s0b", "Baby's crib in your room for at least the first 6 months; no bed-sharing on sofas or armchairs"],
      ["s0c", "No bumpers, pillows, blankets, positioners or inclined sleepers; no sleeping in car seats or swings outside the car"],
      ["s0d", "Rear-facing car seat, harness snug at the collarbone (no puffy snowsuit underneath)"],
      ["s0e", "Working smoke and carbon-monoxide alarms on every floor"],
      ["s0f", "Hot water at the tap 49\u00B0C (120\u00B0F) or less; test bath water with your wrist"],
      ["s0g", "Never shake a baby. If crying is too much, put baby safely in the crib, step away and breathe"],
    ],
  },
  {
    id: "s1",
    from: 4,
    to: 6,
    title: "4\u20136 months: rolling",
    items: [
      ["s1a", "Stop swaddling as soon as baby shows signs of rolling"],
      ["s1b", "Never leave baby alone on a bed, sofa or change table \u2014 even for a second"],
      ["s1c", "Remove crib mobiles and hanging toys once baby can push up on hands and knees"],
      ["s1d", "Small-object check: anything that fits through a toilet-paper roll is a choking hazard"],
      ["s1e", "No baby walkers (banned in Canada) \u2014 stationary activity centres only"],
    ],
  },
  {
    id: "s2",
    from: 6,
    to: 9,
    title: "6\u20139 months: sitting & crawling",
    items: [
      ["s2a", "Gates at the top (screwed into the wall) and bottom of stairs"],
      ["s2b", "Anchor bookcases, dressers and TVs to the wall"],
      ["s2c", "Outlet covers; cords from blinds and chargers tied up out of reach"],
      ["s2d", "Lower the crib mattress before baby can pull to stand"],
      ["s2e", "Medicines, cleaners, laundry pods, button batteries and magnets locked up and out of reach"],
      ["s2f", "High chair: always use the straps; feed seated and supervised"],
    ],
  },
  {
    id: "s3",
    from: 9,
    to: 13,
    title: "9\u201312 months: pulling up & cruising",
    items: [
      ["s3a", "Crib mattress at its lowest setting"],
      ["s3b", "Stove-knob covers, pot handles turned in, hot drinks well out of reach"],
      ["s3c", "Toilet-lid locks; empty buckets and bath water right away"],
      ["s3d", "Stay within arm's reach in the bath \u2014 drowning is fast and silent"],
      ["s3e", "Window guards or stops so windows open no more than 10 cm"],
      ["s3f", "Plants checked for toxicity; keep purses and bags (medicines!) up high"],
    ],
  },
];
var cxTeeth = [
  ["Lower central incisors", 6, 10],
  ["Upper central incisors", 8, 12],
  ["Upper lateral incisors", 9, 13],
  ["Lower lateral incisors", 10, 16],
  ["First molars", 13, 19],
  ["Canines", 16, 23],
  ["Second molars", 23, 33],
];
var cxEmergency = [
  "Struggling to breathe, grunting, or lips or face turning blue or grey",
  "Hard to wake, floppy, or unusually unresponsive",
  "A seizure (shaking or stiffening with no response)",
  "A purple or red rash that doesn't fade when you press a glass against it",
  "Choking that doesn't clear with back blows and chest thrusts",
  "Signs of severe dehydration: no wet diaper in 8+ hours, sunken soft spot, very sleepy",
  "A serious fall or a head injury followed by vomiting or drowsiness",
];
var cxCallDoc = [
  "Any fever under 6 months (see the fever guide above)",
  "Fever lasting more than 3 days (72 hours) at any age",
  "Fewer wet diapers than usual, a dry mouth or no tears",
  "Vomiting or diarrhea that won't let up, or refusing several feeds in a row",
  "Ear pulling with fever, eye discharge, or a cough that keeps getting worse",
  "Crying that's unusual for your baby and won't settle",
  "Anything that just feels wrong \u2014 you know your baby best",
];

function cxFeverAdvice(months) {
  if (months < 3)
    return {
      tone: "#C2263B",
      head: "Under 3 months",
      text: "A rectal temperature of 38.0\u00B0C (100.4\u00B0F) or higher needs a doctor right away \u2014 call your doctor now or go to the emergency department. Don't give fever medicine first unless a doctor tells you to.",
    };
  if (months < 6)
    return {
      tone: "#D9661F",
      head: "3\u20136 months",
      text: "With a fever of 38.0\u00B0C (100.4\u00B0F) or higher, call your doctor or Health811 the same day, even if baby seems fine. Go to emergency if baby seems very unwell.",
    };
  return {
    tone: "#B86A0A",
    head: "6 months and older",
    text: "Fever itself isn't dangerous \u2014 watch how baby acts. See a doctor if a fever lasts more than 72 hours, is over 40\u00B0C (104\u00B0F), or if baby is very fussy, very sleepy or not drinking.",
  };
}

function cxSection(id, color, Icon, title, ...body) {
  return (0, o.jsx)(Ye, { style: { ...tint(color), scrollMarginTop: 12 }, children: [cxH(mt, { Icon: Icon, color: color }, title), ...body] }, id);
}
function cxList(items, color) {
  return (0, o.jsx)(gt, { items: items, color: color });
}
function cxSub(t, color) {
  return cxH("div", { style: { fontSize: 12, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", color: color || g.muted, margin: "12px 0 6px" } }, t);
}

function CxGuides({ birth, now, care, onCare }) {
  let [sec, setSec] = U.useState("solids"),
    [food, setFood] = U.useState(""),
    months = Math.max(0, U0(birth, now)),
    allergens = care.allergens || {},
    foods = care.foods || [],
    safety = care.safety || {},
    contacts = care.contacts || {},
    toggle = (key, id) => {
      let x = { ...(care[key] || {}) };
      x[id] ? delete x[id] : (x[id] = ei(new Date()));
      onCare({ ...care, [key]: x });
    },
    fever = cxFeverAdvice(months),
    secs = [
      ["solids", "Solids & allergens", "#0E8A6B"],
      ["safety", "Safety", "#2F6BD1"],
      ["sick", "Sick baby", "#C2263B"],
      ["choking", "Choking & CPR", "#D03E6A"],
      ["teeth", "Teething", "#7C4DDB"],
      ["contacts", "Contacts", "#B86A0A"],
    ],
    check = (on, onClick, label, sub, color) =>
      (0, o.jsx)(
        "button",
        {
          className: "bm-btn",
          onClick: onClick,
          "aria-pressed": !!on,
          style: {
            display: "flex",
            gap: 10,
            alignItems: "flex-start",
            textAlign: "left",
            width: "100%",
            background: on ? color + "14" : "#fff",
            border: "1px solid " + (on ? color + "66" : g.line),
            borderRadius: 10,
            padding: "9px 12px",
            cursor: "pointer",
            fontFamily: "inherit",
            color: g.ink,
          },
          children: [
            cxH(
              "span",
              {
                className: on ? "bm-pop" : void 0,
                "aria-hidden": "true",
                style: { flex: "0 0 auto", width: 18, height: 18, marginTop: 1, borderRadius: 6, border: "2px solid " + (on ? color : "#B9C4D6"), background: on ? color : "#fff", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" },
              },
              on ? (0, o.jsx)(cxI.check, { size: 12, strokeWidth: 3.5 }) : null,
            ),
            cxH(
              "span",
              { style: { flex: 1, fontSize: 14, lineHeight: 1.45 } },
              cxH("span", { style: { fontWeight: 700 } }, label),
              sub && cxH("span", { style: { display: "block", fontSize: 12.5, color: g.muted, marginTop: 2 } }, sub),
            ),
            on && typeof on == "string" && cxH("span", { style: { fontSize: 11, fontWeight: 800, color: color } }, Kt(new Date(on + "T12:00:00"))),
          ],
        },
        label,
      ),
    tel = (num, label, sub, color) =>
      (0, o.jsx)(
        "a",
        {
          href: "tel:" + num.replace(/[^0-9+]/g, ""),
          style: { display: "flex", alignItems: "center", gap: 12, textDecoration: "none", color: g.ink, background: "#fff", border: "1px solid " + color + "44", borderLeft: "4px solid " + color, borderRadius: 12, padding: "10px 14px" },
          children: [
            cxH("span", { style: { display: "inline-flex", padding: 8, borderRadius: 10, background: color, color: "#fff" } }, (0, o.jsx)(cxI.phone, { size: 16 })),
            cxH("span", { style: { flex: 1 } }, cxH("b", { style: { display: "block", fontSize: 15 } }, label), cxH("span", { style: { fontSize: 12.5, color: g.muted } }, sub)),
            cxH("span", { style: { fontWeight: 800, color: color, fontSize: 15, whiteSpace: "nowrap" } }, num),
          ],
        },
        label,
      ),
    body;

  if (sec === "solids") {
    let tried = cxAllergens.filter((a) => allergens[a[0]]).length;
    body = [
      cxSection(
        "s-ready",
        "#0E8A6B",
        cxI.apple,
        "Starting solids",
        cxH(
          "p",
          { style: { margin: "0 0 6px", fontSize: 14, lineHeight: 1.55 } },
          months < 5.5
            ? "Most babies are ready for solids at about 6 months. Until then, breast milk or formula is all " + ie.f("he") + " needs \u2014 no water, cereal in bottles or juice."
            : "Around 6 months is the time to start. Breast milk or formula stays the main drink for the whole first year; food is for learning, iron and fun.",
        ),
        cxSub("Signs of readiness", "#0E8A6B"),
        cxList(cxReady, "#0E8A6B"),
        cxSub("How it progresses", "#0E8A6B"),
        cxH(
          "div",
          { style: { display: "grid", gap: 8 } },
          cxSolidsSteps.map(([h, t], i) => {
            let active = (i === 0 && months >= 5.5 && months < 7) || (i === 1 && months >= 7 && months < 9) || (i === 2 && months >= 9);
            return (0, o.jsx)(
              "div",
              {
                style: { background: active ? "#E3F6EF" : "#fff", border: "1px solid " + (active ? "#7FD3B5" : g.line), borderRadius: 12, padding: "10px 12px" },
                children: [cxH("div", { style: { fontWeight: 800, fontSize: 13.5, color: "#0E6B53" } }, h, active ? "  \xB7  now" : ""), cxH("div", { style: { fontSize: 13.5, lineHeight: 1.5, marginTop: 2 } }, t)],
              },
              h,
            );
          }),
        ),
      ),
      cxSection(
        "s-allergen",
        "#D9661F",
        cxI.shield,
        "Common allergens tracker",
        cxH(
          "p",
          { style: { margin: "0 0 10px", fontSize: 13.5, lineHeight: 1.55 } },
          "Offering common allergens early (from about 6 months, once baby is eating other foods) and keeping them in the diet a few times a week lowers the chance of food allergy. Introduce one new allergen at a time, at home, earlier in the day. ",
          cxH("b", null, tried, " of ", cxAllergens.length, " tried."),
        ),
        cxH("div", { style: { display: "grid", gap: 6 } }, cxAllergens.map(([id, l, how]) => check(allergens[id], () => toggle("allergens", id), l, how, "#D9661F"))),
        cxH(
          "p",
          { style: { fontSize: 12.5, color: "#8A3A12", background: "#FFF1E8", borderRadius: 10, padding: "8px 10px", margin: "10px 0 0", lineHeight: 1.5 } },
          "Hives, swelling of lips or face, or vomiting after a new food: stop and call your doctor. Trouble breathing, wheezing, or floppiness: call 911. Babies with severe eczema or a known allergy should see their doctor before starting peanut and egg.",
        ),
      ),
      cxSection(
        "s-foods",
        "#2F6BD1",
        cxI.check,
        "Foods tried",
        cxH(
          "div",
          { style: { display: "flex", gap: 8 } },
          cxH("input", {
            value: food,
            onChange: (e) => setFood(e.target.value.slice(0, 40)),
            onKeyDown: (e) => e.key === "Enter" && add(),
            placeholder: "e.g. avocado, lentils, salmon",
            style: { ...cxField, flex: 1 },
            "aria-label": "Food tried",
          }),
          cxH("button", { className: "bm-btn", onClick: () => add(), disabled: !food.trim(), style: { ...Zn, background: "#2F6BD1", color: "#fff", borderColor: "transparent" } }, "Add"),
        ),
        foods.length > 0 &&
          cxH(
            "div",
            { style: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 } },
            foods.map((f, i) =>
              (0, o.jsx)(
                "span",
                {
                  style: { display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 6px 5px 12px", borderRadius: 999, fontSize: 13, fontWeight: 700, background: ["#E6EEFB", "#E3F6EF", "#FFF1E8", "#F1ECFB", "#FCE7EF"][i % 5] },
                  children: [
                    f.name,
                    cxH("span", { style: { fontSize: 11, color: g.muted } }, Kt(new Date(f.date + "T12:00:00"))),
                    cxH(
                      "button",
                      { className: "bm-btn", "aria-label": "Remove " + f.name, onClick: () => onCare({ ...care, foods: foods.filter((x) => x.id !== f.id) }), style: { border: "none", background: "transparent", cursor: "pointer", color: g.muted, fontSize: 14, lineHeight: 1, padding: "0 4px" } },
                      "\xD7",
                    ),
                  ],
                },
                f.id,
              ),
            ),
          ),
      ),
      cxSection("s-avoid", "#C2263B", cxI.shield, "Avoid in the first year", cxList(cxAvoid, "#C2263B")),
    ];
  } else if (sec === "safety") {
    body = cxSafety.map((band) => {
      let now_ = months >= band.from && months < band.to,
        doneN = band.items.filter((it) => safety[it[0]]).length;
      return (0, o.jsx)(
        Ye,
        {
          style: now_ ? { ...tint("#2F6BD1"), boxShadow: "0 10px 28px rgba(47,107,209,0.18)" } : {},
          children: [
            cxH(
              mt,
              {
                Icon: cxI.shield,
                color: now_ ? "#2F6BD1" : g.muted,
                right: (0, o.jsx)(zt, { tone: doneN === band.items.length ? "ok" : now_ ? "warn" : "info", children: now_ ? "Now \xB7 " + doneN + "/" + band.items.length : doneN + "/" + band.items.length }),
              },
              band.title,
            ),
            cxH("div", { style: { display: "grid", gap: 6 } }, band.items.map(([id, t]) => check(safety[id], () => toggle("safety", id), t, null, "#2F6BD1"))),
          ],
        },
        band.id,
      );
    });
    body.push(cxH("p", { key: "s-note", style: { margin: "4px 4px 0", fontSize: 12, color: g.muted, lineHeight: 1.6 } }, "Tick items as you go \u2014 it's a babyproofing checklist for both parents. Sources: Canadian Paediatric Society, Health Canada, Parachute Canada, AAP."));
  } else if (sec === "sick") {
    body = [
      cxSection(
        "k-fever",
        fever.tone,
        cxI.thermo,
        "Fever: what to do at " + (months < 1 ? "this age" : Math.floor(months) + " months"),
        cxH(
          "div",
          { style: { background: fever.tone + "14", border: "1px solid " + fever.tone + "55", borderRadius: 12, padding: "10px 12px", fontSize: 14, lineHeight: 1.55 } },
          cxH("b", { style: { color: fever.tone } }, fever.head, ": "),
          fever.text,
        ),
        cxSub("Taking a temperature", fever.tone),
        cxList(
          [
            "Under 2 years, a rectal temperature is the most accurate. Armpit is fine for screening; confirm a high reading rectally.",
            "Fever means 38.0\u00B0C (100.4\u00B0F) or higher rectally, or 37.3\u00B0C (99.1\u00B0F) or higher in the armpit.",
            "Ear and forehead thermometers aren't reliable for young babies.",
          ],
          fever.tone,
        ),
        cxSub("Medicine", fever.tone),
        cxList(
          [
            "Ask your pharmacist or doctor for the right dose \u2014 dosing goes by weight, so have a recent weight handy (Growth tab).",
            "No ibuprofen under 6 months. Under 3 months, see a doctor before giving any fever medicine.",
            "Never give aspirin to babies or children.",
            "Comfort counts too: light clothing, extra feeds, and rest.",
          ],
          fever.tone,
        ),
      ),
      cxSection("k-911", "#C2263B", cxI.pulse, "Call 911 or go to emergency now if\u2026", cxList(cxEmergency, "#C2263B")),
      cxSection(
        "k-doc",
        "#D9661F",
        cxI.phone,
        "Call your doctor or Health811 if\u2026",
        cxList(cxCallDoc, "#D9661F"),
        cxH("p", { style: { fontSize: 12.5, color: g.muted, margin: "10px 0 0", lineHeight: 1.5 } }, "Health811 (dial 811 in Ontario) connects you to a registered nurse, 24/7, for free."),
      ),
    ];
  } else if (sec === "choking") {
    body = [
      cxSection(
        "c-steps",
        "#D03E6A",
        cxI.pulse,
        "If a baby under 1 is choking",
        cxH(
          "p",
          { style: { margin: "0 0 10px", fontSize: 14, lineHeight: 1.55 } },
          "If baby is coughing hard or crying, let them keep coughing \u2014 that's the best way to clear it. Act when baby ",
          cxH("b", null, "can't cry, cough or breathe"),
          ".",
        ),
        cxH(
          "ol",
          { style: { margin: 0, paddingLeft: 22, display: "grid", gap: 8, fontSize: 14, lineHeight: 1.5 } },
          [
            ["Shout for help", " and have someone call 911 (put your phone on speaker if you're alone)."],
            ["5 back blows: ", "lay baby face-down along your forearm, head lower than chest, supporting the jaw. Give 5 firm blows between the shoulder blades with the heel of your hand."],
            ["5 chest thrusts: ", "turn baby face-up on your arm, head lower. Place 2 fingers in the centre of the chest just below the nipple line and give 5 quick downward pushes."],
            ["Repeat ", "5 back blows and 5 chest thrusts until the object comes out or baby becomes unresponsive."],
            ["If baby goes limp: ", "call 911 if not done, lay baby on a firm surface and start infant CPR (30 compressions, 2 gentle breaths). Look in the mouth before breaths and remove anything you can see."],
          ].map(([b, t], i) => (0, o.jsx)("li", { children: [cxH("b", null, b), t] }, i)),
        ),
        cxH("p", { style: { fontSize: 12.5, color: "#8A1F44", background: "#FCE7EF", borderRadius: 10, padding: "8px 10px", margin: "12px 0 0", lineHeight: 1.5 } }, "Never do blind finger sweeps \u2014 they can push the object deeper. This is a reminder, not training: an infant first aid & CPR course (Canadian Red Cross, St. John Ambulance, Heart & Stroke) takes a few hours and is worth it for everyone who cares for baby."),
      ),
      cxSection(
        "c-gag",
        "#0E8A6B",
        cxI.apple,
        "Gagging vs. choking",
        cxList(
          [
            "Gagging is noisy: coughing, sputtering, red face, tongue thrusting forward. It's a normal, protective reflex while learning to eat \u2014 stay calm and let baby work it out.",
            "Choking is silent: no sound, can't cry or cough, face turning blue. Act immediately.",
            "Always feed baby sitting upright and supervised \u2014 never in a car seat, stroller or lying down.",
          ],
          "#0E8A6B",
        ),
      ),
    ];
  } else if (sec === "teeth") {
    let W = 300,
      x = (m) => 8 + (m / 36) * (W - 16),
      cols = ["#7C4DDB", "#9B6BF0", "#2F6BD1", "#0C93B5", "#0E8A6B", "#D9661F", "#D03E6A"];
    body = [
      cxSection(
        "t-chart",
        "#7C4DDB",
        cxI.tooth,
        "When teeth usually appear",
        (0, o.jsx)("svg", {
          viewBox: "0 0 " + W + " " + (cxTeeth.length * 26 + 30),
          style: { width: "100%", display: "block" },
          role: "img",
          "aria-label": "Typical tooth eruption ages",
          children: [
            ...[0, 6, 12, 18, 24, 30, 36].map((m) =>
              (0, o.jsx)(
                "g",
                {
                  children: [
                    cxH("line", { x1: x(m), x2: x(m), y1: 4, y2: cxTeeth.length * 26 + 8, stroke: g.line }),
                    cxH("text", { x: x(m), y: cxTeeth.length * 26 + 22, fontSize: 9, fontWeight: 700, fill: g.muted, textAnchor: m === 0 ? "start" : m === 36 ? "end" : "middle" }, m + "mo"),
                  ],
                },
                "g" + m,
              ),
            ),
            ...cxTeeth.map(([n, a, b], i) =>
              (0, o.jsx)(
                "g",
                {
                  children: [
                    cxH("rect", { x: x(a), y: 8 + i * 26, width: x(b) - x(a), height: 14, rx: 7, fill: cols[i] }),
                    cxH("text", { x: b > 26 ? x(a) - 4 : x(b) + 4, y: 19 + i * 26, fontSize: 9.5, fontWeight: 700, fill: g.ink, textAnchor: b > 26 ? "end" : "start" }, n),
                  ],
                },
                n,
              ),
            ),
            months <= 36 && cxH("line", { x1: x(months), x2: x(months), y1: 2, y2: cxTeeth.length * 26 + 10, stroke: "#C2263B", strokeWidth: 2, strokeDasharray: "3 2" }),
            months <= 36 && cxH("text", { x: x(months), y: 9, fontSize: 9, fontWeight: 800, fill: "#C2263B", textAnchor: months > 30 ? "end" : "start", dx: months > 30 ? -3 : 3 }, "now"),
          ],
        }),
        cxH("p", { style: { fontSize: 12.5, color: g.muted, margin: "6px 0 0", lineHeight: 1.5 } }, "Ranges are wide: a first tooth anywhere from 4 to 15 months is normal, and some babies are born with one."),
      ),
      cxSection(
        "t-help",
        "#0E8A6B",
        cxI.check,
        "Soothing & tooth care",
        cxList(
          [
            "Signs: drooling, chewing everything, swollen gums, fussiness. Teething can cause a slightly raised temperature but not a true fever, diarrhea or a rash \u2014 those mean something else.",
            "Offer a firm rubber teething ring or a clean, cold (not frozen) washcloth; rub gums with a clean finger.",
            "Skip amber or teething necklaces and bracelets (strangulation and choking risk) and numbing gels with benzocaine.",
            "From the first tooth, brush twice a day with a soft brush and a rice-grain-sized smear of fluoride toothpaste.",
            "No bottle in bed, and see a dentist by the first birthday (or within 6 months of the first tooth).",
          ],
          "#0E8A6B",
        ),
      ),
    ];
  } else {
    let set = (k, v) => onCare({ ...care, contacts: { ...contacts, [k]: v } });
    body = [
      cxSection(
        "p-emerg",
        "#C2263B",
        cxI.phone,
        "Emergency & advice lines",
        cxH(
          "div",
          { style: { display: "grid", gap: 8 } },
          tel("911", "Emergency", "Not breathing, unresponsive, seizure, severe injury", "#C2263B"),
          tel("811", "Health811", "Free 24/7 nurse advice line (Ontario)", "#2F6BD1"),
          tel("1-800-268-9017", "Ontario Poison Centre", "Swallowed medicine, cleaner, plant, battery", "#7C4DDB"),
          contacts.doc && tel(contacts.doc, contacts.docName || "Your doctor", "Saved on this phone", "#0E8A6B"),
          contacts.other && tel(contacts.other, contacts.otherName || "Other contact", "Saved on this phone", "#B86A0A"),
        ),
        cxH("p", { style: { fontSize: 12, color: g.muted, margin: "10px 0 0", lineHeight: 1.5 } }, "Outside Ontario? Health811 and the Poison Centre number are Ontario lines \u2014 save your local equivalents below."),
      ),
      cxSection(
        "p-mine",
        "#0E8A6B",
        cxI.pulse,
        "Your contacts",
        cxH(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8 } },
          [
            ["docName", "Doctor / clinic name", "e.g. Dr. Patel"],
            ["doc", "Doctor phone", "e.g. 416-555-0100"],
            ["otherName", "Other contact name", "e.g. Grandma"],
            ["other", "Other phone", ""],
          ].map(([k, l, ph]) =>
            (0, o.jsx)(
              "label",
              {
                style: cxLabel,
                children: [l, cxH("input", { value: contacts[k] || "", onChange: (e) => set(k, e.target.value.slice(0, 40)), placeholder: ph, inputMode: k === "doc" || k === "other" ? "tel" : void 0, style: cxField })],
              },
              k,
            ),
          ),
        ),
        cxSub("Health card & notes", "#0E8A6B"),
        cxH("textarea", { value: contacts.notes || "", onChange: (e) => set("notes", e.target.value.slice(0, 600)), rows: 3, placeholder: "Health card number, allergies, blood type, pharmacy\u2026", style: { ...cxField, fontWeight: 600, resize: "vertical" }, "aria-label": "Health notes" }),
      ),
    ];
  }
  function add() {
    let n = food.trim();
    if (!n) return;
    onCare({ ...care, foods: [...foods, { id: cxId(), name: n, date: ei(new Date()) }] });
    setFood("");
  }
  return cxH(
    "main",
    { className: "bm-fade", style: { maxWidth: 920, margin: "22px auto 0", padding: "0 16px 48px", display: "grid", gap: 14 } },
    cxH(
      Ye,
      { style: { padding: "12px 14px", boxShadow: "0 10px 30px rgba(27,42,74,0.12)" } },
      cxH(
        "div",
        { role: "tablist", "aria-label": "Guide sections", style: { display: "flex", gap: 6, flexWrap: "wrap" } },
        secs.map(([k, l, c]) => (0, o.jsx)("button", { role: "tab", "aria-selected": sec === k, className: "bm-btn", onClick: () => setSec(k), style: cxChip(sec === k, c), children: l }, k)),
      ),
    ),
    ...body,
    cxH("p", { style: { margin: "4px 4px 0", fontSize: 12, lineHeight: 1.6, color: g.muted } }, "Summarised from the Canadian Paediatric Society (caringforkids.cps.ca), Health Canada, AAP HealthyChildren.org, Canadian Red Cross and Parachute Canada. General information, not medical advice \u2014 when in doubt, call."),
  );
}

// ---------- Today page extras ----------
function CxTodayExtras({ log, sleepStart, now, setView }) {
  let today = ei(now),
    st = cxDayStats(log.filter((e) => ei(new Date(e.t)) === today)),
    last = log.filter((e) => e.type === "feed").sort((a, b) => new Date(b.t) - new Date(a.t))[0],
    sleepingFor = sleepStart ? (now - new Date(sleepStart)) / 6e4 : 0;
  return cxH(
    "div",
    { style: { maxWidth: 920, margin: "-34px auto 0", padding: "0 16px 48px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 } },
    cxH(
      Ye,
      { style: tint("#0C93B5") },
      cxH(mt, { Icon: cxI.clock, color: "#0C7A96", right: (0, o.jsx)(zt, { tone: "info", children: "Today" }) }, "Daily log"),
      cxH(
        "div",
        { style: { display: "flex", gap: 14, flexWrap: "wrap", fontSize: 14 } },
        cxH("span", null, cxH("b", { style: { fontSize: 20 } }, st.feeds), " feeds"),
        cxH("span", null, cxH("b", { style: { fontSize: 20 } }, st.wet), " wet"),
        cxH("span", null, cxH("b", { style: { fontSize: 20 } }, st.dirty), " dirty"),
        cxH("span", null, cxH("b", { style: { fontSize: 20 } }, cxDur(st.sleep + sleepingFor)), " sleep"),
      ),
      cxH(
        "p",
        { style: { margin: "8px 0 10px", fontSize: 13, color: g.muted } },
        sleepStart ? "\uD83C\uDF19 Asleep for " + cxDur(sleepingFor) : last ? "Last feed " + cxAgo(last.t, now) : "Track feeds, diapers and sleep in one tap.",
      ),
      cxH("button", { className: "bm-btn", onClick: () => setView("log"), style: { ...Zn, padding: "6px 10px", fontSize: 12 } }, "Open the log"),
    ),
    cxH(
      Ye,
      { style: tint("#C2263B") },
      cxH(mt, { Icon: cxI.pulse, color: "#C2263B" }, "Need help?"),
      cxH(
        "div",
        { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
        [
          ["911", "911", "#C2263B"],
          ["811", "Health811", "#2F6BD1"],
          ["18002689017", "Poison Centre", "#7C4DDB"],
        ].map(([n, l, c]) => (0, o.jsx)("a", { href: "tel:" + n, className: "bm-btn", style: { ...Zn, padding: "7px 12px", fontSize: 12.5, textDecoration: "none", background: c, color: "#fff", borderColor: "transparent" }, children: ["\u260E ", l] }, n)),
      ),
      cxH("p", { style: { margin: "8px 0 10px", fontSize: 13, color: g.muted, lineHeight: 1.5 } }, "Fever rules by age, choking first aid, safety checklists, solids & allergens."),
      cxH("button", { className: "bm-btn", onClick: () => setView("guides"), style: { ...Zn, padding: "6px 10px", fontSize: 12 } }, "Open the guides"),
    ),
  );
}
