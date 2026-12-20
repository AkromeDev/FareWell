/**
 * Die Januar-Aktion für die Massagen bei Mykola (JC, 20.12.2026: „The january offer
 * is exactly the same than December but with only 40%“): 40 % mit dem Code JANUAR40,
 * einzugeben bei der Onlinebuchung über Salonkee, für Termine bis 31.01.2027.
 * Salonkee ist die Wahrheit für den Code: er ist dort am 20.12.2026 angelegt worden
 * (gültig vom 21.12.2026 bis 31.01.2027) und gilt für dieselben vier Leistungen von
 * Mykola wie DEZEMBER50. Die 5er- und 10er-Karte sind ausgenommen.
 *
 * Wie die Dezember-Aktion (massage-dezember-promo.ts) die eine Quelle für die
 * Anzeigenseite (/promotionen/massage-nikolaj-nuernberg), die Preisliste
 * (/price#massage-nikolaj) und die Übersicht /promotionen. Jede dieser Stellen fragt
 * januarMassageActive(): ab dem 21.12.2026, 00:00 Uhr, bis zum 31.01.2027, 23:59 Uhr
 * (Europe/Berlin). Bis 31.12.2026 stehen beide Aktionen nebeneinander, die Januar-Aktion
 * vorn, weil die Anzeigen im Januar auf sie zeigen.
 */
export const JANUAR_MASSAGE = {
  code: 'JANUAR40',
  percent: 40,
  /** Die Termine, für die der Code gilt, wie die Seiten sie nennen. */
  period: { de: 'bis 31.01.2027', en: 'until 31 January 2027' },
  /** Der erste Augenblick mit Aktion: 21.12.2026, 00:00 Uhr MEZ = 20.12.2026, 23:00 Uhr UTC (wie in Salonkee). */
  startsAt: Date.UTC(2026, 11, 20, 23, 0, 0),
  /** Der erste Augenblick ohne Aktion: 01.02.2027, 00:00 Uhr MEZ = 31.01.2027, 23:00 Uhr UTC. */
  endsAt: Date.UTC(2027, 0, 31, 23, 0, 0),
  /** Der Schalter. Zum Pausieren hier `true` setzen und den Code in Salonkee abschalten. */
  paused: false as boolean,
} as const;

/** true vom 21.12.2026, 00:00 Uhr, bis einschließlich 31.01.2027, 23:59 Uhr (Europe/Berlin), außer pausiert. */
export function januarMassageActive(now: number = Date.now(), paused: boolean = JANUAR_MASSAGE.paused): boolean {
  return !paused && now >= JANUAR_MASSAGE.startsAt && now < JANUAR_MASSAGE.endsAt;
}

/** Der Preis mit dem Code: 60 % des regulären Preises. */
export function januarMassagePrice(regular: number): number {
  return Math.round(regular * (100 - JANUAR_MASSAGE.percent)) / 100;
}
