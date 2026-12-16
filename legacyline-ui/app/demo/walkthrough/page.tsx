import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { demoPagesAllowed } from "../../../lib/demo-mode";
import { WALK, WALK_STOPS } from "../../../lib/walkthrough";
import StartWalk from "./StartWalk";

export const metadata: Metadata = { title: "Guided walkthrough: Kamili and BRSA", robots: { index: false, follow: false } };

const FLOW: [string, string, string][] = [
  ["1", "The client", "Builds a readiness record on the Kamili phone app: documents, check-ins, coaching, consent."],
  ["2", "Program staff", "See everyone on the Program Desk, see who has gone quiet and who is waiting for review."],
  ["3", "BRSA evaluators", "Are trained and certified first, then review the evidence in the Reading Room."],
  ["4", "A second evaluator", "Countersigns. No one approves their own review. Then the seal is issued."],
  ["5", "Anyone the person chooses", "Checks the standing with a Registry ID. Never the files."],
  ["6", "Funders", "See counts and results at day 30, 90 and 180 across programs. Never names."],
];

const WHO: [string, string, string][] = [
  ["The client", "Their own record, score, next steps, check-ins, coaching, and what they've shared", "Other people's records"],
  ["Program staff", "Everyone in their program and each person's step; standings and evidence for people who shared a packet", "Records not shared with the program"],
  ["BRSA evaluator", "The evidence for records sent for review, the engine's rule checks, and their own findings", "Anything to change the score: the engine computes it"],
  ["Second evaluator", "The first evaluator's findings and the reproduced engine run", "Their own review to approve: someone else must"],
  ["Landlord or employer", "Standing and when it was checked, for a Registry ID they were given", "Names, documents, contact details"],
  ["Funder", "Counts by program and by checkpoint, and how scores change", "Names and files"],
];

export default function WalkthroughHome() {
  if (!demoPagesAllowed()) notFound();
  const stopFirst = WALK_STOPS.map((_, s) => WALK.findIndex((w) => w.stop === s));
  return (
    <main className="ao-paper min-h-screen px-5 py-12">
      <div style={{ maxWidth: 940, margin: "0 auto" }}>
        <p className="ao-eyebrow">Guided walkthrough · sample data</p>
        <h1 className="ao-h1 mt-2">Kamili and BRSA, hand in hand</h1>
        <p className="ao-body-2 mt-3" style={{ fontSize: 17, maxWidth: 720 }}>
          Follow one person&apos;s record from her own phone to a BRSA evaluator&apos;s desk and out to a funder&apos;s report. Every screen is the real Kamili program running on sample data: tap through it yourself, or let the guide do it for you.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <StartWalk index={0} label="Start the narrated walkthrough" primary />
          <span className="ao-meta">9 stops · about 10 minutes · works on a phone</span>
        </div>
        <p className="ao-body-2 mt-3" style={{ fontSize: 15 }}>Prefer to explore on your own? <Link className="ao-link" href="/demo">Pick any view</Link>.</p>

        <section id="walk-flow" className="ao-card mt-8 p-5" aria-labelledby="flow-h">
          <h2 id="flow-h" className="ao-h2" style={{ fontSize: 20 }}>How it works, in one line each</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" style={{ listStyle: "none", padding: 0 }}>
            {FLOW.map(([n, who, what]) => (
              <li key={n} className="rounded-[8px] p-4" style={{ background: "var(--vellum)" }}>
                <span className="ao-mono ao-meta">{n}</span>
                <p className="mt-1" style={{ fontWeight: 600 }}>{who}</p>
                <p className="ao-body-2 mt-1">{what}</p>
              </li>
            ))}
          </ol>
          <p className="ao-meta mt-3">The cast, all fictional: Maya Rivera and Samuel Ortiz (people in the program), Riverside Community Partners (their program), M. Chen and J. Okafor (certified evaluators), T. Morales (an evaluator in training), Andre Wells (certified, sharing his standing with a landlord).</p>
        </section>

        <section className="ao-card mt-6 p-5" aria-labelledby="stops-h">
          <h2 id="stops-h" className="ao-h2" style={{ fontSize: 20 }}>The stops</h2>
          <ol className="mt-3 flex flex-col gap-2" style={{ listStyle: "none", padding: 0 }}>
            {WALK_STOPS.map((name, s) => s === 0 ? null : (
              <li key={name} className="flex flex-wrap items-center justify-between gap-2" style={{ borderBottom: "1px solid var(--linen)", paddingBottom: 8 }}>
                <span><span className="ao-mono ao-meta" style={{ marginRight: 8 }}>{s}</span><strong style={{ fontWeight: 600 }}>{name}</strong><span className="ao-body-2"> · {WALK.filter((w) => w.stop === s).map((w) => w.title).slice(0, 2).join(" · ")}</span></span>
                <StartWalk index={stopFirst[s]} label="Jump in" />
              </li>
            ))}
          </ol>
        </section>

        <section id="walk-who" className="ao-card mt-6" style={{ padding: 0, overflowX: "auto" }} aria-labelledby="who-h">
          <h2 id="who-h" className="ao-h2" style={{ fontSize: 20, padding: "18px 20px 0" }}>Who sees what</h2>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, marginTop: 10, minWidth: 560 }}>
            <thead><tr>{["Role", "Sees", "Never sees"].map((h) => <th key={h} scope="col" style={{ textAlign: "left", padding: "8px 20px", borderBottom: "1px solid var(--linen)" }}>{h}</th>)}</tr></thead>
            <tbody>{WHO.map(([r, sees, never]) => <tr key={r}><td style={{ padding: "10px 20px", borderBottom: "1px solid var(--linen)", fontWeight: 600, verticalAlign: "top" }}>{r}</td><td style={{ padding: "10px 20px", borderBottom: "1px solid var(--linen)", verticalAlign: "top" }}>{sees}</td><td style={{ padding: "10px 20px", borderBottom: "1px solid var(--linen)", verticalAlign: "top" }}>{never}</td></tr>)}</tbody>
          </table>
          <p className="ao-meta" style={{ padding: "10px 20px 18px" }}>The person owns the record. Nothing goes to a reviewer until they consent, and verifying shows standing, never files.</p>
        </section>

        <section id="walk-real" className="ao-card mt-6 p-5" aria-labelledby="real-h">
          <h2 id="real-h" className="ao-h2" style={{ fontSize: 20 }}>What&apos;s real today, and what isn&apos;t built yet</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <div>
              <p style={{ fontWeight: 600, color: "var(--pine)" }}>Real code, shown here with sample data</p>
              <ul className="mt-2 flex flex-col gap-1.5" style={{ fontSize: 14, paddingLeft: 18, listStyle: "disc" }}>
                <li>The published scoring formula and the fixed rules behind every score.</li>
                <li>The made-over phone app: record, next steps, check-ins, progress, coaching, consent and the shareable report. It&apos;s finished on a draft and not on the live site yet. The live app today is the older version.</li>
                <li>The Program Desk and the organization record.</li>
                <li>The Reading Room: evidence, verify, attest, return with findings, and second-key approval in the screens.</li>
                <li>The evaluator portal, live on its own site: sign-in, 8 modules that unlock in order, a knowledge check graded on the server, and a credential ID when certified. The portal here is a sample copy of those screens.</li>
                <li>Verify by Registry ID, and the funder view.</li>
              </ul>
            </div>
            <div>
              <p style={{ fontWeight: 600, color: "var(--brick, #9b2c1f)" }}>Not built or not live yet</p>
              <ul className="mt-2 flex flex-col gap-1.5" style={{ fontSize: 14, paddingLeft: 18, listStyle: "disc" }}>
                <li>The server-side lock for two-person sign-off is written but waiting to go live. Today the screens enforce it.</li>
                <li>The supervised practicum and annual recertification are written policy. They aren&apos;t automated.</li>
                <li>Passing the evaluator portal doesn&apos;t open the Reading Room by itself. An administrator grants that access.</li>
                <li>Full lesson text and videos for each training module are still being written. The module summaries and exam questions exist.</li>
                <li>No GPS, location tracking, map or field app for outreach teams.</li>
              </ul>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <StartWalk index={0} label="Watch it again" />
            <Link className="ao-link" href="/demo">Explore every view</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
