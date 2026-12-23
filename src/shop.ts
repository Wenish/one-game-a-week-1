import { isCard } from "./shared/collection.js";
import { db } from "./storage.js";

const save = db.prepare("INSERT INTO stock VALUES (?, ?) ON CONFLICT (card) DO UPDATE SET count = excluded.count");

/** The single cards the cashier has: what players sold, less what others bought. Every café floor shares it. */
export const stock = new Map<string, number>(
  db.prepare("SELECT card, count FROM stock WHERE count > 0").all().map((row) => [row.card as string, row.count as number] as const).filter(([card]) => isCard(card)),
);

/** Puts copies of a card on the shelf, or takes them off. */
export function restock(card: string, by: number) {
  const count = (stock.get(card) ?? 0) + by;
  save.run(card, count);
  if (count > 0) { stock.set(card, count); } else { stock.delete(card); }
}
