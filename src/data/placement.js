// Placement question bank: one question per category per difficulty (1 basics, 2 working knowledge, 3 deeper).
// Row: { q, options[4], answer (index into options) }. Options are shuffled at display time.
export const QUESTIONS = {
  economics: {
    1: { q: "What does 'opportunity cost' mean?", options: ["The money you pay for something", "The value of the best alternative you give up", "The cost of making one extra unit", "A tax on missed deals"], answer: 1 },
    2: { q: "A central bank raises interest rates. What usually happens to borrowing and spending?", options: ["Both tend to rise", "Both tend to fall", "Nothing changes", "Only exports change"], answer: 1 },
    3: { q: "In a Nash equilibrium...", options: ["Everyone earns equal payoffs", "No player gains by changing strategy alone", "The market price is zero", "Players always cooperate"], answer: 1 },
  },
  geopolitics: {
    1: { q: "Which body has five permanent members with veto power?", options: ["World Trade Organization", "International Monetary Fund", "UN Security Council", "G20"], answer: 2 },
    2: { q: "What is a 'strategic chokepoint'?", options: ["A disputed border town", "A narrow passage that concentrates trade or energy flows", "A military alliance clause", "A trade tariff"], answer: 1 },
    3: { q: "The 'security dilemma' describes how...", options: ["Sanctions weaken the sender", "One state's defensive buildup makes others feel less safe", "Alliances always prevent war", "Trade makes war impossible"], answer: 1 },
  },
  history: {
    1: { q: "Mesopotamia lay between which two rivers?", options: ["Nile and Congo", "Tigris and Euphrates", "Indus and Ganges", "Yellow and Yangtze"], answer: 1 },
    2: { q: "In which year did Constantinople fall to the Ottomans?", options: ["1066", "1453", "1492", "1648"], answer: 1 },
    3: { q: "Bismarck's wars of 1864, 1866 and 1870-71 led to...", options: ["The Protestant Reformation", "German unification under Prussia", "The Meiji Restoration", "The fall of the Han dynasty"], answer: 1 },
  },
  language: {
    1: { q: "Syntax is the study of...", options: ["Speech sounds", "Word origins", "How words combine into sentences", "Handwriting"], answer: 2 },
    2: { q: "In pragmatics, 'implicature' is...", options: ["A grammar error", "Meaning implied beyond the literal words", "A type of rhyme", "A loanword"], answer: 1 },
    3: { q: "Compositionality says that...", options: ["Sentence meaning comes from its parts and how they combine", "All languages share one grammar", "Words never change meaning", "Poetry has no literal meaning"], answer: 0 },
  },
  science: {
    1: { q: "Which molecule carries genetic information in cells?", options: ["Glucose", "DNA", "Hemoglobin", "ATP"], answer: 1 },
    2: { q: "Natural selection acts mainly on...", options: ["Habits acquired in a lifetime", "Heritable variation between individuals", "An individual's wishes", "Chance alone"], answer: 1 },
    3: { q: "Heisenberg's uncertainty principle limits...", options: ["The speed of light", "How precisely position and momentum can both be known", "The temperature of a gas", "Nuclear decay rates"], answer: 1 },
  },
  earth: {
    1: { q: "Which is NOT one of the three main rock classes?", options: ["Igneous", "Sedimentary", "Metamorphic", "Tectonic"], answer: 3 },
    2: { q: "In undisturbed sedimentary layers, the oldest rock is usually...", options: ["At the top", "At the bottom", "In the middle", "Impossible to tell"], answer: 1 },
    3: { q: "Milankovitch cycles are linked to...", options: ["Earthquake timing", "Ice-age timing through orbital changes", "Ocean salinity", "Volcanic eruptions"], answer: 1 },
  },
};
