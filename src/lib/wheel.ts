/**
 * Lógica pura da roleta (sem React/DOM): geometria, cores e sorteio.
 * Convenção: ângulo 0 = eixo X positivo do canvas; o ponteiro fica no topo (-90°).
 * O setor i ocupa [i·a, (i+1)·a] antes da rotação, com a = 2π / n.
 */
export const TAU = Math.PI * 2;

/** Fonte única do tempo do giro: a roleta e o áudio (fade-out) usam este valor. */
export const SPIN_DURATION_MS = 10000;
/** Voltas completas além do ângulo até o vencedor (mais voltas = mais velocidade). */
export const SPIN_TURNS = 12;
const POINTER_ANGLE = -Math.PI / 2;

type Tone = { bg: string; fg: string };

const TONES: readonly Tone[] = [
  { bg: "#184860", fg: "#FFFFFF" },
  { bg: "#c8d5e5", fg: "#000000" },
  { bg: "#c37452", fg: "#FFFFFF" },
  { bg: "#F6EBDD", fg: "#000000" },
  { bg: "#D7AC81", fg: "#000000" },
];

// const TONES: readonly Tone[] = [
//   { bg: "#1B3B48", fg: "#FFFFFF" }, // Azul Petróleo Escuro
//   { bg: "#B87333", fg: "#FFFFFF" }, // Cobre
//   { bg: "#F5F3EF", fg: "#000000" }, // Off-White
//   { bg: "#A3A8AA", fg: "#000000" }, // Cinza Suave
//   { bg: "#315765", fg: "#FFFFFF" }, // Azul Petróleo Suavizado
// ];

// const TONES: readonly Tone[] = [
//   { bg: "#4A3525", fg: "#FFFFFF" },
//   { bg: "#C87D55", fg: "#FFFFFF" },
//   { bg: "#E6DCCF", fg: "#000000" },
//   { bg: "#FAF8F5", fg: "#000000" },
//   { bg: "#91694F", fg: "#FFFFFF" },
// ];

// const TONES: readonly Tone[] = [
//   { bg: "#1B3B48", fg: "#FFFFFF" }, // Azul Petróleo
//   { bg: "#B87333", fg: "#FFFFFF" }, // Cobre
//   { bg: "#E6DCCF", fg: "#000000" }, // Areia
//   { bg: "#4A3525", fg: "#FFFFFF" }, // Marrom Café
//   { bg: "#FAF8F5", fg: "#000000" }, // Branco Quente
//   { bg: "#A3A8AA", fg: "#000000" }, // Cinza Suave
// ];

const EXTRA_TONE: Tone = { bg: "#7A5238", fg: "#FFFFFF" };

/** Cor por posição; o último setor nunca repete a cor do primeiro. */
export const toneFor = (index: number, count: number): Tone => {
  const tone = TONES[index % TONES.length];
  if (count > 1 && index === count - 1 && index % TONES.length === 0)
    return EXTRA_TONE;
  return tone;
};

const mod = (value: number, base: number) => ((value % base) + base) % base;

/** Índice sorteado de forma uniforme, com fonte criptográfica quando disponível. */
export const pickIndex = (count: number): number => {
  if (count <= 0) throw new Error("pickIndex: lista vazia");
  const buf = new Uint32Array(1);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const limit = Math.floor(0x100000000 / count) * count; // evita viés de módulo
    do crypto.getRandomValues(buf);
    while (buf[0] >= limit);
    return buf[0] % count;
  }
  return Math.floor(Math.random() * count);
};

/** Qual setor está sob o ponteiro para uma rotação dada. */
export const indexAtPointer = (rotation: number, count: number): number => {
  const sector = TAU / count;
  const local = mod(POINTER_ANGLE - rotation, TAU);
  return Math.min(count - 1, Math.floor(local / sector));
};

/**
 * Rotação final que deixa o setor `index` sob o ponteiro, partindo de `current`.
 * O ponto de parada fica entre 15% e 85% do setor (nunca na divisa).
 */
export const targetRotation = (
  current: number,
  index: number,
  count: number,
  turns: number,
): number => {
  const sector = TAU / count;
  const within = 0.15 + Math.random() * 0.7;
  const wanted = mod(POINTER_ANGLE - (index + within) * sector, TAU);
  const delta = mod(wanted - current, TAU);
  return current + delta + turns * TAU;
};

/**
 * Desaceleração progressiva. Cúbica (e não quártica): a quártica concentra ~94% do
 * giro na primeira metade e a roleta "se arrasta" por vários segundos no final.
 * Com a cúbica a roleta ainda gira visivelmente até perto do fim e para com suspense.
 */
export const easeOut = (t: number): number => 1 - Math.pow(1 - t, 3);
