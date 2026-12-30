import {
  DEZEMBER_MASSAGE,
  dezemberMassagePrice,
  euroAmount,
} from 'src/app/domain/massage-dezember-promo';
import { ERSTBESUCH_MASSAGE, erstbesuchMassagePrice } from 'src/app/domain/massage-erstbesuch-promo';
import { JANUAR_MASSAGE, januarMassagePrice } from 'src/app/domain/massage-januar-promo';
import { FULL_BODY_PROMO_SENTENCE, PRICE_TABLES } from '../price/price-data';
import { Bi } from './promotion-page.model';

/**
 * Die laufenden Aktionen, wie in src/llms.txt unter „Aktionen (aktuell)".
 * Eine Quelle für die Übersicht /promotionen und beide Varianten ihres
 * A/B-Tests. Rückseiten-Sätze (fact) stammen wörtlich aus den Aktionsseiten.
 *
 * Eine Aktion mit Enddatum trägt `until`; die Seiten lesen die Liste über
 * currentPromoOffers(), das abgelaufene Aktionen weglässt.
 */

export type OfferId = 'massage' | 'massage-erstbesuch' | 'massage-januar' | 'botox' | 'laser' | 'ipl' | 'elektrolyse' | 'nadelepilation' | 'microneedling';

/** Ein kleiner Rechner auf der Karte: Auswahl → Ergebnis. */
export interface ZoneCalc {
  label: Bi;
  options: readonly string[];
  results: readonly Bi[];
  note: Bi;
}

export interface PromoOffer {
  id: OfferId;
  path: string;
  /** Sprungziel auf der Seite von `path`, ohne „#“. */
  fragment?: string;
  tag: Bi;
  title: Bi;
  text: Bi;
  /** Kurzer Name auf der Karte der Drehbühne. */
  short: Bi;
  /** Der Wert, groß gesetzt: „50 %" oder „ab 89 €". */
  value: Bi;
  /** Derselbe Wert ohne „ab", für die große Ziffer im Hintergrund. */
  figure: Bi;
  image: string;
  imageAlt: Bi;
  imagePos: string;
  withCode: boolean;
  /** Der Code dieser Aktion, wenn es nicht der Neukunden-Code PROMO_CODE ist. */
  code?: string;
  /** Die Bedingungen unter dem Code, wenn es nicht die des Neukunden-Codes sind. */
  codeNote?: Bi;
  /** Eigener Buchungslink bei Salonkee; ohne Angabe BOOKING_URL. */
  bookingUrl?: string;
  /** Erster Augenblick, in dem die Aktion gezeigt wird (Millisekunden seit 1970); ohne Angabe sofort. */
  from?: number;
  /** Erster Augenblick, in dem die Aktion nicht mehr gezeigt wird (Millisekunden seit 1970). */
  until?: number;
  /** true: die Aktion ist vorübergehend ausgesetzt und wird nirgends gezeigt. */
  paused?: boolean;
  fact: Bi;
  foot: Bi;
  zones?: ZoneCalc;
}

export const PROMO_CODE = 'ERSTEBEHANDLUNG';
export const BOOKING_URL = 'https://salonkee.de/salon/farewell?lang=de';

const NB = ' ';
const FIFTY: Bi = { de: `50${NB}%`, en: '50%' };
const FORTY: Bi = { de: `40${NB}%`, en: '40%' };
const CODE_FOOT: Bi = { de: `Code ${PROMO_CODE}`, en: `Code ${PROMO_CODE}` };

/** Die Bedingungen des Neukunden-Codes, unter dem Code gezeigt. */
export const NEW_CLIENT_NOTE: Bi = {
  de: 'Gilt für Neukund:innen, Rabatte nicht kombinierbar.',
  en: 'Valid for new clients, discounts not combinable.',
};

/**
 * Bei Nadelepilation (Elektrolyse) gilt ERSTEBEHANDLUNG nur für die erste Stunde
 * (JC, 22.12.2026). In Salonkee hängt der Code deshalb nur an den Sitzungen bis
 * 60 Minuten, nicht an „Sitzung 120 Minuten“.
 */
export const NADEL_FIRST_HOUR_NOTE: Bi = {
  de: 'Gilt für Neukund:innen und nur für die erste Stunde (Sitzung bis 60 Minuten), Rabatte nicht kombinierbar.',
  en: 'Valid for new clients and only for the first hour (session up to 60 minutes), discounts not combinable.',
};

/** Preis einer einzelnen Massage von Nikolaj (60 Min.) aus der Preisliste. */
function massagePrice(de: string): number {
  const price = PRICE_TABLES.massageNikolaj.rows.find((row) => row.de === de && !row.sessions)?.price;
  if (price == null) throw new Error(`promotion-offers: kein Preis für „${de}“ in PRICE_TABLES.massageNikolaj`);
  return price;
}

const SPORT = massagePrice('Sportmassage (kräftig)');
const WELLNESS = massagePrice('Wellnessmassage (sanft)');
const CUPPING = massagePrice('Schröpfmassage (Rücken)');
/** Betrag und Eurozeichen bleiben in einer Zeile. */
const eur = (price: number, lang: 'de' | 'en') => euroAmount(price, lang).replace(' ', NB);
const half = (price: number, lang: 'de' | 'en') => eur(dezemberMassagePrice(price), lang);
const januar = (price: number, lang: 'de' | 'en') => eur(januarMassagePrice(price), lang);
const first = (price: number, lang: 'de' | 'en') => eur(erstbesuchMassagePrice(price), lang);

/**
 * Die Erstbesuch-Aktion der Massagen bei Mykola (src/app/domain/massage-erstbesuch-promo.ts):
 * 50 % auf die erste Massage mit NEU50, vom 30.12.2026 bis 31.01.2027 (JC, 30.12.2026).
 * Sie steht vor der Januar-Aktion (40 % für alle, die wiederkommen), weil sie die bessere
 * ist; die Meta-Anzeigen im Januar nennen beide. Wortwahl wie die Dezember-Aktion.
 */
const MASSAGE_ERSTBESUCH: PromoOffer = {
  id: 'massage-erstbesuch',
  path: '/price',
  fragment: 'massage-nikolaj',
  tag: { de: 'Massage', en: 'Massage' },
  title: { de: 'Dein erster Besuch bei Mykola: 50 % auf deine Massage', en: 'Your first visit with Mykola: 50% off your massage' },
  text: {
    de: `Mit dem Code ${ERSTBESUCH_MASSAGE.code} bei der Onlinebuchung: Sportmassage ${first(SPORT, 'de')} statt ${eur(SPORT, 'de')}, Wellnessmassage ${first(WELLNESS, 'de')} statt ${eur(WELLNESS, 'de')}, Schröpfmassage ${first(CUPPING, 'de')} statt ${eur(CUPPING, 'de')}, je 60 Minuten.`,
    en: `With the code ${ERSTBESUCH_MASSAGE.code} when you book online: sports massage ${first(SPORT, 'en')} instead of ${eur(SPORT, 'en')}, wellness massage ${first(WELLNESS, 'en')} instead of ${eur(WELLNESS, 'en')}, cupping massage ${first(CUPPING, 'en')} instead of ${eur(CUPPING, 'en')}, 60 minutes each.`,
  },
  short: { de: 'Erste Massage bei Mykola', en: 'First massage with Mykola' },
  value: FIFTY,
  figure: FIFTY,
  image: '/assets/images/treatment/massage-back.webp',
  imageAlt: { de: 'Zwei Hände massieren einen Nacken', en: 'Two hands massaging a neck' },
  imagePos: '50% 46%',
  withCode: true,
  code: ERSTBESUCH_MASSAGE.code,
  codeNote: {
    de: `Gilt für deine erste Massage bei Mykola, für Termine ${ERSTBESUCH_MASSAGE.period.de}. Die 5er- und 10er-Karte sind ausgenommen.`,
    en: `Valid for your first massage with Mykola, for appointments ${ERSTBESUCH_MASSAGE.period.en}. The packs of 5 and 10 are excluded.`,
  },
  bookingUrl: 'https://salonkee.de/checkout/farewell?serviceID=238612',
  from: ERSTBESUCH_MASSAGE.startsAt,
  until: ERSTBESUCH_MASSAGE.endsAt,
  get paused() {
    return ERSTBESUCH_MASSAGE.paused;
  },
  fact: {
    de: 'Mykola ist Massagepraktiker (PRIMA Akademie Nürnberg) und massiert seit über 13 Jahren.',
    en: 'Mykola is a massage practitioner (PRIMA Akademie Nuremberg) and has been massaging for more than 13 years.',
  },
  foot: { de: `Code ${ERSTBESUCH_MASSAGE.code}`, en: `Code ${ERSTBESUCH_MASSAGE.code}` },
};

/**
 * Die Januar-Aktion der Massagen bei Mykola (src/app/domain/massage-januar-promo.ts):
 * 40 % mit JANUAR40, vom 21.12.2026 bis 31.01.2027. Sie steht vor der Dezember-Aktion,
 * weil die Meta-Anzeigen im Januar für sie werben; Wortwahl wie die Dezember-Aktion.
 * Seit dem 30.12.2026 ist sie das Angebot für alle, die schon bei Mykola waren; für den
 * ersten Besuch gilt MASSAGE_ERSTBESUCH (50 %).
 */
const MASSAGE_JANUAR: PromoOffer = {
  id: 'massage-januar',
  path: '/price',
  fragment: 'massage-nikolaj',
  tag: { de: 'Massage', en: 'Massage' },
  title: { de: 'Wieder bei Mykola: im Januar 40 % auf jede Massage', en: 'Back with Mykola: 40% off every massage in January' },
  text: {
    de: `Mit dem Code ${JANUAR_MASSAGE.code} bei der Onlinebuchung: Sportmassage ${januar(SPORT, 'de')} statt ${eur(SPORT, 'de')}, Wellnessmassage ${januar(WELLNESS, 'de')} statt ${eur(WELLNESS, 'de')}, Schröpfmassage ${januar(CUPPING, 'de')} statt ${eur(CUPPING, 'de')}, je 60 Minuten.`,
    en: `With the code ${JANUAR_MASSAGE.code} when you book online: sports massage ${januar(SPORT, 'en')} instead of ${eur(SPORT, 'en')}, wellness massage ${januar(WELLNESS, 'en')} instead of ${eur(WELLNESS, 'en')}, cupping massage ${januar(CUPPING, 'en')} instead of ${eur(CUPPING, 'en')}, 60 minutes each.`,
  },
  short: { de: 'Wieder bei Mykola, im Januar', en: 'Back with Mykola, in January' },
  value: FORTY,
  figure: FORTY,
  image: '/assets/images/treatment/massage-back.webp',
  imageAlt: { de: 'Zwei Hände massieren einen Nacken', en: 'Two hands massaging a neck' },
  imagePos: '50% 46%',
  withCode: true,
  code: JANUAR_MASSAGE.code,
  codeNote: {
    de: `Gilt für Termine ${JANUAR_MASSAGE.period.de}. Die 5er- und 10er-Karte sind ausgenommen.`,
    en: `Valid for appointments ${JANUAR_MASSAGE.period.en}. The packs of 5 and 10 are excluded.`,
  },
  bookingUrl: 'https://salonkee.de/checkout/farewell?serviceID=238612',
  from: JANUAR_MASSAGE.startsAt,
  until: JANUAR_MASSAGE.endsAt,
  get paused() {
    return JANUAR_MASSAGE.paused;
  },
  fact: {
    de: 'Mykola ist Massagepraktiker (PRIMA Akademie Nürnberg) und massiert seit über 13 Jahren.',
    en: 'Mykola is a massage practitioner (PRIMA Akademie Nuremberg) and has been massaging for more than 13 years.',
  },
  foot: { de: `Code ${JANUAR_MASSAGE.code}`, en: `Code ${JANUAR_MASSAGE.code}` },
};

/**
 * Die Dezember-Aktion der Massagen bei Nikolaj (src/app/domain/massage-dezember-promo.ts).
 * Sie steht vorn, solange sie läuft, und fällt nach dem 31.12.2026 von selbst weg.
 * „Mehr erfahren“ führt zur Preisliste: die Seite /promotionen/massage-nikolaj-nuernberg
 * ist nur das Ziel der Google-Anzeigen. Wortwahl wie dort: Massagepraktiker, kein
 * Heilversprechen, kein Wort zu seiner Blindheit, kein Foto von ihm.
 */
const MASSAGE_DEZEMBER: PromoOffer = {
  id: 'massage',
  path: '/price',
  fragment: 'massage-nikolaj',
  tag: { de: 'Massage', en: 'Massage' },
  title: { de: 'Im Dezember: 50 % auf jede Massage bei Mykola', en: 'In December: 50% off every massage with Mykola' },
  text: {
    de: `Mit dem Code ${DEZEMBER_MASSAGE.code} bei der Onlinebuchung: Sportmassage ${half(SPORT, 'de')} statt ${eur(SPORT, 'de')}, Wellnessmassage ${half(WELLNESS, 'de')} statt ${eur(WELLNESS, 'de')}, Schröpfmassage ${half(CUPPING, 'de')} statt ${eur(CUPPING, 'de')}, je 60 Minuten.`,
    en: `With the code ${DEZEMBER_MASSAGE.code} when you book online: sports massage ${half(SPORT, 'en')} instead of ${eur(SPORT, 'en')}, wellness massage ${half(WELLNESS, 'en')} instead of ${eur(WELLNESS, 'en')}, cupping massage ${half(CUPPING, 'en')} instead of ${eur(CUPPING, 'en')}, 60 minutes each.`,
  },
  short: { de: 'Jede Massage bei Mykola, im Dezember', en: 'Every massage with Mykola, in December' },
  value: FIFTY,
  figure: FIFTY,
  image: '/assets/images/treatment/massage-back.webp',
  imageAlt: { de: 'Zwei Hände massieren einen Nacken', en: 'Two hands massaging a neck' },
  imagePos: '50% 46%',
  withCode: true,
  code: DEZEMBER_MASSAGE.code,
  codeNote: {
    de: `Gilt für Termine vom ${DEZEMBER_MASSAGE.period.de}. Die 5er- und 10er-Karte sind ausgenommen.`,
    en: `Valid for appointments from ${DEZEMBER_MASSAGE.period.en}. The packs of 5 and 10 are excluded.`,
  },
  bookingUrl: 'https://salonkee.de/checkout/farewell?serviceID=238612',
  until: DEZEMBER_MASSAGE.endsAt,
  get paused() {
    return DEZEMBER_MASSAGE.paused;
  },
  fact: {
    de: 'Mykola ist Massagepraktiker (PRIMA Akademie Nürnberg) und massiert seit über 13 Jahren.',
    en: 'Mykola is a massage practitioner (PRIMA Akademie Nuremberg) and has been massaging for more than 13 years.',
  },
  foot: { de: `Code ${DEZEMBER_MASSAGE.code}`, en: `Code ${DEZEMBER_MASSAGE.code}` },
};

export const PROMO_OFFERS: readonly PromoOffer[] = [
  MASSAGE_ERSTBESUCH,
  MASSAGE_JANUAR,
  MASSAGE_DEZEMBER,
  {
    id: 'botox',
    path: '/behandlungen/botox-nuernberg',
    tag: { de: 'Ästhetische Medizin', en: 'Aesthetic medicine' },
    title: { de: 'Botox in Nürnberg', en: 'Botox in Nuremberg' },
    text: {
      de: 'Bei Dr. med. Andrea Leo, ab 16.11.2026 bei FareWell. Einzelne Regionen ab 89 €, eine Zone 99 €.',
      en: 'With Dr. med. Andrea Leo, at FareWell from 16 November 2026. Single regions from €89, one zone €99.',
    },
    short: { de: 'Botox bei Dr. med. Andrea Leo', en: 'Botox with Dr. med. Andrea Leo' },
    value: { de: `ab${NB}89${NB}€`, en: `from${NB}€89` },
    figure: { de: `89${NB}€`, en: '€89' },
    image: '/assets/images/farewell/studio.webp',
    imageAlt: { de: 'Empfang im FareWell Salon in Nürnberg', en: 'Reception of the FareWell salon in Nuremberg' },
    imagePos: '50% 64%',
    withCode: false,
    fact: {
      de: 'Dr. med. Andrea Leo behandelt persönlich: approbiert seit 2016, seit 2018 in der ästhetischen Medizin.',
      en: 'Dr. med. Andrea Leo treats you in person: licensed since 2016, in aesthetic medicine since 2018.',
    },
    foot: { de: 'Ab 16.11.2026 bei FareWell', en: 'At FareWell from 16 Nov 2026' },
    zones: {
      label: {
        de: 'Nach Zonen, zum Beispiel Stirn, Zornesfalte oder Krähenfüße.',
        en: "By zones, for example forehead, frown lines or crow's feet.",
      },
      options: ['1', '2', '3', '4'],
      results: [
        { de: '99 €', en: '€99' },
        { de: '149 €', en: '€149' },
        { de: '199 €', en: '€199' },
        { de: 'ab 279 €', en: 'from €279' },
      ],
      note: {
        de: 'Eine bis drei Zonen sind Festpreise. Bei vier Zonen hängt der endgültige Preis von Befund, Umfang und Produktmenge ab und wird dir vor der Behandlung genannt.',
        en: 'One to three zones are fixed prices. For four zones the final price depends on findings, scope and amount of product, and you are told it before the treatment.',
      },
    },
  },
  {
    id: 'laser',
    path: '/laser-haarentfernung-aktion-nuernberg',
    tag: { de: 'Laser', en: 'Laser' },
    title: { de: '50 % auf die erste Laserbehandlung', en: '50% off your first laser treatment' },
    text: {
      de: 'Dauerhafte Haarentfernung mit dem 4 Wellen Diodenlaser. Code ERSTEBEHANDLUNG, danach bis zu 30 % Zonen Rabatt.',
      en: 'Long-lasting hair removal with the 4-wavelength diode laser. Code ERSTEBEHANDLUNG, then up to 30% off by number of zones.',
    },
    short: { de: 'Erste Laserbehandlung', en: 'First laser treatment' },
    value: FIFTY,
    figure: FIFTY,
    image: '/assets/images/treatment/diodenlaser.webp',
    imageAlt: {
      de: 'Laserbehandlung am Rücken mit dem Diodenlaser bei FareWell',
      en: 'Diode laser treatment on the back at FareWell',
    },
    imagePos: '60% 50%',
    withCode: true,
    fact: {
      de: 'Je mehr Zonen, desto mehr Rabatt: 10 % ab 3, 20 % ab 4, 30 % ab 5 Zonen.',
      en: 'The more zones, the bigger the discount: 10% from 3, 20% from 4, 30% from 5 zones.',
    },
    foot: CODE_FOOT,
    zones: {
      label: {
        de: 'Wie viele Zonen buchst du nach der ersten Behandlung?',
        en: 'How many zones do you book after your first treatment?',
      },
      options: ['1', '2', '3', '4', '5+'],
      results: [
        { de: 'Ab 3 Zonen gibt es Rabatt', en: 'From 3 zones you get a discount' },
        { de: 'Ab 3 Zonen gibt es Rabatt', en: 'From 3 zones you get a discount' },
        { de: '10 % Zonen Rabatt', en: '10% zone discount' },
        { de: '20 % Zonen Rabatt', en: '20% zone discount' },
        { de: '30 % Zonen Rabatt', en: '30% zone discount' },
      ],
      note: {
        de: `Der Zonen Rabatt ist nicht mit dem Neukunden-Rabatt kombinierbar. ${FULL_BODY_PROMO_SENTENCE.de}`,
        en: `The zone discount cannot be combined with the new-client discount. ${FULL_BODY_PROMO_SENTENCE.en}`,
      },
    },
  },
  {
    id: 'ipl',
    path: '/ipl-dauerhafte-haarentfernung-aktion-nuernberg',
    tag: { de: 'Laser statt IPL', en: 'Laser instead of IPL' },
    title: { de: 'Die Alternative zu IPL', en: 'The alternative to IPL' },
    text: {
      de: '50 % auf die erste Behandlung mit dem Diodenlaser, Code ERSTEBEHANDLUNG.',
      en: '50% off your first diode laser treatment, code ERSTEBEHANDLUNG.',
    },
    short: { de: 'Diodenlaser statt IPL', en: 'Diode laser instead of IPL' },
    value: FIFTY,
    figure: FIFTY,
    image: '/assets/images/treatment/laser2.webp',
    imageAlt: {
      de: 'Laserbehandlung am Bein mit dem Diodenlaser bei FareWell',
      en: 'Diode laser treatment on the leg at FareWell',
    },
    imagePos: '54% 60%',
    withCode: true,
    fact: {
      de: 'Statt IPL der 4 Wellen Diodenlaser: präziser, wirksamer und für mehr Haut- und Haartypen geeignet.',
      en: 'Instead of IPL, the 4-wavelength diode laser: more precise, more effective and suitable for more skin and hair types.',
    },
    foot: CODE_FOOT,
  },
  {
    id: 'elektrolyse',
    path: '/elektrolyse-permanente-haarentfernung-aktion-nuernberg',
    tag: { de: 'Elektrolyse', en: 'Electrolysis' },
    title: { de: 'Permanente Haarentfernung', en: 'Permanent hair removal' },
    text: {
      de: '50 % auf die erste Stunde deiner ersten Elektrolyse Behandlung, für Neukund:innen.',
      en: '50% off the first hour of your first electrolysis treatment, for new clients.',
    },
    short: { de: 'Erste Elektrolyse', en: 'First electrolysis' },
    value: FIFTY,
    figure: FIFTY,
    image: '/assets/images/treatment/nadelepilation.jpg',
    imageAlt: {
      de: 'Elektrolyse: eine feine Sonde an einem einzelnen Haar',
      en: 'Electrolysis: a fine probe at a single hair',
    },
    imagePos: '42% 62%',
    withCode: true,
    codeNote: NADEL_FIRST_HOUR_NOTE,
    fact: {
      de: 'Die einzige in Deutschland rechtlich als permanent anerkannte Methode.',
      en: 'The only method legally recognised as permanent in Germany.',
    },
    foot: CODE_FOOT,
  },
  {
    id: 'nadelepilation',
    path: '/nadelepilation-angebot-nuernberg',
    tag: { de: 'Nadelepilation', en: 'Needle epilation' },
    title: { de: 'Das Angebot zur Nadelepilation', en: 'The needle epilation offer' },
    text: {
      de: '50 % auf die erste Stunde der ersten Behandlung für Neukund:innen.',
      en: '50% off the first hour of your first treatment for new clients.',
    },
    short: { de: 'Erste Nadelepilation', en: 'First needle epilation' },
    value: FIFTY,
    figure: FIFTY,
    image: '/assets/images/treatment/nadel.jpg',
    imageAlt: { de: 'Nadelepilation an der Augenbraue bei FareWell', en: 'Needle epilation at the eyebrow at FareWell' },
    imagePos: '60% 48%',
    withCode: true,
    codeNote: NADEL_FIRST_HOUR_NOTE,
    fact: {
      de: 'Jedes Haar einzeln an der Wurzel verödet, permanent und unabhängig von der Haarfarbe.',
      en: 'Each hair deactivated individually at the root, permanently and independently of hair colour.',
    },
    foot: CODE_FOOT,
  },
  {
    id: 'microneedling',
    path: '/microneedling-aktion-nuernberg',
    tag: { de: 'Microneedling', en: 'Microneedling' },
    title: { de: '50 % auf das erste Microneedling', en: '50% off your first microneedling' },
    text: {
      de: 'Radiofrequenz Microneedling für Gesicht, Hals und Dekolleté.',
      en: 'RF microneedling for face, neck and décolleté.',
    },
    short: { de: 'Erstes Microneedling', en: 'First microneedling' },
    value: FIFTY,
    figure: FIFTY,
    image: '/assets/images/treatment/microneedling.webp',
    imageAlt: {
      de: 'Radiofrequenz Microneedling im Gesicht bei FareWell',
      en: 'RF microneedling on the face at FareWell',
    },
    imagePos: '50% 56%',
    withCode: true,
    fact: {
      de: 'Regt deine natürliche Kollagenbildung an und strafft die Haut von innen, bei kurzer Ausfallzeit.',
      en: 'Stimulates your natural collagen production and firms the skin from within, with little downtime.',
    },
    foot: CODE_FOOT,
  },
];

/** Die Aktionen, die jetzt laufen: PROMO_OFFERS ohne die abgelaufenen und pausierten. */
export function currentPromoOffers(now: number = Date.now()): readonly PromoOffer[] {
  return PROMO_OFFERS.filter(
    (offer) =>
      !offer.paused && (offer.from === undefined || now >= offer.from) && (offer.until === undefined || now < offer.until),
  );
}
