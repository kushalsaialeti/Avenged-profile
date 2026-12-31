// This order matches the positions on the stage. Display text is editable,
// so only the stable mesh names can identify parts during the animation.
export const assemblyParts = [
  { mesh: "lamps", phase: "Ideas", part: "Headlights" },
  { mesh: "canopy", phase: "Research", part: "Windshield" },
  { mesh: "frame", phase: "Plan", part: "Chassis" },
  { mesh: "body", phase: "Design", part: "Bodywork" },
  { mesh: "engine", phase: "Develop", part: "Engine" },
  { mesh: "driveline", phase: "Systems", part: "Drivetrain" },
] as const;

export const introCopy = {
  "Opening frame": {
    introBrand: "",
    introTitle: "How I build",
    introAccent: "apps.",
  },
  "Phases and car parts": Object.fromEntries(
    assemblyParts.flatMap(({ mesh, phase, part }) => [
      ["phase_" + mesh, phase],
      ["part_" + mesh, part],
    ]),
  ),
  "Ignition and signature": {
    introCommand: "npm start",
    introStatus: "App running",
    introCredit: "Built by",
    introSignature: "",
  },
  "Playback controls": {
    introSkip: "Skip intro",
    introReplay: "Replay intro",
    introDescription:
      "{name} builds apps in six phases. Each phase is a car part. They assemble in his hands, the engine starts and the exhaust clears to reveal the portfolio.",
  },
};

export const introLimits: Record<string, number> = {
  introBrand: 24,
  introTitle: 24,
  introAccent: 14,
  introCommand: 24,
  introStatus: 24,
  introCredit: 25,
  introSignature: 36,
  introSkip: 16,
  introReplay: 24,
  introDescription: 340,
  ...Object.fromEntries(
    assemblyParts.flatMap(({ mesh }) => [
      ["phase_" + mesh, 16],
      ["part_" + mesh, 18],
    ]),
  ),
};
