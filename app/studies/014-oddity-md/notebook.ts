export const studyPath = "/studies/014-oddity-md";
export const casePath = "/designs/014-oddity-md";
export const referenceUrl = "https://www.human-md.ai/";
export const artPath = `${studyPath}/art`;

export const coverLines = [
  "a notebook for small experiments.",
  "for the ideas that keep interrupting.",
  "open it before the paint dries.",
] as const;

export const opening = [
  "The best thing in my notebook rarely survives a brief. It’s a diagram of a latch, a scrap of red foil, or a sentence someone said while looking for their keys.",
  "I started giving those things ten minutes at the worktable. A few became real projects. Most gave me a better question to bring back on Monday.",
] as const;

const firstIntroSentence = "The best thing in my notebook rarely survives a brief.";

export const introCuts = [
  firstIntroSentence,
  opening[0].slice(firstIntroSentence.length).trimStart(),
  opening[1],
] as const;

export const invitation = "Pick something you can touch, change, or show today. Put the result somewhere you can find it tomorrow.";

export const experiments = [
  {
    title: "Start with a hunch",
    body: [
      "Write down the part you suspect will work. Be specific. “The handle will feel like an invitation” gives you something to test with a lump of clay.",
      "Make just enough to find out. If the clay handle feels like a doorstop, you’ve saved an afternoon of drawing handles.",
    ],
    color: "#b9707e",
  },
  {
    title: "Pocket the accidents",
    body: [
      "Save the offcuts, crooked test prints, and pictures taken a second too late. Write where each one came from.",
      "When a draft feels predictable, take two scraps out of the drawer and see what they do together.",
    ],
    color: "#c79838",
  },
  {
    title: "Change one thing",
    body: [
      "Print the same poster twice. Move the date on one copy. Pin both to the wall and back up until you can see which one you notice first.",
      "Give each change a name. By Friday, “the one with the date at the bottom” is a lot easier to find than “final-six.”",
    ],
    color: "#9a84b3",
  },
  {
    title: "Watch the hands",
    body: [
      "Give someone the model and keep your own hands still. Notice where they turn it over, what they try to pull, and when they put it down.",
      "Write their first question verbatim. It’s usually more revealing than their answer to “Did you like it?”",
    ],
    color: "#718373",
  },
  {
    title: "Leave a little room",
    body: [
      "When a line wobbles or a seam slips, make another one next to it. See whether the accident suggests a pattern worth keeping.",
      "Decide what needs to hold steady. Leave one part of the next version open to what the material does on its own.",
    ],
    color: "#b85d3a",
  },
  {
    title: "Try a smaller version",
    body: [
      "Read the scene aloud with two chairs and a kitchen timer. Make one cardboard corner of the cabinet. Draw the whole homepage on a receipt.",
      "A small version will tell you which part deserves the next hour.",
    ],
    color: "#796e9c",
  },
  {
    title: "Show the wet paint",
    body: [
      "Invite one person to look while the pieces can still move. Tell them which part you’re deciding and hand them the spare scraps.",
      "Ask them to show you what they’d move. Keep the marks they make, along with your own.",
    ],
    color: "#34458f",
  },
  {
    title: "Follow the good detour",
    body: [
      "Set aside a short stretch when the plan can change. If the boring test produces an interesting shadow, see what it takes to make the shadow on purpose.",
      "Give the detour its own page. You can return to the original question with the new piece intact.",
    ],
    color: "#487664",
  },
  {
    title: "Keep the awkward one",
    body: [
      "Line up the attempts before you pick a favorite. Give the odd one a minute and say out loud which detail keeps pulling you back.",
      "That detail may work better somewhere else. Label it with enough context to steal it from yourself later.",
    ],
    color: "#bf7488",
  },
  {
    title: "Leave a way back",
    body: [
      "Before you clear the table, take a picture. Write what you tried, what surprised you, and the next thing you’d change.",
      "Leave one tool where you can see it. A good note should make it easy to put your hands back on the work.",
    ],
    color: "#d0a644",
  },
] as const;

export const chapterCuts = [
  { insert: "“The handle", origin: "76% 53%", scale: 1.24, x: "-2%", y: "-1%", accent: "#ffbb9d", time: ".68s", turn: ".15deg", saturation: 1.10 },
  { insert: "Write where", origin: "80% 45%", scale: 1.32, x: "-3%", y: "1%", accent: "#fff0ac", time: ".39s", turn: "-.35deg", saturation: 1.20 },
  { insert: "Pin both", origin: "58% 55%", scale: 1.27, x: "1.5%", y: "-1%", accent: "#efc6f3", time: ".22s", turn: "0deg", saturation: 1.02 },
  { insert: "Notice where", origin: "80% 67%", scale: 1.20, x: "-2.5%", y: "-2%", accent: "#f5cb9e", time: ".94s", turn: ".55deg", saturation: .94 },
  { insert: "See whether", origin: "62% 56%", scale: 1.19, x: "0%", y: "2%", accent: "#ffcf9f", time: ".81s", turn: "1deg", saturation: 1.14 },
  { insert: "Draw the whole", origin: "70% 30%", scale: 1.22, x: "2%", y: "1.5%", accent: "#f7dea4", time: ".47s", turn: "-1.1deg", saturation: .95 },
  { insert: "Tell them", origin: "91% 61%", scale: 1.32, x: "-1%", y: "-1%", accent: "#fcb1c6", time: ".29s", turn: "-.4deg", saturation: 1.23 },
  { insert: "If the boring", origin: "65% 56%", scale: 1.15, x: "3.5%", y: "1%", accent: "#ffe69e", time: "1.16s", turn: ".65deg", saturation: 1.16 },
  { insert: "Give the odd", origin: "78% 34%", scale: 1.18, x: "0%", y: "-2%", accent: "#ffbaac", time: ".71s", turn: "-.5deg", saturation: 1.12 },
  { insert: "Write what", origin: "86% 49%", scale: 1.25, x: "-4%", y: "0%", accent: "#ffdb92", time: ".91s", turn: "0deg", saturation: 1.05 },
] as const;

export const notes = [
  { title: "Put away", items: ["The second hour of naming the folder", "The third color before the first test", "The draft only I have seen"] },
  { title: "Keep nearby", items: ["Something I can cut apart", "The question someone actually asked", "A photograph of where I stopped"] },
] as const;

export const closing = "If an experiment goes nowhere, write down what happened. You’ll be glad you did when the same idea comes knocking in a different coat.";

export const scenes = [
  { id: "cover", title: "Opening", mark: "O", art: "hero.webp", color: "#293dab" },
  { id: "the-notebook", title: "This notebook", mark: "?", art: "intro", color: "#293dab" },
  { id: "small-experiments", title: "Small experiments", mark: "X", art: "act", color: "#e9a59f" },
  ...experiments.map((experiment, index) => ({
    id: `experiment-${String(index + 1).padStart(2, "0")}`,
    title: experiment.title,
    mark: String(index + 1),
    art: `scene-${String(index + 1).padStart(2, "0")}.webp`,
    color: experiment.color,
  })),
  { id: "worktable-notes", title: "Worktable notes", mark: "±", art: "scene-11.webp", color: "#b96e4c" },
  { id: "close-the-notebook", title: "Lights out", mark: "✳", art: "scene-12.webp", color: "#161f3c" },
];

export const markdown = [
  "# ODDITY.md",
  ...coverLines.map((line) => `> ${line}`),
  "## This notebook",
  ...opening,
  "## Small experiments",
  invitation,
  ...experiments.flatMap(({ title, body }, index) => [`### ${index + 1}. ${title}`, ...body]),
  "## Worktable notes",
  ...notes.flatMap(({ title, items }) => [`### ${title}`, items.map((item) => `- ${item}`).join("\n")]),
  "## Lights out",
  closing,
  `[100 AI Designs case study](https://100ai.design${casePath})`,
  `Visual experience inspired by [HUMAN.md by Briana (Mazzio) May](${referenceUrl}).`,
].join("\n\n") + "\n";
