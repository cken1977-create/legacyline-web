"use client";

// Guided walkthrough engine for the Kamili demo: a spotlight ring on the real screen plus a
// coach card that says what's happening, who sees it, and what to tap. It advances on the
// real tap (or Next), offers "Do it for me", and works on phones. Demo mode only.
//
// Narration: each step has a spoken clip (public/audio/walkthrough/step-NN.mp3, the same
// ElevenLabs voice as the Vizionz Sankofa demo video). It starts when the visitor taps Start
// (that tap unlocks sound), plays once per step, and stops when the step changes. The steps
// themselves still wait for the visitor, so nothing advances on its own. Play/pause and mute
// sit on the guide card. Some steps change the record in the address, which reloads the page;
// the sound choice and whether the visitor paused are kept in sessionStorage across that reload.
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { WALK, WALK_KEY, WALK_STOPS, type WalkAction, type WalkTarget } from "../../../lib/walkthrough";

type Box = { x: number; y: number; w: number; h: number };

function visible(el: Element): boolean {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
}

export function findWalkTarget(t: WalkTarget | undefined): HTMLElement | null {
  if (!t) return null;
  const root: ParentNode = t.within ? (document.querySelector(t.within) ?? document) : document;
  if (t.within && root === document) return null;
  if (t.sel) {
    return Array.from(root.querySelectorAll<HTMLElement>(t.sel)).find((el) => visible(el) && !el.closest("[data-walk-ui]")) ?? null;
  }
  if (t.text) {
    const tags = t.tag ?? "h1,h2,h3,h4,p,button,label,a,summary,legend,th,span,div";
    const want = t.text.trim();
    let best: HTMLElement | null = null;
    for (const el of Array.from(root.querySelectorAll<HTMLElement>(tags))) {
      if (el.closest("[data-walk-ui]") || el.closest('[aria-label="Demo controls"]')) continue;
      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!txt.startsWith(want) || !visible(el)) continue;
      if (t.tag === "button" && (el as HTMLButtonElement).disabled) continue;
      if (!best || txt.length < (best.textContent || "").length) best = el;
      if (txt === want) { best = el; break; }
    }
    return best;
  }
  return null;
}

function setNativeValue(el: HTMLTextAreaElement | HTMLInputElement, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function runActions(actions: WalkAction[]) {
  for (const a of actions) {
    let el: HTMLElement | null = null;
    for (let k = 0; k < 20 && !el; k++) { el = findWalkTarget(a.target); if (!el) await wait(150); }
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    await wait(450);
    if (a.do === "fill") {
      const input = el as HTMLTextAreaElement;
      input.focus();
      const v = a.value ?? "";
      for (let i = 1; i <= v.length; i += 3) { setNativeValue(input, v.slice(0, i)); await wait(16); }
      setNativeValue(input, v);
    } else {
      el.click();
    }
    await wait(500);
  }
}

export function startWalk(i = 0) {
  try { localStorage.setItem(WALK_KEY, JSON.stringify({ active: true, i })); } catch {}
  try { sessionStorage.setItem(SOUND_KEY, JSON.stringify({ paused: false, unlocked: true })); } catch {}
  // Start this step's clip inside the tap itself, so phones allow sound. The player below reuses it.
  try {
    const a = narrationElement();
    const src = narrationSrc(i);
    if (!a.src.endsWith(src)) { a.src = src; }
    a.currentTime = 0;
    try { a.muted = localStorage.getItem(MUTED_KEY) === "1"; } catch {}
    a.play().catch(() => {});
  } catch {}
  window.dispatchEvent(new CustomEvent("kamili:walk-start", { detail: i }));
}

const SOUND_KEY = "kamili-brsa-walk-sound";
const MUTED_KEY = "kamili-brsa-walk-muted";
export const narrationSrc = (i: number) => `/audio/walkthrough/step-${String(i + 1).padStart(2, "0")}.mp3`;

// One audio element for the whole visit, first played from the Start tap.
let sharedAudio: HTMLAudioElement | null = null;
function narrationElement(): HTMLAudioElement {
  if (!sharedAudio) { sharedAudio = new Audio(); sharedAudio.preload = "auto"; }
  return sharedAudio;
}

function readSound(): { paused: boolean; unlocked: boolean } {
  try { const s = JSON.parse(sessionStorage.getItem(SOUND_KEY) || "null"); if (s) return { paused: !!s.paused, unlocked: !!s.unlocked }; } catch {}
  return { paused: false, unlocked: false };
}
function writeSound(paused: boolean, unlocked: boolean) {
  try { sessionStorage.setItem(SOUND_KEY, JSON.stringify({ paused, unlocked })); } catch {}
}

function routeMatches(route: string) {
  const [p, q] = route.split("?");
  if (window.location.pathname !== p) return false;
  if (!q) return true;
  const want = new URLSearchParams(q), have = new URLSearchParams(window.location.search);
  for (const [k, v] of want) if (have.get(k) !== v) return false;
  return true;
}

export default function Walkthrough() {
  const router = useRouter();
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [i, setI] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [mini, setMini] = useState(false);
  const [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [ended, setEnded] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPaused = useRef(false);
  const [pausedByUser, setPausedByUser] = useState(false);
  const unlocked = useRef(false);
  const scrolledFor = useRef<string>("");
  const restored = useRef(false);
  const step = WALK[Math.min(i, WALK.length - 1)];

  // Restore, and listen for "start" from the walkthrough page.
  useEffect(() => {
    const restore = setTimeout(() => {
      try { const s = JSON.parse(localStorage.getItem(WALK_KEY) || "null"); if (s?.active) { setActive(true); setI(Math.min(s.i ?? 0, WALK.length - 1)); } } catch {}
      setPhone(window.innerWidth < 760);
      restored.current = true;
    }, 0);
    const onStart = (e: Event) => { restored.current = true; setI(Number((e as CustomEvent).detail) || 0); setActive(true); setMini(false); scrolledFor.current = ""; };
    window.addEventListener("kamili:walk-start", onStart);
    const onResize = () => setPhone(window.innerWidth < 760);
    window.addEventListener("resize", onResize);
    return () => { clearTimeout(restore); window.removeEventListener("kamili:walk-start", onStart); window.removeEventListener("resize", onResize); };
  }, []);
  useEffect(() => { if (!restored.current) return; try { localStorage.setItem(WALK_KEY, JSON.stringify({ active, i })); } catch {} }, [active, i]);

  // Sound preferences: mute is remembered on this device; pause survives a reload within the visit.
  useEffect(() => {
    const t = setTimeout(() => {
      try { setMuted(localStorage.getItem(MUTED_KEY) === "1"); } catch {}
      const s = readSound();
      userPaused.current = s.paused; setPausedByUser(s.paused);
      unlocked.current = s.unlocked;
    }, 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => { try { localStorage.setItem(MUTED_KEY, muted ? "1" : "0"); } catch {} if (audioRef.current) audioRef.current.muted = muted; }, [muted]);

  // One clip per step.
  useEffect(() => {
    if (!active) { audioRef.current?.pause(); audioRef.current = null; return; }
    const a = narrationElement();
    const src = narrationSrc(i);
    const startedByTap = a.src.endsWith(src) && !a.paused;
    if (!a.src.endsWith(src)) { a.pause(); a.src = src; }
    a.muted = muted;
    audioRef.current = a;
    a.onplay = () => { if (audioRef.current === a) { setPlaying(true); setNeedsTap(false); unlocked.current = true; } };
    a.onpause = () => { if (audioRef.current === a) setPlaying(false); };
    a.onended = () => { if (audioRef.current === a) { setPlaying(false); setEnded(true); setProgress(1); } };
    a.ontimeupdate = () => { if (audioRef.current === a && a.duration) setProgress(Math.min(1, a.currentTime / a.duration)); };
    const reset = setTimeout(() => { setEnded(false); setProgress(0); setNeedsTap(false); setPlaying(false); }, 0);
    const t = setTimeout(() => {
      if (audioRef.current !== a || userPaused.current || startedByTap) return;
      a.play().then(() => { unlocked.current = true; }).catch(() => { if (audioRef.current === a) setNeedsTap(true); });
    }, 450);
    if (startedByTap) setTimeout(() => { if (audioRef.current === a) setPlaying(!a.paused); }, 0);
    // Preload the next clip so it starts promptly.
    let next: HTMLAudioElement | null = null;
    if (i + 1 < WALK.length) { next = new Audio(); next.preload = "auto"; next.src = narrationSrc(i + 1); }
    return () => {
      clearTimeout(t); clearTimeout(reset);
      a.onplay = a.onpause = a.onended = a.ontimeupdate = null;
      // Leaving the start step right away: keep the clip the Start tap began.
      a.pause();
      if (audioRef.current === a) audioRef.current = null;
      if (next) next.src = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, i]);

  function toggleVoice() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      if (a.ended) a.currentTime = 0;
      userPaused.current = false; setPausedByUser(false);
      writeSound(false, true);
      setEnded(false);
      a.play().catch(() => setNeedsTap(true));
    } else {
      userPaused.current = true; setPausedByUser(true);
      writeSound(true, true);
      a.pause();
    }
  }
  function toggleMute() { setMuted((m) => !m); }

  const go = useCallback((n: number) => {
    scrolledFor.current = "";
    if (n < 0) return;
    if (n >= WALK.length) { setActive(false); setI(0); return; }
    setI(n);
  }, []);

  // Keep the screen in step with the walkthrough.
  useEffect(() => {
    if (!active || routeMatches(step.route)) return;
    const [p] = step.route.split("?");
    if (window.location.pathname === p) window.location.assign(step.route); // same screen, different record: reload it
    else router.push(step.route);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, i, pathname]);

  // Advance on the real tap.
  useEffect(() => {
    if (!active || step.advance !== "click" || !step.target) return;
    const h = (e: MouseEvent) => {
      const el = findWalkTarget(step.target);
      if (el && e.target instanceof Node && el.contains(e.target)) setTimeout(() => go(i + 1), 350);
    };
    document.addEventListener("click", h, true);
    return () => document.removeEventListener("click", h, true);
  }, [active, i, step, go]);

  // Advance on a demo event, or when something appears on screen.
  useEffect(() => {
    if (!active) return;
    const adv = step.advance;
    if (typeof adv === "object" && "event" in adv) {
      const h = (e: Event) => { if ((e as CustomEvent).detail === adv.event) setTimeout(() => go(i + 1), 500); };
      window.addEventListener("kamili:walk", h);
      return () => window.removeEventListener("kamili:walk", h);
    }
    if (typeof adv === "object" && "appear" in adv) {
      const t = setInterval(() => { if (findWalkTarget(adv.appear)) { clearInterval(t); setTimeout(() => go(i + 1), 400); } }, 250);
      return () => clearInterval(t);
    }
  }, [active, i, step, go]);

  // Find, scroll to, and track the spotlight target.
  useEffect(() => {
    if (!active) return;
    const tick = () => {
      if (!routeMatches(step.route)) { setBox(null); return; }
      const el = findWalkTarget(step.target);
      if (!el) { setBox(null); return; }
      if (scrolledFor.current !== step.id) {
        scrolledFor.current = step.id;
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const room = window.innerWidth < 760 ? vh * 0.5 : vh;
        const top = r.height > room * 0.8 ? 110 : Math.max(110, (room - r.height) / 2);
        window.scrollTo({ top: window.scrollY + r.top - top, behavior: "smooth" });
      }
      const r = el.getBoundingClientRect();
      setBox({ x: r.left, y: r.top, w: r.width, h: r.height });
    };
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 200);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [active, i, step, pathname]);

  async function doIt() {
    if (!step.doIt || busy) return;
    setBusy(true);
    try { await runActions(step.doIt); } finally { setBusy(false); }
  }

  if (!active) return null;
  const stopName = WALK_STOPS[step.stop];
  const pct = Math.round(((i + 1) / WALK.length) * 100);
  const isLast = i === WALK.length - 1;
  const pad = 6;
  const vw = typeof window === "undefined" ? 1200 : window.innerWidth;
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const placeTop = !!box && (phone ? box.y + box.h / 2 > vh * 0.52 : box.y + box.h > vh - 400 && box.x + box.w > vw - 470);

  return (
    <div data-walk-ui="">
      {box && (
        <div aria-hidden="true" style={{ position: "fixed", left: box.x - pad, top: box.y - pad, width: box.w + pad * 2, height: box.h + pad * 2, borderRadius: 12,
          border: "3px solid #C8A84B", boxShadow: "0 0 0 9999px rgba(13, 31, 60, 0.38), 0 0 24px rgba(200,168,75,.7)", pointerEvents: "none", zIndex: 70, transition: "all .25s ease" }} />
      )}
      {mini ? (
        <button type="button" onClick={() => setMini(false)} style={{ position: "fixed", right: 16, bottom: 16, zIndex: 80, background: "#1A3A5C", color: "#F4EFE6", border: "2px solid #C8A84B", borderRadius: 999, padding: "10px 16px", fontSize: 14, fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,.3)", fontFamily: "var(--font-plex-sans), system-ui, sans-serif" }}>
          Guide · {i + 1} of {WALK.length} · Show
        </button>
      ) : (
        <section role="dialog" aria-label="Guided walkthrough" style={{
          position: "fixed", zIndex: 80, background: "#1A3A5C", color: "#F4EFE6", border: "2px solid #C8A84B", boxShadow: "0 18px 48px rgba(0,0,0,.35)",
          fontFamily: "var(--font-plex-sans), system-ui, sans-serif",
          ...(phone ? { left: 8, right: 8, borderRadius: 16, maxHeight: "44vh", overflowY: "auto", padding: "14px 16px" } : { right: 20, width: 420, borderRadius: 16, maxHeight: "70vh", overflowY: "auto", padding: "18px 20px" }),
          ...(placeTop ? { top: phone ? 8 : 96 } : { bottom: phone ? 8 : 20 }),
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <p style={{ margin: 0, fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", color: "#C8A84B", fontWeight: 600 }}>
              {step.stop === 0 ? "Guided walkthrough" : "Stop " + step.stop + " of 9 · " + stopName}
            </p>
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" onClick={() => setMini(true)} style={btnGhostSm}>Hide</button>
              <button type="button" onClick={() => { audioRef.current?.pause(); setActive(false); setI(0); }} style={btnGhostSm} aria-label="Exit the walkthrough">Exit</button>
            </div>
          </div>
          <div style={{ height: 4, background: "rgba(244,239,230,.18)", borderRadius: 4, marginTop: 8 }}><div style={{ width: pct + "%", height: 4, background: "#C8A84B", borderRadius: 4 }} /></div>
          <div data-walk-narration="" style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
            <button type="button" onClick={toggleVoice} aria-label={playing ? "Pause narration" : "Play narration"} title={playing ? "Pause narration" : "Play narration"}
              style={{ ...iconBtn, background: "#C8A84B", color: "#1A3A5C", border: "1px solid #C8A84B" }}>
              {playing ? <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="1" width="3.5" height="12" rx="1" fill="currentColor" /><rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="currentColor" /></svg>
                : <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor" /></svg>}
            </button>
            <button type="button" onClick={toggleMute} aria-label={muted ? "Unmute narration" : "Mute narration"} aria-pressed={muted} title={muted ? "Unmute narration" : "Mute narration"} style={iconBtn}>
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5 6 9H2v6h4l5 4z" fill="currentColor" />
                {muted ? <><path d="m22 9-6 6" /><path d="m16 9 6 6" /></> : <><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a10 10 0 0 1 0 14" /></>}
              </svg>
            </button>
            <div aria-hidden="true" style={{ flex: 1, height: 4, background: "rgba(244,239,230,.18)", borderRadius: 4, minWidth: 30 }}>
              <div style={{ width: `${Math.round(progress * 100)}%`, height: 4, background: muted ? "rgba(244,239,230,.45)" : "#C8A84B", borderRadius: 4, transition: "width .2s linear" }} />
            </div>
            <span aria-live="polite" style={{ fontSize: 11.5, color: needsTap ? "#C8A84B" : "rgba(244,239,230,.8)", whiteSpace: "nowrap", fontWeight: needsTap ? 600 : 400 }}>
              {muted ? "Muted" : needsTap ? "Tap play to hear" : playing ? "Narration" : ended ? "Narration done" : pausedByUser ? "Paused" : "Narration"}
            </span>
          </div>
          <h2 style={{ margin: "10px 0 0", fontSize: phone ? 18 : 20, lineHeight: 1.25, fontWeight: 600, color: "#FFFFFF" }}>{step.title}</h2>
          {step.who && <p style={{ margin: "6px 0 0", fontSize: 12.5, color: "#C8A84B" }}>Who sees this: <span style={{ color: "#F4EFE6" }}>{step.who}</span></p>}
          <p style={{ margin: "8px 0 0", fontSize: phone ? 14 : 15, lineHeight: 1.5 }}>{step.body}</p>
          {step.tap && <p style={{ margin: "10px 0 0", fontSize: 14, fontWeight: 600, color: "#C8A84B" }}>👉 {step.tap}</p>}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <button type="button" onClick={() => go(i - 1)} disabled={i === 0} style={{ ...btnGhost, opacity: i === 0 ? 0.4 : 1 }}>Back</button>
            <div style={{ display: "flex", gap: 8 }}>
              {step.doIt && <button type="button" onClick={doIt} disabled={busy} style={btnGold}>{busy ? "Working…" : "Do it for me"}</button>}
              {step.advance === "next" && (
                isLast
                  ? <button type="button" onClick={() => { audioRef.current?.pause(); setActive(false); setI(0); }} style={btnGold}>Finish</button>
                  : <button type="button" onClick={() => go(i + 1)} style={btnGold} autoFocus>{i === 0 ? "Start" : "Next"}</button>
              )}
              {step.advance !== "next" && !step.doIt && <button type="button" onClick={() => go(i + 1)} style={btnGhost}>Skip</button>}
            </div>
          </div>
          <p style={{ margin: "10px 0 0", fontSize: 11.5, color: "rgba(244,239,230,.7)" }}>Step {i + 1} of {WALK.length} · Sample data, all fictional.</p>
        </section>
      )}
    </div>
  );
}

const btnBase: React.CSSProperties = { borderRadius: 999, padding: "9px 16px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" };
const btnGold: React.CSSProperties = { ...btnBase, background: "#C8A84B", color: "#1A3A5C", border: "1px solid #C8A84B" };
const btnGhost: React.CSSProperties = { ...btnBase, background: "transparent", color: "#F4EFE6", border: "1px solid rgba(244,239,230,.5)" };
const btnGhostSm: React.CSSProperties = { ...btnGhost, padding: "3px 10px", fontSize: 12, fontWeight: 500 };
const iconBtn: React.CSSProperties = { width: 36, height: 36, borderRadius: 999, display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", background: "transparent", color: "#F4EFE6", border: "1px solid rgba(244,239,230,.5)", padding: 0, flex: "0 0 auto" };
