export type Flashcard = { id: string; front: string; back: string; topic: string; tag?: string };
export type Question = { id: string; question: string; options: string[]; answerIndex: number; explanation: string; topic: string };

// Original starter questions, written for general revision rather than copied from an exam board.
export const FLASHCARDS: Record<string, Flashcard[]> = {
  mathematics: [
    { id: 'm1', topic: 'Algebra', front: 'Solve 3x − 7 = 11.', back: 'Add 7 to both sides: 3x = 18. Divide by 3: x = 6.', tag: 'Worked example' },
    { id: 'm2', topic: 'Graphs', front: 'How do you find the gradient between two points?', back: 'Gradient = change in y ÷ change in x = (y₂ − y₁) ÷ (x₂ − x₁). Keep the order consistent.', tag: 'Key idea' },
    { id: 'm3', topic: 'Ratio', front: 'Share £42 in the ratio 2:5.', back: 'There are 7 parts. One part is £6, so the shares are £12 and £30.', tag: 'Worked example' },
    { id: 'm4', topic: 'Probability', front: 'What is the complement of an event?', back: 'The event “not A”. For a single event, P(not A) = 1 − P(A).', tag: 'Definition' },
    { id: 'm5', topic: 'Geometry', front: 'What is the sum of the interior angles of an n-sided polygon?', back: '(n − 2) × 180°.', tag: 'Formula' },
    { id: 'm6', topic: 'Algebra', front: 'What does factorising an expression do?', back: 'It rewrites a sum or difference as a product, for example x² + 5x = x(x + 5).', tag: 'Definition' },
  ],
  biology: [
    { id: 'b1', topic: 'Cell biology', front: 'What is the role of the nucleus?', back: 'It contains genetic material (DNA) and helps control the cell’s activities.', tag: 'Cell structure' },
    { id: 'b2', topic: 'Cell biology', front: 'What is osmosis?', back: 'The net movement of water molecules through a partially permeable membrane from a more dilute solution to a more concentrated solution.', tag: 'Definition' },
    { id: 'b3', topic: 'Bioenergetics', front: 'Write the word equation for aerobic respiration.', back: 'Glucose + oxygen → carbon dioxide + water (releasing energy).', tag: 'Equation' },
    { id: 'b4', topic: 'Bioenergetics', front: 'Where does photosynthesis take place in a plant cell?', back: 'In chloroplasts, which contain chlorophyll to absorb light.', tag: 'Cell structure' },
    { id: 'b5', topic: 'Ecology', front: 'What is a producer in a food chain?', back: 'An organism that makes its own organic food, usually using light energy by photosynthesis.', tag: 'Definition' },
    { id: 'b6', topic: 'Infection & response', front: 'What do antibodies do?', back: 'They bind to specific antigens; this can help neutralise pathogens or mark them for destruction.', tag: 'Immune response' },
  ],
  chemistry: [
    { id: 'c1', topic: 'Atomic structure', front: 'Where are protons, neutrons and electrons found?', back: 'Protons and neutrons are in the nucleus; electrons occupy shells/energy levels around it.', tag: 'Model' },
    { id: 'c2', topic: 'Atomic structure', front: 'What is the relative charge of a proton, neutron and electron?', back: 'Proton +1, neutron 0, electron −1.', tag: 'Recall' },
    { id: 'c3', topic: 'Bonding', front: 'What happens in ionic bonding?', back: 'Electrons transfer from one atom to another, forming oppositely charged ions that attract.', tag: 'Definition' },
    { id: 'c4', topic: 'Bonding', front: 'What is a covalent bond?', back: 'A shared pair of electrons between atoms.', tag: 'Definition' },
    { id: 'c5', topic: 'Quantitative chemistry', front: 'How do you calculate relative formula mass (Mᵣ)?', back: 'Add the relative atomic masses (Aᵣ) of all atoms in the formula, accounting for each subscript.', tag: 'Method' },
    { id: 'c6', topic: 'Rates', front: 'Name two ways to increase the rate of a reaction.', back: 'Increase temperature or concentration (or pressure for gases), increase surface area, or add a suitable catalyst.', tag: 'Application' },
  ],
  physics: [
    { id: 'p1', topic: 'Forces', front: 'What is the difference between mass and weight?', back: 'Mass is the amount of matter, measured in kg. Weight is a gravitational force, W = mg, measured in N.', tag: 'Definition' },
    { id: 'p2', topic: 'Energy', front: 'Write the equation for gravitational potential energy change near Earth’s surface.', back: 'ΔEₚ = m g Δh.', tag: 'Equation' },
    { id: 'p3', topic: 'Electricity', front: 'What does electric current measure?', back: 'The rate of flow of charge: I = Q ÷ t.', tag: 'Equation' },
    { id: 'p4', topic: 'Waves', front: 'What is the wave speed equation?', back: 'Wave speed = frequency × wavelength (v = fλ).', tag: 'Equation' },
    { id: 'p5', topic: 'Forces', front: 'What is resultant force?', back: 'The vector sum of all forces acting on an object; it determines acceleration.', tag: 'Definition' },
    { id: 'p6', topic: 'Particle model', front: 'What happens to particle motion when a substance is heated?', back: 'Its particles gain internal energy; average kinetic energy usually increases, though energy may change state instead of temperature during a change of state.', tag: 'Model' },
  ],
  'english-language': [
    { id: 'e1', topic: 'Analysis', front: 'What makes a quotation useful evidence?', back: 'It is short, precise, relevant to the question, and gives you a specific word or method to analyse.', tag: 'Exam craft' },
    { id: 'e2', topic: 'Analysis', front: 'A reliable paragraph pattern for analysing language?', back: 'Make a point, embed a short quotation, analyse a specific method/word, explain its effect, and link to the task. Adapt the structure; do not force a formula.', tag: 'Structure' },
    { id: 'e3', topic: 'Writing', front: 'What should you check when proofreading a paragraph?', back: 'Meaning and paragraph order first, then sentence boundaries, tense, punctuation and spelling.', tag: 'Checklist' },
    { id: 'e4', topic: 'Writing', front: 'What is the effect of varying sentence lengths?', back: 'It can alter pace and emphasis, but the choice should serve the purpose and audience.', tag: 'Writer’s craft' },
  ],
  'computer-science': [
    { id: 'cs1', topic: 'Algorithms', front: 'What is an algorithm?', back: 'A finite, ordered set of unambiguous steps for solving a problem or completing a task.', tag: 'Definition' },
    { id: 'cs2', topic: 'Algorithms', front: 'What are the three basic programming control structures?', back: 'Sequence, selection and iteration.', tag: 'Recall' },
    { id: 'cs3', topic: 'Data representation', front: 'How many bits are in one byte?', back: 'Eight bits.', tag: 'Recall' },
    { id: 'cs4', topic: 'Networks', front: 'What is the purpose of DNS?', back: 'It translates a domain name into an IP address so a device can locate a network service.', tag: 'Networking' },
    { id: 'cs5', topic: 'Programming', front: 'What is a variable?', back: 'A named storage location whose value can be used and, in many languages, changed by a program.', tag: 'Definition' },
  ],
  geography: [
    { id: 'g1', topic: 'Fieldwork', front: 'What is a hypothesis in geographical fieldwork?', back: 'A testable statement predicting a relationship or pattern that can be investigated with collected data.', tag: 'Method' },
    { id: 'g2', topic: 'Fieldwork', front: 'Why use a sampling method?', back: 'To collect manageable data intended to represent a larger place, population or process; the method introduces limits to evaluate.', tag: 'Method' },
    { id: 'g3', topic: 'Physical geography', front: 'What does river discharge measure?', back: 'The volume of water passing a cross-section per unit time, often in m³/s.', tag: 'Definition' },
  ],
  history: [
    { id: 'h1', topic: 'Source skills', front: 'How do you assess the usefulness of a historical source?', back: 'Relate its content and provenance to the question, corroborate with other evidence, and explain what it cannot tell you.', tag: 'Exam craft' },
    { id: 'h2', topic: 'Causation', front: 'What is the difference between a trigger and a long-term cause?', back: 'A trigger is an immediate event; a long-term cause is an underlying condition that helps explain why events became possible.', tag: 'Concept' },
    { id: 'h3', topic: 'Interpretations', front: 'How should you compare two historical interpretations?', back: 'Identify their different claims, support each with relevant evidence, and explain how context or evidence may account for the difference.', tag: 'Exam craft' },
  ],
  business: [
    { id: 'bu1', topic: 'Finance', front: 'How do you calculate revenue?', back: 'Revenue = selling price per unit × quantity sold.', tag: 'Equation' },
    { id: 'bu2', topic: 'Finance', front: 'What is break-even output?', back: 'The output level where total revenue equals total costs; profit is zero at that point.', tag: 'Definition' },
    { id: 'bu3', topic: 'Marketing', front: 'What is market segmentation?', back: 'Dividing a market into groups with shared characteristics so a business can target its offer more effectively.', tag: 'Definition' },
  ],
  psychology: [
    { id: 'ps1', topic: 'Research methods', front: 'What is the difference between reliability and validity?', back: 'Reliability concerns consistency of a measure; validity concerns whether it measures what it is intended to measure.', tag: 'Method' },
    { id: 'ps2', topic: 'Research methods', front: 'What is an operationalised variable?', back: 'A variable defined precisely enough that it can be measured or manipulated in a study.', tag: 'Method' },
  ],
};

export const QUIZZES: Record<string, Question[]> = {
  mathematics: [
    { id: 'qm1', topic: 'Algebra', question: 'Solve 4x + 3 = 23.', options: ['4', '5', '6', '8'], answerIndex: 1, explanation: 'Subtract 3 to get 4x = 20, then divide by 4.', },
    { id: 'qm2', topic: 'Ratio', question: 'A quantity of 30 is shared in the ratio 2:3. What is the larger share?', options: ['12', '15', '18', '20'], answerIndex: 2, explanation: 'There are 5 parts; each part is 6, so the larger share is 3 × 6 = 18.' },
    { id: 'qm3', topic: 'Probability', question: 'A fair six-sided die is rolled. What is P(rolling an even number)?', options: ['1/6', '1/3', '1/2', '2/3'], answerIndex: 2, explanation: 'There are three even outcomes (2, 4, 6) out of six equally likely outcomes.' },
  ],
  biology: [
    { id: 'qb1', topic: 'Cell biology', question: 'Which structure contains most of a eukaryotic cell’s genetic material?', options: ['Cell membrane', 'Nucleus', 'Ribosome', 'Vacuole'], answerIndex: 1, explanation: 'The nucleus contains the chromosomes, which are made of DNA.' },
    { id: 'qb2', topic: 'Bioenergetics', question: 'Which pair are the main reactants in aerobic respiration?', options: ['Glucose and oxygen', 'Carbon dioxide and water', 'Glucose and nitrogen', 'Oxygen and water'], answerIndex: 0, explanation: 'Aerobic respiration uses glucose and oxygen to release energy, producing carbon dioxide and water.' },
    { id: 'qb3', topic: 'Cell biology', question: 'In osmosis, water moves through a partially permeable membrane from…', options: ['more concentrated to more dilute solution', 'higher water concentration to lower water concentration', 'lower water concentration to higher water concentration only by active transport', 'a region with no solute to a region with no water'], answerIndex: 1, explanation: 'Water moves down its concentration gradient through a partially permeable membrane; equivalent descriptions depend on how solution concentration is expressed.' },
  ],
  chemistry: [
    { id: 'qc1', topic: 'Atomic structure', question: 'Which subatomic particle has a relative charge of −1?', options: ['Proton', 'Neutron', 'Electron', 'Nucleus'], answerIndex: 2, explanation: 'An electron has relative charge −1.' },
    { id: 'qc2', topic: 'Bonding', question: 'Ionic bonding is the electrostatic attraction between…', options: ['shared electron pairs', 'oppositely charged ions', 'two nuclei only', 'temporary dipoles only'], answerIndex: 1, explanation: 'Ionic bonding is the attraction between oppositely charged ions formed following electron transfer.' },
  ],
  physics: [
    { id: 'qp1', topic: 'Waves', question: 'A wave has frequency 5 Hz and wavelength 2 m. What is its speed?', options: ['2.5 m/s', '7 m/s', '10 m/s', '25 m/s'], answerIndex: 2, explanation: 'Use v = fλ = 5 × 2 = 10 m/s.' },
    { id: 'qp2', topic: 'Forces', question: 'Which equation links weight, mass and gravitational field strength?', options: ['W = m ÷ g', 'W = mg', 'W = g ÷ m', 'W = mv'], answerIndex: 1, explanation: 'Weight in newtons = mass in kilograms × gravitational field strength in N/kg.' },
  ],
  'computer-science': [
    { id: 'qcs1', topic: 'Algorithms', question: 'Which control structure repeats a block of instructions?', options: ['Sequence', 'Selection', 'Iteration', 'Declaration'], answerIndex: 2, explanation: 'Iteration repeats instructions, usually while a condition is met or for a set number of times.' },
    { id: 'qcs2', topic: 'Data representation', question: 'How many bits make one byte?', options: ['4', '8', '16', '32'], answerIndex: 1, explanation: 'A byte contains eight bits.' },
  ],
};

export const LESSONS: Record<string, { title: string; summary: string; steps: string[]; checkpoint: string; sourceNote: string }> = {
  'maths-algebra': {
    title: 'Solving linear equations',
    summary: 'An equation is a balance. Keep it balanced by applying the same inverse operation to both sides.',
    steps: ['Collect variable terms on one side and constants on the other.', 'Undo addition or subtraction first.', 'Undo multiplication or division next.', 'Substitute your result into the original equation to check it.'],
    checkpoint: 'Try 5x − 8 = 27. What is x, and how can you check it?',
    sourceNote: 'Original general revision note. Check your course specification for the required method and notation.'
  },
  'biology-cells': {
    title: 'Cell structures and their roles',
    summary: 'Cell structures are specialised: link each feature to a function rather than memorising an isolated list.',
    steps: ['The nucleus contains genetic material and helps control cell activity.', 'The cell membrane controls movement of substances into and out of the cell.', 'Mitochondria are the site of aerobic respiration.', 'Ribosomes are the site of protein synthesis.'],
    checkpoint: 'A cell has many mitochondria. Suggest how this could relate to the cell’s function.',
    sourceNote: 'Original general revision note. The required detail and terminology depend on your exam board and course.'
  },
  'chemistry-bonding': {
    title: 'Ionic and covalent bonding',
    summary: 'Start by tracking electrons; then connect structure to the properties of a substance.',
    steps: ['Ionic bonding involves electron transfer and electrostatic attraction between oppositely charged ions.', 'Covalent bonding involves shared pairs of electrons between atoms.', 'Do not confuse the bond inside a molecule with the forces between molecules.', 'When explaining a property, connect particle-level structure to what is observed.'],
    checkpoint: 'Why does an ionic compound conduct electricity when molten but not when solid?',
    sourceNote: 'Original general revision note; property explanations can require different detail at different course levels.'
  },
  'physics-energy': {
    title: 'Energy stores and transfers',
    summary: 'A useful energy explanation identifies the starting store, the transfer pathway and the final store or surroundings.',
    steps: ['Name the store that decreases and the store that increases.', 'Identify the transfer pathway, such as heating, radiation, electrical work or mechanical work.', 'Use an equation only when its quantities match the physical situation.', 'Distinguish energy transferred usefully from energy dissipated to the surroundings.'],
    checkpoint: 'When a falling object speeds up, which energy stores change?',
    sourceNote: 'Original general revision note. Follow your board’s specification for the exact energy model and vocabulary.'
  },
  'computer-science-algorithms': {
    title: 'Tracing an algorithm',
    summary: 'A trace table makes state changes visible as an algorithm executes line by line.',
    steps: ['List each variable and any output as a column.', 'Read one line at a time in order.', 'Update only the values changed by that line.', 'Record output when it occurs, then check loop conditions before repeating.'],
    checkpoint: 'If count starts at 0 and a loop adds 2 while count < 5, what values does count take?',
    sourceNote: 'Original general revision note. Pseudocode conventions vary across qualifications and exam boards.'
  },
};
