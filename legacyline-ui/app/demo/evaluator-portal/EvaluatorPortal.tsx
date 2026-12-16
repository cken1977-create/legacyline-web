"use client";

import { useState } from "react";
import { TRAINING_MODULES } from "../../../lib/program-training";
import { DEMO_TODAY } from "../../../lib/demo";

// Sample trainee: modules 1 to 7 passed (sample best scores), module 8 open.
const BEST: Record<number, number> = { 1: 9, 2: 10, 3: 8, 4: 9, 5: 9, 6: 10, 7: 8 };
const TRAINEE = "T. Morales (demo)";

const navy = "#0B1426", navyMid = "#13203A", navyLight = "#22324F", gold = "#C9A64B", slate = "#A9B4C7", green = "#5FD39A";

function emit(detail: string) { window.dispatchEvent(new CustomEvent("kamili:walk", { detail })); }

export default function EvaluatorPortal() {
  const [view, setView] = useState<"dashboard" | number>("dashboard");
  const [passed8, setPassed8] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const [result, setResult] = useState<null | "pass" | "fail">(null);

  const status = (n: number) => (n <= 7 || (n === 8 && passed8) ? "passed" : "unlocked");
  const passedCount = 7 + (passed8 ? 1 : 0);
  const pct = Math.round((passedCount / 8) * 100);
  const certified = passed8;

  function open(n: number) { setView(n); setPick(null); setResult(null); window.scrollTo({ top: 0 }); if (n === 8) emit("module-open"); }
  function submit() {
    const m = TRAINING_MODULES[7];
    if (pick === null) return;
    if (pick === m.sample.correct) { setResult("pass"); setPassed8(true); emit("module-passed"); }
    else setResult("fail");
  }
  function reset() { setView("dashboard"); setPassed8(false); setPick(null); setResult(null); }

  return (
    <div style={{ background: navy, color: "#E8ECF3", minHeight: "100vh", fontFamily: "var(--font-plex-sans), system-ui, sans-serif" }}>
      <header style={{ borderBottom: "1px solid " + navyLight, padding: "14px 20px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ background: gold, color: navy, fontWeight: 700, fontSize: 11, padding: "6px 7px", borderRadius: 4, letterSpacing: ".04em" }}>BRSA</span>
        <span style={{ fontFamily: "var(--font-source-serif), serif", fontSize: 18, fontWeight: 600 }}>Evaluator Portal</span>
        <span style={{ marginLeft: "auto", fontSize: 12, border: "1px solid " + gold, color: gold, borderRadius: 999, padding: "3px 10px" }}>Sample copy · {TRAINEE}</span>
      </header>
      <p style={{ margin: 0, padding: "10px 20px", fontSize: 13, color: slate, background: navyMid, borderBottom: "1px solid " + navyLight }}>
        A sample copy of the evaluator portal&apos;s training screens. The real portal is its own site with its own sign-in. There, each module&apos;s knowledge check has 10 questions graded on the server. Here you answer one real question from that bank, and nothing is saved.
      </p>

      {view === "dashboard" ? (
        <main style={{ paddingBottom: 80 }}>
          <div style={{ background: "linear-gradient(180deg, " + navyMid + " 0%, " + navy + " 100%)", borderBottom: "1px solid " + navyLight, padding: "36px 20px 30px" }}>
            <div style={{ maxWidth: 960, margin: "0 auto" }}>
              <p style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 11, letterSpacing: ".2em", color: gold, textTransform: "uppercase", margin: 0 }}>Training Dashboard</p>
              <h1 style={{ fontFamily: "var(--font-source-serif), serif", fontSize: 30, margin: "8px 0 0" }}>Welcome, T.</h1>
              <div data-walk="portal-stats" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 14, maxWidth: 560, marginTop: 20 }}>
                {[
                  { label: "Modules Passed", value: passedCount + " / 8" },
                  { label: "Overall Progress", value: pct + "%" },
                  { label: "Status", value: certified ? "Certified" : "In Training", hi: certified },
                ].map((s) => (
                  <div key={s.label} style={{ background: navy, border: "1px solid " + navyLight, borderRadius: 10, padding: "14px 18px" }}>
                    <div style={{ fontSize: 11, color: slate, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 6 }}>{s.label}</div>
                    <div style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 20, color: s.hi ? green : gold }}>{s.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 18, maxWidth: 560, height: 8, background: navyLight, borderRadius: 8 }}><div style={{ width: pct + "%", height: 8, borderRadius: 8, background: certified ? green : gold }} /></div>
            </div>
          </div>

          <div style={{ maxWidth: 960, margin: "0 auto", padding: "28px 20px 0" }}>
            {certified && (
              <div data-walk="cert-banner" style={{ textAlign: "center", border: "1px solid " + green, background: "rgba(95,211,154,.08)", borderRadius: 14, padding: "26px 20px", marginBottom: 28 }}>
                <div aria-hidden="true" style={{ fontSize: 36 }}>🏅</div>
                <h2 style={{ fontFamily: "var(--font-source-serif), serif", fontSize: 24, margin: "6px 0" }}>Certification Achieved</h2>
                <p style={{ color: green, fontSize: 14, fontWeight: 600, margin: 0 }}>{TRAINEE} · BRSA Certified Evaluator</p>
                <p style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 12, color: slate, letterSpacing: ".1em", marginTop: 16 }}>CREDENTIAL ID: SAMPLE-EV-0001 · {DEMO_TODAY}</p>
                <p style={{ marginTop: 12, fontSize: 13, color: slate }}>Evaluator workspace access is granted separately by a BRSA administrator.</p>
                <p style={{ marginTop: 10, fontSize: 13, color: slate }}>Next, by written policy (not automated yet): a supervised practicum with a Senior Evaluator, then recertification every year.</p>
                <button type="button" onClick={reset} style={{ marginTop: 14, background: "transparent", color: slate, border: "1px solid " + navyLight, borderRadius: 8, padding: "6px 12px", fontSize: 12, cursor: "pointer" }}>Reset the sample</button>
              </div>
            )}
            {!certified && (
              <div style={{ border: "1px solid " + gold, borderRadius: 12, padding: "16px 18px", marginBottom: 24, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <p style={{ margin: 0, fontSize: 12, color: gold, textTransform: "uppercase", letterSpacing: ".08em" }}>Continue Training</p>
                  <p style={{ margin: "4px 0 0", fontSize: 16, fontWeight: 600 }}>Module 8 · {TRAINING_MODULES[7].title}</p>
                </div>
              </div>
            )}
            <h2 style={{ fontFamily: "var(--font-source-serif), serif", fontSize: 22, margin: "0 0 12px" }}>Training Modules</h2>
            <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
              {TRAINING_MODULES.map((m) => {
                const st = status(m.n);
                return (
                  <li key={m.n}>
                    <button type="button" data-walk={"module-" + m.n} onClick={() => open(m.n)} style={{ width: "100%", textAlign: "left", background: navyMid, color: "inherit", border: "1px solid " + (st === "unlocked" ? gold : navyLight), borderRadius: 10, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
                      <span style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 12, color: slate, minWidth: 64 }}>Module {m.n}</span>
                      <span style={{ flex: 1, fontSize: 15, fontWeight: 600 }}>{m.title}</span>
                      <span style={{ fontSize: 12, color: slate }}>{m.n <= 7 ? "Best " + BEST[m.n] + "/10" : passed8 ? "Best 10/10" : ""}</span>
                      <span style={{ fontSize: 12, fontWeight: 600, borderRadius: 999, padding: "3px 10px", background: st === "passed" ? "rgba(95,211,154,.15)" : "rgba(201,166,75,.15)", color: st === "passed" ? green : gold }}>{st === "passed" ? "Passed" : "Available"}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <p style={{ fontSize: 12, color: slate, marginTop: 14 }}>Pass mark: 8 of 10 in each module. Modules unlock in order: a module opens only after the one before it is passed. Best scores shown are samples.</p>
          </div>
        </main>
      ) : (
        <ModuleView n={view} pick={pick} setPick={setPick} result={result} submit={submit} back={() => { setView("dashboard"); window.scrollTo({ top: 0 }); }} passedBefore={status(view) === "passed" && view !== 8} />
      )}
    </div>
  );
}

function ModuleView({ n, pick, setPick, result, submit, back, passedBefore }: { n: number; pick: number | null; setPick: (i: number) => void; result: null | "pass" | "fail"; submit: () => void; back: () => void; passedBefore: boolean }) {
  const m = TRAINING_MODULES[n - 1];
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "26px 20px 120px" }}>
      <button type="button" onClick={back} style={{ background: "transparent", color: slate, border: 0, fontSize: 14, cursor: "pointer", padding: 0 }}>← Dashboard</button>
      <p style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 12, color: gold, margin: "16px 0 0" }}>Module {n} · {passedBefore ? "Passed" : "Available"}</p>
      <h1 style={{ fontFamily: "var(--font-source-serif), serif", fontSize: 28, margin: "6px 0 0" }}>{m.title}</h1>
      <section style={{ background: navyMid, border: "1px solid " + navyLight, borderRadius: 12, padding: "18px 20px", marginTop: 18 }}>
        <h2 style={{ fontSize: 16, margin: 0 }}>About This Module</h2>
        <p style={{ fontFamily: "var(--font-source-serif), serif", fontSize: 17, lineHeight: 1.5, margin: "10px 0 0" }}>{m.doctrine}</p>
        <ul style={{ margin: "12px 0 0", paddingLeft: 18, fontSize: 14, color: slate, display: "grid", gap: 4 }}>{m.concepts.slice(0, 4).map((c) => <li key={c}>{c}</li>)}</ul>
      </section>
      {passedBefore ? (
        <p style={{ marginTop: 18, color: green, fontWeight: 600 }}>✓ Module Passed (sample)</p>
      ) : (
        <section data-walk="quiz" style={{ background: navyMid, border: "1px solid " + gold, borderRadius: 12, padding: "18px 20px", marginTop: 18 }}>
          <h2 style={{ fontSize: 16, margin: 0 }}>Knowledge Check</h2>
          <p style={{ fontSize: 12, color: slate, margin: "4px 0 0" }}>1 sample question here · the real check has 10, pass with 8</p>
          <p style={{ fontSize: 16, fontWeight: 600, margin: "12px 0 0" }}>{m.sample.q}</p>
          <div role="radiogroup" style={{ display: "grid", gap: 8, marginTop: 10 }}>
            {m.sample.options.map((o, i) => (
              <button key={o} type="button" role="radio" aria-checked={pick === i} data-walk={i === m.sample.correct ? "correct-option" : undefined} disabled={result === "pass"} onClick={() => setPick(i)}
                style={{ textAlign: "left", background: pick === i ? "rgba(201,166,75,.18)" : navy, color: "inherit", border: "1px solid " + (pick === i ? gold : navyLight), borderRadius: 8, padding: "10px 12px", fontSize: 14, cursor: "pointer" }}>
                <span style={{ fontFamily: "var(--font-plex-mono), monospace", color: slate, marginRight: 8 }}>{String.fromCharCode(65 + i)}</span>{o}
              </button>
            ))}
          </div>
          {result !== "pass" && <button type="button" data-walk="submit-quiz" onClick={submit} disabled={pick === null} style={{ marginTop: 14, background: gold, color: navy, border: 0, borderRadius: 8, padding: "10px 18px", fontWeight: 700, fontSize: 14, cursor: pick === null ? "not-allowed" : "pointer", opacity: pick === null ? 0.5 : 1 }}>Submit</button>}
          {result === "fail" && <p role="status" style={{ marginTop: 12, color: "#F2A27A", fontWeight: 600 }}>Passing score not met. Review the module and try again.</p>}
          {result === "pass" && (
            <div role="status" style={{ marginTop: 14 }}>
              <p style={{ color: green, fontWeight: 700, margin: 0 }}>✓ Module Passed</p>
              <p style={{ fontSize: 14, color: slate, margin: "6px 0 0" }}>{m.sample.why}</p>
              <button type="button" data-walk="back-dashboard" onClick={back} style={{ marginTop: 12, background: gold, color: navy, border: 0, borderRadius: 8, padding: "10px 18px", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Back to Dashboard</button>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
