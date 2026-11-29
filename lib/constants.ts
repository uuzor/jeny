import type { Msg } from "./types";

export const INITIAL: Msg[] = [
  {
    id: "u1",
    role: "user",
    text: "Summarise the key decisions",
    attachments: [
      { name: "Research notes", meta: "Google Docs", color: "#34a853" },
      { name: "Design review sync", meta: "Mar 4, 2026", color: "#2d8cff" },
    ],
  },
  {
    id: "a1",
    role: "ai",
    title: "Rethinking the Onboarding Flow",
    time: "2:15",
    bodies: [
      "In the review, the team agreed the current onboarding asks for too much too early: five setup screens before anyone sees the product. The new direction is a guided first task that shows value within a minute, with preferences collected later and only when they matter. Ideas to reduce drop-off in the first session included a skippable tour, smart defaults, and a short checklist that celebrates progress.",
      "Engineering flagged that templates must load instantly, so the first release will ship three starter projects and measure completion before adding more. Design will prototype two versions of the welcome screen and test them with eight customers next week.",
    ],
    files: [
      { id: "f1", name: "Research notes", meta: "Google Docs", kind: "gdoc", color: "#34a853", url: "" },
      { id: "f2", name: "Design review sync", meta: "Mar 4, 2026", kind: "gsheet", color: "#2d8cff", url: "" },
    ],
  },
  { id: "u2", role: "user", text: "hii" },
  {
    id: "a2",
    role: "ai",
    title: "Quick take",
    time: "1:05",
    bodies: [
      "Here is what the review says about “hii”. The team wants the first minute to feel guided and useful, so anything that delays the first finished task is a candidate to cut or move later.",
      "The next review is planned once the welcome-screen test has results.",
    ],
  },
  { id: "u3", role: "user", text: "What causes early drop-off?" },
  {
    id: "a3",
    role: "ai",
    title: "Why people leave early",
    time: "4:02",
    bodies: [
      "Most people who leave do it on the third setup screen, where they are asked to invite teammates before they have seen anything worth sharing. The second spike is an empty workspace: with nothing on screen, the next step is unclear.",
      "Moving invites after the first finished task and opening on a starter project should remove both.",
    ],
  },
];

export const SUGGESTIONS = [
  "How do we test the new welcome screen?",
  "Which onboarding steps can we cut?",
  "What does a good first task look like?",
];
