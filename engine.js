// Local nearest-centroid classifier. Training examples and coefficients are public.
const topics = [
  [
    "Problem severity",
    "pain problem frustrating struggle waste wasted hours manual spreadsheets hassle urgent deadline time consuming forget missed",
    "problem costs time friction difficult slow pain workload issue",
  ],
  [
    "Solution fit",
    "solution useful prototype demo love like feature liked helpful tool planner solve solved benefit easier works saved minutes",
    "product loved app solves needs use tried satisfaction experience",
  ],
  [
    "Willingness to pay",
    "price paid pay paying deposit money free budget expensive subscription affordable cost purchase pricing checkout dollars",
    "pay paid buy monthly cheap priced revenue fee deposit purchase pay",
  ],
  [
    "Acquisition",
    "acquisition invite referrals referred ads clicks signups signup signed up channel reach campaign traffic link conversion visitors",
    "recommend share shared waitlist referrals acquisition organic acquisition",
  ],
  [
    "Retention",
    "retention returned repeat weekly daily churn quit cancelled again week still stopped regular active renewal renew",
    "retained back habit abandoned opened return keep using month retention",
  ],
  [
    "Unit economics",
    "margin variable cost profitable profit economics loss hosting support costs fees infrastructure loss",
    "serve service margins expenses compute delivery overhead economics profit",
  ],
];
const classes = [
  [
    "Supports",
    "paid returned loved signed referred solved useful saved bought purchased agreed subscribed accepted successful positive regular profitable recommended renewed",
    "helpful easier problem urgent wasted struggled hours missed struggle frequent yes love like would pay",
  ],
  [
    "Challenges",
    "refused declined expensive free abandoned quit stopped never cancelled failed loss negative rejected nobody no lost churn too costly zero",
    "did not would not cannot wont could not rarely unwilling no budget only two few hardly confusing difficult",
  ],
  [
    "Unclear",
    "maybe perhaps uncertain might someday possibly depends unknown unsure unclear survey plan asked considering",
  ],
];
const words = (s) =>
  s
    .toLowerCase()
    .replace(/n['’]t\b/g, " not")
    .match(/[a-z]+/g)
    ?.filter(
      (w) =>
        !"a an and for my on at they their are the we i this with it of is in to our he she"
          .split(" ")
          .includes(w),
    ) || [];
function vector(s) {
  let v = new Map();
  for (const w of words(s)) v.set(w, (v.get(w) || 0) + 1);
  let norm = Math.hypot(...v.values()) || 1;
  return new Map([...v].map(([w, n]) => [w, n / norm]));
}
function train(groups) {
  const centroids = groups.map(([, ...examples]) => {
    let c = new Map();
    for (let sample of examples)
      for (let [w, n] of vector(sample))
        c.set(w, (c.get(w) || 0) + n / examples.length);
    return c;
  });
  return (s, fallback) => {
    let v = vector(s);
    let scores = centroids.map((c) =>
      [...v].reduce((sum, [w, n]) => sum + n * (c.get(w) || 0), 0),
    );
    let max = Math.max(...scores);
    return max < 0.045 || scores.filter((x) => max - x < 0.012).length > 1
      ? fallback
      : scores.indexOf(max);
  };
}
const topic = train(topics),
  stance = train(classes);
function classify(text) {
  let t = topic(text, 6),
    side = stance(text, 2);
  if (
    /\b(no budget|never|refused|declined|only two|wouldn['’]t|did not|won['’]t|not willing|too expensive|stopped|nobody|no one|loss)\b/i.test(
      text,
    )
  )
    side = 1;
  if (t === 6) side = 2;
  return { text, t, side };
}
const edges = [
  [0, 1],
  [1, 2],
  [1, 4],
  [2, 5],
  [3, 5],
  [4, 5],
];
function downstream(i) {
  let set = new Set([i]);
  for (let [a, b] of edges) if (set.has(a)) set.add(b);
  return [...set].slice(1);
}
function audit(notes, i) {
  const counts = classes.map(
    (_, side) => notes.filter((n) => n.t === i && n.side === side).length,
  );
  const [yes, no, maybe] = counts;
  let state =
    no >= yes && no
      ? "At risk"
      : no
        ? "Mixed"
        : yes >= 2
          ? "Supported"
          : "Unproven";
  return { counts, state, total: yes + no + maybe };
}
const sample = {
  name: "StudyLoop",
  idea: "A study planner for college students",
  audience: "College students",
  price: "$8/month",
  sample: true,
  notes: [
    "Interview 07 — I would pay $8 for a planner like this.",
    "Pilot ledger — Only two of 18 students paid a deposit.",
    "Interview 15 — I have no budget for another subscription.",
    "Diary 01 — I wasted hours planning around deadlines.",
    "Diary 02 — I missed a deadline again because planning was manual.",
    "Demo — 18 students loved the prototype.",
    "Trial — The planner saved 20 minutes per session.",
    "Campus campaign — 32 visitors signed up via referrals.",
    "Log — Six students returned weekly.",
    "Log — Eight stopped using it after week one.",
    "Hosting quote — Variable costs depend on usage.",
  ].map(classify),
};
if (typeof module !== "undefined")
  module.exports = { sample, downstream, audit, classify, topics };
