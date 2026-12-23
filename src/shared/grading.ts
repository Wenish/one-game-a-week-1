import type { Rarity } from "./cards.js";

/**
 * One copy of a card. Its grade is there from the start, 1 to 10, and shows as wear on the card. The number is only
 * told once the grading counter has looked at it, and from then on never changes.
 */
export interface Copy {
  /** Which of its owner's copies this is. Where its scratches are comes from it too. */
  id: number;
  grade: number;
  graded: boolean;
}

export const TOP_GRADE = 10;
/** From this grade on a graded card is something special, and the cashier shows it off. */
export const PRIZED = 8;
/** What a grade is called, from 1 up. */
const NAMES = ["Battered", "Rough", "Worn", "Fair", "Good", "Fine", "Excellent", "Near mint", "Mint", "Flawless"];
export const gradeName = (grade: number) => NAMES[grade - 1];

/** Out of 100 new cards, how many have each grade, from 1 up. */
export const NEW_GRADES = [4, 8, 12.5, 17, 20, 18, 12, 6, 2, 0.5];
/** What a graded card is worth, as many times its price without a grade, from 1 up. */
export const GRADE_WORTH = [0.5, 0.6, 0.7, 0.9, 1.1, 1.4, 1.8, 2.5, 4, 10];

/** What grading costs. It's more than most cards gain, so it pays to look at the card first (see the test). */
export const GRADING_FEE: Record<Rarity, number> = { common: 15, uncommon: 30, rare: 45, super: 90 };
/** The chance that a card comes back a grade better: better for cards that look good. */
export const improveChance = (grade: number) => (grade >= TOP_GRADE ? 0 : 0.1 + 0.02 * grade);
/** Once it got better, the chance for each grade more. From 1 to 10 it's one in 37,000. */
export const AGAIN_CHANCE = 0.35;

/** A new copy, without a grade anyone knows. */
export function newCopy(random: () => number): Copy {
  let roll = random() * NEW_GRADES.reduce((sum, weight) => sum + weight), grade = 1;
  while (grade < TOP_GRADE && (roll -= NEW_GRADES[grade - 1]) >= 0) { grade++; }
  return { id: newId(random), grade, graded: false };
}
export const newId = (random: () => number) => Math.floor(random() * 2 ** 31);

/** The grade a card gets at the counter: at least what it looks like, with luck better. */
export function gradeAt(grade: number, random: () => number): number {
  if (random() >= improveChance(grade)) { return grade; }
  do { grade++; } while (grade < TOP_GRADE && random() < AGAIN_CHANCE);
  return grade;
}

/** How many ways there are to be worn for each grade. Which one a copy has comes from its id. */
export const WEAR_LOOKS = 6;
/** How a copy looks, for a match: "7/3", or "7g/3" with a grade. "" is a card that's like new. */
export const lookOf = ({ id, grade, graded }: Copy) => `${grade}${graded ? "g" : ""}/${id % WEAR_LOOKS}`;
export function readLook(look: string | undefined): Copy | null {
  const found = /^(\d+)(g?)\/(\d+)$/.exec(look ?? "");
  return found && { id: Number(found[3]), grade: Number(found[1]), graded: found[2] === "g" };
}

/** What the cashier has is counted by card and condition: "cindra-m1/7", or "cindra-m1/7g" with a grade. */
export const wareKey = (card: string, { grade, graded }: Copy) => `${card}/${grade}${graded ? "g" : ""}`;
/** Reads a `wareKey`. All of a kind look the same on the shelf, so they share an id. Null when it isn't one. */
export function readWare(key: string): { card: string; copy: Copy } | null {
  const found = /^([\w-]+)\/(10|[1-9])(g?)$/.exec(key);
  return found && { card: found[1], copy: { id: 0, grade: Number(found[2]), graded: found[3] === "g" } };
}
