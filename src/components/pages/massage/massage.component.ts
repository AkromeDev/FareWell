import { Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { euroAmount } from 'src/app/domain/massage-dezember-promo';
import { erstbesuchMassageActive, erstbesuchMassagePrice } from 'src/app/domain/massage-erstbesuch-promo';
import { januarMassageActive, januarMassagePrice } from 'src/app/domain/massage-januar-promo';
import {
  GUIDE_COMPONENTS,
  GuideLang,
  GuideStat,
  GuideTocItem,
} from 'src/components/molecules/guide';
import { PRICE_TABLES, PriceRow } from 'src/components/pages/price/price-data';
import { rowDuration, rowName, rowPrice, serviceWithOffers } from 'src/components/pages/price/price-display';
import {
  Bi,
  PHONE_HREF,
  PHONE_LABEL,
} from 'src/components/pages/promotions/promotion-page.model';
import { RevealOnScrollDirective } from 'src/directives/reveal.directive';
import { LanguageService } from 'src/services/language.service';
import { SeoService } from 'src/services/seo.service';

const PAGE_PATH = '/behandlungen/massage';
const HERO_IMAGE = 'assets/images/treatment/massage-back.webp';
const HERO_IMAGE_URL = `https://farewell.salon/${HERO_IMAGE}`;

/** Tag der letzten Prüfung aller Angaben; steht sichtbar am Ende der Seite. */
const REVIEWED = '2026-12-27';

const DE_TITLE = 'Massage Nürnberg: Sport, Wellness, Schröpfen | FareWell';
const EN_TITLE = 'Massage Nuremberg: Sports, Wellness, Cupping | FareWell';
const DE_DESCRIPTION =
  'Massage in Nürnberg am Hauptbahnhof: Sportmassage, Wellnessmassage, Schröpfmassage und Aromaöl Massage bei Mykola, ab 78 €. Online buchen.';
const EN_DESCRIPTION =
  'Massage in Nuremberg near the main station: sports, wellness, cupping and aroma oil massage with Mykola, from €78. Book online around the clock.';

/** Direktlink zur Buchung einer Leistung bei Salonkee. */
const SALONKEE = 'https://salonkee.de/checkout/farewell?serviceID=';
const WHATSAPP_HREF = 'https://wa.me/4915757995694';

interface Massage {
  id: string;
  name: Bi;
  /** Überschrift des Abschnitts. */
  heading: Bi;
  /** Kurzform für die Übersicht. */
  feel: Bi;
  text: Bi;
  fits: Bi;
  rows: readonly PriceRow[];
  serviceId: number;
}

const rowsOf = (rows: readonly PriceRow[], start: string): PriceRow[] =>
  rows.filter((row) => row.de.startsWith(start));

/**
 * Die vier Massagen bei Mykola. Preise aus price-data.ts, Wortlaut wie auf der
 * Preisseite (/price#massage-nikolaj), Buchungsnummern aus Salonkee.
 */
const MASSAGES: readonly Massage[] = [
  {
    id: 'sportmassage',
    name: { de: 'Sportmassage', en: 'Sports massage' },
    heading: { de: 'Sportmassage: Mykolas Empfehlung', en: 'Sports massage: Mykola’s recommendation' },
    feel: { de: 'fest und kräftig, lange, tiefe Griffe', en: 'firm and strong, long, deep strokes' },
    text: {
      de: 'Fester, kräftiger Druck mit langen, tiefen Griffen, ähnlich der klassischen schwedischen Massage, nur mit deutlich mehr Kraft. Es ist Mykolas liebste Massage: Für ihn ist sie die wirkungsvollste, deshalb empfiehlt er sie.',
      en: 'Firm, strong pressure with long, deep strokes, similar to a classic Swedish massage, only with clearly more strength. It is Mykola’s favourite massage: to him it is the most effective one, which is why he recommends it.',
    },
    fits: {
      de: 'Passt zu dir, wenn du kräftigen Druck magst, ob mit oder ohne Sport.',
      en: 'Right for you if you like strong pressure, whether you do sports or not.',
    },
    rows: rowsOf(PRICE_TABLES.massageNikolaj.rows, 'Sportmassage'),
    serviceId: 238612,
  },
  {
    id: 'wellnessmassage',
    name: { de: 'Wellnessmassage', en: 'Wellness massage' },
    heading: { de: 'Wellnessmassage: die sanfte Wahl', en: 'Wellness massage: the gentle choice' },
    feel: { de: 'sanft und ruhig, fließende Griffe', en: 'gentle and calm, flowing strokes' },
    text: {
      de: 'Ruhige, fließende Griffe mit sanftem Druck. Eine Stunde, in der du einfach abschalten und loslassen kannst.',
      en: 'Calm, flowing strokes with gentle pressure. An hour in which you can simply switch off and let go.',
    },
    fits: {
      de: 'Passt zu dir, wenn du vor allem zur Ruhe kommen möchtest.',
      en: 'Right for you if you mainly want to come to rest.',
    },
    rows: rowsOf(PRICE_TABLES.massageNikolaj.rows, 'Wellnessmassage'),
    serviceId: 238614,
  },
  {
    id: 'schroepfmassage',
    name: { de: 'Schröpfmassage', en: 'Cupping massage' },
    heading: { de: 'Schröpfmassage: für den Rücken', en: 'Cupping massage: for the back' },
    feel: { de: 'mit Saugglocken am Rücken', en: 'with suction cups on the back' },
    text: {
      de: 'Mykola arbeitet am Rücken mit Saugglocken (trockenes Schröpfen), die über die Haut gleiten oder kurz stehen bleiben. Danach können einige Tage rote Flecken sichtbar sein.',
      en: 'Mykola works on your back with suction cups (dry cupping) that glide over the skin or stay in place briefly. Red marks can remain visible for a few days.',
    },
    fits: {
      de: 'Passt zu dir, wenn du am Rücken etwas anderes spüren möchtest als Hände und die Flecken dich nicht stören.',
      en: 'Right for you if you want to feel something other than hands on your back and don’t mind the marks.',
    },
    rows: rowsOf(PRICE_TABLES.massageNikolaj.rows, 'Schröpfmassage'),
    serviceId: 238619,
  },
  {
    id: 'aromaoel-massage',
    name: { de: 'Aromaöl Massage', en: 'Aroma oil massage' },
    heading: {
      de: 'Aromaöl Massage: für Rücken, Schulter und Nacken',
      en: 'Aroma oil massage: for back, shoulders and neck',
    },
    feel: { de: 'warmes Mandelöl und Aromaöle', en: 'warm almond oil and aroma oils' },
    text: {
      de: 'Eine Massage für Rücken, Schulter und Nacken mit warmem, naturreinem Mandelöl und beruhigenden Aromaölen. Du kommst zur Ruhe und gehst spürbar leichter wieder hinaus.',
      en: 'A massage for your back, shoulders and neck with warm, pure almond oil and calming aroma oils. You settle down and leave feeling noticeably lighter.',
    },
    fits: {
      de: 'Passt zu dir, wenn die ganze Zeit dem oberen Rücken, den Schultern und dem Nacken gehören soll.',
      en: 'Right for you if you want the whole time spent on your upper back, shoulders and neck.',
    },
    rows: PRICE_TABLES.massageAromaoel.rows,
    serviceId: 211056,
  },
];

/** Regulärer Preis der Einzelmassage und der Preis mit einem Code (JANUAR40, wenn nichts anderes angegeben ist). */
const withCode = (id: string, reduce: (regular: number) => number = januarMassagePrice): { was: number; price: number } => {
  const rows = MASSAGES.find((massage) => massage.id === id)?.rows ?? [];
  const was = rows.find((row) => !row.sessions)?.price ?? 0;
  return { was, price: reduce(was) };
};

const ROWS: readonly PriceRow[] = MASSAGES.flatMap((massage) => massage.rows);

/** Sichtbare Fragen am Seitenende, wortgleich im FAQPage-Schema. */
const FAQS: readonly { q: Bi; a: Bi }[] = [
  {
    q: { de: 'Was kostet eine Massage in Nürnberg bei FareWell?', en: 'How much is a massage in Nuremberg at FareWell?' },
    a: {
      de: 'Eine Massage kostet bei FareWell in Nürnberg ab 78 €. Für 60 Minuten zahlst du 85 € für die Wellnessmassage, 90 € für die Aromaöl Massage und je 95 € für die Sportmassage und die Schröpfmassage. Die Aromaöl Massage gibt es auch mit 45 Minuten für 78 €.',
      en: 'A massage at FareWell in Nuremberg costs from €78. For 60 minutes you pay €85 for the wellness massage, €90 for the aroma oil massage and €95 each for the sports massage and the cupping massage. The aroma oil massage is also available with 45 minutes for €78.',
    },
  },
  {
    q: {
      de: 'Was ist der Unterschied zwischen Sportmassage und Wellnessmassage?',
      en: 'What is the difference between a sports massage and a wellness massage?',
    },
    a: {
      de: 'Der Druck. Bei der Sportmassage arbeitet Mykola fest und kräftig mit langen, tiefen Griffen, bei der Wellnessmassage ruhig und sanft. Beide dauern 60 Minuten. Du musst keinen Sport machen, um die Sportmassage zu buchen.',
      en: 'The pressure. In the sports massage Mykola works firmly and strongly with long, deep strokes, in the wellness massage calmly and gently. Both take 60 minutes. You don’t have to do any sports to book the sports massage.',
    },
  },
  {
    q: {
      de: 'Welche Massage gibt es nur für Rücken, Schulter und Nacken?',
      en: 'Which massage is just for the back, shoulders and neck?',
    },
    a: {
      de: 'Die Aromaöl Massage mit warmem Mandelöl, wahlweise 45 oder 60 Minuten. Nur für den Rücken gibt es außerdem die Schröpfmassage mit Saugglocken, 60 Minuten.',
      en: 'The aroma oil massage with warm almond oil, either 45 or 60 minutes. Just for the back there is also the cupping massage with suction cups, 60 minutes.',
    },
  },
  {
    q: { de: 'Was ziehe ich zur Massage an?', en: 'What do I wear for a massage?' },
    a: {
      de: 'Die Unterwäsche bleibt während der ganzen Massage an, und Intimbereiche bleiben jederzeit bedeckt. Trag für den Weg bequeme Kleidung und komm möglichst ohne Bodylotion oder Öl auf der Haut.',
      en: 'Your underwear stays on during the whole massage, and intimate areas remain covered at all times. Wear comfortable clothes for the way and come without body lotion or oil on your skin if you can.',
    },
  },
  {
    q: { de: 'Wie lange sieht man die Flecken nach dem Schröpfen?', en: 'How long do cupping marks stay visible?' },
    a: {
      de: 'Nach der Schröpfmassage können einige Tage rote Flecken am Rücken sichtbar sein. Plan den Termin so, dass sie dich nicht stören, zum Beispiel nicht direkt vor dem Schwimmbad oder einem Fest.',
      en: 'After the cupping massage red marks can remain visible on your back for a few days. Plan the appointment so that they don’t bother you, for example not right before a visit to the pool or a party.',
    },
  },
  {
    q: { de: 'Gibt es Massagekarten oder Pakete?', en: 'Are there massage packs?' },
    a: {
      de: 'Ja. Die Sportmassage gibt es als 5er-Karte für 400 € und als 10er-Karte für 710 €, das sind 80 € oder 71 € pro Massage statt 95 €. Die Aromaöl Massage gibt es als 5er-Paket für 350 € und als 10er-Paket für 600 €, also 70 € oder 60 € pro Massage. Diese beiden Pakete gelten 6 Monate ab dem ersten Termin.',
      en: 'Yes. The sports massage comes as a pack of 5 for €400 and a pack of 10 for €710, which is €80 or €71 per massage instead of €95. The aroma oil massage comes as a pack of 5 for €350 and a pack of 10 for €600, so €70 or €60 per massage. These two packs are valid for 6 months from the first appointment.',
    },
  },
  {
    q: { de: 'Zahlt die Krankenkasse die Massage?', en: 'Does health insurance pay for the massage?' },
    a: {
      de: 'Nein, du bezahlst sie selbst. Die Massagen bei FareWell dienen der Entspannung und Regeneration. Sie sind keine Heilbehandlung und keine Massage auf Rezept.',
      en: 'No, you pay for it yourself. The massages at FareWell are for relaxation and recovery. They are not a medical treatment and not a massage on prescription.',
    },
  },
];

/**
 * Massage in Nürnberg: die Behandlungsseite zu den Massagen bei Mykola.
 * Aufbau nach AI-SEO-STRATEGY.md (Antwortblock, Fakten, Varianten, Preise,
 * Person, Ablauf, Grenzen, Fragen, Prüfdatum).
 *
 * Wortwahl: Mykola ist Massagepraktiker (PRIMA Akademie Nürnberg), nie
 * „Masseur“, „Therapeut“ oder „med.“; keine Heilversprechen, immer mit dem
 * Hinweis „keine Heilbehandlung“. Persönliches über ihn und Fotos von ihm nur
 * mit seiner schriftlichen Einwilligung. Die spec.ts prüft die Wortwahl.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-massage',
  standalone: true,
  imports: [...GUIDE_COMPONENTS, RevealOnScrollDirective, RouterLink],
  templateUrl: './massage.component.html',
})
export class MassageComponent implements OnInit, OnDestroy {
  private readonly seo = inject(SeoService);
  private readonly language = inject(LanguageService);
  private readonly jsonLdId = 'massage-schema';

  readonly heroImage = HERO_IMAGE;
  readonly massages = MASSAGES;
  readonly rows = ROWS;
  readonly faqs = FAQS;
  readonly phoneHref = PHONE_HREF;
  readonly phoneLabel = PHONE_LABEL;
  readonly whatsappHref = WHATSAPP_HREF;
  readonly salonHref = 'https://salonkee.de/salon/farewell?lang=de';

  /** Erstbesuch-Aktion NEU50 (50 % auf die erste Massage, bis 31.01.2027), danach null und der Hinweis verschwindet. */
  readonly erstbesuchPromo = erstbesuchMassageActive()
    ? {
        sport: withCode('sportmassage', erstbesuchMassagePrice),
        wellness: withCode('wellnessmassage', erstbesuchMassagePrice),
        cupping: withCode('schroepfmassage', erstbesuchMassagePrice),
      }
    : null;

  /** Januar-Aktion JANUAR40 für alle, die wiederkommen (bis 31.01.2027), danach null und der Hinweis verschwindet. */
  readonly januarPromo = januarMassageActive()
    ? {
        sport: withCode('sportmassage'),
        wellness: withCode('wellnessmassage'),
        cupping: withCode('schroepfmassage'),
      }
    : null;

  /** t als Funktion ohne this, für die Helfer aus price-display.ts. */
  private readonly translate = (de: string, en: string): string => this.t(de, en);

  get lang(): GuideLang {
    return this.language.lang();
  }

  get heroImageAlt(): string {
    return this.t('Zwei Hände massieren einen Nacken', 'Two hands massaging a neck');
  }

  get salonAria(): string {
    return this.t(
      'Termin buchen: Online-Buchung bei Salonkee, öffnet in einem neuen Tab',
      'Book now: online booking at Salonkee, opens in a new tab',
    );
  }

  get reviewedLabel(): string {
    return this.t('27. Dezember 2026', '27 December 2026');
  }

  t(de: string, en: string): string {
    return this.language.t(de, en);
  }

  bi(text: Bi): string {
    return this.t(text.de, text.en);
  }

  p(path: string): string {
    return this.language.localizePath(path);
  }

  price(row: PriceRow): string {
    return rowPrice(row, this.lang);
  }

  label(row: PriceRow): string {
    return rowName(row, this.translate);
  }

  /** Ein Betrag mit Cent, wo er welche hat. */
  amount(value: number): string {
    return euroAmount(value, this.lang === 'en' ? 'en' : 'de');
  }

  /** Einzelpreise einer Massage, eine Zeile je Dauer: „45 Min.: 78 €“. */
  singles(massage: Massage): string[] {
    return massage.rows
      .filter((row) => !row.sessions)
      .map((row) => `${rowDuration(row, this.translate)}: ${this.price(row)}`);
  }

  bookingHref(massage: Massage): string {
    return SALONKEE + massage.serviceId;
  }

  bookingLabel(massage: Massage): string {
    const name = this.bi(massage.name);
    return this.t(`${name} buchen`, `Book ${name.toLowerCase()}`);
  }

  bookingAria(massage: Massage): string {
    const name = this.bi(massage.name);
    return this.t(
      `${name} buchen: Online-Buchung bei Salonkee, öffnet in einem neuen Tab`,
      `Book ${name.toLowerCase()}: online booking at Salonkee, opens in a new tab`,
    );
  }

  get stats(): GuideStat[] {
    return [
      { value: '4', label: this.t('Massagen zur Wahl', 'massages to choose from') },
      { value: this.t('ab 78 €', 'from €78'), label: this.t('pro Massage', 'per massage') },
      { value: this.t('45–60 Min.', '45–60 min'), label: this.t('pro Termin', 'per appointment') },
      { value: this.t('2 Min.', '2 min'), label: this.t('vom Hauptbahnhof', 'from the main station') },
    ];
  }

  get toc(): GuideTocItem[] {
    return [
      { id: 'auf-einen-blick', label: this.t('Auf einen Blick', 'At a glance') },
      { id: 'massagen', label: this.t('Welche Massage passt?', 'Which massage fits?') },
      { id: 'preise', label: this.t('Preise', 'Prices') },
      { id: 'mykola', label: this.t('Wer massiert dich?', 'Who massages you?') },
      { id: 'ablauf', label: this.t('So läuft dein Termin ab', 'How your appointment runs') },
      { id: 'nicht-geeignet', label: this.t('Wann lieber nicht?', 'When better not?') },
      { id: 'fragen', label: this.t('Häufige Fragen', 'Common questions') },
    ];
  }

  ngOnInit(): void {
    const prefix = this.language.prefix();
    const pageUrl = `https://farewell.salon${prefix}${PAGE_PATH}`;
    const title = this.t(DE_TITLE, EN_TITLE);
    const description = this.t(DE_DESCRIPTION, EN_DESCRIPTION);
    const inLanguage = this.language.lang();

    this.seo.setPageSeo({
      title,
      description,
      path: PAGE_PATH,
      image: HERO_IMAGE_URL,
      imageAlt: this.heroImageAlt,
      largeImage: true,
    });

    this.seo.setJsonLd(this.jsonLdId, {
      '@context': 'https://schema.org',
      '@graph': [
        ...MASSAGES.map((massage) =>
          serviceWithOffers({
            id: `${pageUrl}#${massage.id}`,
            url: `${pageUrl}#${massage.id}`,
            name: this.bi(massage.name),
            serviceType: this.t('Massage', 'Massage'),
            description: this.bi(massage.text),
            city: this.t('Nürnberg', 'Nuremberg'),
            rows: massage.rows,
            t: this.translate,
          }),
        ),
        {
          '@type': 'WebPage',
          '@id': `${pageUrl}#webpage`,
          url: pageUrl,
          name: title,
          description,
          inLanguage,
          isPartOf: { '@id': 'https://farewell.salon/#website' },
          about: MASSAGES.map((massage) => ({ '@id': `${pageUrl}#${massage.id}` })),
          primaryImageOfPage: { '@type': 'ImageObject', url: HERO_IMAGE_URL },
          lastReviewed: REVIEWED,
        },
        {
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          inLanguage,
          mainEntity: FAQS.map((faq) => ({
            '@type': 'Question',
            name: this.bi(faq.q),
            acceptedAnswer: { '@type': 'Answer', text: this.bi(faq.a) },
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'FareWell', item: `https://farewell.salon${prefix}` },
            { '@type': 'ListItem', position: 2, name: this.t('Massage', 'Massage'), item: pageUrl },
          ],
        },
      ],
    });
  }

  ngOnDestroy(): void {
    this.seo.clearJsonLd(this.jsonLdId);
  }
}
