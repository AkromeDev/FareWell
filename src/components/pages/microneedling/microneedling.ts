import { Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealOnScrollDirective } from 'src/directives/reveal.directive';
import { LanguageService } from 'src/services/language.service';
import { SeoService } from 'src/services/seo.service';
import {
  GUIDE_COMPONENTS,
  GuideLang,
  GuideStat,
  GuideTocItem,
} from 'src/components/molecules/guide';
import { PRICE_TABLES, PriceRow } from 'src/components/pages/price/price-data';
import { rowName, rowPrice, serviceWithOffers } from 'src/components/pages/price/price-display';

const PAGE_PATH = '/behandlungen/microneedling-radiofrequenz';
const HERO_IMAGE = 'assets/images/treatment/microneedling2.webp';
const HERO_IMAGE_URL = `https://farewell.salon/${HERO_IMAGE}`;

/** Radiofrequenz Microneedling, Hautverjüngung bei Salonkee. */
const BOOKING_HREF = 'https://salonkee.de/checkout/farewell?serviceID=212696';
/** Tag der letzten Prüfung aller Angaben; steht sichtbar am Ende der Seite. */
const REVIEWED = '2026-12-27';

const DE_TITLE = 'Radiofrequenz Microneedling Nürnberg ab 180 € | FareWell';
const EN_TITLE = 'RF Microneedling Nuremberg from €180 | FareWell';
const DE_DESCRIPTION =
  'Radiofrequenz Microneedling in Nürnberg: Gesicht 200 €, Hals, Dekolleté oder Brust 180 €. Ablauf, Ausfallzeit, Sitzungen. Beratung kostenlos.';
const EN_DESCRIPTION =
  'RF microneedling in Nuremberg: face €200, neck, décolleté or chest €180. Process, downtime, sessions and prices. Free consultation in English.';
const HERO_ALT_DE =
  'FareWell Studio in Nürnberg für Microneedling mit Radiofrequenz zur Hautstraffung und Hautbildverbesserung';
const HERO_ALT_EN =
  'FareWell studio in Nuremberg for radiofrequency microneedling for skin firming and a better complexion';

interface FaqEntry {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-microneedling',
  standalone: true,
  imports: [...GUIDE_COMPONENTS, RevealOnScrollDirective, RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './microneedling.html',
})
export class MicroneedlingComponent implements OnInit, OnDestroy {
  private readonly seo = inject(SeoService);
  private readonly language = inject(LanguageService);
  private readonly jsonLdId = 'microneedling-schema';

  readonly heroImage = HERO_IMAGE;
  readonly bookingHref = BOOKING_HREF;
  readonly rows: readonly PriceRow[] = PRICE_TABLES.hautverjuengung.rows;

  /** t als Funktion ohne this, für die Helfer aus price-display.ts. */
  private readonly translate = (de: string, en: string): string => this.t(de, en);

  get lang(): GuideLang {
    return this.language.lang();
  }

  get heroImageAlt(): string {
    return this.t(HERO_ALT_DE, HERO_ALT_EN);
  }

  t(de: string, en: string): string {
    return this.language.t(de, en);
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

  get bookingAria(): string {
    return this.t(
      'Termin buchen: Online-Buchung bei Salonkee, öffnet in einem neuen Tab',
      'Book now: online booking at Salonkee, opens in a new tab',
    );
  }

  get stats(): GuideStat[] {
    return [
      {
        value: '3–6',
        label: this.t('Sitzungen für sichtbare Ergebnisse', 'sessions for visible results'),
      },
      {
        value: this.t('4–6 Wochen', '4–6 weeks'),
        label: this.t('Abstand zwischen den Sitzungen', 'between each session'),
      },
      {
        value: this.t('1–2 Tage', '1–2 days'),
        label: this.t('kurze Rötung als Ausfallzeit', 'short redness downtime'),
      },
      {
        value: this.t('Ohne OP', 'No surgery'),
        label: this.t('Straffung durch Kollagen-Boost', 'firming via collagen boost'),
      },
    ];
  }

  get toc(): GuideTocItem[] {
    return [
      { id: 'auf-einen-blick', label: this.t('Auf einen Blick', 'At a glance') },
      { id: 'preise', label: this.t('Preise', 'Prices') },
      { id: 'grundlagen', label: this.t('Was ist RF-Microneedling?', 'What is RF microneedling?') },
      { id: 'wirkung', label: this.t('Wie wirkt es?', 'How it works') },
      { id: 'geeignet', label: this.t('Für wen ist es geeignet?', 'Who it is for') },
      { id: 'ablauf', label: this.t('Ablauf, Betäubung & Finish', 'Process, numbing & finish') },
      { id: 'sicherheit', label: this.t('Nebenwirkungen & Ausfallzeit', 'Side effects & downtime') },
      { id: 'sitzungen', label: this.t('Wie viele Sitzungen?', 'How many sessions') },
      { id: 'vorbereitung', label: this.t('Wichtige Hinweise', 'Important notes') },
      { id: 'fragen', label: this.t('Häufige Fragen', 'Common questions') },
    ];
  }

  /**
   * Sichtbare Fragen am Seitenende, wortgleich im FAQPage-Schema. Die übrigen
   * Fragen (Wirkung, Ablauf, Finish) beantworten die Abschnitte darüber.
   */
  get faqEntries(): FaqEntry[] {
    return [
      {
        question: this.t(
          'Was kostet Microneedling in Nürnberg bei FareWell?',
          'How much does microneedling cost in Nuremberg at FareWell?',
        ),
        answer: this.t(
          'Radiofrequenz Microneedling kostet bei FareWell in Nürnberg 200 € für das Gesicht, je 180 € für Hals, Dekolleté oder Brust und 450 € für die Komplettbehandlung. Die Betäubungscreme kostet 20 € extra, das kühlende Finish am Ende ist enthalten. Die Beratung ist kostenlos.',
          'Radio-frequency microneedling at FareWell in Nuremberg costs €200 for the face, €180 each for the neck, décolleté or chest and €450 for the complete treatment. The numbing cream costs €20 extra, the cooling finish at the end is included. The consultation is free.',
        ),
      },
      {
        question: this.t(
          'Was ist der Unterschied zwischen Microneedling und Radiofrequenz Microneedling?',
          'What is the difference between microneedling and radio-frequency microneedling?',
        ),
        answer: this.t(
          'Beim klassischen Microneedling setzen feine Nadeln kleine Kanäle in die Haut, mehr nicht. Beim Radiofrequenz Microneedling geben die Nadeln zusätzlich Wärme in der Tiefe ab. Beide Reize sollen die Kollagenbildung anregen.',
          'In classic microneedling, fine needles make small channels in the skin and nothing more. In radio-frequency microneedling the needles also release warmth deep in the skin. Both stimuli are meant to encourage collagen formation.',
        ),
      },
      {
        question: this.t(
          'Tut Radiofrequenz Microneedling weh?',
          'Does radio-frequency microneedling hurt?',
        ),
        answer: this.t(
          'Die Behandlung ist spürbar, aber gut auszuhalten. Mit Betäubungscreme wird sie deutlich entspannter, deshalb empfehlen wir, sie direkt mitzubuchen. Die Behandlungsvorbereitung mit Betäubungscreme kostet 20 €, braucht rund 15 Minuten Einwirkzeit und wird bei der Buchung als eigene Position ausgewählt. Spontan im Studio lässt sich diese Zeit nicht immer nachschieben.',
          'The treatment is noticeable but manageable. Numbing cream makes it considerably more relaxed, which is why we recommend adding it to your booking. Preparation with numbing cream costs €20, needs about 15 minutes to take effect and is selected as a separate item when you book. Asking for it spontaneously in the studio does not always leave room in your slot.',
        ),
      },
      {
        question: this.t(
          'Gibt es Nebenwirkungen oder Ausfallzeit?',
          'Are there side effects or downtime?',
        ),
        answer: this.t(
          'RF-Microneedling ist sehr gut steuerbar. Vorübergehende Reaktionen sind normal: Rötung (ähnlich Sonnenbrand) für einige Stunden bis 1–2 Tage, leichte Schwellung oder Wärmegefühl, gelegentlich Trockenheit oder feine Krüstchen. Mit sanfter Pflege, Feuchtigkeit und konsequentem SPF regeneriert sich die Haut optimal.',
          'RF microneedling is highly controllable. Temporary reactions are normal: redness (similar to sunburn) for a few hours up to one or two days, slight swelling or warmth, occasionally dryness or fine flaking. With gentle care, moisture and consistent SPF the skin regenerates beautifully.',
        ),
      },
      {
        question: this.t('Wie viele Sitzungen sind sinnvoll?', 'How many sessions make sense?'),
        answer: this.t(
          'Je nach Ziel (Poren, Narben, Straffung) sind häufig 3 bis 6 Sitzungen im Abstand von etwa 4 bis 6 Wochen sinnvoll. Die Haut braucht Zeit für die Kollagenneubildung; erste Effekte sind schneller sichtbar, die echte Verbesserung entwickelt sich über Wochen. Wir erstellen dir gern einen groben Behandlungsplan.',
          'Depending on your goal (pores, scars, firming), 3 to 6 sessions spaced about 4 to 6 weeks apart are often sensible. The skin needs time to form new collagen; first effects show sooner, but the real improvement develops over weeks. We are happy to put together a rough treatment plan.',
        ),
      },
      {
        question: this.t(
          'Wann ist Radiofrequenz Microneedling nicht geeignet?',
          'When is radio-frequency microneedling not suitable?',
        ),
        answer: this.t(
          'Bei aktiver Akne oder Entzündung in der Zone, bei wulstigen Narben (Keloiden), während einer Therapie mit Isotretinoin, in der Schwangerschaft sowie bei Störungen der Wundheilung oder der Blutgerinnung. Sag uns vorher auch, wenn du Medikamente nimmst oder ein Implantat trägst.',
          'With active acne or inflammation in the area, with raised scars (keloids), during isotretinoin therapy, during pregnancy, and with wound-healing or blood-clotting disorders. Please also tell us beforehand if you take medication or have an implant.',
        ),
      },
      {
        question: this.t(
          'Wo kann ich Radiofrequenz Microneedling in Nürnberg buchen?',
          'Where can I book radio-frequency microneedling in Nuremberg?',
        ),
        answer: this.t(
          'Bei FareWell, Frauentorgraben 5, 90443 Nürnberg, wenige Gehminuten vom Hauptbahnhof. Nicole und Joé führen die Behandlung durch. Du buchst online über Salonkee, rund um die Uhr und mit sofortiger Bestätigung.',
          'At FareWell, Frauentorgraben 5, 90443 Nuremberg, a few minutes\' walk from the main station. Nicole and Joé carry out the treatment. You book online via Salonkee, around the clock and with instant confirmation.',
        ),
      },
    ];
  }

  ngOnInit(): void {
    const prefix = this.language.prefix();
    const pageUrl = `https://farewell.salon${prefix}${PAGE_PATH}`;
    const homeUrl = `https://farewell.salon${prefix}`;
    const title = this.t(DE_TITLE, EN_TITLE);
    const description = this.t(DE_DESCRIPTION, EN_DESCRIPTION);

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
        serviceWithOffers({
          id: `${pageUrl}#service`,
          url: pageUrl,
          name: this.t(
            'Radiofrequenz Microneedling in Nürnberg',
            'Radio-frequency microneedling in Nuremberg',
          ),
          serviceType: this.t('Hautverjüngung', 'Skin rejuvenation'),
          description: this.t(
            'Radiofrequenz Microneedling bei FareWell in Nürnberg zur Hautverjüngung: Straffung, feinere Poren und ein ebenmäßigeres Hautbild für Gesicht, Hals, Dekolleté und Brust.',
            'Radio-frequency microneedling at FareWell in Nuremberg for skin rejuvenation: firming, refined pores and a more even complexion for the face, neck, décolleté and chest.',
          ),
          city: this.t('Nürnberg', 'Nuremberg'),
          rows: this.rows,
          t: this.translate,
        }),
        {
          '@type': 'WebPage',
          '@id': `${pageUrl}#webpage`,
          url: pageUrl,
          name: title,
          description,
          inLanguage: this.language.lang(),
          isPartOf: { '@id': 'https://farewell.salon/#website' },
          about: { '@id': `${pageUrl}#service` },
          primaryImageOfPage: { '@type': 'ImageObject', url: HERO_IMAGE_URL },
          lastReviewed: REVIEWED,
        },
        {
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          inLanguage: this.language.lang(),
          mainEntity: this.faqEntries.map((entry) => ({
            '@type': 'Question',
            name: entry.question,
            acceptedAnswer: { '@type': 'Answer', text: entry.answer },
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'FareWell', item: homeUrl },
            {
              '@type': 'ListItem',
              position: 2,
              name: this.t('Behandlungen', 'Treatments'),
              item: `https://farewell.salon${prefix}/behandlungen`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: this.t('Radiofrequenz Microneedling', 'RF Microneedling'),
              item: pageUrl,
            },
          ],
        },
      ],
    });
  }

  ngOnDestroy(): void {
    this.seo.clearJsonLd(this.jsonLdId);
  }
}
