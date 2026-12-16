import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { demoPagesAllowed } from "../../../lib/demo-mode";
import CouncilDeck from "./CouncilDeck";

export const metadata: Metadata = {
  title: "Vizionz Sankofa: we already do this",
  description: "A presentation for city decision-makers on the case management, records and reporting Vizionz Sankofa already has, with Kamili.",
  robots: { index: false, follow: false },
};

// Council presentation built on the standing Kamili demo. Demo deployments only.
export default function CouncilPresentation() {
  if (!demoPagesAllowed()) notFound();
  return <CouncilDeck />;
}
