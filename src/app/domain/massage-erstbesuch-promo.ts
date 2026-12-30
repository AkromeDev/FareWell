/**
 * Die Erstbesuch-Aktion für die Massagen bei Mykola im Januar 2027 (JC, 30.12.2026:
 * „For first timers I will continue to do it at -50% and for people that want to come
 * back it is -40%, this should be clear everywhere“): 50 % mit dem Code NEU50 für die
 * erste Massage bei Mykola, einzugeben bei der Onlinebuchung über Salonkee, für Termine
 * bis 31.01.2027. Wer schon bei ihm war, bekommt 40 % mit JANUAR40
 * (massage-januar-promo.ts).
 *
 * Salonkee ist die Wahrheit für den Code: er ist dort am 30.12.2026 angelegt worden
 * (gültig vom 30.12.2026 bis 31.01.2027, „Nur einmal pro Kunde“) und gilt für dieselben
 * vier Leistungen von Mykola wie JANUAR40. Die Aromaöl Massage und die 5er- und
 * 10er-Karte sind ausgenommen. Salonkee kennt keine Einstellung „nur Neukund:innen“:
 * der Code lässt sich je Kundenkonto einmal einlösen, den ersten Besuch prüft der Salon.
 *
 * Wie die Januar-Aktion die eine Quelle für die Anzeigenseite
 * (/promotionen/massage-nikolaj-nuernberg), die Preisliste (/price#massage-nikolaj),
 * die Massage-Seite (/behandlungen/massage) und die Übersicht /promotionen. Jede dieser
 * Stellen fragt erstbesuchMassageActive(): ab dem 30.12.2026, 00:00 Uhr, bis zum
 * 31.01.2027, 23:59 Uhr (Europe/Berlin). Sie steht vor der Januar-Aktion, weil sie die
 * bessere ist und die Meta-Anzeigen im Januar beide nennen.
 */
export const ERSTBESUCH_MASSAGE = {
  code: 'NEU50',
  percent: 50,
  /** Die Termine, für die der Code gilt, wie die Seiten sie nennen. */
  period: { de: 'bis 31.01.2027', en: 'until 31 January 2027' },
  /** Der erste Augenblick mit Aktion: 30.12.2026, 00:00 Uhr MEZ = 29.12.2026, 23:00 Uhr UTC (wie in Salonkee). */
  startsAt: Date.UTC(2026, 11, 29, 23, 0, 0),
  /** Der erste Augenblick ohne Aktion: 01.02.2027, 00:00 Uhr MEZ = 31.01.2027, 23:00 Uhr UTC. */
  endsAt: Date.UTC(2027, 0, 31, 23, 0, 0),
  /** Der Schalter. Zum Pausieren hier `true` setzen und den Code in Salonkee abschalten. */
  paused: false as boolean,
} as const;

/** true vom 30.12.2026, 00:00 Uhr, bis einschließlich 31.01.2027, 23:59 Uhr (Europe/Berlin), außer pausiert. */
export function erstbesuchMassageActive(now: number = Date.now(), paused: boolean = ERSTBESUCH_MASSAGE.paused): boolean {
  return !paused && now >= ERSTBESUCH_MASSAGE.startsAt && now < ERSTBESUCH_MASSAGE.endsAt;
}

/** Der Preis mit dem Code: die Hälfte des regulären Preises. */
export function erstbesuchMassagePrice(regular: number): number {
  return (regular * (100 - ERSTBESUCH_MASSAGE.percent)) / 100;
}
