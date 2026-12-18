import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { useState } from "react";
import { topics, classes, edges, downstream, audit } from "./engine.mjs";
import { icons } from "./icons";

type Note = { text: string; t: number; side: number };
type Project = {
  name: string;
  idea: string;
  notes: Note[];
  sample?: boolean;
  decision?: { choice: string };
  tests?: Record<number, { method: string; goal: string }>;
};
type View = {
  data: Project;
  tab: number;
  sel: number;
  sim: boolean;
  claims: string[];
  risk: (i: number) => string;
  plan: (i: number) => string;
  filter: number;
  onFilter: (i: number) => void;
};
const labels = [...topics.map((t) => t[0]), "Unassigned"];
const states = ["Supported", "Mixed", "At risk", "Unproven"];
const coords = [
  [155, 112],
  [155, 320],
  [665, 112],
  [155, 528],
  [665, 320],
  [665, 528],
];
function Icon({ id }: { id: keyof typeof icons }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={icons[id]} />
    </svg>
  );
}
function Badge({ state }: { state: string }) {
  return <span className={"badge c" + states.indexOf(state)}>{state}</span>;
}
function Source({ note, index }: { note: Note; index: number }) {
  return (
    <button className="source" data-act="source" data-i={index}>
      <small>
        <b className={"c" + [0, 2, 3, 3][note.side]}>
          {classes[note.side]?.[0] || "Set aside"}
        </b>
        Source {String(index + 1).padStart(2, "0")} ↗
      </small>
      {note.text}
    </button>
  );
}
function Board({ sel, sim, data }: View) {
  const affected: number[] = sim ? downstream(sel) : [];
  const glyphs = [
    "target",
    "box",
    "wallet",
    "users",
    "repeat",
    "chart",
  ] as const;
  return (
    <section className="board">
      <div className="legend">
        {states.map((s, i) => (
          <small key={s} className={"c" + i}>
            {s}
          </small>
        ))}
      </div>
      <div className="viewport">
        <div className="graph">
          <svg className="wires" viewBox="0 0 820 640" aria-hidden>
            {coords.map(([x, y], i) => (
              <path
                key={i}
                className={sel === i ? "on" : ""}
                d={`M410 320 C${x < 410 ? 268 : 552} 320 ${x < 410 ? 370 : 450} ${y} ${x} ${y}`}
              />
            ))}
            {sim &&
              edges
                .filter(([a]) => a === sel || affected.includes(a))
                .map(([a, b]) => (
                  <path
                    key={a + "-" + b}
                    className="fail"
                    d={"M" + coords[a].join(" ") + " L" + coords[b].join(" ")}
                  />
                ))}
          </svg>
          <button className="core" data-act="info">
            <span>
              <Icon id="layers" />
            </span>
            {data.name}
            <small>Startup idea</small>
          </button>
          {coords.map(([x, y], i) => {
            const flag = sim && (sel === i || affected.includes(i)),
              { state, total } = audit(data.notes, i);
            return (
              <button
                key={i}
                className={
                  "node " +
                  (sel === i ? "selected " : "") +
                  (flag ? "flag" : "")
                }
                style={{ left: x, top: y }}
                data-act="select"
                data-i={i}
                aria-pressed={sel === i}
              >
                <small>
                  <span>
                    <Icon id={glyphs[i]} />
                  </span>
                  0{i + 1}
                </small>
                <b>{labels[i]}</b>
                <div className="row">
                  {flag ? (
                    <b className="c2">{sel === i ? "Failed" : "Revisit"}</b>
                  ) : (
                    <Badge state={state} />
                  )}
                  <small>
                    <Icon id="file" />
                    {total}
                  </small>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      <div className="tools">
        <button data-act="minus" aria-label="Zoom out">
          −
        </button>
        <small id="scale" />
        <button data-act="plus" aria-label="Zoom in">
          +
        </button>
        <button data-act="fit" aria-label="Fit map">
          <Icon id="fit" />
        </button>
      </div>
      {sim ? (
        <div className="warning" role="status">
          If {labels[sel].toLowerCase()} fails, revisit{" "}
          {affected.map((i) => labels[i]).join(", ") || "the business model"}.
        </div>
      ) : (
        <small className="local">● On-device analysis</small>
      )}
    </section>
  );
}
function Inspector({ data, sel, claims, risk, sim }: View) {
  const { total, state } = audit(data.notes, sel);
  return (
    <aside>
      <div className="row">
        <small>Assumption 0{sel + 1}</small>
        <Badge state={state} />
      </div>
      <h2>{labels[sel]}</h2>
      <p>{claims[sel]}</p>
      <div className="insight">
        <Icon id="spark" />
        <div>
          <b>Counterargument</b>
          <br />
          {risk(sel)}
        </div>
      </div>
      <div className="row">
        <h3>Evidence ({total})</h3>
        <button data-act="add">＋ Add</button>
      </div>
      <div key={sel} className="sources">
        {data.notes.map(
          (n, j) =>
            n.t === sel &&
            n.side !== 3 && <Source key={j} note={n} index={j} />,
        )}
        {!total && (
          <p>No active sources. Add a note or review the evidence library.</p>
        )}
      </div>
      <div className="bottom">
        <button className="wide" data-act="sim">
          <Icon id="repeat" />
          {sim ? "End simulation" : "Simulate failure"}
        </button>
        <button className="wide primary" data-act="test">
          <Icon id="flask" />
          Design experiment
        </button>
      </div>
    </aside>
  );
}
function Library({ data, filter, onFilter }: View) {
  const [query, setQuery] = useState(""),
    [stance, setStance] = useState(4);
  const matches = data.notes
    .map((note, index) => ({ note, index }))
    .filter(
      ({ note: n }) =>
        (filter === 7 || filter === n.t) &&
        (stance === 4 || stance === n.side) &&
        n.text.toLowerCase().includes(query.toLowerCase()),
    );
  return (
    <article>
      <div className="row">
        <h2>Evidence library</h2>
        <button data-act="add">＋ Add evidence</button>
      </div>
      <p>
        Open any source to correct its topic or interpretation. Set-aside notes
        are excluded from the map.
      </p>
      <div className="flex flex-wrap gap-3 items-center mb-4">
        <input
          type="search"
          className="flex-1 min-w-32"
          placeholder="Search original wording"
          aria-label="Search evidence"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Filter sources"
          value={filter}
          onChange={(e) => onFilter(+e.target.value)}
        >
          {[...labels, "All topics"].map((v, i) => (
            <option key={i} value={i}>
              {v}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter stance"
          value={stance}
          onChange={(e) => setStance(+e.target.value)}
        >
          {[...classes.map((c) => c[0]), "Set aside", "All labels"].map(
            (v, i) => (
              <option key={i} value={i}>
                {v}
              </option>
            ),
          )}
        </select>
      </div>
      <small aria-live="polite">
        {matches.length} of {data.notes.length} sources
      </small>
      {matches.map(({ note, index }) => (
        <div key={index} className="entry">
          <b>{labels[note.t]}</b>
          <Source note={note} index={index} />
        </div>
      ))}
    </article>
  );
}
function Experiments({ data, plan }: View) {
  return (
    <article>
      <h2>Experiments</h2>
      <p>Pick a test before you decide. Targets are editable examples.</p>
      {topics.map(([name], i) => (
        <div key={i} className="experiment">
          <h3>{name}</h3>
          <p>{data.tests?.[i]?.method || plan(i)}</p>
          <b>{data.tests?.[i]?.goal}</b>
          <button data-act="test" data-i={i}>
            {data.tests?.[i] ? "Edit test" : "Design experiment"}
          </button>
        </div>
      ))}
    </article>
  );
}
function Workspace(p: View) {
  const { tab, data } = p,
    unknown = data.notes.filter((n) => n.t === 6).length;
  return (
    <>
      <header>
        <strong>
          <i />
          KillSwitch
        </strong>
        <nav>
          {["Assumption map", "Evidence", "Experiments"].map((v, i) => (
            <button
              key={i}
              className={tab === i ? "active" : ""}
              data-act="tab"
              data-i={i}
            >
              <Icon id={(["map", "book", "flask"] as const)[i]} />
              {v}
              {i === 1 && unknown > 0 ? " (" + unknown + " unassigned)" : ""}
            </button>
          ))}
        </nav>
        <button className="primary" data-act="new">
          ＋ New analysis
        </button>
      </header>
      <main>
        <div className="top">
          <div>
            <div className="name">
              <h1>{data.name}</h1>
              {data.sample && <small>Sample project</small>}
            </div>
            <p>{data.idea}</p>
          </div>
          <div>
            <button data-act="info">
              <Icon id="layers" />
              Project details
            </button>
            <button className="dark" data-act="decision">
              {data.decision ? "View decision" : "Make decision"}
              <Icon id="arrow" />
            </button>
          </div>
        </div>
        {tab === 0 ? (
          <div className="layout">
            <Board {...p} />
            <Inspector {...p} />
          </div>
        ) : tab === 1 ? (
          <Library {...p} />
        ) : (
          <Experiments {...p} />
        )}
      </main>
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
export function paint(view: View) {
  flushSync(() => root.render(<Workspace {...view} />));
}
