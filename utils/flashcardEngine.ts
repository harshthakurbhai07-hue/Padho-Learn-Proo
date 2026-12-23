import type { ChapterData, Flashcard, FlashcardKind } from "../types";
import { ALL_CHAPTERS, CHAPTER_BY_ID } from "./syllabusData";
import { ALL_EXTRA_CHAPTERS } from "./examChapters";

const COMBINED_CHAPTERS: ChapterData[] = [...ALL_CHAPTERS, ...ALL_EXTRA_CHAPTERS];
const COMBINED_BY_ID: Record<string, ChapterData> = {
  ...CHAPTER_BY_ID,
  ...Object.fromEntries(ALL_EXTRA_CHAPTERS.map((c) => [c.id, c])),
};

const DECK_CACHE: Record<string, Flashcard[]> = {};

export const MIN_CARDS_PER_CHAPTER = 50;

// Chapter-size overrides reflecting true JEE syllabus breadth (Centre of Mass largest!)
const MEGA_CHAPTER_SIZES: Record<string, number> = {
  "Centre of Mass & Collisions": 120,
  "Rotational Motion": 110,
  Electrostatics: 105,
  "Aldehydes, Ketones & Carboxylic Acids": 105,
  "Ray Optics & Optical Instruments": 100,
  "Structure of Atom": 100,
  "Chemical Bonding & Molecular Structure": 100,
  "Current Electricity": 95,
  "Moving Charges & Magnetism": 95,
  "Coordination Compounds": 95,
  "GOC & Electronic Effects": 95,
  "Definite Integration": 95,
  "Three-Dimensional Geometry": 95,
  "Matrices and Determinants": 90,
  "Application of Derivatives": 90,
  "Limits, Continuity & Differentiability": 90,
  "Laws of Motion & Friction": 85,
  "Work, Energy & Power": 85,
  "Thermodynamics (Physics)": 85,
  "Chemical Thermodynamics": 85,
  "Ionic Equilibrium": 85,
  Electrochemistry: 85,
  Isomerism: 85,
  Hydrocarbons: 85,
  "Sequence and Series": 85,
  "Complex Numbers": 85,
  Probability: 85,
  "Permutations & Combinations": 85,
  "Vector Algebra": 85,
  "Conic Sections Combined": 85,
  "Mechanical Properties of Fluids": 80,
  "Oscillations (SHM)": 80,
  "Waves & Sound": 80,
  "Electromagnetic Induction": 80,
  "Alternating Current": 80,
  "Wave Optics": 80,
  "p-Block (Groups 15 to 18)": 80,
  "Haloalkanes & Haloarenes": 80,
  "Alcohols, Phenols & Ethers": 80,
  "Amines & Diazonium Salts": 80,
  "Indefinite Integration": 80,
  "Differential Equations": 80,
  "Quadratic Equations": 75,
  "Straight Lines": 75,
  Circles: 75,
  Parabola: 75,
  Ellipse: 75,
  Hyperbola: 75,
  "Binomial Theorem": 75,
  Capacitors: 75,
  "Mole Concept & Stoichiometry": 75,
  "Chemical Equilibrium": 75,
  "Chemical Kinetics": 75,
  "Solutions & Colligative Properties": 75,
  "d- & f-Block Elements": 75,
  "Practical Organic & Salt Analysis": 75,
};

export function getChapterCardCount(ch: ChapterData): number {
  if (MEGA_CHAPTER_SIZES[ch.name]) {
    return MEGA_CHAPTER_SIZES[ch.name];
  }
  // Size remaining chapters proportionally by priority & PYQ volume, always >= 50
  let base = MIN_CARDS_PER_CHAPTER;
  if (ch.priority === "Must-do") base = 75;
  else if (ch.priority === "High-value") base = 65;
  else if (ch.priority === "Solid scorer") base = 60;
  else if (ch.priority === "Backup") base = 55;
  else base = 50;

  if (ch.pyqCountMain >= 45) base += 5;
  return Math.max(MIN_CARDS_PER_CHAPTER, Math.min(120, base));
}

export function getChapterSizeLabel(count: number): {
  label: string;
  labelHi: string;
  tier: "mega" | "large" | "standard";
} {
  if (count >= 95) return { label: "Mega Deck", labelHi: "मेगा डेक", tier: "mega" };
  if (count >= 75) return { label: "Large Deck", labelHi: "बड़ा डेक", tier: "large" };
  return { label: "Core Deck", labelHi: "कोर डेक", tier: "standard" };
}

export const CARDS_PER_CHAPTER = MIN_CARDS_PER_CHAPTER;

export function inferVariablesText(expr: string, ch: ChapterData): string {
  const s = expr.replace(/\s+/g, " ");
  const pairs: string[] = [];
  if (/[Q]\s*=/.test(s) && /n/.test(s) && /u/.test(s)) {
    return "Q = physical quantity; n = numerical value; u = chosen unit.";
  }
  if (/x_?cm|r_?cm|COM/i.test(s)) pairs.push("r_cm / x_cm = centre of mass coordinate; mᵢ = mass of ith particle; M = total mass");
  if (/v_?cm/i.test(s)) pairs.push("v_cm = velocity of centre of mass; p = linear momentum");
  if (/I\s*=\s*.*m.*r|I_cm|I_p|MR²/i.test(s)) pairs.push("I = moment of inertia; M = body mass; R/d = radius or axis shift");
  if (/τ|tau/i.test(s)) pairs.push("τ = torque; α = angular acceleration");
  if (/ω|omega/i.test(s)) pairs.push("ω = angular velocity; θ = angular displacement");
  if (/Δ|delta/i.test(s)) pairs.push("Δ = finite change or uncertainty in the measured quantity");
  if (/λ|lambda/i.test(s)) pairs.push("λ = wavelength; h = Planck's constant (6.63×10⁻³⁴ J·s)");
  if (/ε₀|epsilon/i.test(s)) pairs.push("ε₀ = permittivity of free space (8.85×10⁻¹² F/m)");
  if (/μ₀|mu_0/i.test(s)) pairs.push("μ₀ = permeability of free space (4π×10⁻⁷ T·m/A)");
  if (/E\s*=|V\s*=/.test(s) && ch.subject === "Physics") pairs.push("E = electric field / energy; V = potential difference");
  if (/K_?sp|pH|pOH|K_?a|K_?b|ΔG|ΔH|ΔS/.test(s)) pairs.push("R = 8.314 J/mol·K; T = temperature in Kelvin; [] = molar concentration");
  if (/n\s*\+\s*l|1s|2p|3d|4s/.test(s)) pairs.push("n = principal quantum number (shell); l = azimuthal quantum number (subshell)");
  if (/e|Z|r_n|E_n/.test(s) && /Atom/i.test(ch.name)) pairs.push("Z = atomic number; n = orbit number (1, 2, 3…)");
  if (/α|β/.test(s) && ch.subject === "Maths") pairs.push("α, β = roots / parameters of the equation");
  if (/∫/.test(s)) pairs.push("a, b = limits of integration; C = constant of integration");
  if (/det|adj|A⁻¹/i.test(s)) pairs.push("A = square matrix of order n; |A| = determinant of A");
  if (/P\(/.test(s)) pairs.push("P(E) = probability of event E occurring (0 ≤ P ≤ 1)");

  if (pairs.length > 0) {
    return pairs.slice(0, 3).join("; ") + ".";
  }
  return `Standard SI / molar / real-domain variables as defined in ${ch.ncertRef} (${ch.subject} Class ${ch.classLevel}).`;
}

// Hand-crafted signature textbook cards shown first for key chapters (matching user's photos!)
function getSignatureCards(ch: ChapterData): Omit<Flashcard, "id" | "chapterId" | "index">[] {
  if (ch.name === "Units, Dimensions & Errors") {
    return [
      {
        kind: "Using a formula",
        category: "formula",
        sectionTitle: "formulas",
        formula: "Q = n × u",
        explanation:
          "A physical quantity is equal to the product of its numerical value and its unit. If the unit is changed, the numerical value changes, but the measured physical quantity remains unchanged.",
        variables: "Q = physical quantity; n = numerical value; u = chosen unit.",
        front: "Write the fundamental relation connecting a physical quantity, its numerical value, and its unit.",
        back: "Q = n × u ⇒ n₁u₁ = n₂u₂. Larger unit gives a smaller numerical value, keeping Q strictly invariant.",
        trap: "Never convert units partially inside mixed SI + CGS equations.",
      },
      {
        kind: "Using a formula",
        category: "formula",
        sectionTitle: "formulas",
        formula: "ΔZ / Z = |a|(ΔA / A) + |b|(ΔB / B)",
        explanation:
          "For a derived quantity Z = Aᵃ Bᵇ, the maximum fractional error is the sum of the magnitudes of each power multiplied by the fractional error in that measurement.",
        variables: "ΔZ/Z = fractional error in Z; a, b = exponents; ΔA, ΔB = absolute errors.",
        front: "How do relative errors combine in Z = Aᵃ / Bᵇ?",
        back: "Relative errors always ADD even in division: ΔZ/Z = |a|(ΔA/A) + |b|(ΔB/B).",
        trap: "Never subtract errors when dividing two quantities!",
      },
      {
        kind: "Definition",
        category: "concept",
        sectionTitle: "definitions",
        formula: "LC = 1 MSD − 1 VSD",
        explanation:
          "The least count of a Vernier calliper is the smallest length it can measure accurately, equal to the difference between one main scale division and one vernier scale division.",
        variables: "LC = least count; MSD = main scale division; VSD = vernier scale division.",
        front: "Define the least count of a Vernier calliper and its zero-error correction.",
        back: "LC = 1 MSD − 1 VSD. True Reading = Observed Reading − (Zero Error, with sign).",
        trap: "Positive zero error is subtracted; negative zero error ends up being added.",
      },
    ];
  }

  if (ch.name === "Structure of Atom") {
    return [
      {
        kind: "Concept",
        category: "concept",
        sectionTitle: "Orbital Energy Order",
        formula: "lower (n + l) fills first",
        explanation:
          "Use this empirical (n + l) rule to compare subshell energies in multi-electron atoms. If two subshells have the same (n + l) value, the one with lower n fills first.",
        variables: "n = principal quantum number; l = azimuthal quantum number (s=0, p=1, d=2, f=3).",
        front: "State the (n + l) rule for multi-electron orbital filling order.",
        back: "Lower (n + l) has lower energy. On a tie, lower n wins — e.g., 4s (4+0=4) fills before 3d (3+2=5).",
        trap: "When forming cations (e.g., Fe²⁺), always remove electrons from the highest n (4s) first, NOT 3d!",
      },
      {
        kind: "Exception",
        category: "concept",
        sectionTitle: "Electronic Configuration",
        formula: "Cr: [Ar] 3d⁵ 4s¹  |  Cu: [Ar] 3d¹⁰ 4s¹",
        explanation:
          "Half-filled (d⁵) and completely filled (d¹⁰) subshells acquire extra stability due to symmetrical electron distribution and maximum exchange energy.",
        variables: "Cr (Z = 24); Cu (Z = 29); Ar = 18 core electrons.",
        front: "Why do Chromium (Z=24) and Copper (Z=29) violate the normal Aufbau pattern?",
        back: "Symmetry and maximum exchange energy make 3d⁵4s¹ and 3d¹⁰4s¹ lower in energy than 3d⁴4s² and 3d⁹4s².",
        trap: "Do not forget radial node count for orbitals: nodes = n − l − 1.",
      },
      {
        kind: "Using a formula",
        category: "formula",
        sectionTitle: "Hydrogen-Like Species",
        formula: "Eₙ = −13.6 × (Z² / n²) eV",
        explanation:
          "For any single-electron species (H, He⁺, Li²⁺), orbital energy depends strictly on n alone — all subshells with the same n (like 2s and 2p) are degenerate.",
        variables: "Eₙ = energy of nth shell (eV); Z = atomic number; n = shell number (1, 2, 3…).",
        front: "Give the Bohr energy formula and degeneracy rule for hydrogen-like species.",
        back: "Eₙ = −13.6 Z²/n² eV. Same n implies equal energy (2s = 2p = 2d in one-electron ions).",
        trap: "Bohr formula fails for multi-electron atoms because of electron-electron repulsion and shielding.",
      },
    ];
  }

  if (ch.name === "Centre of Mass & Collisions") {
    return [
      {
        kind: "Using a formula",
        category: "formula",
        sectionTitle: "formulas",
        formula: "r_cm = (Σ mᵢ rᵢ) / (Σ mᵢ)",
        explanation:
          "The position vector of the centre of mass of a system of discrete particles is the mass-weighted average of their individual position vectors measured from any fixed origin.",
        variables: "r_cm = COM position vector; mᵢ = mass of ith particle; rᵢ = position vector of ith particle.",
        front: "Write the general position formula for Centre of Mass of a discrete particle system.",
        back: "r_cm = (m₁r₁ + m₂r₂ + … + mₙrₙ) / (m₁ + m₂ + … + mₙ). Independent of the choice of origin.",
        trap: "COM does not have to lie inside the physical body (e.g., hollow ring or L-shaped rod).",
      },
      {
        kind: "Using a formula",
        category: "formula",
        sectionTitle: "formulas",
        formula: "r_cm = (∫ r dm) / (∫ dm)",
        explanation:
          "For a continuous rigid body with non-uniform or uniform density, replace discrete summation with integration over infinitesimal mass elements dm.",
        variables: "r = position of mass element dm; dm = ρ dV (3D), σ dA (2D), or λ dx (1D).",
        front: "How is the centre of mass computed for continuous mass distributions?",
        back: "Integrate r_cm = (∫ r dm) / M. Remember semicircle wire: 2R/π, semicircular disc: 4R/3π, solid hemisphere: 3R/8.",
        trap: "Never mix up 4R/3π (solid semicircle plate) with 2R/π (thin semicircular wire).",
      },
      {
        kind: "Concept",
        category: "concept",
        sectionTitle: "Cavity Method",
        formula: "x_cm = (m₁x₁ − m₂x₂) / (m₁ − m₂)",
        explanation:
          "To locate the COM of a body with a hole/cavity, treat the removed part as a negative mass placed at the cavity's geometric centre and superimpose it on the complete solid.",
        variables: "m₁ = mass of full body; m₂ = mass of removed cavity; x₁, x₂ = respective COM positions.",
        front: "Explain the negative-mass (cavity) trick for finding COM of bodies with holes.",
        back: "COM shifts AWAY from the cavity: x_cm = (m₁x₁ − m₂x₂)/(m₁ − m₂). Use area ratio for 2D sheets and volume ratio for 3D solids.",
        trap: "For uniform 2D discs, mass is proportional to R² (not R); for spheres, proportional to R³.",
      },
      {
        kind: "Using a formula",
        category: "formula",
        sectionTitle: "Collision Dynamics",
        formula: "e = (v₂ − v₁) / (u₁ − u₂)",
        explanation:
          "The coefficient of restitution measures the ratio of relative speed of separation after collision to the relative speed of approach before collision along the line of impact.",
        variables: "e = restitution coefficient (0 ≤ e ≤ 1); u₁, u₂ = initial velocities; v₁, v₂ = final velocities.",
        front: "Define coefficient of restitution e along the line of impact.",
        back: "e = (relative velocity of separation) / (relative velocity of approach). e = 1 (elastic), 0 < e < 1 (inelastic), e = 0 (perfectly inelastic).",
        trap: "Apply e strictly along the COMMON NORMAL (line of impact), never perpendicular to it!",
      },
    ];
  }

  if (ch.name === "Chemical Bonding & Molecular Structure") {
    return [
      {
        kind: "Using a formula",
        category: "formula",
        sectionTitle: "Ionic Bonding, Resonance & Polarity",
        formula: "|ΔH_{latt}| ∝ |z_+ z_-| / r_0",
        explanation:
          "Lattice-enthalpy magnitude increases with ionic charge product and decreases as the equilibrium interionic distance increases.",
        variables: "ΔH_latt = lattice enthalpy; z_+, z_- = ionic charges; r_0 = equilibrium interionic distance.",
        front: "How does lattice enthalpy depend on ionic charges and interionic distance?",
        back: "|ΔH_latt| ∝ |z_+ z_-| / r_0. Higher charge product and smaller ionic radii produce much stronger ionic lattices.",
        trap: "Charge product dominates over radius when comparing +2/−2 vs +1/−1 salts (e.g., MgO vs NaF).",
      },
      {
        kind: "Using a formula",
        category: "formula",
        sectionTitle: "Dipole Moment & Polarity",
        formula: "μ = q × d",
        explanation:
          "Dipole moment equals the magnitude of separated partial charge multiplied by the bond length, pointing from the positive to negative end.",
        variables: "μ = dipole moment (Debye); q = charge magnitude; d = bond separation.",
        front: "Write the relation for dipole moment and state when symmetric molecules have μ = 0.",
        back: "μ = q × d. Symmetric geometries (CO₂, BF₃, CCl₄, SF₆) cancel individual bond dipoles to give net μ = 0.",
        trap: "NH₃ has much larger dipole moment than NF₃ because N–H dipoles add with the lone pair dipole while N–F dipoles oppose it!",
      },
      {
        kind: "Using a formula",
        category: "formula",
        sectionTitle: "Molecular Orbital Theory",
        formula: "BO = (N_b − N_a) / 2",
        explanation:
          "Bond order equals half the difference between electrons in bonding molecular orbitals and antibonding molecular orbitals. Higher BO implies shorter, stronger bonds.",
        variables: "BO = bond order; N_b = bonding electrons; N_a = antibonding electrons.",
        front: "Give the MOT bond order formula and explain O₂ paramagnetism.",
        back: "BO = (N_b − N_a)/2. O₂ has 2 unpaired electrons in π*2p orbitals, making it paramagnetic with BO = 2.",
        trap: "Remember s–p mixing flips σ2pz above π2p for species with ≤14 total electrons (B₂, C₂, N₂).",
      },
    ];
  }

  return [];
}

export function getChapterFlashcards(
  chapterId: string,
  customCards: Flashcard[] = []
): Flashcard[] {
  if (!DECK_CACHE[chapterId]) {
    const ch = COMBINED_BY_ID[chapterId];
    if (!ch) return [];
    DECK_CACHE[chapterId] = buildVariableDeck(ch);
  }
  const userCards = customCards.filter((c) => c.chapterId === chapterId);
  if (userCards.length === 0) return DECK_CACHE[chapterId];
  return [
    ...DECK_CACHE[chapterId],
    ...userCards.map((c, idx) => ({
      ...c,
      index: DECK_CACHE[chapterId].length + idx + 1,
    })),
  ];
}

function buildVariableDeck(ch: ChapterData): Flashcard[] {
  const targetCount = getChapterCardCount(ch);
  const cards: Flashcard[] = [];
  const fCount = ch.keyFormulas.length;
  const eCount = ch.exceptions.length;
  const tCount = ch.examTraps.length;
  const topicCount = ch.topics.length;

  const pushCard = (
    kind: FlashcardKind,
    category: "concept" | "formula",
    sectionTitle: string,
    formula: string,
    explanation: string,
    variables: string,
    front: string,
    back: string,
    trap?: string
  ) => {
    if (cards.length >= targetCount) return;
    cards.push({
      id: `${ch.id}-fc-${cards.length + 1}`,
      chapterId: ch.id,
      index: cards.length + 1,
      kind,
      category,
      sectionTitle,
      formula,
      explanation,
      variables,
      front,
      back,
      trap,
    });
  };

  // 1. Hand-crafted signature anchor cards first
  for (const sig of getSignatureCards(ch)) {
    pushCard(
      sig.kind,
      sig.category,
      sig.sectionTitle || sig.kind.toLowerCase(),
      sig.formula || ch.keyFormulas[0]?.expr || ch.name,
      sig.explanation || sig.back,
      sig.variables || inferVariablesText(sig.formula || "", ch),
      sig.front,
      sig.back,
      sig.trap
    );
  }

  // 2. Direct Key Formula Textbook Cards
  for (let i = 0; i < fCount; i++) {
    const f = ch.keyFormulas[i];
    pushCard(
      "Using a formula",
      "formula",
      "formulas",
      f.expr,
      `${f.name}: ${f.note}`,
      inferVariablesText(f.expr, ch),
      `Write the exact expression and validity condition for: ${f.name}.`,
      `${f.expr} — ${f.note}`,
      ch.examTraps[i % tCount]
    );
  }

  // 3. Every Syllabus Topic — Formula & Explanation Card
  for (let i = 0; i < topicCount; i++) {
    const topic = ch.topics[i];
    const isFormula = i % 2 === 0;
    pushCard(
      isFormula ? "Using a formula" : "Concept",
      isFormula ? "formula" : "concept",
      isFormula ? "formulas" : "concepts",
      topic.formula,
      `${topic.theory}`,
      inferVariablesText(topic.formula, ch),
      isFormula
        ? `How do you apply the governing relation for "${topic.name}" in ${ch.name}?`
        : `Explain the core principle behind "${topic.name}" in ${ch.name}.`,
      `${topic.theory} Worked example: ${topic.example}`,
      topic.trap
    );
  }

  // 4. Worked Application Cards across all 12 topics
  for (let i = 0; i < topicCount; i++) {
    const topic = ch.topics[i];
    pushCard(
      "Concept",
      "concept",
      topic.name,
      topic.formula,
      `${topic.example}`,
      `Topic: ${topic.name} · PYQ Frequency: ×${topic.frequency} · 2027 Chance: ${topic.chance2027}%`,
      `Standard JEE application in "${topic.name}": what is the quickest approach?`,
      `${topic.example} Key law: ${topic.formula}.`,
      topic.trap
    );
  }

  // 5. Core Definitions & Exceptions
  pushCard(
    "Definition",
    "concept",
    "definitions",
    ch.keyFormulas[0]?.expr || ch.name,
    `${ch.summary} Mapped to ${ch.ncertRef} (Class ${ch.classLevel} ${ch.subject}).`,
    `Weightage: ~${ch.qsPerPaper} Qs/paper · Easy PYQs: ${ch.easyPct}% · Trend: ${ch.trend}.`,
    `What is the core scope and NCERT foundation of ${ch.name}?`,
    `${ch.summary} Expected weightage is ~${ch.qsPerPaper} Qs/paper with ${ch.chance2027}% probability.`,
    ch.examTraps[0]
  );

  for (let i = 0; i < eCount; i++) {
    const exc = ch.exceptions[i];
    const f = ch.keyFormulas[i % fCount];
    pushCard(
      "Exception",
      "concept",
      "exceptions",
      `Exception · ${f.name}`,
      `${exc} Always verify this edge case before locking your answer in multi-correct or assertion-reason questions.`,
      `Cross-check relation: ${f.expr}`,
      `What key exception holds in ${ch.name} regarding ${f.name}?`,
      `${exc}`,
      ch.examTraps[i % tCount]
    );
  }

  // 6. Exam Trap Cards
  for (let i = 0; i < tCount; i++) {
    const trap = ch.examTraps[i];
    const f = ch.keyFormulas[(i + 1) % fCount];
    pushCard(
      "Exam trap",
      "concept",
      "exam traps",
      `Avoid: −1 Mark Trap`,
      `${trap} Always cross-check dimensions, signs, and boundary conditions using ${f.expr}.`,
      `Safety check formula: ${f.expr} (${f.note})`,
      `Exam trap alert in ${ch.name}: what mistake costs students −1 mark most often?`,
      `${trap} Safe rule: ${f.name} → ${f.expr}.`,
      trap
    );
  }

  // 7. Dynamically expand until reaching the chapter's exact targetCount (50 to 120!)
  const drillAngles: {
    kind: FlashcardKind;
    cat: "concept" | "formula";
    sec: string;
    build: (idx: number, topic: ChapterData["topics"][number], f: ChapterData["keyFormulas"][number], exc: string, trap: string) => {
      formula: string;
      explanation: string;
      variables: string;
      front: string;
      back: string;
    };
  }[] = [
    {
      kind: "Using a formula",
      cat: "formula",
      sec: "formulas",
      build: (idx, topic, f) => ({
        formula: f.expr,
        explanation: `Applied in "${topic.name}": ${f.note} Combining this with limiting-value inspection cuts solving time dramatically on numerical items.`,
        variables: inferVariablesText(f.expr, ch),
        front: `Formula Drill #${idx + 1}: When a problem asks about "${topic.name}", which formula applies first?`,
        back: `${f.name}: ${f.expr}. Validity: ${f.note}`,
      }),
    },
    {
      kind: "Concept",
      cat: "concept",
      sec: "concepts",
      build: (_idx, topic, f) => ({
        formula: topic.name,
        explanation: `${topic.theory} This concept accounts for ~${topic.frequency} past-year appearances across ${ch.name}.`,
        variables: `Anchor equation: ${topic.formula} · Linked rule: ${f.expr}`,
        front: `Conceptual Check: Why does "${topic.name}" remain a high-yield area (${topic.chance2027}% chance)?`,
        back: `${topic.theory} Example check: ${topic.example}`,
      }),
    },
    {
      kind: "Exam trap",
      cat: "concept",
      sec: "exam traps",
      build: (_idx, topic, f, _exc, trap) => ({
        formula: `Check → ${topic.formula}`,
        explanation: `${topic.trap} Secondary pitfall in ${ch.name}: ${trap}`,
        variables: `Verify against: ${f.expr}`,
        front: `Boundary Audit on "${topic.name}": What check stops a silly error?`,
        back: `${topic.trap} Confirm sign conventions and units with ${f.expr}.`,
      }),
    },
    {
      kind: "Exception",
      cat: "concept",
      sec: "exceptions",
      build: (_idx, topic, f, exc) => ({
        formula: "Edge Case Check",
        explanation: `In "${topic.name}", watch for: ${exc} Do not blindly apply textbook shortcuts without confirming initial assumptions.`,
        variables: `Standard rule: ${f.expr}`,
        front: `Edge Case Audit: When does the routine shortcut in "${topic.name}" fail?`,
        back: `${exc} Revert to first principles (${f.expr}).`,
      }),
    },
    {
      kind: "Definition",
      cat: "concept",
      sec: "definitions",
      build: (_idx, topic, f) => ({
        formula: f.name,
        explanation: `${topic.example} Keep the physical/mathematical meaning of ${f.name} sharp for assertion-reason statements.`,
        variables: `Formula: ${f.expr} · Ref: ${ch.ncertRef}`,
        front: `Define the working meaning of "${topic.name}" in ${ch.name} for JEE assertion-reason questions.`,
        back: `${topic.theory} Anchor law: ${f.expr}.`,
      }),
    },
  ];

  // Add special chapter-specific high-yield deep cards for Mega chapters like Centre of Mass!
  if (ch.name === "Centre of Mass & Collisions") {
    const comExtras: [string, string, string, string][] = [
      ["x_cm(ring half) = 2R / π", "A uniform semicircular wire (ring half) of radius R has its centre of mass on the axis of symmetry at distance 2R/π from the centre.", "R = radius of semicircular wire; measured perpendicular to diameter.", "Remember: thin curved arc has higher COM than filled disc!"],
      ["y_cm(disc half) = 4R / 3π", "A uniform semicircular lamina (disc half) of radius R has its centre of mass at 4R/(3π) from the flat diameter along the symmetry axis.", "R = radius of semicircular plate.", "Do not confuse with 2R/π (wire) or 3R/8 (solid hemisphere)."],
      ["y_cm(solid hemisphere) = 3R / 8", "A uniform solid hemisphere of radius R has its centre of mass at height 3R/8 above the flat circular base.", "R = radius of solid hemisphere.", "Solid hemisphere COM (0.375 R) is lower than hollow hemisphere (0.5 R)."],
      ["y_cm(hollow hemisphere) = R / 2", "A uniform hollow hemispherical shell of radius R has its centre of mass at distance R/2 from the centre of its flat circular opening.", "R = radius of thin hemispherical shell.", "Shell mass concentrates farther from base than solid volume."],
      ["y_cm(solid cone) = h / 4", "A uniform solid right circular cone of height h has its centre of mass at distance h/4 from the circular base (3h/4 from vertex).", "h = perpendicular height of the cone.", "Always verify whether the question measures distance from base or apex!"],
      ["y_cm(hollow cone) = h / 3", "A uniform hollow conical shell (without base) of height h has its centre of mass at h/3 from the base (2h/3 from vertex).", "h = vertical height of conical shell.", "Hollow cone = h/3; solid cone = h/4."],
      ["M v_cm = F_ext · t (Impulse)", "If net external force on a system is zero (F_ext = 0), then v_cm remains strictly constant even when internal explosions or collisions happen.", "M = total system mass; v_cm = COM velocity; F_ext = net external force.", "Internal forces ALWAYS cancel in pairs by Newton's 3rd Law."],
      ["ΔK_loss = ½ μ (1 − e²)(u₁ − u₂)²", "The kinetic energy lost during a direct head-on collision depends on reduced mass μ = m₁m₂/(m₁+m₂), coefficient e, and relative approach speed.", "μ = m₁m₂/(m₁+m₂); e = restitution coefficient; u₁−u₂ = approach speed.", "Loss is maximum when e = 0 (perfectly inelastic), zero when e = 1."],
      ["hₙ = e²ⁿ h₀", "A ball dropped from height h₀ onto a fixed horizontal floor rebounds to height e² after 1st bounce and e²ⁿ after the nth bounce.", "h₀ = drop height; e = restitution coefficient; n = bounce count.", "Total distance = h₀(1+e²)/(1−e²); total time = √(2h₀/g)·(1+e)/(1−e)."],
      ["v_f = v_0 + u_rel ln(m₀ / m)", "Tsiolkovsky rocket equation for variable-mass propulsion in free space where exhaust gas exits at relative speed u_rel.", "m₀ = initial mass; m = remaining mass; u_rel = exhaust speed relative to rocket.", "Remember F_thrust = |dm/dt| · u_rel."],
    ];
    for (const [formula, explanation, variables, trap] of comExtras) {
      pushCard(
        "Using a formula",
        "formula",
        "formulas",
        formula,
        explanation,
        variables,
        `Standard COM & Collision Result: Recall ${formula.split("=")[0].trim()}.`,
        `${formula}. ${explanation}`,
        trap
      );
    }
  }

  let loopIdx = 0;
  while (cards.length < targetCount) {
    const angle = drillAngles[loopIdx % drillAngles.length];
    const topic = ch.topics[loopIdx % topicCount];
    const f = ch.keyFormulas[(loopIdx + Math.floor(loopIdx / 3)) % fCount];
    const exc = ch.exceptions[loopIdx % eCount];
    const trap = ch.examTraps[loopIdx % tCount];
    const payload = angle.build(loopIdx, topic, f, exc, trap);
    pushCard(
      angle.kind,
      angle.cat,
      angle.sec,
      payload.formula,
      payload.explanation,
      payload.variables,
      payload.front,
      payload.back,
      trap
    );
    loopIdx++;
  }

  return cards.slice(0, targetCount);
}

const ALL_DECK_COUNTS = COMBINED_CHAPTERS.map((ch) => getChapterCardCount(ch));

export const FLASHCARD_STATS = {
  totalDecks: COMBINED_CHAPTERS.length,
  minCardsPerDeck: Math.min(...ALL_DECK_COUNTS),
  maxCardsPerDeck: Math.max(...ALL_DECK_COUNTS),
  totalCards: ALL_DECK_COUNTS.reduce((sum, n) => sum + n, 0),
};
