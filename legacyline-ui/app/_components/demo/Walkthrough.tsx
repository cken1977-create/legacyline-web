"use client";

// Guided walkthrough engine for the Kamili demo: a spotlight ring on the real screen plus a
// coach card that says what's happening, who sees it, and what to tap. It advances on the
// real tap (or Next), offers "Do it for me", and works on phones. Demo mode only.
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
  window.dispatchEvent(new CustomEvent("kamili:walk-start", { detail: i }));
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
              <button type="button" onClick={() => { setActive(false); setI(0); }} style={btnGhostSm} aria-label="Exit the walkthrough">Exit</button>
            </div>
          </div>
          <div style={{ height: 4, background: "rgba(244,239,230,.18)", borderRadius: 4, marginTop: 8 }}><div style={{ width: pct + "%", height: 4, background: "#C8A84B", borderRadius: 4 }} /></div>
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
                  ? <button type="button" onClick={() => { setActive(false); setI(0); }} style={btnGold}>Finish</button>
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
