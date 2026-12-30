import { NgTemplateOutlet } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { DEZEMBER_MASSAGE, dezemberMassageActive, dezemberMassagePrice, euroAmount } from 'src/app/domain/massage-dezember-promo';
import { ERSTBESUCH_MASSAGE, erstbesuchMassageActive, erstbesuchMassagePrice } from 'src/app/domain/massage-erstbesuch-promo';
import { JANUAR_MASSAGE, januarMassageActive, januarMassagePrice } from 'src/app/domain/massage-januar-promo';
import { LanguageService } from 'src/services/language.service';
import { SeoService } from 'src/services/seo.service';
import { PRICE_TABLES, PriceRow } from '../../price/price-data';
import { AdClick, trackAdClick } from '../ad-tracking';
import { Bi, PHONE_HREF, PHONE_LABEL } from '../promotion-page.model';

const PAGE_PATH = '/promotionen/massage-nikolaj-nuernberg';

/** WhatsApp an dieselbe Nummer wie PHONE_HREF. */
const WHATSAPP_HREF = 'https://wa.me/4915757995694';

const SALONKEE = 'https://salonkee.de/checkout/farewell?serviceID=';

/**
 * Salonkee-Leistungen von Nikolaj (Gruppe „Massage - Nikolaj“, angelegt am
 * 23.11.2026). Drei Massagen, alle 60 Min.: die Sportmassage unter der serviceID der
 * früheren kräftigen Ganzkörpermassage (238612), die Wellnessmassage unter der der
 * früheren Schwedischen Massage (238614) und seit 10.12.2026 (JC: „change the page to
 * also have this Schröpfmassage“) die Schröpfmassage für den Rücken (238619), die auch
 * im Text der Meta-Anzeigen steht. Je Name aus PRICE_TABLES.massageNikolaj. Die 5er-
 * und 10er-Karte sind in Salonkee ein Abonnement ohne eigenen Buchungslink, deshalb
 * fehlen sie hier.
 */
const SERVICE_IDS: Record<string, number> = {
  'Sportmassage (kräftig)': 238612,
  'Wellnessmassage (sanft)': 238614,
  'Schröpfmassage (Rücken)': 238619,
};

interface Highlight {
  id: string;
  title: Bi;
  text: Bi;
  /** Zeilen aus PRICE_TABLES.massageNikolaj, deren Preis die Karte zeigt. */
  rows: PriceRow[];
  serviceId: number;
  /**
   * Alte Sprungziele der Sitelinks in den Google-Anzeigen (#ganzkoerper, #schwedisch),
   * bis die Anzeigen umgestellt sind. Die Schröpfmassage hat keines.
   */
  legacyAnchor?: string;
}

/** Die drei Massagen der Anzeigen und die Karten der Sportmassage. */
const ROWS: PriceRow[] = PRICE_TABLES.massageNikolaj.rows.filter((r) => r.sessions || r.de in SERVICE_IDS);
const rowsNamed = (de: string) => ROWS.filter((r) => r.de === de && !r.sessions);

/** Eine Zeile des Aktionskastens: der Preis mit dem Code neben dem regulären. */
interface PromoLine {
  id: string;
  name: Bi;
  price: number;
  was: number;
}

/** Eine laufende Aktion der Massagen (Dezember: DEZEMBER50, Januar: NEU50 für den ersten Besuch, JANUAR40 für alle, die wiederkommen). */
interface MassagePromo {
  id: 'erstbesuch' | 'januar' | 'dezember';
  code: string;
  /** Die Überschrift des Kastens oben auf der Seite. */
  title: Bi;
  /** Die Bedingungen unter den Preisen. */
  fine: Bi;
  /** Unter den Preisen jeder Karte, vor dem Code. */
  hint: Bi;
  /** Der Satz unter der Preisliste, um den Code herum. */
  note: [Bi, Bi];
  /** Die kurze Zeile, wenn eine andere Aktion vorn steht, um den Code herum. */
  also: [Bi, Bi];
  /**
   * Auf jeder Karte unter dem Code der Aktion vorn, wenn diese Aktion daneben läuft:
   * Text vor dem Preis und Text vor dem Code („Schon bei Mykola gewesen:“ 57 € „mit dem Code“ JANUAR40).
   */
  cardAlso?: [Bi, Bi];
  price: (regular: number) => number;
  lines: PromoLine[];
}

/** Die drei Massagen der Aktionen mit dem Preis nach `price`. */
const promoLines = (price: (regular: number) => number): PromoLine[] =>
  [
    { id: 'sport', name: { de: 'Sportmassage', en: 'Sports massage' }, row: rowsNamed('Sportmassage (kräftig)')[0] },
    { id: 'wellness', name: { de: 'Wellnessmassage', en: 'Wellness massage' }, row: rowsNamed('Wellnessmassage (sanft)')[0] },
    { id: 'schroepf', name: { de: 'Schröpfmassage', en: 'Cupping massage' }, row: rowsNamed('Schröpfmassage (Rücken)')[0] },
  ].flatMap(({ id, name, row }) => (row?.price != null ? [{ id, name, was: row.price, price: price(row.price) }] : []));

/** „57 €“ / „€57“ je Massage, für einen Satz: „Sportmassage 57 €, Wellnessmassage 51 €, Schröpfmassage 57 €“. */
const priceSentence = (lines: PromoLine[], lang: 'de' | 'en'): string =>
  lines.map((line) => `${lang === 'de' ? line.name.de : line.name.en.toLowerCase()} ${euroAmount(line.price, lang)}`).join(', ');

/**
 * Die laufenden Aktionen. Seit dem 30.12.2026 (JC: „For first timers I will continue to
 * do it at -50% and for people that want to come back it is -40%, this should be clear
 * everywhere“) steht die Erstbesuch-Aktion NEU50 vorn, im Kasten und auf den Karten,
 * und JANUAR40 direkt darunter mit ihren Preisen: die Meta-Anzeigen im Januar nennen
 * beide. Bis 31.12.2026 läuft die Dezember-Aktion als kurze Zeile daneben weiter, nach
 * dem 31.01.2027 läuft keine mehr.
 */
function currentMassagePromos(): MassagePromo[] {
  const promos: MassagePromo[] = [];
  const firstVisit = erstbesuchMassageActive();
  if (firstVisit) {
    promos.push({
      id: 'erstbesuch',
      code: ERSTBESUCH_MASSAGE.code,
      title: { de: 'Dein erster Besuch bei Mykola: 50 % auf deine Massage', en: 'Your first visit with Mykola: 50% off your massage' },
      fine: {
        de: `Gilt für deine erste Massage bei Mykola, für Termine ${ERSTBESUCH_MASSAGE.period.de}. Die 5er- und 10er-Karte sind ausgenommen.`,
        en: `Valid for your first massage with Mykola, for appointments ${ERSTBESUCH_MASSAGE.period.en}. The packs of 5 and 10 are excluded.`,
      },
      hint: { de: 'Beim ersten Besuch mit dem Code', en: 'On your first visit with the code' },
      note: [
        { de: 'Dein erster Besuch bei Mykola: 50 % auf deine Massage. Code', en: 'Your first visit with Mykola: 50% off your massage. Enter the code' },
        {
          de: `bei der Onlinebuchung eingeben, für Termine ${ERSTBESUCH_MASSAGE.period.de}. Die 5er- und 10er-Karte sind ausgenommen.`,
          en: `when you book online, for appointments ${ERSTBESUCH_MASSAGE.period.en}. The packs of 5 and 10 are excluded.`,
        },
      ],
      also: [
        { de: 'Dein erster Besuch bei Mykola? Mit dem Code', en: 'Your first visit with Mykola? With the code' },
        { de: `50 % für Termine ${ERSTBESUCH_MASSAGE.period.de}.`, en: `50% off for appointments ${ERSTBESUCH_MASSAGE.period.en}.` },
      ],
      price: erstbesuchMassagePrice,
      lines: promoLines(erstbesuchMassagePrice),
    });
  }
  if (januarMassageActive()) {
    const lines = promoLines(januarMassagePrice);
    promos.push({
      id: 'januar',
      code: JANUAR_MASSAGE.code,
      title: { de: 'Im Januar: 40 % auf jede Massage bei Mykola', en: 'In January: 40% off every massage with Mykola' },
      fine: {
        de: `Gilt für Termine ${JANUAR_MASSAGE.period.de}. Die 5er- und 10er-Karte sind ausgenommen.`,
        en: `Valid for appointments ${JANUAR_MASSAGE.period.en}. The packs of 5 and 10 are excluded.`,
      },
      hint: { de: 'Im Januar mit dem Code', en: 'In January with the code' },
      note: firstVisit
        ? [
            { de: 'Du warst schon bei Mykola? Im Januar 40 % auf jede Massage: Code', en: 'You have been to Mykola before? In January 40% off every massage: enter the code' },
            {
              de: `bei der Onlinebuchung eingeben, für Termine ${JANUAR_MASSAGE.period.de}. Die 5er- und 10er-Karte sind ausgenommen.`,
              en: `when you book online, for appointments ${JANUAR_MASSAGE.period.en}. The packs of 5 and 10 are excluded.`,
            },
          ]
        : [
            { de: 'Im Januar 40 % auf jede Massage bei Mykola: Code', en: 'In January 40% off every massage with Mykola: enter the code' },
            {
              de: `bei der Onlinebuchung eingeben, für Termine ${JANUAR_MASSAGE.period.de}. Die 5er- und 10er-Karte sind ausgenommen.`,
              en: `when you book online, for appointments ${JANUAR_MASSAGE.period.en}. The packs of 5 and 10 are excluded.`,
            },
          ],
      // Steht NEU50 vorn, nennt die Zeile darunter auch die Preise mit 40 %: beide Angebote sind auf dem ersten Bildschirm klar.
      also: firstVisit
        ? [
            { de: 'Du warst schon bei Mykola? Mit dem Code', en: 'You have been to Mykola before? With the code' },
            {
              de: `bekommst du 40 %: ${priceSentence(lines, 'de')}, für Termine ${JANUAR_MASSAGE.period.de}.`,
              en: `you get 40% off: ${priceSentence(lines, 'en')}, for appointments ${JANUAR_MASSAGE.period.en}.`,
            },
          ]
        : [
            { de: 'Mit dem Code', en: 'With the code' },
            { de: `40 % für Termine ${JANUAR_MASSAGE.period.de}.`, en: `40% off for appointments ${JANUAR_MASSAGE.period.en}.` },
          ],
      cardAlso: [
        { de: 'Schon bei Mykola gewesen:', en: 'Been to Mykola before:' },
        { de: 'mit dem Code', en: 'with the code' },
      ],
      price: januarMassagePrice,
      lines,
    });
  }
  if (dezemberMassageActive()) {
    promos.push({
      id: 'dezember',
      code: DEZEMBER_MASSAGE.code,
      title: { de: 'Im Dezember: 50 % auf jede Massage bei Mykola', en: 'In December: 50% off every massage with Mykola' },
      fine: {
        de: 'Gilt für Termine vom 01.12. bis 31.12.2026. Die 5er- und 10er-Karte sind ausgenommen.',
        en: 'Valid for appointments from 1 to 31 December 2026. The packs of 5 and 10 are excluded.',
      },
      hint: { de: 'Im Dezember mit dem Code', en: 'In December with the code' },
      note: [
        { de: 'Im Dezember 50 % auf jede Massage bei Mykola: Code', en: 'In December 50% off every massage with Mykola: enter the code' },
        {
          de: 'bei der Onlinebuchung eingeben, für Termine vom 01.12. bis 31.12.2026. Die 5er- und 10er-Karte sind ausgenommen.',
          en: 'when you book online, for appointments from 1 to 31 December 2026. The packs of 5 and 10 are excluded.',
        },
      ],
      also: [
        { de: 'Termin noch im Dezember? Mit dem Code', en: 'Appointment still in December? With the code' },
        { de: 'sogar 50 %, für Termine bis 31.12.2026.', en: 'it is even 50% off, for appointments until 31 December 2026.' },
      ],
      price: dezemberMassagePrice,
      lines: promoLines(dezemberMassagePrice),
    });
  }
  return promos;
}

const HIGHLIGHTS: Highlight[] = [
  {
    id: 'sport',
    title: { de: 'Sportmassage: Mykolas Empfehlung', en: 'Sports massage: Mykola’s recommendation' },
    text: {
      de: 'Fester, kräftiger Druck mit langen, tiefen Griffen, ähnlich der klassischen schwedischen Massage, nur mit deutlich mehr Kraft. Seine liebste Massage: Für ihn ist sie die wirkungsvollste, deshalb empfiehlt er sie.',
      en: 'Firm, strong pressure with long, deep strokes, similar to a classic Swedish massage, only with clearly more strength. His favourite massage: to him it is the most effective one, which is why he recommends it.',
    },
    rows: rowsNamed('Sportmassage (kräftig)'),
    serviceId: 238612,
    legacyAnchor: 'ganzkoerper',
  },
  {
    id: 'wellness',
    title: { de: 'Wellnessmassage: die sanfte Wahl', en: 'Wellness massage: the gentle choice' },
    text: {
      de: 'Ruhige, fließende Griffe mit sanftem Druck. Eine Stunde, in der du einfach abschalten und loslassen kannst.',
      en: 'Calm, flowing strokes with gentle pressure. An hour in which you can simply switch off and let go.',
    },
    rows: rowsNamed('Wellnessmassage (sanft)'),
    serviceId: 238614,
    legacyAnchor: 'schwedisch',
  },
  {
    // Wortlaut wie auf der Preisseite (#massage-nikolaj), ohne Heilversprechen.
    id: 'schroepf',
    title: { de: 'Schröpfmassage: für den Rücken', en: 'Cupping massage: for the back' },
    text: {
      de: 'Mykola arbeitet am Rücken mit Saugglocken (trockenes Schröpfen), die über die Haut gleiten oder kurz stehen bleiben. Danach können einige Tage rote Flecken sichtbar sein. Wenn du Blutverdünner nimmst, schwanger bist oder eine Hauterkrankung am Rücken hast, buche bitte eine andere Massage oder frag vorher deine Ärztin oder deinen Arzt.',
      en: 'Mykola works on your back with suction cups (dry cupping) that glide over the skin or stay in place briefly. Red marks can remain visible for a few days. If you take blood thinners, are pregnant or have a skin condition on your back, please book another massage or ask your doctor first.',
    },
    rows: rowsNamed('Schröpfmassage (Rücken)'),
    serviceId: 238619,
  },
];

/**
 * Die Zielseite der Google-Anzeigen „DE - Massage Nikolaj“ (Plan:
 * FareWell/domains/marketing/google-ads/2026-11-23_Massage-Nikolaj.md). Nur für
 * die Anzeige: noindex,nofollow, nicht in der Sitemap, in keinem Menü.
 *
 * Preise aus PRICE_TABLES.massageNikolaj, wie auf der Preisseite (#massage-nikolaj).
 * Wortwahl wie dort: Nikolaj ist Massagepraktiker (PRIMA Akademie Nürnberg), nie
 * „Masseur“, „Therapeut“ oder „med.“; Wellness- und Sportmassage ohne
 * Heilversprechen, mit dem Hinweis „keine Heilbehandlung“. Kein Wort zu seiner
 * Blindheit und kein Foto von ihm, solange seine schriftliche Einwilligung fehlt
 * (Art. 9 DSGVO); die spec.ts prüft das.
 *
 * Auch die Zielseite der Meta-Anzeigen „Mykola | Kalt A B C“ (seit 08.12.2026). Deren
 * Text nennt drei Massagen, deshalb zeigt die Seite seit 10.12.2026 alle drei.
 *
 * Im Dezember 2026 steht oben die Aktion DEZEMBER50 (50 % auf jede Massage, wie in
 * den Anzeigen und in Salonkee). Sie verschwindet nach dem 31.12.2026 von selbst.
 * Ab dem 21.12.2026 stand die Januar-Aktion JANUAR40 (40 %, bis 31.01.2027) vorn,
 * die Dezember-Aktion bis zu ihrem Ende als kurze Zeile darunter.
 * Seit dem 30.12.2026 steht vorn die Erstbesuch-Aktion NEU50 (50 % auf die erste Massage
 * bei Mykola, bis 31.01.2027), darunter JANUAR40 für alle, die wiederkommen (40 %), mit
 * ihren Preisen; so stehen beide Angebote der Januar-Anzeigen auf dem ersten Bildschirm.
 */
@Component({
  selector: 'app-nikolaj-massage-promotion',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './nikolaj-massage-promotion.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['../promotion-page.scss', './nikolaj-massage-promotion.component.scss'],
})
export class NikolajMassagePromotionComponent implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly language = inject(LanguageService);

  readonly highlights = HIGHLIGHTS;
  readonly rows = ROWS;
  readonly phoneHref = PHONE_HREF;
  readonly phoneLabel = PHONE_LABEL;
  readonly whatsappHref = WHATSAPP_HREF;

  /** Hauptlink der Anzeige: seine Sportmassage bei Salonkee. */
  readonly bookingUrl = SALONKEE + 238612;

  /** Preis der Sportmassage (60 Min.), für die erste Zeile der Seite. */
  readonly mainPrice = rowsNamed('Sportmassage (kräftig)').find((r) => r.minutes === 60)?.price;

  /**
   * Die laufenden Aktionen (src/app/domain/massage-erstbesuch-promo.ts,
   * massage-januar-promo.ts und massage-dezember-promo.ts), die Erstbesuch-Aktion vorn;
   * leer nach dem 31.01.2027: dann zeigt die Seite wieder nur die regulären Preise.
   */
  readonly promos = currentMassagePromos();
  /** Die Aktion im Kasten oben und auf den Karten, oder null. */
  readonly promo: MassagePromo | null = this.promos[0] ?? null;
  /** Die anderen laufenden Aktionen, je als Zeile unter den Preisen im Kasten. */
  readonly otherPromos = this.promos.slice(1);

  /** Der Preis einer Massage mit dem Code der Aktion vorn. */
  reduced(price: number): number {
    return this.promo ? this.promo.price(price) : price;
  }

  bookingFor(id: number): string {
    return SALONKEE + id;
  }

  /** Buchungslink einer Zeile der Preisliste, oder null (Karten). */
  rowBooking(row: PriceRow): string | null {
    const id = row.sessions ? undefined : SERVICE_IDS[row.de];
    return id ? SALONKEE + id : null;
  }

  rowLabel(row: PriceRow): string {
    const minutes = row.sessions ? `${row.sessions} × ${row.minutes} Min.` : `${row.minutes} Min.`;
    return `${this.t(row.de, row.en)} (${this.t(minutes, minutes.replace('Min.', 'min'))})`;
  }

  /** „95 €“; mit Cent „47,50 €“, auf Englisch „47.50 €“. */
  euro(price: number | null): string {
    if (price === null) return '';
    if (Number.isInteger(price)) return `${price} €`;
    return `${this.t(price.toFixed(2).replace('.', ','), price.toFixed(2))} €`;
  }

  track(kind: AdClick, location: string): void {
    trackAdClick(kind, PAGE_PATH, location);
  }

  t(de: string, en: string): string {
    return this.language.t(de, en);
  }

  bi(text: Bi): string {
    return this.t(text.de, text.en);
  }

  ngOnInit(): void {
    this.seo.setPageSeo({
      title: this.t('Sportmassage bei Mykola in Nürnberg, 60 Min. 95 € | FareWell', 'Sports massage with Mykola in Nuremberg, 60 min €95 | FareWell'),
      description: this.t(
        'Kräftige Sportmassage, sanfte Wellnessmassage oder Schröpfmassage für den Rücken, je 60 Minuten, bei Mykola, Massagepraktiker mit über 13 Jahren Erfahrung. FareWell, Nürnberg.',
        'Firm sports massage, gentle wellness massage or cupping massage for the back, 60 minutes each, with Mykola, massage practitioner with over 13 years of experience. FareWell, Nuremberg.',
      ),
      path: PAGE_PATH,
      noindex: true,
      nofollow: true,
    });
  }
}
