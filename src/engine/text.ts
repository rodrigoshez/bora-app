export type Gender = 'm' | 'f';
export type Persona = { name: string; gender: Gender };

/**
 * Resuelve las marcas de personalización del contenido:
 *   {o|a}  → la forma masculina o femenina según tu perfil
 *   {name} → tu nombre
 */
export function personalize(text: string, p: Persona) {
  return text
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m: string, f: string) => (p.gender === 'f' ? f : m))
    .replace(/\{name\}/g, p.name || 'Alex');
}

/** Aplica `personalize` a todos los textos de un objeto (lecciones, pasos…). */
export function personalizeDeep<T>(value: T, p: Persona): T {
  if (typeof value === 'string') return personalize(value, p) as T;
  if (Array.isArray(value)) return value.map((v) => personalizeDeep(v, p)) as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = personalizeDeep(v, p);
    return out as T;
  }
  return value;
}

const stripAccents = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Minúsculas, sin puntuación y con espacios normalizados. */
export function normalize(s: string, { accents = true } = {}) {
  const base = s
    .toLowerCase()
    .replace(/[.,!?¿¡;:"“”…()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return accents ? base : stripAccents(base);
}

/** Separa una frase en "fichas" para los ejercicios de ordenar palabras. */
export function tokenize(s: string) {
  return normalize(s).split(' ').filter(Boolean);
}

export type Verdict = 'correct' | 'accent' | 'wrong';

/**
 * Compara tu respuesta con las aceptadas.
 * Si solo fallan los acentos, cuenta como correcta pero te lo señala.
 */
export function check(answer: string, accepted: string[]): Verdict {
  const a = normalize(answer);
  if (!a) return 'wrong';
  if (accepted.some((x) => normalize(x) === a)) return 'correct';
  const plain = normalize(answer, { accents: false });
  if (accepted.some((x) => normalize(x, { accents: false }) === plain)) return 'accent';
  return 'wrong';
}

export function shuffle<T>(arr: readonly T[], rand = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
