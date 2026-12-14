import { NgTemplateOutlet } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { DEZEMBER_MASSAGE, dezemberMassageActive, dezemberMassagePrice } from 'src/app/domain/massage-dezember-promo';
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

/** Eine Zeile des Dezember-Hinweises: der Preis mit dem Code neben dem regulären. */
interface PromoLine {
  id: string;
  name: Bi;
  price: number;
  was: number;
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
 */
@Component({
  selector: 'app-nikolaj-massage-promotion',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './nikolaj-massage-promotion.component.html',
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
   * Die Dezember-Aktion (Code DEZEMBER50, src/app/domain/massage-dezember-promo.ts),
   * oder null nach dem 31.12.2026: dann zeigt die Seite wieder nur die regulären Preise.
   */
  readonly promo: { code: string; lines: PromoLine[] } | null = dezemberMassageActive()
    ? {
        code: DEZEMBER_MASSAGE.code,
        lines: [
          { id: 'sport', name: { de: 'Sportmassage', en: 'Sports massage' }, row: rowsNamed('Sportmassage (kräftig)')[0] },
          { id: 'wellness', name: { de: 'Wellnessmassage', en: 'Wellness massage' }, row: rowsNamed('Wellnessmassage (sanft)')[0] },
          { id: 'schroepf', name: { de: 'Schröpfmassage', en: 'Cupping massage' }, row: rowsNamed('Schröpfmassage (Rücken)')[0] },
        ].flatMap(({ id, name, row }) =>
          row?.price != null ? [{ id, name, was: row.price, price: dezemberMassagePrice(row.price) }] : [],
        ),
      }
    : null;

  /** Der Preis einer Massage mit dem Code der Dezember-Aktion. */
  reduced(price: number): number {
    return dezemberMassagePrice(price);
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
