const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const icons = {
  map: "M4 4h6v6H4zM14 14h6v6h-6zM14 4h6v6h-6zM4 14h6v6H4z",
  book: "M4 4h13v16H4zM8 4v16M20 6v12",
  flask: "M9 3h6M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8",
  target: "M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-4 0v4h4",
  box: "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M8 4l9 5",
  wallet: "M20 8V6H5a2 2 0 0 1 0-4h12v4M3 4v14q0 2 2 2h15V8M21 11h-6v5h6z",
  users:
    "M11 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M1 20v-2q0-4 6-4t6 4v2M15 5q6 3 0 6m1 4q6 0 6 5",
  repeat: "M3 11q0-6 6-6h11l-3-3m3 3-3 3M21 13q0 6-6 6H4l3 3m-3-3 3-3",
  chart: "M4 3v17h17M8 15l5-6 3 3 5-7M16 5h5v5",
  file: "M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  down: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  fit: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  spark: "M10 3q0 9 8 10-8 1-8 9-1-8-8-9 7-1 8-10M19 2v6m-3-3h6",
};
const icon = (k) =>
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  icons[k] +
  '"/></svg>';
const title = (i) => topics[i]?.[0] || "Unassigned",
  glyph = (i) =>
    icon(["target", "box", "wallet", "users", "repeat", "chart"][i]);
const states = ["Supported", "Mixed", "At risk", "Unproven"],
  color = (s) => states.indexOf(s);
const badge = (s) => '<span class="badge c' + color(s) + '">' + s + "</span>";
let data = structuredClone(sample),
  tab = 0,
  sel = 2,
  sim = false,
  zoom = 1,
  filter = 7;
try {
  data = JSON.parse(localStorage.ks3) || data;
} catch {}
const save = () => {
  try {
    localStorage.ks3 = JSON.stringify(data);
  } catch {
    if ($(".local"))
      $(".local").textContent = "Session only · storage unavailable";
  }
};
const claims = () => [
  data.audience + " face a recurring problem worth solving.",
  data.idea + " solves the problem better than current alternatives.",
  data.audience + " will pay " + data.price + " for " + data.name + ".",
  "We can reach " +
    data.audience.toLowerCase() +
    " through a repeatable channel.",
  data.audience + " will return after the first week.",
  "Revenue at " + data.price + " covers acquisition and delivery costs.",
];
const basePlan = (i) =>
  [
    "Ask 10 people to show the last time this happened. Count documented incidents.",
    "Compare the prototype with the current workaround. Count faster completions.",
    "Offer a refundable deposit at " +
      data.price +
      ". Count completed payments.",
    "Send a tracked invitation through one channel. Count qualified signups.",
    "Check the same cohort seven days later. Count unprompted returns.",
    "Track real delivery and acquisition costs. Count profitable orders.",
  ][i];
const caution = (i) =>
  [
    "An isolated incident may look like recurring pain.",
    "A compliment can mask a slow workflow.",
    "Stated intent can overstate demand. Check actual payments separately.",
    "One popular post may be hard to repeat.",
    "Early curiosity can fade after onboarding.",
    "Support time can erase the margin.",
  ][i];
function risk(i) {
  const matching = (side) =>
    data.notes.flatMap((n, j) => (n.t === i && n.side === side ? [j + 1] : []));
  const pos = matching(0),
    neg = matching(1);
  let prompt =
    pos.length && neg.length
      ? "Compare sources " + pos[0] + " and " + neg[0] + ". "
      : neg.length
        ? "Check source " + neg[0] + ". "
        : pos.length
          ? "Find a counterexample to source " + pos[0] + ". "
          : "Collect direct evidence. ";
  return prompt + caution(i);
}
function plan(i) {
  let evidence = data.notes
    .map((n, j) => (n.t === i && n.side === 1 ? j + 1 : 0))
    .filter(Boolean);
  return (
    basePlan(i) +
    (evidence.length
      ? " Follow up on the objection in source " +
        evidence[0] +
        " with a fresh sample."
      : " Test with people outside your network.")
  );
}
const dialog = $("dialog");
function modal(heading, body, submit, action) {
  dialog.innerHTML =
    '<form><div class="row"><h2>' +
    heading +
    '</h2><button type="button" aria-label="Close" data-act="close">×</button></div>' +
    body +
    (submit
      ? '<button class="primary wide">' + submit + icon("arrow") + "</button>"
      : "") +
    "</form>";
  dialog.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    let f = Object.fromEntries(new FormData(e.target));
    if (action?.(f) !== false) {
      dialog.close();
      render();
    }
  };
  if (!dialog.open) dialog.showModal();
}
const field = (name, label, val = "", max = 90) =>
  "<label>" +
  label +
  '<input required pattern=".*\\S.*" name="' +
  name +
  '" maxlength="' +
  max +
  '" value="' +
  esc(val) +
  '"></label>';
const area = (name, label, val = "") =>
  "<label>" +
  label +
  '<textarea name="' +
  name +
  '" maxlength="20000" required>' +
  esc(val) +
  "</textarea></label>";
const options = (arr, n) =>
  arr
    .map(
      (v, i) =>
        '<option value="' +
        i +
        '" ' +
        (n === i ? "selected" : "") +
        ">" +
        v +
        "</option>",
    )
    .join("");
function source(n, j) {
  return (
    '<button class="source" data-act="source" data-i="' +
    j +
    '"><small><b class="c' +
    [0, 2, 3, 3][n.side] +
    '">' +
    (classes[n.side]?.[0] || "Set aside") +
    "</b>Source " +
    String(j + 1).padStart(2, "0") +
    " ↗</small>" +
    esc(n.text) +
    "</button>"
  );
}
function panel() {
  const { counts, state, total } = audit(data.notes, sel);
  return (
    '<aside><div class="row"><small>Assumption 0' +
    (sel + 1) +
    "</small>" +
    badge(state) +
    "</div><h2>" +
    title(sel) +
    "</h2><p>" +
    esc(claims()[sel]) +
    '</p><div class="insight">' +
    icon("spark") +
    "<div><b>Counterargument</b><br>" +
    risk(sel) +
    '</div></div><div class="row"><h3>Evidence (' +
    total +
    ')</h3><button data-act="add">＋ Add</button></div><div class="sources">' +
    (data.notes
      .map((n, j) => (n.t === sel && n.side !== 3 ? source(n, j) : ""))
      .join("") ||
      "<p>No active sources. Add a note or review the evidence library.</p>") +
    '</div><div class="bottom"><button class="wide" data-act="sim">' +
    icon("repeat") +
    (sim ? "End simulation" : "Simulate failure") +
    '</button><button class="wide primary" data-act="test">' +
    icon("flask") +
    "Design experiment</button></div></aside>"
  );
}
const coords = [
  [155, 112],
  [155, 320],
  [665, 112],
  [155, 528],
  [665, 320],
  [665, 528],
];
function board() {
  let affected = sim ? downstream(sel) : [];
  let wires = coords
    .map(
      ([x, y], i) =>
        '<path class="' +
        (i === sel ? "on" : "") +
        '" d="M410 320 C' +
        (x < 410 ? 268 : 552) +
        " 320 " +
        (x < 410 ? 370 : 450) +
        " " +
        y +
        " " +
        x +
        " " +
        y +
        '"/>',
    )
    .join("");
  if (sim)
    wires += edges
      .filter(([a]) => a === sel || affected.includes(a))
      .map(
        ([a, b]) =>
          '<path class="fail" d="M' +
          coords[a].join(" ") +
          " L" +
          coords[b].join(" ") +
          '"/>',
      )
      .join("");
  return (
    '<section class="board"><div class="legend">' +
    states
      .map((s) => '<small class="c' + color(s) + '">' + s + "</small>")
      .join("") +
    '</div><div class="viewport"><div class="graph"><svg class="wires" viewBox="0 0 820 640">' +
    wires +
    '</svg><button class="core" data-act="info"><span>' +
    icon("layers") +
    "</span>" +
    esc(data.name) +
    "<small>Startup idea</small></button>" +
    coords
      .map(([x, y], i) => {
        let { state, total } = audit(data.notes, i),
          flag = sim && (i === sel || affected.includes(i));
        return (
          '<button class="node ' +
          (sel === i ? "selected " : "") +
          (flag ? "flag" : "") +
          '" style="left:' +
          x +
          "px;top:" +
          y +
          'px" data-act="select" data-i="' +
          i +
          '"><small><span>' +
          glyph(i) +
          "</span>0" +
          (i + 1) +
          "</small><b>" +
          title(i) +
          '</b><div class="row">' +
          (flag
            ? '<b class="c2">' + (sel === i ? "Failed" : "Revisit") + "</b>"
            : badge(state)) +
          "<small>" +
          icon("file") +
          total +
          "</small></div></button>"
        );
      })
      .join("") +
    '</div></div><div class="tools"><button data-act="minus" aria-label="Zoom out">−</button><small id="scale"></small><button data-act="plus" aria-label="Zoom in">+</button><button data-act="fit" aria-label="Fit map">' +
    icon("fit") +
    "</button></div>" +
    (sim
      ? '<div class="warning">If ' +
        title(sel).toLowerCase() +
        " fails, revisit " +
        (affected.map(title).join(", ") || "the business model") +
        ".</div>"
      : '<small class="local">● &nbsp; On-device analysis</small>') +
    "</section>"
  );
}
function fit() {
  let v = $(".viewport"),
    g = $(".graph");
  if (!v) return;
  v.classList.toggle("zoomed", zoom > 1);
  let k = Math.min(v.clientWidth / 820, v.clientHeight / 640) * zoom;
  if (innerWidth <= 780) k = 1;
  g.style.transform = "scale(" + k + ")";
  g.style.left = Math.max(0, (v.clientWidth - 820 * k) / 2) + "px";
  g.style.top = Math.max(0, (v.clientHeight - 640 * k) / 2) + "px";
  $("#scale").textContent = Math.round(zoom * 100) + "%";
}
window.onresize = fit;
function render() {
  $("nav").innerHTML = ["Assumption map", "Evidence", "Experiments"]
    .map(
      (v, i) =>
        '<button class="' +
        (tab === i ? "active" : "") +
        '" data-act="tab" data-i="' +
        i +
        '">' +
        icon(["map", "book", "flask"][i]) +
        v +
        (i === 1 && data.notes.some((n) => n.t === 6)
          ? " (" + data.notes.filter((n) => n.t === 6).length + " unassigned)"
          : "") +
        "</button>",
    )
    .join("");
  let top =
    '<div class="top"><div><div class="name"><h1>' +
    esc(data.name) +
    "</h1>" +
    (data.sample ? "<small>Sample project</small>" : "") +
    "</div><p>" +
    esc(data.idea) +
    '</p></div><div><button data-act="info">' +
    icon("layers") +
    ' Project details</button><button class="dark" data-act="decision">' +
    (data.decision ? "View decision" : "Make decision") +
    icon("arrow") +
    "</button></div></div>";
  let content =
    tab === 0
      ? '<div class="layout">' + board() + panel() + "</div>"
      : tab === 1
        ? '<article><div class="row"><h2>Evidence library</h2><button data-act="add">＋ Add evidence</button></div><p>Open any source to correct its topic or interpretation. Set-aside notes are excluded from the map.</p><select id="filter" aria-label="Filter sources">' +
          options(
            [...topics.map((t) => t[0]), "Unassigned", "All topics"],
            filter,
          ) +
          "</select>" +
          data.notes
            .map((n, j) =>
              filter === 7 || n.t === filter
                ? '<div class="entry"><b>' +
                  title(n.t) +
                  "</b>" +
                  source(n, j) +
                  "</div>"
                : "",
            )
            .join("") +
          "</article>"
        : "<article><h2>Experiments</h2><p>Pick a test before you decide. Targets are editable examples.</p>" +
          topics
            .map(
              (_, i) =>
                '<div class="experiment"><h3>' +
                title(i) +
                "</h3><p>" +
                esc(data.tests?.[i]?.method || plan(i)) +
                "</p><b>" +
                esc(data.tests?.[i]?.goal || "") +
                '</b><button data-act="test" data-i="' +
                i +
                '">' +
                (data.tests?.[i] ? "Edit test" : "Design experiment") +
                "</button></div>",
            )
            .join("") +
          "</article>";
  $("main").innerHTML = top + content;
  if ($("#filter"))
    $("#filter").onchange = (e) => {
      filter = +e.target.value;
      render();
    };
  fit();
  save();
}
function invalidate() {
  delete data.decision;
  sim = false;
}
function newForm(d = {}) {
  modal(
    "New analysis",
    '<p>Use anonymized English notes. This replaces the current project on this browser.</p><button type="button" data-act="example">Load StudyLoop example</button>' +
      field("name", "Project name", d.name, 24) +
      field("idea", "What are you building?", d.idea, 110) +
      field("audience", "Target customers", d.audience, 65) +
      field("price", "Proposed price", d.price, 30) +
      area(
        "notes",
        "Evidence · one observation per line",
        d.notes?.map((n) => n.text).join("\n"),
      ) +
      '<small id="error"></small>',
    "Run analysis",
    (f) => {
      let lines = [
        ...new Set(
          f.notes
            .split("\n")
            .map((x) => x.trim())
            .filter(Boolean),
        ),
      ];
      if (
        !lines.length ||
        lines.length > 150 ||
        lines.some((l) => l.length > 900)
      ) {
        $("#error").textContent =
          "Use 1–150 notes of up to 900 characters each.";
        return false;
      }
      let start = performance.now();
      data = {
        ...f,
        notes: lines.map(classify),
        sample:
          f.name === sample.name &&
          f.notes === sample.notes.map((n) => n.text).join("\n"),
      };
      data.ms = performance.now() - start;
      sel = topics.findIndex(
        (_, i) => audit(data.notes, i).state === "At risk",
      );
      if (sel < 0) sel = 0;
      tab = 0;
      filter = 7;
      zoom = 1;
      sim = false;
    },
  );
}
function report() {
  return JSON.stringify(
    {
      ...data,
      assumptions: topics.map((t, i) => ({
        topic: t[0],
        claim: claims()[i],
        ...audit(data.notes, i),
        counterargument: risk(i),
        revisitIfFalse: downstream(i).map(title),
      })),
      notes: data.notes.map((n, j) => ({
        source: j + 1,
        ...n,
        topic: title(n.t),
        label: classes[n.side]?.[0] || "Set aside",
      })),
    },
    null,
    2,
  );
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  let i = Number(b.dataset.i),
    a = b.dataset.act;
  if (a === "close") return dialog.close();
  if (a === "tab") {
    tab = i;
    sim = false;
  }
  if (a === "select") {
    sel = i;
    sim = false;
    if (innerWidth <= 780)
      setTimeout(() => $("aside").scrollIntoView({ block: "nearest" }), 0);
  }
  if (a === "sim") sim = !sim;
  if (["plus", "minus", "fit"].includes(a)) {
    zoom =
      a === "fit"
        ? 1
        : Math.min(1.6, Math.max(0.6, zoom + (a === "plus" ? 0.1 : -0.1)));
    fit();
    return;
  }
  if (a === "new" || a === "example")
    return newForm(a === "example" ? sample : {});
  if (a === "info")
    return modal(
      "Project details",
      "<h3>" +
        esc(data.name) +
        "</h3><p>" +
        esc(data.idea) +
        " · " +
        esc(data.audience) +
        " · " +
        esc(data.price) +
        "</p><p>" +
        data.notes.length +
        " notes · " +
        data.notes.filter((n) => n.t === 6).length +
        ' unassigned · 0 network calls</p><p>A local text classifier sorts English notes into six fixed business assumptions. Two supporting notes and no challenges count as supported. Challenges matching or exceeding support signal risk. Mixed means support leads despite a challenge. Other cases remain unproven.</p><p>Counts reflect notes, not people. Check every label. Simulation follows a fixed dependency graph.</p><button type="button" data-act="clear">Clear local project</button>',
    );
  if (
    a === "clear" &&
    !confirm("Replace your project, tests and decision with the sample?")
  )
    return;
  if (a === "clear") {
    data = structuredClone(sample);
    sel = 2;
    tab = 0;
    sim = false;
    dialog.close();
  }
  if (a === "source") {
    let n = data.notes[i];
    return modal(
      "Review source " + (i + 1),
      "<blockquote>" +
        esc(n.text) +
        '</blockquote><label>Assumption<select name="t">' +
        options([...topics.map((t) => t[0]), "Unassigned"], n.t) +
        '</select></label><label>Interpretation<select name="side">' +
        options([...classes.map((c) => c[0]), "Set aside"], n.side) +
        "</select></label><p>Setting a note aside preserves its wording without counting it.</p>",
      "Save review",
      (f) => {
        Object.assign(n, { t: +f.t, side: +f.side });
        invalidate();
      },
    );
  }
  if (a === "add")
    return modal(
      "Add evidence",
      area("text", "Paste one anonymized observation") +
        '<small id="error"></small>',
      "Classify note",
      (f) => {
        let s = f.text.trim();
        if (
          !s ||
          s.length > 900 ||
          data.notes.some((n) => n.text === s) ||
          data.notes.length >= 150
        ) {
          $("#error").textContent =
            "Use a unique note of 1–900 characters. Limit 150 notes.";
          return false;
        }
        let n = classify(s);
        data.notes.push(n);
        invalidate();
        if (n.t === 6 || tab === 1) {
          tab = 1;
          filter = n.t;
        } else sel = n.t;
      },
    );
  if (a === "test") {
    if (Number.isFinite(i)) sel = i;
    let test = data.tests?.[sel];
    return modal(
      "Design experiment",
      "<h3>" +
        title(sel) +
        "</h3><p>" +
        esc(claims()[sel]) +
        "</p>" +
        area("method", "Method", test?.method || plan(sel)) +
        field(
          "goal",
          "Success threshold",
          test?.goal || "At least 5 of 10 within 7 days",
          160,
        ),
      "Save experiment",
      (f) => {
        if (!f.method.trim()) {
          dialog.querySelector("textarea").focus();
          return false;
        }
        (data.tests ??= {})[sel] = f;
        invalidate();
        tab = 2;
      },
    );
  }
  if (a === "decision") {
    if (data.decision)
      return modal(
        "Decision record",
        "<h3>" +
          esc(data.decision.choice) +
          "</h3><p>" +
          esc(data.decision.why) +
          "</p><p>" +
          data.notes.length +
          " sources · " +
          Object.keys(data.tests || {}).length +
          ' planned tests</p><button type="button" data-act="download" class="primary">' +
          icon("down") +
          'Download JSON</button><button type="button" data-act="revise">Revise decision</button>',
      );
  }
  if (a === "decision" || a === "revise")
    return modal(
      "Founder decision",
      "<p>" +
        topics
          .map((_, i) => title(i) + " · " + audit(data.notes, i).state)
          .join("<br>") +
        '</p><label>Next step<select required name="choice"><option value="">Choose a direction</option><option>Run an experiment</option><option>Proceed</option><option>Pivot</option><option>Stop</option></select></label>' +
        area("why", "What evidence shaped your decision?", data.decision?.why) +
        '<label><input type="checkbox" required> I reviewed the evidence and own this decision.</label><small id="error"></small>',
      "Record decision",
      (f) => {
        if (
          !f.why.trim() ||
          (f.choice === "Run an experiment" &&
            !Object.keys(data.tests || {}).length)
        ) {
          $("#error").textContent =
            "Add a reason and save a test before choosing an experiment.";
          return false;
        }
        data.decision = { ...f, date: new Date().toISOString() };
        sim = false;
        setTimeout(() => $("[data-act=decision]").click(), 0);
      },
    );
  if (a === "download") {
    let link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([report()], { type: "application/json" }),
    );
    link.download = "KillSwitch-decision.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    return;
  }
  render();
});
render();
