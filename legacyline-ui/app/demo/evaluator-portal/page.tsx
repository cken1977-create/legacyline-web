import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { demoPagesAllowed } from "../../../lib/demo-mode";
import EvaluatorPortal from "./EvaluatorPortal";

export const metadata: Metadata = { title: "Evaluator portal (sample)", robots: { index: false, follow: false } };

// A sample copy of the BRSA evaluator portal's training screens (dashboard, module, knowledge
// check, certification), with a fictional trainee. The real portal is a separate site with its
// own sign-in that grades every quiz on the server. Never served on production.
export default function EvaluatorPortalDemo() {
  if (!demoPagesAllowed()) notFound();
  return <EvaluatorPortal />;
}
