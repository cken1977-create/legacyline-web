"use client";
import { startWalk } from "../../_components/demo/Walkthrough";

export default function StartWalk({ index, label, primary }: { index: number; label: string; primary?: boolean }) {
  return (
    <button type="button" onClick={() => startWalk(index)} className={primary ? "ao-btn ao-btn-primary" : "ao-btn ao-btn-secondary ao-btn-sm"}>
      {label}
    </button>
  );
}
