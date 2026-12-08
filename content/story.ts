/**
 * The storyboard presentation (/story): the story of the project, separate from the pitch deck.
 * Four chapters, then a QR code for feedback.
 *
 * `todo` text is a space for Olivia's own words. It shows on the slide as a dashed
 * "Olivia to add" box until it's replaced with real text, so nothing personal is made up.
 */

import { CHARITY } from "./fair";
import { insights, next } from "./pitch";

export type Text = { text: string } | { todo: string };

export const storyTitle = {
  eyebrow: "A Catalyst Scholars Project by Olivia Shekou",
  title: "The story of",
  highlight: "Outbid.",
  sub: "Why I started it, how it came together, what worked, what didn't, and what I learned.",
};

/** Chapter 1: why St. Jude and my background. */
export const chapter1 = {
  eyebrow: "Chapter 1",
  title: "Why",
  highlight: "St. Jude.",
  stJude: CHARITY.about,
  myReason: { text: "I became involved because cancer is something a family member of mine struggles with. I want to help my school and community build a relationship with St. Jude, which treats kids for free." } as Text,
  background: [
    { todo: "A sentence or two about you: your school, your grade, what you're into." } as Text,
    {
      text: "I'd already built a product called Netty Miracles on the Every.org platform, so I knew how to send donations straight to a charity.",
    } as Text,
    { todo: "Any other experience that led here (fundraisers you've been part of, why you care about giving)." } as Text,
  ],
};

/** Chapter 2: the process, and how it began. */
export const chapter2 = {
  eyebrow: "Chapter 2",
  title: "How it",
  highlight: "began.",
  spark:
    "Teenagers want to do fundraising, but getting started is hard. It takes a good idea, and it means handling money. I wanted to make it easy: no handling money, any of millions of charities, and the whole community involved, from school to the local businesses around it.",
  sparkMoment: { todo: "The moment you had the idea (when, where, what made you think of a silent auction)." } as Text,
  timeline: [
    { when: "The idea", what: "A silent auction run by students, where winners pay the charity directly through Every.org." },
    { when: "The plan", what: "A full build plan and 14 screen designs: students, businesses, bidders and organizers." },
    { when: "Mid-November", what: "A clickable prototype on the web: every screen working on a phone, with demo data." },
    { when: "Late November", what: "Testing with my family and 2 local businesses. Their feedback changed five screens." },
    { when: "December", what: `St. Jude became the cause, and I built this fair app to hear from students and teachers.` },
  ],
};

/** Chapter 3: what I did, what worked, what didn't, what I learned. */
export const chapter3 = {
  eyebrow: "Chapter 3",
  title: "What worked, and what",
  highlight: "didn't.",
  worked: [
    "Building something people could actually try. A working prototype got much better feedback than a description.",
    "Testing with real people. My cousin, brother, mom, dad and 2 local businesses changed five screens.",
    `Asking local businesses. ${next.already}`,
    "Partnering on the money. Winners pay the charity directly through Every.org, so nobody at school handles it.",
  ],
  didnt: [
    "My first web version was long pages that didn't feel like an app. I rebuilt it to look and scroll like a phone.",
    "I assumed people would bid for the items. They bid for the kids, so every item now shows the student behind it.",
    "I assumed a QR code was enough. Walking into a store to ask is intimidating, so students now get a cheat sheet and go in pairs.",
    "I assumed businesses would just get it. They need reasons, so the page they land on explains what they get.",
  ],
  personal: { todo: "Optional: a moment that was hard or surprising for you, in your own words." } as Text,
};

export const learnedTitle = { eyebrow: "Chapter 3, continued", title: "What I", highlight: "learned." };
export const learned = insights;

/** Chapter 4: scan to give feedback. */
export const chapter4 = {
  eyebrow: "Chapter 4",
  title: "Now tell me what you",
  highlight: "think.",
  body: `Scan the code to try Outbid, vote on the businesses we should ask, bid on a practice item, and give me your feedback. Everything we raise goes to ${CHARITY.name}.`,
  steps: ["Add your name (a nickname is fine)", "Vote: who should we ask?", "Try a practice bid. No real money", "Tell me what you think"],
};

export const STORY_SLIDES = [
  { id: "title", title: "The story of Outbid" },
  { id: "why", title: "Why St. Jude" },
  { id: "began", title: "How it began" },
  { id: "worked", title: "What worked, what didn't" },
  { id: "learned", title: "What I learned" },
  { id: "feedback", title: "Give feedback" },
] as const;
