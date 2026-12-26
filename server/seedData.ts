import type { GradeLevel } from '../src/shared/examLogic';

export interface StoredChoice {
  id: number;
  text: string;
  isCorrect: boolean;
}

export interface StoredQuestion {
  id: number;
  order: number;
  text: string;
  explanation: string;
  choices: StoredChoice[];
}

export interface StoredExam {
  id: number;
  title: string;
  subjectId: number;
  grade: GradeLevel;
  year: number;
  durationMinutes: number;
  isPremium: boolean;
  isActive: boolean;
  description: string;
  createdAt: string;
  questions: StoredQuestion[];
}

export interface StoredSubject {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
}

export interface SeedData {
  subjects: StoredSubject[];
  exams: StoredExam[];
}

function makeChoices(
  startId: number,
  options: string[],
  correctIndex: number,
): StoredChoice[] {
  return options.map((text, idx) => ({
    id: startId + idx,
    text,
    isCorrect: idx === correctIndex,
  }));
}

export function createSeedData(): SeedData {
  const subjects: StoredSubject[] = [
    {
      id: 1,
      name: 'Mathematics',
      description: 'Algebra, geometry, trigonometry, calculus, and quantitative problem solving across Ethiopian national syllabi.',
      isActive: true,
    },
    {
      id: 2,
      name: 'Physics',
      description: 'Mechanics, electricity, magnetism, waves, and modern physics aligned with the Grade 12 ESSLCE blueprint.',
      isActive: true,
    },
    {
      id: 3,
      name: 'Chemistry',
      description: 'Atomic structure, chemical bonding, equilibrium, electrochemistry, and organic chemistry fundamentals.',
      isActive: true,
    },
    {
      id: 4,
      name: 'Biology',
      description: 'Cell biology, genetics, evolution, human physiology, and Ethiopian biodiversity and ecology.',
      isActive: true,
    },
    {
      id: 5,
      name: 'English',
      description: 'Reading comprehension, grammar accuracy, vocabulary in context, and communicative writing skills.',
      isActive: true,
    },
    {
      id: 6,
      name: 'General Science',
      description: 'Integrated life, physical, and earth sciences designed for Grade 6 primary and Grade 8 regional examinations.',
      isActive: true,
    },
    {
      id: 7,
      name: 'Social Studies',
      description: 'Ethiopian geography, East African history, civic responsibility, and sustainable resource stewardship.',
      isActive: true,
    },
  ];

  let qId = 100;
  let cId = 1000;
  const q = (
    order: number,
    text: string,
    options: [string, string, string, string],
    correctIndex: number,
    explanation: string,
  ): StoredQuestion => {
    const id = qId++;
    const choices = makeChoices(cId, options, correctIndex);
    cId += options.length;
    return { id, order, text, explanation, choices };
  };

  const now = '2026-12-01T08:00:00.000Z';

  const exams: StoredExam[] = [
    // GRADE 12 EXAMS
    {
      id: 1,
      title: 'Grade 12 Mathematics Entrance Mock',
      subjectId: 1,
      grade: 12,
      year: 2024,
      durationMinutes: 20,
      isPremium: false,
      isActive: true,
      description: 'Core sequences, functions, derivatives, integration, and matrices modeled on the ESSLCE Natural Science paper.',
      createdAt: now,
      questions: [
        q(
          1,
          'What is the limit of (x² − 9) / (x − 3) as x approaches 3?',
          ['0', '3', '6', '9'],
          2,
          'Factor the numerator as (x − 3)(x + 3). Canceling (x − 3) for x ≠ 3 leaves x + 3. Evaluating at x = 3 gives 3 + 3 = 6.',
        ),
        q(
          2,
          'If f(x) = 3x³ − 4x² + 5, what is the value of f′(2)?',
          ['16', '20', '24', '28'],
          1,
          'Differentiate term by term: f′(x) = 9x² − 8x. Substituting x = 2 gives 9(4) − 8(2) = 36 − 16 = 20.',
        ),
        q(
          3,
          'Which of the following is the 10th term of the arithmetic sequence 4, 9, 14, 19, ...?',
          ['44', '49', '54', '59'],
          1,
          'Using a_n = a_1 + (n − 1)d with a_1 = 4, d = 5, and n = 10: a_10 = 4 + 9(5) = 49.',
        ),
        q(
          4,
          'Evaluate the definite integral ∫₀² (3x² + 2x) dx.',
          ['8', '10', '12', '14'],
          2,
          'The antiderivative is x³ + x². Evaluating from 0 to 2 gives (2³ + 2²) − (0) = 8 + 4 = 12.',
        ),
        q(
          5,
          'If log₂(x − 1) = 4, what is the value of x?',
          ['9', '15', '17', '19'],
          2,
          'Convert to exponential form: x − 1 = 2⁴ = 16. Adding 1 to both sides gives x = 17.',
        ),
        q(
          6,
          'What is the determinant of the 2×2 matrix [[3, 5], [2, 4]]?',
          ['2', '6', '10', '22'],
          0,
          'For [[a, b], [c, d]], det = ad − bc = (3)(4) − (5)(2) = 12 − 10 = 2.',
        ),
        q(
          7,
          'In a geometric sequence with first term 2 and common ratio 3, what is the sum of the first 4 terms?',
          ['54', '78', '80', '82'],
          2,
          'The first 4 terms are 2, 6, 18, 54. Their sum is 2 + 6 + 18 + 54 = 80.',
        ),
        q(
          8,
          'What is the distance between the points A(1, 2) and B(4, 6) in the Cartesian plane?',
          ['3', '4', '5', '7'],
          2,
          'By the distance formula, d = √((4 − 1)² + (6 − 2)²) = √(9 + 16) = √25 = 5.',
        ),
      ],
    },
    {
      id: 2,
      title: 'Grade 12 Physics Entrance Mock',
      subjectId: 2,
      grade: 12,
      year: 2024,
      durationMinutes: 20,
      isPremium: false,
      isActive: true,
      description: 'Kinematics, Newtonian dynamics, circuits, electromagnetism, and wave optics for university entrance.',
      createdAt: now,
      questions: [
        q(
          1,
          'A ball is thrown vertically upward with an initial speed of 20 m/s. Taking g = 10 m/s², what maximum height does it reach?',
          ['10 m', '20 m', '30 m', '40 m'],
          1,
          'At maximum height v = 0. Using v² = u² − 2gh gives 0 = 400 − 20h, so h = 20 m.',
        ),
        q(
          2,
          'Two resistors of 6 Ω and 3 Ω are connected in parallel. What is their equivalent resistance?',
          ['1.5 Ω', '2 Ω', '4.5 Ω', '9 Ω'],
          1,
          '1/R_eq = 1/6 + 1/3 = 1/6 + 2/6 = 3/6 = 1/2, so R_eq = 2 Ω.',
        ),
        q(
          3,
          'A net force of 24 N acts on a 6 kg mass initially at rest. What is its acceleration?',
          ['2 m/s²', '4 m/s²', '6 m/s²', '144 m/s²'],
          1,
          'By Newton’s second law, a = F / m = 24 N / 6 kg = 4 m/s².',
        ),
        q(
          4,
          'Which physical quantity is measured in teslas (T)?',
          ['Electric flux', 'Magnetic field strength', 'Capacitance', 'Inductance'],
          1,
          'The SI unit of magnetic flux density (magnetic field strength B) is the tesla (1 T = 1 Wb/m²).',
        ),
        q(
          5,
          'A wave has a frequency of 50 Hz and a wavelength of 4 m. What is the speed of the wave?',
          ['12.5 m/s', '54 m/s', '100 m/s', '200 m/s'],
          3,
          'Wave speed v = fλ = 50 Hz × 4 m = 200 m/s.',
        ),
        q(
          6,
          'In the photoelectric effect, increasing the intensity of monochromatic light above the threshold frequency increases the:',
          ['Maximum kinetic energy of electrons', 'Work function of the metal', 'Rate of emitted photoelectrons', 'Threshold wavelength'],
          2,
          'Higher intensity means more photons strike the surface per second, ejecting more photoelectrons per second without changing individual photon energy.',
        ),
        q(
          7,
          'An object of mass 2 kg moves at 5 m/s. What is its kinetic energy?',
          ['10 J', '20 J', '25 J', '50 J'],
          2,
          'KE = ½mv² = ½(2)(5²) = 25 J.',
        ),
        q(
          8,
          'Which type of mirror can form a real, inverted image of an object?',
          ['Plane mirror', 'Convex mirror', 'Concave mirror', 'Cylindrical convex mirror'],
          2,
          'A concave mirror converges light rays and produces real, inverted images whenever the object is placed outside the focal point.',
        ),
      ],
    },
    {
      id: 3,
      title: 'Grade 12 Chemistry Entrance Mock',
      subjectId: 3,
      grade: 12,
      year: 2024,
      durationMinutes: 18,
      isPremium: false,
      isActive: true,
      description: 'Acid-base equilibria, redox reactions, stoichiometry, atomic orbitals, and organic functional groups.',
      createdAt: now,
      questions: [
        q(
          1,
          'What is the pH of a 0.001 M aqueous solution of HCl (a strong acid)?',
          ['1', '2', '3', '11'],
          2,
          'HCl dissociates completely, so [H⁺] = 10⁻³ M. Therefore pH = −log₁₀(10⁻³) = 3.',
        ),
        q(
          2,
          'In the reaction Zn + Cu²⁺ → Zn²⁺ + Cu, which species acts as the reducing agent?',
          ['Cu²⁺', 'Zn', 'Cu', 'Zn²⁺'],
          1,
          'Zinc loses two electrons (is oxidized from 0 to +2), thereby reducing Cu²⁺ to Cu. Thus Zn is the reducing agent.',
        ),
        q(
          3,
          'What is the maximum number of electrons that can occupy a single d-subshell?',
          ['2', '6', '10', '14'],
          2,
          'A d-subshell has 5 orbitals, and each orbital holds up to 2 electrons with opposite spins: 5 × 2 = 10 electrons.',
        ),
        q(
          4,
          'Which functional group characterizes a carboxylic acid?',
          ['−OH', '−CHO', '−COOH', '−CO−'],
          2,
          'Carboxylic acids contain the carboxyl functional group (−COOH), combining a carbonyl and a hydroxyl group.',
        ),
        q(
          5,
          'According to Le Chatelier’s principle, increasing pressure on N₂(g) + 3H₂(g) ⇌ 2NH₃(g) shifts equilibrium toward:',
          ['The reactants', 'The products (NH₃)', 'No shift occurs', 'Complete decomposition'],
          1,
          'There are 4 moles of gas on the left and 2 moles on the right. Higher pressure favors the side with fewer moles of gas (NH₃).',
        ),
        q(
          6,
          'What is the molar mass of NaOH? (Na = 23, O = 16, H = 1)',
          ['24 g/mol', '39 g/mol', '40 g/mol', '56 g/mol'],
          2,
          'Molar mass = 23 + 16 + 1 = 40 g/mol.',
        ),
      ],
    },
    {
      id: 4,
      title: 'Grade 12 Biology Entrance Mock',
      subjectId: 4,
      grade: 12,
      year: 2024,
      durationMinutes: 18,
      isPremium: false,
      isActive: true,
      description: 'Molecular genetics, cellular respiration, enzymes, evolutionary mechanisms, and Ethiopian ecosystems.',
      createdAt: now,
      questions: [
        q(
          1,
          'Which organelle is the primary site of aerobic ATP synthesis in eukaryotic cells?',
          ['Ribosome', 'Mitochondrion', 'Golgi apparatus', 'Lysosome'],
          1,
          'The Krebs cycle and oxidative phosphorylation occur inside mitochondria, producing the majority of cellular ATP.',
        ),
        q(
          2,
          'During DNA replication, which enzyme synthesizes the new DNA strand by adding complementary nucleotides?',
          ['DNA helicase', 'RNA polymerase', 'DNA polymerase', 'Lipase'],
          2,
          'Helicase unwinds the double helix, while DNA polymerase catalyzes the addition of complementary nucleotides in the 5′ to 3′ direction.',
        ),
        q(
          3,
          'In a monohybrid cross between two heterozygous tall pea plants (Tt × Tt), what fraction of offspring are expected to be short (tt)?',
          ['0%', '25%', '50%', '75%'],
          1,
          'The Punnett square yields genotypes TT, Tt, Tt, tt — so 1 out of 4 (25%) is homozygous recessive (tt).',
        ),
        q(
          4,
          'Which endemic mammal is famously found in the Bale Mountains of Ethiopia?',
          ['Ethiopian wolf (Canis simensis)', 'African elephant', 'Plains zebra', 'Mountain gorilla'],
          0,
          'The Ethiopian wolf is endemic to the Afroalpine highlands of Ethiopia, with the largest population living in the Bale Mountains.',
        ),
        q(
          5,
          'What happens to most human enzymes when the temperature rises far above 60 °C?',
          ['They double in speed', 'They become denatured', 'They turn into lipids', 'They multiply'],
          1,
          'High heat breaks weak hydrogen and ionic bonds maintaining the enzyme’s 3D active site, causing denaturation and loss of function.',
        ),
        q(
          6,
          'Which blood component is primarily responsible for transporting oxygen from the lungs to tissues?',
          ['Platelets', 'Red blood cells containing hemoglobin', 'White blood cells', 'Plasma fibrinogen'],
          1,
          'Hemoglobin inside red blood cells binds oxygen reversibly in the lungs and releases it in metabolically active tissues.',
        ),
      ],
    },
    {
      id: 5,
      title: 'Grade 12 English Entrance Mock',
      subjectId: 5,
      grade: 12,
      year: 2024,
      durationMinutes: 15,
      isPremium: false,
      isActive: true,
      description: 'Grammar accuracy, conditionals, vocabulary in context, and academic reading comprehension.',
      createdAt: now,
      questions: [
        q(
          1,
          'Choose the correct form: "If she had studied earlier, she _____ the entrance exam with a higher score."',
          ['will pass', 'would pass', 'would have passed', 'passes'],
          2,
          'This is a third conditional sentence expressing a hypothetical past condition: "If + past perfect, would have + past participle."',
        ),
        q(
          2,
          'Select the word closest in meaning to "ambiguous" in the sentence: "The instructions on the sheet were ambiguous."',
          ['Clear and concise', 'Open to multiple interpretations', 'Completely missing', 'Urgent'],
          1,
          '"Ambiguous" describes language or instructions that are unclear because they can be understood in more than one way.',
        ),
        q(
          3,
          'Which sentence demonstrates correct subject-verb agreement?',
          [
            'Neither the teacher nor the students was late.',
            'Neither the students nor the teacher were late.',
            'Neither the teacher nor the students were late.',
            'Each of the students were given a booklet.',
          ],
          2,
          'With "neither...nor", the verb agrees with the nearest subject. "Students" is plural, so "were" is correct.',
        ),
        q(
          4,
          'Identify the passive form of: "The committee announced the final exam timetable yesterday."',
          [
            'The final exam timetable announced by the committee yesterday.',
            'The final exam timetable was announced by the committee yesterday.',
            'The final exam timetable is announced by the committee yesterday.',
            'The final exam timetable has been announced yesterday.',
          ],
          1,
          'Simple past active ("announced") becomes simple past passive ("was announced").',
        ),
        q(
          5,
          'Choose the appropriate preposition: "Almaz is deeply committed _____ improving rural literacy."',
          ['for', 'with', 'to', 'at'],
          2,
          'The standard collocation is "committed to" followed by a noun or gerund ("improving").',
        ),
        q(
          6,
          'Which transition best completes the contrast? "The rainfall was sparse in March; _____, the April harvest exceeded expectations."',
          ['consequently', 'furthermore', 'nevertheless', 'similarly'],
          2,
          '"Nevertheless" introduces a surprising contrast between sparse rainfall and a strong harvest.',
        ),
      ],
    },

    // GRADE 8 EXAMS
    {
      id: 6,
      title: 'Grade 8 Mathematics Regional Mock',
      subjectId: 1,
      grade: 8,
      year: 2024,
      durationMinutes: 15,
      isPremium: false,
      isActive: true,
      description: 'Linear equations, ratios, integers, triangle angles, and perimeter/area problems for Grade 8.',
      createdAt: now,
      questions: [
        q(
          1,
          'Solve for x: 3x − 7 = 14.',
          ['5', '7', '9', '21'],
          1,
          'Add 7 to both sides: 3x = 21. Divide by 3 to get x = 7.',
        ),
        q(
          2,
          'Two interior angles of a triangle measure 48° and 67°. What is the measure of the third angle?',
          ['55°', '65°', '75°', '85°'],
          1,
          'Interior angles of a triangle sum to 180°. Third angle = 180° − (48° + 67°) = 180° − 115° = 65°.',
        ),
        q(
          3,
          'What is 35% of 200?',
          ['35', '50', '70', '85'],
          2,
          '35% = 35/100. Multiply by 200: (35 × 200) / 100 = 70.',
        ),
        q(
          4,
          'Evaluate: (−8) × (−5) + (−10).',
          ['−50', '−30', '30', '50'],
          2,
          '(−8) × (−5) = +40. Adding −10 yields 40 − 10 = 30.',
        ),
        q(
          5,
          'A rectangle has a length of 12 cm and a width of 5 cm. What is its perimeter?',
          ['17 cm', '34 cm', '60 cm', '68 cm'],
          1,
          'Perimeter = 2(length + width) = 2(12 + 5) = 2(17) = 34 cm.',
        ),
        q(
          6,
          'Simplify the ratio 24 : 36 to its lowest terms.',
          ['2 : 3', '3 : 4', '4 : 6', '6 : 9'],
          0,
          'Divide both numbers by their greatest common divisor (12): 24 ÷ 12 = 2 and 36 ÷ 12 = 3.',
        ),
      ],
    },
    {
      id: 7,
      title: 'Grade 8 General Science Regional Mock',
      subjectId: 6,
      grade: 8,
      year: 2024,
      durationMinutes: 15,
      isPremium: false,
      isActive: true,
      description: 'Ecosystems, matter and mixtures, simple machines, human body systems, and basic electricity.',
      createdAt: now,
      questions: [
        q(
          1,
          'Which gas do green plants absorb from the air during photosynthesis?',
          ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'],
          2,
          'Plants take in carbon dioxide through stomata and combine it with water using sunlight to form glucose and release oxygen.',
        ),
        q(
          2,
          'What is the SI unit of electric current?',
          ['Volt', 'Ohm', 'Ampere', 'Watt'],
          2,
          'Electric current measures the rate of charge flow and is expressed in amperes (A).',
        ),
        q(
          3,
          'Which separation method is best for separating salt completely dissolved in water?',
          ['Filtration', 'Magnetic separation', 'Evaporation', 'Decantation'],
          2,
          'Dissolved salt passes through filter paper. Heating evaporates the water, leaving solid salt crystals behind.',
        ),
        q(
          4,
          'Which human organ pumps oxygenated blood around the body?',
          ['Lungs', 'Liver', 'Heart', 'Kidney'],
          2,
          'The heart is a muscular pump that circulates blood through the pulmonary and systemic pathways.',
        ),
        q(
          5,
          'A wheelbarrow is an example of which class of lever?',
          ['First-class lever', 'Second-class lever', 'Third-class lever', 'Fixed pulley'],
          1,
          'In a wheelbarrow, the load lies between the fulcrum (wheel axle) and the effort (handles), making it a second-class lever.',
        ),
        q(
          6,
          'What happens to the temperature of pure water while it is actively boiling at standard atmospheric pressure?',
          ['It rises steadily to 150 °C', 'It remains constant at 100 °C', 'It drops below 90 °C', 'It freezes'],
          1,
          'During a phase change, added heat energy overcomes intermolecular attractions rather than increasing kinetic energy, so temperature stays constant.',
        ),
      ],
    },
    {
      id: 8,
      title: 'Grade 8 English Regional Mock',
      subjectId: 5,
      grade: 8,
      year: 2024,
      durationMinutes: 15,
      isPremium: false,
      isActive: true,
      description: 'Tenses, comparatives, vocabulary usage, and sentence comprehension for Grade 8 regional exams.',
      createdAt: now,
      questions: [
        q(
          1,
          'Choose the correct verb tense: "By the time we arrived at the hall, the exam _____ already."',
          ['starts', 'started', 'had started', 'will start'],
          2,
          'The past perfect ("had started") indicates an action completed before another past action ("arrived").',
        ),
        q(
          2,
          'Which word is the opposite (antonym) of "scarce"?',
          ['Rare', 'Abundant', 'Dry', 'Quiet'],
          1,
          '"Scarce" means in short supply; its direct opposite is "abundant" (plentiful).',
        ),
        q(
          3,
          'Fill in the blank: "Mount Ras Dashen is the _____ peak in Ethiopia."',
          ['high', 'higher', 'highest', 'more high'],
          2,
          'Comparing one peak against all others in Ethiopia requires the superlative adjective "highest."',
        ),
        q(
          4,
          'Choose the correctly punctuated sentence.',
          [
            'Where are you going Dawit',
            'Where are you going, Dawit?',
            'Where are you going? Dawit.',
            'Where, are you going Dawit?',
          ],
          1,
          'Direct address requires a comma before the name and a question mark at the end of an interrogative sentence.',
        ),
        q(
          5,
          'Which pronoun completes the sentence? "Selam and _____ walked to the library together."',
          ['me', 'I', 'him', 'us'],
          1,
          'The pronoun serves as part of the subject performing the verb "walked," so the subject pronoun "I" is correct.',
        ),
        q(
          6,
          'What does the idiom "hit the books" mean?',
          ['Throw books away', 'Study hard', 'Visit a bookstore', 'Close the library'],
          1,
          '"Hit the books" is a common expression meaning to begin studying seriously.',
        ),
      ],
    },
    {
      id: 9,
      title: 'Grade 8 Social Studies Regional Mock',
      subjectId: 7,
      grade: 8,
      year: 2024,
      durationMinutes: 15,
      isPremium: false,
      isActive: true,
      description: 'Ethiopian geography, climate zones, historical heritage, and civic institutions.',
      createdAt: now,
      questions: [
        q(
          1,
          'Which river originates from Lake Tana in northwestern Ethiopia?',
          ['Awash River', 'Blue Nile (Abay)', 'Omo River', 'Wabe Shebelle'],
          1,
          'The Blue Nile (Abay) flows out of Lake Tana, forming Tis Issat (Blue Nile Falls) before joining the White Nile in Khartoum.',
        ),
        q(
          2,
          'What is the name of the famous rock-hewn church town in northern Ethiopia?',
          ['Harar', 'Lalibela', 'Jimma', 'Dire Dawa'],
          1,
          'Lalibela is renowned for its 11 medieval monolithic churches carved directly out of solid volcanic rock.',
        ),
        q(
          3,
          'In traditional Ethiopian agro-ecological zones, "Dega" refers to:',
          ['Hot desert lowlands', 'Cool highland areas', 'Tropical coastal plains', 'Swamp valleys'],
          1,
          'Dega denotes the cool highland zone (generally above ~2,300–2,400 m elevation) suited to barley and wheat.',
        ),
        q(
          4,
          'Which organization has its continental headquarters in Addis Ababa?',
          ['United Nations', 'African Union', 'European Union', 'ASEAN'],
          1,
          'Addis Ababa hosts the African Union headquarters, reflecting Ethiopia’s historic diplomatic role in Africa.',
        ),
        q(
          5,
          'Which practice helps prevent soil erosion on steep Ethiopian hillsides?',
          ['Overgrazing', 'Deforestation', 'Terracing', 'Burning crop residue'],
          2,
          'Terracing builds stepped contours across slopes, slowing water runoff and conserving fertile topsoil.',
        ),
        q(
          6,
          'Which historic fortress city in eastern Ethiopia is known as Jugol?',
          ['Gondar', 'Axum', 'Harar', 'Bahir Dar'],
          2,
          'Harar Jugol is a UNESCO World Heritage walled city celebrated for its rich architectural and cultural history.',
        ),
      ],
    },

    // GRADE 6 EXAMS
    {
      id: 10,
      title: 'Grade 6 Mathematics Primary Mock',
      subjectId: 1,
      grade: 6,
      year: 2024,
      durationMinutes: 12,
      isPremium: false,
      isActive: true,
      description: 'Fractions, decimals, factors, place value, and everyday arithmetic word problems.',
      createdAt: now,
      questions: [
        q(
          1,
          'What is 3/4 + 1/8?',
          ['4/12', '5/8', '7/8', '1'],
          2,
          'Rewrite 3/4 as 6/8 so both fractions share the denominator 8. Then 6/8 + 1/8 = 7/8.',
        ),
        q(
          2,
          'Which number is a prime number?',
          ['9', '15', '17', '21'],
          2,
          '17 has only two positive factors: 1 and 17. The others are divisible by 3.',
        ),
        q(
          3,
          'If one notebook costs 45 birr, how much do 6 notebooks cost?',
          ['240 birr', '255 birr', '270 birr', '285 birr'],
          2,
          'Multiply 45 × 6: (40 × 6) + (5 × 6) = 240 + 30 = 270 birr.',
        ),
        q(
          4,
          'What is the area of a square whose side measures 9 cm?',
          ['18 cm²', '36 cm²', '81 cm²', '90 cm²'],
          2,
          'Area of a square = side × side = 9 × 9 = 81 cm².',
        ),
        q(
          5,
          'Round 4.68 to the nearest tenth.',
          ['4.6', '4.7', '4.8', '5.0'],
          1,
          'Look at the hundredths digit (8). Since 8 ≥ 5, round the tenths digit up from 6 to 7, giving 4.7.',
        ),
        q(
          6,
          'What is the greatest common factor (GCF) of 12 and 18?',
          ['2', '3', '6', '36'],
          2,
          'Common factors of 12 and 18 are 1, 2, 3, and 6. The greatest is 6.',
        ),
      ],
    },
    {
      id: 11,
      title: 'Grade 6 English Primary Mock',
      subjectId: 5,
      grade: 6,
      year: 2024,
      durationMinutes: 12,
      isPremium: false,
      isActive: true,
      description: 'Core parts of speech, plural forms, everyday vocabulary, and short reading skills.',
      createdAt: now,
      questions: [
        q(
          1,
          'Choose the plural form of the noun "child".',
          ['childs', 'childes', 'children', 'childrens'],
          2,
          '"Child" is an irregular noun whose plural form is "children."',
        ),
        q(
          2,
          'Which word is an adjective in the sentence: "The tall student answered quickly."?',
          ['student', 'tall', 'answered', 'quickly'],
          1,
          '"Tall" describes the noun "student," so it is an adjective ("quickly" is an adverb).',
        ),
        q(
          3,
          'Choose the correct word: "Yesterday, we _____ football after school."',
          ['play', 'plays', 'played', 'playing'],
          2,
          '"Yesterday" signals past time, so use the simple past tense "played."',
        ),
        q(
          4,
          'Which word rhymes with "light"?',
          ['list', 'bright', 'lift', 'late'],
          1,
          '"Light" and "bright" share the same ending sound "-ight."',
        ),
        q(
          5,
          'Select the best word: "She carried _____ umbrella because it was raining."',
          ['a', 'an', 'theirs', 'many'],
          1,
          '"Umbrella" begins with a vowel sound, so the indefinite article "an" is used.',
        ),
        q(
          6,
          'What is the opposite of "ancient"?',
          ['Old', 'Modern', 'Stone', 'Far'],
          1,
          '"Ancient" means very old; its opposite is "modern."',
        ),
      ],
    },
    {
      id: 12,
      title: 'Grade 6 General Science Primary Mock',
      subjectId: 6,
      grade: 6,
      year: 2024,
      durationMinutes: 12,
      isPremium: false,
      isActive: true,
      description: 'Plant parts, states of matter, solar system basics, nutrition, and clean water.',
      createdAt: now,
      questions: [
        q(
          1,
          'Which part of a plant anchors it in the soil and absorbs water and minerals?',
          ['Leaf', 'Flower', 'Root', 'Stem'],
          2,
          'Roots hold the plant firmly in the soil and absorb water and dissolved mineral salts.',
        ),
        q(
          2,
          'Which planet is closest to the Sun?',
          ['Venus', 'Mercury', 'Mars', 'Earth'],
          1,
          'Mercury orbits closest to the Sun, followed by Venus, Earth, and Mars.',
        ),
        q(
          3,
          'Ice melting into liquid water is an example of a change from:',
          ['Gas to solid', 'Solid to liquid', 'Liquid to gas', 'Solid to gas'],
          1,
          'Melting occurs when a solid absorbs heat and changes state into a liquid.',
        ),
        q(
          4,
          'Which nutrient group mainly helps build and repair body tissues?',
          ['Proteins', 'Water only', 'Salt', 'Carbon dioxide'],
          0,
          'Foods rich in proteins—such as lentils, beans, eggs, and meat—support growth and tissue repair.',
        ),
        q(
          5,
          'Which of the following is a renewable source of energy widely used in Ethiopia?',
          ['Coal', 'Hydroelectric power', 'Petroleum', 'Natural gas'],
          1,
          'Ethiopia generates most of its electricity from flowing river water, a renewable energy source.',
        ),
        q(
          6,
          'Boiling drinking water primarily helps to:',
          ['Make it salty', 'Kill harmful germs', 'Add sand', 'Turn it into oil'],
          1,
          'High heat destroys disease-causing microorganisms, making water safer to drink.',
        ),
      ],
    },
  ];

  return { subjects, exams };
}
