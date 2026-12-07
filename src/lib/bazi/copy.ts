import type { Element } from "./constants";

export type DayMasterCopy = {
  title: string;
  essence: string;
  psyche: string;
  body: string;
  career: string;
  bonds: string;
  gift: string;
  shadow: string;
};

export const DAY_MASTER: Record<string, DayMasterCopy> = {
  jia: {
    title: "Jia · Yang Wood",
    essence: "A trunk. You grow in one direction and expect the forest to make room. Pioneer, not vine.",
    psyche: "Vision, benevolence, a pioneer’s nerve. You decide first and explain later. Rage is the overflow of trapped growth.",
    body: "Liver and gallbladder. Tendons, eyes, the sides of the body. Anger rises as heat in the head when the path is blocked.",
    career: "Founding, directing, architecture of systems, anything that must be started rather than maintained.",
    bonds: "You love by protecting and providing a canopy. Partners may feel shaded. Let them see sky.",
    gift: "Straight courage. People borrow your spine.",
    shadow: "Tyranny of the plan. You mistake resistance for insult.",
  },
  yi: {
    title: "Yi · Yin Wood",
    essence: "A vine. You reach by winding, not by breaking. Flowers, diplomacy, the long way around the wall.",
    psyche: "Flexible, aesthetic, socially intelligent. You read rooms. Indecision is the cost of seeing too many paths.",
    body: "Liver yin, fascia, nails, vision. Tightness from holding poses you did not choose.",
    career: "Design, counselling, diplomacy, horticulture of ideas — growth that looks effortless and is not.",
    bonds: "You attach by adapting. The risk is disappearing into the stronger trunk beside you.",
    gift: "You make harsh climates livable.",
    shadow: "Passive drift. Fear of the clean cut.",
  },
  bing: {
    title: "Bing · Yang Fire",
    essence: "The sun. You illuminate whatever you face. Heat is not optional; it is the job.",
    psyche: "Enthusiasm, ethics, public warmth. You need an audience the way a star needs sky. Collapse looks like ash — apathy after over-burn.",
    body: "Heart and small intestine. Circulation, sleep, the eyes in glare. Excess becomes mania, hypertension, insomnia.",
    career: "Performance, media, teaching, leadership that works by radiance rather than fear.",
    bonds: "Generous, spectacular, hungry for admiration. Love is a stage unless you learn night.",
    gift: "You make other people braver just by standing there.",
    shadow: "Burnout. You give heat until there is none left for the house.",
  },
  ding: {
    title: "Ding · Yin Fire",
    essence: "A lamp. Small, precise, capable of staying lit in a closed room. Insight rather than blaze.",
    psyche: "Discriminating mind, inner ethics, a need to understand. Anxiety is the lamp flickering in draft.",
    body: "Heart yin, blood, the quiet pulse. Night sweats, overthinking, eyes tired from inner light.",
    career: "Research, editing, medicine, any craft that requires a steady flame and a closed door.",
    bonds: "Intimacy is a wick: too much wind and you go out; too little air and you soot.",
    gift: "You see the thing inside the thing.",
    shadow: "Withdrawal into a private fire no one else can warm themselves by.",
  },
  wu: {
    title: "Wu · Yang Earth",
    essence: "A mountain. You are the still point. People lean. You do not move because moving would drop them.",
    psyche: "Duty, reliability, a long memory for what was promised. Stubbornness is the mountain refusing weather.",
    body: "Spleen and stomach as structure — digestion of food and of events. Damp accumulation, heaviness, slow repair.",
    career: "Institutions, land, construction, banking, public administration. You hold what others build on.",
    bonds: "The reliable pillar. Emotional weather may never be discussed. Partners starve for motion.",
    gift: "You are a place, not a mood.",
    shadow: "Inertness. Control dressed as care.",
  },
  ji: {
    title: "Ji · Yin Earth",
    essence: "The field. You grow other people’s lives in your soil. Nurture is the talent and the trap.",
    psyche: "Empathy, practicality, worry as a form of love. Suspicion grows when the field is overworked.",
    body: "Spleen yin, damp, flesh. Appetite, overthinking after meals, a body that keeps what it should send on.",
    career: "Care, agriculture of projects, logistics, hospitality, anything that feeds a group.",
    bonds: "You mother. Adult partners may feel parented. Learn to be a field that also has a fence.",
    gift: "Things become possible around you.",
    shadow: "Anxious tending. You confuse worry with work.",
  },
  geng: {
    title: "Geng · Yang Metal",
    essence: "The ore, the blade. You exist to cut what is rotten and keep what is true. Justice is not a hobby.",
    psyche: "Discipline, righteousness, a dry humour. Coldness is the metal refusing to be melted for comfort.",
    body: "Lungs and large intestine. Skin, letting go. Dry cough, rigidity, grief stored in the chest.",
    career: "Law, surgery, military craft, audit, engineering — any work where a wrong cut costs lives or money.",
    bonds: "High standard, low temperature. Love is loyalty, not speech. Partners freeze before they understand they are chosen.",
    gift: "You can end what should end.",
    shadow: "Mercy forgotten. The blade that cannot go back in the sheath.",
  },
  xin: {
    title: "Xin · Yin Metal",
    essence: "The jewel. Precision, taste, the small perfect thing. You would rather be rare than loud.",
    psyche: "Scruple, refinement, a harsh inner critic. Indecision comes from refusing a flawed choice.",
    body: "Lung yin, skin, the fine nerves. Dryness, eczema, grief that has nowhere to evaporate.",
    career: "Jewellery of any kind: code, jewellery, finance, design, the crafts of exactness.",
    bonds: "You offer quality. You struggle to offer mess. Intimacy requires a fingerprint on the gem.",
    gift: "You raise the standard of the room without raising your voice.",
    shadow: "Brittle pride. You break rather than dull.",
  },
  ren: {
    title: "Ren · Yang Water",
    essence: "The flood, the ocean. You contain more than you show. Wisdom here is pressure under a calm surface.",
    psyche: "Strategy, diplomacy, deep time. Paranoia is the ocean imagining every shore as a net.",
    body: "Kidneys and bladder, the bones, the will. Cold in the low back, low drive, fear sitting in the water.",
    career: "Intelligence, research, philosophy, systems that move in the dark: data, sea, night work.",
    bonds: "Mystery as courtship. Partners rarely get the map. Let someone actually land.",
    gift: "You think around corners other people have not named.",
    shadow: "Isolation dressed as depth. Manipulation dressed as tact.",
  },
  gui: {
    title: "Gui · Yin Water",
    essence: "Dew, mist, the hidden spring. You arrive as weather, not as a monument. Intuition is the native tongue.",
    psyche: "Soft intelligence, art, a porous self. Naivety and seer-hood live in the same mist.",
    body: "Kidney yin, fluids, the reproductive tide. Damp, swell, scattered focus when the mist has no sun.",
    career: "Art, therapy, biology, protection of living systems. Work that happens in between names.",
    bonds: "Loyal, yielding, at risk of becoming the other person’s climate. Keep a cup that is only yours.",
    gift: "You find water where the map shows stone.",
    shadow: "No edges. You leak into every room.",
  },
};

export type ComboCopy = {
  title: string;
  psychology: string;
  body: string;
  path: string;
  advice: string;
};

export const COMBO_MATRIX: Record<string, ComboCopy> = {
  "wood+fire": {
    title: "Wood feeds Fire",
    psychology:
      "Cognitive speed, charisma, a public gift. Vision catches; people gather to the light. Impatience and a hunger to be seen are the tax.",
    body: "Liver fire rising: migraine, red eyes, high blood, a heart that will not stand down at night.",
    path: "Media, teaching, design, the stage. Early rise, midlife ash if Water never arrives to cool the system.",
    advice: "Put Water in the calendar: night, study, the sea, people who do not clap.",
  },
  "fire+earth": {
    title: "Fire makes Earth",
    psychology:
      "Loyalty, method, a long duty. You keep the hearth. Dogma is the cooled lava — once molten, now a wall.",
    body: "Dry Earth from Fire: stomach heat, constipation, poor absorption, a body short of fluids.",
    path: "Administration, land, law, banks. Wealth by holding. In love, a reliable harbour that can forget to speak.",
    advice: "Moisture and play. Without them the hearth becomes an office.",
  },
  "earth+metal": {
    title: "Earth bears Metal",
    psychology:
      "Work ethic, precision, a fair mind. Distance is the style. You judge because you can see the flaw in the ore.",
    body: "Damp and phlegm: lungs, nose, skin, a bowel that will not finish the job.",
    path: "Audit, engineering, surgery, mines, the law of things. Capital grows in rows. Intimacy needs a language you were not taught.",
    advice: "Name affection out loud. Metal without speech is just weather.",
  },
  "metal+water": {
    title: "Metal condenses Water",
    psychology:
      "A cold, exact mind. Strategy, observation, the long game. Cynicism is Metal’s gift overused; isolation is Water’s.",
    body: "Yang deficit, inner cold: low back, cold limbs, low tide of drive, a winter that stays.",
    path: "Research, intelligence, data, philosophy. Money handled like a proof. Partners meet the mystery and not the person.",
    advice: "Fire is not optional. Warmth is a technical requirement, not a mood.",
  },
  "water+wood": {
    title: "Water feeds Wood",
    psychology:
      "Human, elastic, regenerative. Art lives here. So does the habit of becoming whoever the room needs.",
    body: "Damp in the liver channel: swell, slow veins, tired joints — worse if Fire is missing to move the waters.",
    path: "Care, letters, biology, the living world. Loyal partners. The danger is the role of the permanent helper.",
    advice: "Keep a private north. Water that only feeds others becomes a marsh.",
  },
  "woodvsearth": {
    title: "Wood breaks Earth",
    psychology:
      "The argument between roots and walls. Expansion versus safety. Control as a way to feel the ground.",
    body: "Liver invading spleen: gut weather, ulcers, reflux, appetite that follows mood.",
    path: "High-risk building, land, restless capital. Love as a contest over resources and who gets to move.",
    advice: "Fire is the bridge: let Wood become warmth instead of a plough.",
  },
  "firevsmetal": {
    title: "Fire melts Metal",
    psychology:
      "Passion as reform. You cannot leave a crooked thing unbent. The cut, when it comes, is sudden.",
    body: "Fire damaging lung yin: dry cough, skin, blood pressure, a head that goes in the heat of argument.",
    path: "Crisis work, politics, the press, the army of institutions. Money as drama. Love as weather.",
    advice: "Earth between you: a shared table, a third task, something that is not the fight.",
  },
  "earthvswater": {
    title: "Earth dams Water",
    psychology:
      "A dam in the mind. Fixed ideas against a tide of want. Status-fear, the ritual of control.",
    body: "Fluids stall: stone, bladder, lymph, sugar that will not leave the blood.",
    path: "Slow climb through hard buildings. Capital guarded. A partner held too tightly starts to look for a leak.",
    advice: "Metal as sluice: rules that let Water move, not walls that pretend it isn’t there.",
  },
  "metalvswood": {
    title: "Metal cuts Wood",
    psychology:
      "The useful wound. Ideal meets the knife. Guilt and identity-crisis when the cut was too deep, or not deep enough.",
    body: "Metal injuring liver wood: tendons, nerves, ticks, the vision that narrows under strain.",
    path: "The court, the theatre of surgery, strategy, endings. Money allocated without sentiment. Love that feels like a verdict.",
    advice: "If Wood is in season and strong, the blade is a craft. If Wood is a sapling, put the knife down.",
  },
  "watervsfire": {
    title: "Water kills Fire",
    psychology:
      "The long amplitude: vision then freeze. Mind versus heart. Intuition so sharp it looks like omen.",
    body: "Heart and kidney off speaking terms: night heat, panic, a pulse that runs, a body that cannot find its thermostat.",
    path: "Drama, psyche, philosophy, the professions of the threshold. Money by impulse. Love as weather system.",
    advice: "Wood is the arbiter: a practice, a child, a work that turns steam back into a tree.",
  },
  "wood+wood": {
    title: "Wood beside Wood",
    psychology: "Two growths in one plot. Alliance or a race for the light.",
    body: "Wind and tension shared. The liver does not rest in a house of two trunks.",
    path: "Partnerships of founding. Split the canopy or you strangle at the crown.",
    advice: "Different directions. Same forest, not the same tree.",
  },
  "fire+fire": {
    title: "Fire beside Fire",
    psychology: "A room too bright. Joy that cannot sleep. Competition for the same applause.",
    body: "Double heat. The heart has no night shift.",
    path: "Spectacular short campaigns. Need Water or you both ash out.",
    advice: "Take turns being the sun.",
  },
  "earth+earth": {
    title: "Earth beside Earth",
    psychology: "A double mountain. Safety, then stillness, then a life that will not start.",
    body: "Damp stacked on damp. Digestion as climate.",
    path: "Fortresses, family firms, land. Motion must be imported.",
    advice: "Let Wood in — a project that cracks the ground on purpose.",
  },
  "metal+metal": {
    title: "Metal beside Metal",
    psychology: "Two standards, no cushion. Respect is easy; softness is a foreign language.",
    body: "Dryness, grief, lungs that never quite fill.",
    path: "Elite craft, harsh excellence. Someone has to be the cloth that holds the blades.",
    advice: "Water between you — conversation, night, the thing that is not a verdict.",
  },
  "water+water": {
    title: "Water beside Water",
    psychology: "Depth that can drown. Secrets, tides, a house with too many undercurrents.",
    body: "Cold, swell, will that seeps instead of standing.",
    path: "Research duos, night work, the arts of the unseen. Need Fire or you never come to shore.",
    advice: "A hearth. One shared noon.",
  },
  default: {
    title: "Two currents",
    psychology: "Two Day Masters in one weather system. The work is to name the current, not to win it.",
    body: "Watch the organs of the stronger element — they will speak first.",
    path: "Use the useful god of each chart as the shared climate of the house.",
    advice: "Where they clash, put the bridging element on the table: a practice, a place, a third person who is not a referee.",
  },
};

export const ELEMENT_PSYCHE: Record<
  Element,
  { excess: string; deficit: string; organ: string }
> = {
  wood: {
    organ: "Liver / Gallbladder",
    excess: "Rage, haste, the need to force a path.",
    deficit: "Passivity, fear of change, a life that will not start.",
  },
  fire: {
    organ: "Heart / Small intestine",
    excess: "Hysteria of joy, spendthrift heat, no night.",
    deficit: "Anxiety, apathy, a cold stage.",
  },
  earth: {
    organ: "Spleen / Stomach",
    excess: "Obstinacy, rumination, the body as warehouse.",
    deficit: "Worry, suspicion, a self that will not sit.",
  },
  metal: {
    organ: "Lungs / Large intestine",
    excess: "Cold verdicts, no mercy, a chest that will not open.",
    deficit: "No edge, chronic maybe, grief that has no form.",
  },
  water: {
    organ: "Kidneys / Bladder",
    excess: "Fear, the long manipulation, a tide that will not recede.",
    deficit: "Shallowness, scattered will, no root in winter.",
  },
};

export const PILLAR_MEANING = {
  year: "Ancestry, the face you show the era, the weather of childhood.",
  month: "Parents, vocation, the climate that trained you, the career ground.",
  day: "The self and the marriage house. Day stem is consciousness; day branch is the partner palace.",
  hour: "Children, craft, the hidden motive, the late decades.",
} as const;
