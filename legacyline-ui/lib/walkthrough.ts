// Guided walkthrough: Kamili and BRSA, hand in hand.
// Follows one sample person (Maya Rivera) from her own phone to a BRSA evaluator's desk,
// through evaluator training and certification, two-person sign-off, verification and the
// funder view. Every person, organization and number is sample data. Only features that
// exist in the code are shown as real; anything not built is said plainly.

export type WalkTarget = { sel?: string; text?: string; tag?: string; within?: string };
export type WalkAction = { do: "click" | "fill"; target: WalkTarget; value?: string };
export type WalkAdvance = "next" | "click" | { event: string } | { appear: WalkTarget };

export type WalkStep = {
  id: string;
  stop: number;
  route: string;
  target?: WalkTarget;
  title: string;
  body: string;
  who?: string;
  tap?: string;
  note?: string;
  advance: WalkAdvance;
  doIt?: WalkAction[];
};

export const WALK_STOPS = [
  "Welcome",
  "The client's phone",
  "Program staff",
  "Evaluator training",
  "Evaluator review",
  "Second key",
  "Verify",
  "The organization",
  "The funder",
  "Who sees what",
] as const;

export const WALK_KEY = "kamili-brsa-walk-v1";

const MAYA = "/review/demo?case=ptc-demo-0001";
const SAMUEL = "/review/demo?case=ptc-demo-0004";

export const WALK: WalkStep[] = [
  { id: "welcome", stop: 0, route: "/demo/walkthrough", target: { sel: "#walk-flow" },
    title: "Kamili and BRSA, hand in hand",
    body: "Kamili is where a person builds a readiness record on their own phone, with their program. BRSA is the standard, and the trained evaluators who check that record. Follow Maya Rivera's record from her phone to an evaluator's desk. See how evaluators are trained and certified, how a second evaluator signs off, and what a landlord and a funder can see. 9 stops, about 10 minutes. Everything is sample data, so tap anything.",
    advance: "next" },

  // 1 · The client's phone
  { id: "standing", stop: 1, route: "/app/demo", target: { sel: 'section[aria-labelledby="standing"]' }, who: "Client: Maya, on her phone",
    title: "Maya's record, on her phone",
    body: "This is the made-over Kamili phone app. Maya enrolled through Riverside Community Partners, a sample program. Her standing, Yellow 59 out of 100, is computed by the published BRSA formula from what's on file: evidence, progress, completeness and consent. The same inputs always give the same score. Her Registry ID, at the top, is how she shares her standing later.",
    advance: "next" },
  { id: "todo", stop: 1, route: "/app/demo", target: { sel: "#todo" }, who: "Client: Maya",
    title: "What to do now",
    body: "Kamili turns each missing item into a plain next step, with the real points it adds. First up: review and sign the consent form. Nothing goes to a reviewer until Maya says so.",
    advance: "next" },
  { id: "checkins", stop: 1, route: "/app/demo", target: { sel: "#checkins" }, who: "Client: Maya",
    title: "Check-ins on day 0, 30, 90 and 180",
    body: "About 5 minutes each. Her answers help her coach and show how the program is doing, as counts, never names. They never change her score directly, and income is asked as a range, never an exact amount.",
    advance: "next" },
  { id: "coaching", stop: 1, route: "/app/demo", target: { sel: "#coaching" }, who: "Client: Maya",
    title: "Her coach, in the same app",
    body: "Maya sees her coaching plan, when she last talked with her coach and when the next touch is. The steps her coach set line up with the items still missing from her record.",
    advance: "next" },
  { id: "report", stop: 1, route: "/app/demo/report", target: { text: "Readiness record · standing report" }, who: "Client: Maya, and whoever she shares with",
    title: "What she can share",
    body: "When Maya shares, this standing report is what goes out: her standing, her four areas, which checks passed, what's still open and a link anyone can use to verify it. It contains no documents.",
    advance: "next" },

  // 2 · Program staff
  { id: "desk", stop: 2, route: "/demo/desk", target: { text: "Waiting for review" }, who: "Program staff at Riverside",
    title: "The Program Desk",
    body: "Riverside's staff see everyone in the program and where each person stands: registered, gathering evidence, waiting for review, reviewed, certified. Needs attention flags people who have gone quiet. Maya shows as Waiting for review, so her record is ready for a BRSA evaluator. Staff see standings and evidence only for people who shared a packet with the program.",
    advance: "next" },

  // 3 · Evaluator training and certification
  { id: "stages", stop: 3, route: "/demo/training", target: { sel: "#walk-stages" }, who: "BRSA evaluators",
    title: "Before anyone reviews: training",
    body: "Every evaluator goes through four stages. The first two run in the evaluator portal today: 8 doctrine modules, then a knowledge check of 10 questions per module, pass with 8 of 10, graded on the server. The supervised practicum and annual recertification are written policy. They aren't automated yet, and the page says so.",
    advance: "next" },
  { id: "creds", stop: 3, route: "/demo/training", target: { sel: "#creds" }, who: "BRSA evaluators",
    title: "Certification lasts one year",
    body: "The program rule: certification lasts one year, and a lapsed evaluator's sign-off isn't accepted. The names and dates in this table are samples.",
    advance: "next" },
  { id: "portal", stop: 3, route: "/demo/evaluator-portal", target: { sel: '[data-walk="portal-stats"]' }, who: "An evaluator in training",
    title: "The evaluator portal",
    body: "This is a sample copy of the evaluator portal's training screens. The real portal is its own site with its own sign-in. T. Morales, a sample trainee, has passed 7 of the 8 modules. Modules unlock one at a time, in order.",
    advance: "next" },
  { id: "open8", stop: 3, route: "/demo/evaluator-portal", target: { sel: '[data-walk="module-8"]' }, who: "An evaluator in training",
    title: "Open Module 8",
    body: "The last module is unlocked because Module 7 is passed.",
    tap: "Tap Module 8.", advance: "click",
    doIt: [{ do: "click", target: { sel: '[data-walk="module-8"]' } }] },
  { id: "quiz", stop: 3, route: "/demo/evaluator-portal", target: { sel: '[data-walk="quiz"]' }, who: "An evaluator in training",
    title: "Take the knowledge check",
    body: "This is one real question from the live exam bank. In the real portal it's 10 questions per module, and the server grades them, so the answers are never sent to the browser.",
    tap: "Pick an answer, then tap Submit.", advance: { event: "module-passed" },
    doIt: [{ do: "click", target: { sel: '[data-walk="correct-option"]' } }, { do: "click", target: { sel: '[data-walk="submit-quiz"]' } }] },
  { id: "back", stop: 3, route: "/demo/evaluator-portal", target: { sel: '[data-walk="back-dashboard"]' }, who: "An evaluator in training",
    title: "Module passed",
    body: "That was the eighth module.",
    tap: "Tap Back to Dashboard.", advance: "click",
    doIt: [{ do: "click", target: { sel: '[data-walk="back-dashboard"]' } }] },
  { id: "certified-ev", stop: 3, route: "/demo/evaluator-portal", target: { sel: '[data-walk="cert-banner"]' }, who: "A newly certified evaluator",
    title: "Certified, with a credential ID",
    body: "Once all 8 modules are passed, the portal marks the evaluator certified and shows a credential ID. Access to review real records is granted separately by a BRSA administrator.",
    advance: "next" },

  // 4 · Evaluator review (first key)
  { id: "room", stop: 4, route: MAYA, target: { text: "Documents open in a private link", tag: "p" }, who: "Certified evaluator: M. Chen",
    title: "Maya's record reaches the Reading Room",
    body: "The evaluator sees each piece of evidence, whether it's on file, verified or missing, plus the rules the engine checked. Documents open in a private link that expires in 10 minutes. Evaluators record what they see. They never set the score.",
    advance: "next" },
  { id: "rulebook", stop: 4, route: MAYA, target: { text: "The evaluator's rulebook" }, who: "Certified evaluator",
    title: "The evaluator's rulebook",
    body: "Below every record: write what you observe, never an interpretation. Lease dated Aug 1 shows the same address as the ID is fine. Participant is doing well is not.",
    advance: "next" },
  { id: "verify-ev", stop: 4, route: MAYA, target: { text: "Verify ✓", tag: "button" }, who: "Certified evaluator",
    title: "Verify the evidence",
    body: "Two pieces are already verified. Each one the evaluator checks is marked verified by them. At least 2 must be verified before any decision.",
    tap: "Tap Verify on Housing type.", advance: "click",
    doIt: [{ do: "click", target: { text: "Verify ✓", tag: "button" } }] },
  { id: "attest", stop: 4, route: MAYA, target: { text: "I reviewed the evidence", tag: "label" }, who: "Certified evaluator",
    title: "Attest under the BRSA standard",
    body: "The evaluator confirms they reviewed the evidence themselves.",
    tap: "Tick the box.", advance: "click",
    doIt: [{ do: "click", target: { text: "I reviewed the evidence", tag: "label" } }] },
  { id: "return", stop: 4, route: MAYA, target: { text: "Return with findings", tag: "button" }, who: "Certified evaluator",
    title: "Maya isn't ready yet",
    body: "Certification needs the Green band, 70 or higher. Maya is at 59, so Recommend certification stays locked. The evaluator sends the record back with findings in plain words, which Maya will see.",
    tap: "Tap Return with findings.", advance: "click",
    doIt: [{ do: "click", target: { text: "Return with findings", tag: "button" } }] },
  { id: "return-sheet", stop: 4, route: MAYA, target: { sel: '[role="dialog"] > div' }, who: "Certified evaluator",
    title: "Write the findings",
    body: "Tell her what to add or fix. At least 20 characters.",
    tap: "Type a note, then tap Return with findings.", advance: { appear: { text: "Returned to the person with your findings." } },
    doIt: [
      { do: "fill", target: { sel: "#findings" }, value: "Please add a recent bank statement and your employer's name, then sign the consent form so a reviewer can see them." },
      { do: "click", target: { within: '[role="dialog"]', text: "Return with findings", tag: "button" } },
    ] },
  { id: "returned", stop: 4, route: MAYA, target: { text: "Returned to the person with your findings." }, who: "Certified evaluator, then Maya",
    title: "Back to Maya, with clear steps",
    body: "Her record moves back to gathering evidence. On her phone, the next steps show what to add, and her coach can help her get there.",
    advance: "next" },

  // 5 · Second key
  { id: "samuel", stop: 5, route: SAMUEL, target: { text: "Approve certification", tag: "button" }, who: "A second certified evaluator: M. Chen",
    title: "Samuel's record: the second key",
    body: "Samuel Ortiz is Green. J. Okafor reviewed him and recommended certification. No one can approve their own review, so a second certified evaluator, M. Chen, makes the call.",
    tap: "Tap Approve certification.", advance: "click",
    doIt: [{ do: "click", target: { text: "Approve certification", tag: "button" } }] },
  { id: "seal", stop: 5, route: SAMUEL, target: { sel: '[role="dialog"] > div' }, who: "Second certified evaluator",
    title: "Approve and issue the seal",
    body: "The engine run is reproduced and the first reviewer's findings are on file.",
    tap: "Tap Approve and issue seal.", advance: { appear: { text: "Certified. The seal is issued." } },
    doIt: [{ do: "click", target: { within: '[role="dialog"]', text: "Approve and issue seal", tag: "button" } }] },
  { id: "sealed", stop: 5, route: SAMUEL, target: { text: "Certified. The seal is issued." }, who: "Two evaluators, two keys",
    title: "Certified",
    body: "Two people, two keys. The screens enforce this rule today. The server-side lock for the same rule is written and waiting to go live.",
    advance: "next" },

  // 6 · Verify
  { id: "verify", stop: 6, route: "/verify/demo?rid=BRSA-26-7F3A0410", target: { text: "Verify", tag: "button" }, who: "A landlord or employer",
    title: "Anyone can check a standing",
    body: "Andre Wells is certified, and he shared his Registry ID with a landlord. The ID is already typed in.",
    tap: "Tap Verify.", advance: "click",
    doIt: [{ do: "click", target: { text: "Verify", tag: "button" } }] },
  { id: "verified", stop: 6, route: "/verify/demo?rid=BRSA-26-7F3A0410", target: { sel: "main" }, who: "A landlord or employer",
    title: "Standing only, never files",
    body: "The landlord sees Andre's standing and when it was checked. No names, documents or contact details.",
    advance: "next" },

  // 7 · Organization
  { id: "org", stop: 7, route: "/demo/org", target: { sel: "main h1" }, who: "The organization: Riverside",
    title: "Programs meet a standard too",
    body: "Riverside builds its own organization record: leadership, staff, policy and financial evidence. Fixed rules compute its rating, a person oversees it, and the rating lasts one year.",
    advance: "next" },

  // 8 · Funder
  { id: "funder", stop: 8, route: "/demo/funder", target: { text: "Readiness across the programs you fund" }, who: "A funder",
    title: "What a funder sees",
    body: "Counts across the programs they fund, at day 30, 90 and 180, including Vizionz Sankofa with sample numbers. How many people are at each step and how scores change. Never names or files.",
    advance: "next" },

  // 9 · Wrap
  { id: "who", stop: 9, route: "/demo/walkthrough", target: { sel: "#walk-who" },
    title: "Who sees what",
    body: "Each role sees only what it needs. The person owns the record and decides what's shared.",
    advance: "next" },
  { id: "real", stop: 9, route: "/demo/walkthrough", target: { sel: "#walk-real" },
    title: "What's real today, and what isn't built yet",
    body: "Everything you tapped is real code running on sample data. This list spells out what's live, what's still in draft, and what isn't built.",
    advance: "next" },
];
