"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import s from "./council.module.css";

type Shot = { src: string; alt: string; caption: string; phone?: boolean };
type DemoLink = { href: string; label: string };
type Slide = {
  id: string;
  eyebrow: string;
  title: string;
  lead?: string;
  points?: string[];
  shots?: Shot[];
  links?: DemoLink[];
  note?: string;
  kind?: "cover" | "columns" | "close";
  columns?: { head: string; items: string[] }[];
};

const SLIDES: Slide[] = [
  {
    id: "title",
    kind: "cover",
    eyebrow: "Vizionz Sankofa · Kamili",
    title: "We already do this.",
    lead: "Case management, records, follow-up and reporting for the people Vizionz Sankofa serves, already in place, with Kamili keeping each person's readiness record.",
    note: "Prepared for city decision-makers. Every person, organization and number shown in this presentation is sample data.",
    shots: [
      { src: "/council/vs-case-file.webp", alt: "Sample case file for Aaliyah Simmons in the Vizionz Sankofa system", caption: "Vizionz Sankofa case file" },
      { src: "/council/kamili-desk.webp", alt: "Kamili Program Desk listing sample participants and their stage", caption: "Kamili Program Desk" },
    ],
  },
  {
    id: "already-running",
    kind: "columns",
    eyebrow: "What is already in place",
    title: "Two connected systems, one record of the work",
    lead: "Vizionz Sankofa runs its own office system for day-to-day case work. Kamili sits alongside it as the readiness record for each person. A request or a client can be promoted to Kamili when that person is ready.",
    columns: [
      {
        head: "Vizionz Sankofa office system",
        items: [
          "Get Help requests from the website, followed from new to resolved",
          "Participants list and one case file per person",
          "Case notes, services, documents and readiness assessments",
          "My Day for each case manager: tasks, reminders and quick logging",
          "Funder reports, including one for the City of Albuquerque",
          "Partners, coalition agreements, grants, donors and staff records",
        ],
      },
      {
        head: "Kamili readiness record",
        items: [
          "Each person's record, score and next steps, on a phone or computer",
          "Program Desk: everyone in the program, their stage, and who needs attention",
          "Evaluator review with a second evaluator signing off",
          "Verification: anyone given a Registry ID can check standing, never files",
          "Organization readiness record for the provider itself",
          "Funder view with day 30, 90 and 180 follow-ups, counts only",
        ],
      },
    ],
  },
  {
    id: "requests",
    eyebrow: "From the first request",
    title: "Every request for help is seen and tracked to the end",
    lead: "When someone asks for help on the Vizionz Sankofa website, the request lands in Get Help Requests. Staff add notes, mark when they have reached out, and move it along.",
    points: [
      "Requests move through New, Contacted, In Progress and Resolved.",
      "When a person needs longer-term support, staff open a case file for them.",
      "Promote to Kamili sends the person on to the readiness program in one step.",
    ],
    shots: [{ src: "/council/vs-get-help.webp", alt: "Get Help Requests screen with a new housing request and staff actions", caption: "Get Help Requests" }],
  },
  {
    id: "participants",
    eyebrow: "Keeping track of people",
    title: "Everyone served, and where each person stands",
    lead: "The Participants list shows everyone in the program, with counts and status tabs, so staff can see at a glance who is in intake, active, on hold, graduated or in follow-up.",
    points: [
      "Counts for Total Served, Active Cases and In Intake.",
      "Status tabs: Intake, Assessed, Active, On Hold, Graduated, Follow-up, Closed.",
      "Search by name, email, phone or city. Each person shows their case manager.",
    ],
    shots: [{ src: "/council/vs-participants.webp", alt: "Participants list with counts, status tabs and case managers", caption: "Participants" }],
  },
  {
    id: "case-file",
    eyebrow: "Case management",
    title: "One case file holds everything about a person",
    lead: "The case file keeps the person's story, household, services, documents and progress together, with the most private details locked.",
    points: [
      "Medicaid ID, Social Security number and date of birth are encrypted and masked. They show for 60 seconds, and every look is logged.",
      "Case notes are a dated record of every call, visit and check-in, and sensitive notes can be marked confidential.",
      "Services, the Document Vault and readiness assessments sit in the same file.",
    ],
    shots: [
      { src: "/council/vs-case-file.webp", alt: "Case file header with encrypted Medicaid ID, SSN and date of birth", caption: "Case file: private details locked" },
      { src: "/council/vs-case-notes.webp", alt: "Case notes timeline with dated check-in calls", caption: "Case notes timeline" },
    ],
  },
  {
    id: "case-manager",
    eyebrow: "The staff side of the work",
    title: "A case manager's day, in one screen",
    lead: "My Day shows each case manager their overdue tasks, today's work and the week ahead, with a quick way to log a call, email, meeting or note.",
    points: [
      "Contacts are logged as phone, text, in person or home visit, with who, when and what happened.",
      "A case manager sees only the people on their own caseload.",
      "Each service logged is tagged with its funder and service county, and that one entry feeds the reports.",
    ],
    shots: [
      { src: "/council/vs-my-day.webp", alt: "My Day screen for case manager Rosa with tasks and recently logged contacts", caption: "My Day" },
      { src: "/council/vs-services.webp", alt: "Services tab listing services with funder and county tags", caption: "Services, tagged by funder and county" },
    ],
  },
  {
    id: "follow-through",
    eyebrow: "Kamili · Program Desk",
    title: "Staff see who is moving forward and who has gone quiet",
    lead: "The Kamili Program Desk lists everyone in a program, the stage each person is in, and how long they have been there. People who have gone quiet are flagged Needs attention.",
    points: [
      "Stages: Registered, Gathering evidence, Waiting for review, Reviewed, Certified.",
      "Needs attention flags show who needs a call or a nudge.",
      "Staff see records only for people who shared them with the program.",
    ],
    shots: [{ src: "/council/kamili-desk.webp", alt: "Kamili Program Desk with stage counts and Needs attention flags", caption: "Kamili Program Desk" }],
    links: [{ href: "/demo/desk", label: "Open the Program Desk in the demo" }],
  },
  {
    id: "person-record",
    eyebrow: "Kamili · the person's own record",
    title: "Each person can see their own record, on their phone",
    lead: "The person sees their standing, how the score is built, what is still missing, their coaching steps and their next check-in.",
    points: [
      "The score follows a published formula, shown part by part, so anyone can re-run it and get the same result.",
      "Next steps are tied to what the record is missing.",
      "Nothing is shared with a reviewer until the person gives consent.",
    ],
    shots: [
      { src: "/council/kamili-person-phone.webp", alt: "Maya's record on a phone", caption: "On a phone", phone: true },
      { src: "/council/kamili-person.webp", alt: "Maya's record on a computer", caption: "On a computer" },
    ],
    links: [{ href: "/app/demo", label: "Open the person's record in the demo" }],
  },
  {
    id: "review-verify",
    eyebrow: "Kamili · review and verification",
    title: "A certified review, and a standing anyone can check",
    lead: "Evaluators review the evidence in the Reading Room, and a second evaluator signs off before a person is certified. After that, anyone the person shares their Registry ID with can check the standing.",
    points: [
      "The Reading Room shows the evidence on file, what is verified and what is missing.",
      "Two-person sign-off before certification.",
      "Verification shows standing only: no names, documents or contact details.",
    ],
    shots: [
      { src: "/council/kamili-reading-room.webp", alt: "Reading Room showing evidence and the score breakdown", caption: "Reading Room" },
      { src: "/council/kamili-verify.webp", alt: "Verify a record screen", caption: "Verify a record" },
    ],
    links: [
      { href: "/review/demo", label: "Open the Reading Room" },
      { href: "/verify/demo?rid=BRSA-26-7F3A0410", label: "Try Verify" },
    ],
  },
  {
    id: "reporting",
    eyebrow: "Reporting",
    title: "Funder reports that build themselves",
    lead: "Because every service is logged once, when it happens, the funder reports are always ready. One of the six reports is for the City of Albuquerque.",
    points: [
      "Reports for the Albuquerque Community Foundation, Bernalillo County, the State of New Mexico, the City of Albuquerque, Medicaid and Housing New Mexico.",
      "Pick a period; the report shows people served, new people, services by type and the demographics funders ask for.",
      "Housing New Mexico is split by service county. Reports print, save as PDF or download as CSV, and a participant list includes only people who consented.",
    ],
    shots: [{ src: "/council/vs-funder-reports.webp", alt: "Funder Reports screen listing the six funder reports", caption: "Funder Reports" }],
  },
  {
    id: "outcomes",
    eyebrow: "Kamili · funder view",
    title: "Progress over time, without exposing anyone",
    lead: "The Kamili funder view shows counts across programs at day 30, 90 and 180: how many people reached each check-in, median scores, and who is improving, steady or declining.",
    points: [
      "Counts only. A funder never sees names or files.",
      "Housing, work and money outcomes, and how people are taking part, at each check-in.",
      "Scheduled re-reviews re-check the evidence, so scores cannot be coasted on.",
    ],
    shots: [{ src: "/council/kamili-funder.webp", alt: "Kamili funder view with day 30 and day 90 check-in tables", caption: "Kamili funder view" }],
    links: [{ href: "/demo/funder", label: "Open the funder view in the demo" }],
  },
  {
    id: "beyond",
    kind: "columns",
    eyebrow: "Beyond one program",
    title: "The same system runs the rest of the organization",
    columns: [
      {
        head: "Vizionz Sankofa office system",
        items: [
          "Contacts for partners, agencies, funders, donors and volunteers, with timelines and tasks",
          "Coalition partners: agreements, expiry dates and check-ins",
          "Grants from application to award, with the next report due",
          "Donors and giving history",
          "Team roles, staff records, job descriptions and handbook sign-off",
          "Intelligence: plain questions answered from the organization's own records",
        ],
      },
      {
        head: "Kamili",
        items: [
          "Organization readiness record (OBR), rated by the rules and overseen by a person",
          "Oversight controls: flag, pause, send back, resume and note, each with a written reason and a permanent log",
          "Evaluator training: the 8-module course and certification steps",
          "Pilot overview: every pilot at a glance, against its targets",
          "Readiness for people pursuing housing, work or education",
        ],
      },
    ],
    shots: [{ src: "/council/kamili-org.webp", alt: "Kamili organization readiness record", caption: "Organization readiness record" }],
    links: [{ href: "/demo/org", label: "Open the organization record" }],
  },
  {
    id: "privacy",
    eyebrow: "Privacy and accountability",
    title: "Each person sees only what their role allows",
    points: [
      "Roles decide what each staff member can open. Leadership can look across the organization without changing anything.",
      "Private numbers stay locked, and every look at them is recorded with who looked and when.",
      "Changes, exports and searches are recorded, so there is a history of who did what.",
      "Funder views show counts, not names or files.",
    ],
    shots: [{ src: "/council/vs-case-file.webp", alt: "Case file showing encrypted and masked private details", caption: "Private details locked, every look logged" }],
  },
  {
    id: "scope",
    kind: "columns",
    eyebrow: "An honest scope",
    title: "What is in place today, and what is not",
    columns: [
      {
        head: "In place today",
        items: [
          "Tracking each person from first request through case, services and follow-up",
          "Case files, case notes, services, documents and assessments",
          "Case manager tasks, reminders and logged contacts, including home visits",
          "Service county recorded on each service, and reports split by county",
          "Funder reporting, including the City of Albuquerque report",
          "Readiness records, evaluator review, verification and funder counts in Kamili",
        ],
      },
      {
        head: "Not in the system today",
        items: [
          "GPS or live location tracking of people or staff",
          "A map of where people are or where outreach happened",
          "A dedicated field app for outreach teams (each person's own Kamili record does work on a phone)",
        ],
      },
    ],
    note: "Location today means the city and address on a person's file and the service county on each service. If GPS or field mapping is needed, it would be scoped as new work.",
  },
  {
    id: "see-it",
    kind: "close",
    eyebrow: "See it for yourself",
    title: "Walk through the Kamili demo",
    lead: "The Kamili demo is open to click through, one role at a time. The program and scoring rules are the real ones; the people and numbers are sample data.",
    links: [
      { href: "/demo", label: "Open the Kamili demo" },
      { href: "/watch", label: "Watch the eight-minute video" },
      { href: "/demo/desk", label: "Program Desk" },
      { href: "/demo/funder", label: "Funder view" },
    ],
    shots: [{ src: "/council/kamili-demo-home.webp", alt: "Kamili demo home page", caption: "Kamili demo" }],
    note: "Vizionz Sankofa screens shown here are from the recorded walkthrough of its sample copy, which holds only made-up people.",
  },
];

export default function CouncilDeck() {
  const [i, setI] = useState(0);
  const touchX = useRef<number | null>(null);
  const n = SLIDES.length;

  const go = useCallback((k: number) => {
    setI(() => {
      const next = Math.max(0, Math.min(n - 1, k));
      if (typeof window !== "undefined") window.history.replaceState(null, "", "#" + (next + 1));
      return next;
    });
  }, [n]);

  useEffect(() => {
    // Deep link (#3 opens slide 3). Deferred so state isn't set synchronously in the effect.
    const first = window.setTimeout(() => {
      const h = parseInt(window.location.hash.replace("#", ""), 10);
      if (h >= 1 && h <= n) setI(h - 1);
    }, 0);
    const onHash = () => {
      const k = parseInt(window.location.hash.replace("#", ""), 10);
      if (k >= 1 && k <= n) setI(k - 1);
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); setI((c) => { const k = Math.min(n - 1, c + 1); window.history.replaceState(null, "", "#" + (k + 1)); return k; }); }
      if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); setI((c) => { const k = Math.max(0, c - 1); window.history.replaceState(null, "", "#" + (k + 1)); return k; }); }
      if (e.key === "Home") { setI(0); window.history.replaceState(null, "", "#1"); }
      if (e.key === "End") { setI(n - 1); window.history.replaceState(null, "", "#" + n); }
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("keydown", onKey);
    return () => { window.clearTimeout(first); window.removeEventListener("hashchange", onHash); window.removeEventListener("keydown", onKey); };
  }, [n]);

  return (
    <main className={s.deck} aria-roledescription="presentation">
      <div
        className={s.stage}
        onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; }}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1);
          touchX.current = null;
        }}
      >
        {SLIDES.map((sl, k) => (
          <section
            key={sl.id}
            id={sl.id}
            className={[s.slide, sl.kind === "cover" ? s.cover : "", sl.kind === "close" ? s.cover : "", k === i ? s.active : ""].join(" ")}
            aria-label={`Slide ${k + 1} of ${n}: ${sl.title}`}
            aria-hidden={k === i ? undefined : true}
          >
            <div className={[s.inner, sl.shots && sl.shots.length ? s.withShots : "", sl.kind === "columns" ? s.wide : ""].join(" ")}>
              <div className={s.copy}>
                <p className={s.eyebrow}>{sl.eyebrow}</p>
                {k === 0 ? <h1 className={s.title}>{sl.title}</h1> : <h2 className={s.title}>{sl.title}</h2>}
                {sl.lead && <p className={s.lead}>{sl.lead}</p>}
                {sl.points && (
                  <ul className={s.points}>
                    {sl.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                )}
                {sl.columns && (
                  <div className={s.columns}>
                    {sl.columns.map((c) => (
                      <div key={c.head} className={[s.col, c.head.startsWith("Not ") ? s.colMuted : ""].join(" ")}>
                        <h3>{c.head}</h3>
                        <ul>{c.items.map((it) => <li key={it}>{it}</li>)}</ul>
                      </div>
                    ))}
                  </div>
                )}
                {sl.links && (
                  <div className={s.links}>
                    {sl.links.map((l) => <Link key={l.href} href={l.href} className={s.link}>{l.label} →</Link>)}
                  </div>
                )}
                {sl.note && <p className={s.note}>{sl.note}</p>}
              </div>
              {sl.shots && sl.shots.length > 0 && sl.kind !== "columns" && (
                <div className={[s.shots, sl.shots.length > 1 ? s.shotsTwo : ""].join(" ")}>
                  {sl.shots.map((sh) => (
                    <figure key={sh.src + sh.caption} className={[s.figure, sh.phone ? s.phone : ""].join(" ")}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={sh.src} alt={sh.alt} loading={k === 0 ? "eager" : "lazy"} />
                      <figcaption>{sh.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
              {sl.shots && sl.kind === "columns" && (
                <div className={s.colShot}>
                  <figure className={s.figure}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={sl.shots[0].src} alt={sl.shots[0].alt} loading="lazy" />
                    <figcaption>{sl.shots[0].caption}</figcaption>
                  </figure>
                </div>
              )}
            </div>
          </section>
        ))}
      </div>

      <nav className={s.controls} aria-label="Slide controls">
        <button type="button" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous slide">‹</button>
        <div className={s.dots} role="tablist" aria-label="Slides">
          {SLIDES.map((sl, k) => (
            <button key={sl.id} type="button" role="tab" aria-selected={k === i} aria-label={`Slide ${k + 1}: ${sl.title}`} className={k === i ? s.dotOn : s.dot} onClick={() => go(k)} />
          ))}
        </div>
        <span className={s.count} aria-live="polite">{i + 1} / {n}</span>
        <button type="button" onClick={() => go(i + 1)} disabled={i === n - 1} aria-label="Next slide">›</button>
      </nav>
    </main>
  );
}
