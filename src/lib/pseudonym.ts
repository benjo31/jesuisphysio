/**
 * Pseudo jetable propose aux contributeurs sans compte. Le but est de leur
 * eviter la page blanche : le champ arrive pre-rempli et reste modifiable.
 */
const ADJECTIVES = [
  "attentif",
  "curieux",
  "tenace",
  "lucide",
  "patient",
  "obstine",
  "franc",
  "serein",
  "vigilant",
  "pose",
  "direct",
  "engage",
];

const NOUNS = [
  "cabinet",
  "plateau",
  "gymnase",
  "sentier",
  "chalet",
  "leman",
  "jorat",
  "vallon",
  "quai",
  "pavillon",
  "atelier",
  "belvedere",
];

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

export function randomPseudonym(): string {
  const n = 10 + Math.floor(Math.random() * 89);
  return `${pick(NOUNS)}-${pick(ADJECTIVES)}-${n}`;
}
