/**
 * Die Dezember-Aktion für die Massagen bei Nikolaj (JC, 30.11.2026): 50 % mit dem
 * Code DEZEMBER50, einzugeben bei der Onlinebuchung über Salonkee, für Termine vom
 * 01.12. bis 31.12.2026. Salonkee ist die Wahrheit für den Code: er ist dort am
 * 30.11.2026 angelegt worden und gilt für jede Massage von Nikolaj. Die 5er- und
 * 10er-Karte sind ausgenommen. ERSTEBEHANDLUNG gilt weiterhin nicht für Massagen.
 *
 * Die eine Quelle für die Anzeigenseite (/promotionen/massage-nikolaj-nuernberg),
 * die Preisliste (/price#massage-nikolaj) und die Übersicht /promotionen. Jede
 * dieser Stellen fragt dezemberMassageActive(): nach dem 31.12.2026, 23:59 Uhr
 * (Europe/Berlin) zeigt keine mehr die Aktion, ohne dass jemand etwas entfernt.
 * Die vorgerenderten Seiten verlieren sie beim ersten Build im Januar; bis dahin
 * nimmt die App sie beim Laden im Browser heraus.
 */
export const DEZEMBER_MASSAGE = {
  code: 'DEZEMBER50',
  percent: 50,
  /** Die Termine, für die der Code gilt, wie die Seiten sie nennen. */
  period: { de: '01.12. bis 31.12.2026', en: '1 to 31 December 2026' },
  /**
   * Der erste Augenblick ohne Aktion: 01.01.2027, 00:00 Uhr in Nürnberg. Im
   * Winter gilt dort MEZ (UTC+1), also 31.12.2026, 23:00 Uhr UTC.
   */
  endsAt: Date.UTC(2026, 11, 31, 23, 0, 0),
  /**
   * Der Schalter. Vom 04.12. bis 08.12.2026 pausiert (JC), solange Groupon die drei
   * Kampagnen für Mykola prüfte; seit 08.12.2026 wieder an (JC: „activate the promo
   * again on the website, everywhere possible“), der Code in Salonkee ebenso. Zum
   * Pausieren hier `true` setzen und den Code in Salonkee abschalten.
   */
  paused: false as boolean,
} as const;

/** true bis einschließlich 31.12.2026, 23:59 Uhr (Europe/Berlin), außer die Aktion ist pausiert. */
export function dezemberMassageActive(now: number = Date.now(), paused: boolean = DEZEMBER_MASSAGE.paused): boolean {
  return !paused && now < DEZEMBER_MASSAGE.endsAt;
}

/** Der Preis mit dem Code: die Hälfte des regulären Preises. */
export function dezemberMassagePrice(regular: number): number {
  return (regular * (100 - DEZEMBER_MASSAGE.percent)) / 100;
}

/**
 * Ein Betrag mit Cent, wo er welche hat: „47,50 €“, „95 €“; auf Englisch
 * „€47.50“, „€95“.
 */
export function euroAmount(amount: number, lang: 'de' | 'en'): string {
  const whole = Number.isInteger(amount);
  if (lang === 'en') return `€${whole ? amount : amount.toFixed(2)}`;
  return `${whole ? amount : amount.toFixed(2).replace('.', ',')} €`;
}
