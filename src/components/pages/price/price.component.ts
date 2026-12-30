import { Component, OnDestroy, OnInit, PLATFORM_ID, inject, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RevealOnScrollDirective } from 'src/directives/reveal.directive';
import { PromoBuehneComponent } from '../promotions/promotionen-hub/promo-buehne/promo-buehne.component';
import { SeoService } from 'src/services/seo.service';
import { LanguageService } from 'src/services/language.service';
import {
  DEZEMBER_MASSAGE,
  dezemberMassageActive,
  dezemberMassagePrice,
  euroAmount,
} from 'src/app/domain/massage-dezember-promo';
import { ERSTBESUCH_MASSAGE, erstbesuchMassageActive, erstbesuchMassagePrice } from 'src/app/domain/massage-erstbesuch-promo';
import { JANUAR_MASSAGE, januarMassageActive, januarMassagePrice } from 'src/app/domain/massage-januar-promo';
import {
  GUIDE_COMPONENTS,
  GuideLang,
  GuideStat,
  GuideTocItem,
} from 'src/components/molecules/guide';
import {
  KASSE_DE,
  KASSE_EN,
  PRICE_SERVICES,
  PRICE_TABLES,
  PriceRow,
  PriceTable,
} from './price-data';
import { PRICED_GROUPS, PricedItem } from '../aesthetische-medizin/aesthetische-medizin.prices';

const PAGE_PATH = '/price';
const ORIGIN = 'https://farewell.salon';
const PAGE_TITLE_DE =
  'Preise: Laser, Nadelepilation & mehr | FareWell Nürnberg';
const PAGE_TITLE_EN =
  'Prices: Laser, Electrolysis & More | FareWell Nuremberg';
const PAGE_DESCRIPTION_DE =
  'Preise bei FareWell Nürnberg: Laser ab 30 €, Nadelepilation ab 40 €, Microneedling ab 180 €, Body Forming ab 80 €, Massage ab 78 €. Beratung gratis.';
const PAGE_DESCRIPTION_EN =
  'Prices at FareWell Nuremberg: laser from €30, electrolysis from €40, RF microneedling from €180, body forming from €80, massage from €78. Free advice.';

const ORGANIZATION_ID = 'https://farewell.salon/#organization';

interface PriceFaqEntry {
  qDe: string;
  qEn: string;
  aDe: string;
  aEn: string;
}

interface PromoPrice {
  /** Mit dem Code. */
  price: number;
  /** Regulär, wie in der Tabelle. */
  was: number;
}

/** Die drei Massagen einer Aktion (Dezember, Januar, erster Besuch); null, wenn eine der Zeilen keinen Preis hat. */
function massagePromoOf(
  rows: PriceRow[],
  code: string,
  reduce: (regular: number) => number,
): { code: string; sport: PromoPrice; wellness: PromoPrice; cupping: PromoPrice } | null {
  const single = (de: string): PromoPrice | null => {
    const was = rows.find((row) => row.de === de && !row.sessions)?.price;
    return was == null ? null : { was, price: reduce(was) };
  };
  const sport = single('Sportmassage (kräftig)');
  const wellness = single('Wellnessmassage (sanft)');
  const cupping = single('Schröpfmassage (Rücken)');
  return sport && wellness && cupping ? { code, sport, wellness, cupping } : null;
}

/**
 * Zweisprachige Preisseite im Guide-Look (siehe FAQ/Onboarding): Preise kommen
 * ausschließlich aus price-data.ts und speisen Tabellen und JSON-LD
 * (Service/AggregateOffer/Offer + FAQPage) aus derselben Quelle. Die
 * Gliederung folgt exakt dem Buchungssystem: nach Methode sortiert, allein der
 * Intimbereich nach Anatomie getrennt.
 */
@Component({
  standalone: true,
  selector: 'app-price',
  imports: [...GUIDE_COMPONENTS, RevealOnScrollDirective, RouterLink, PromoBuehneComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './price.component.html',
})
export class PriceComponent implements OnInit, OnDestroy {
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  private readonly language = inject(LanguageService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly jsonLdId = 'price-schema';

  get lang(): GuideLang {
    return this.language.lang();
  }

  readonly tables = PRICE_TABLES;

  /**
   * Die Dezember-Aktion der Massagen bei Nikolaj (Code DEZEMBER50), oder null nach
   * dem 31.12.2026. Die Preise mit dem Code kommen aus denselben Zeilen wie die Tabelle.
   */
  readonly dezemberPromo = dezemberMassageActive()
    ? massagePromoOf(PRICE_TABLES.massageNikolaj.rows, DEZEMBER_MASSAGE.code, dezemberMassagePrice)
    : null;

  /**
   * Die Erstbesuch-Aktion der Massagen bei Mykola (Code NEU50, 50 % auf die erste Massage),
   * vom 30.12.2026 bis 31.01.2027 (src/app/domain/massage-erstbesuch-promo.ts); sonst null.
   */
  readonly erstbesuchPromo = erstbesuchMassageActive()
    ? massagePromoOf(PRICE_TABLES.massageNikolaj.rows, ERSTBESUCH_MASSAGE.code, erstbesuchMassagePrice)
    : null;

  /**
   * Die Januar-Aktion der Massagen bei Mykola (Code JANUAR40, 40 %, für alle, die wiederkommen), vom 21.12.2026 bis
   * 31.01.2027 (src/app/domain/massage-januar-promo.ts); sonst null.
   */
  readonly januarPromo = januarMassageActive()
    ? massagePromoOf(PRICE_TABLES.massageNikolaj.rows, JANUAR_MASSAGE.code, januarMassagePrice)
    : null;

  /** Laser-Zonen als Akkordeon: Gesicht, Körper, Intim nach Anatomie (Vulva/Penis). */
  readonly laserTables: PriceTable[] = [
    PRICE_TABLES.laserGesicht,
    PRICE_TABLES.laserKoerper,
    PRICE_TABLES.laserIntimVulva,
    PRICE_TABLES.laserIntimPenis,
  ];

  /** Body Forming bündelt Fettreduktion und Cellulite in einer Sektion. */
  readonly bodyFormingTables: PriceTable[] = [
    PRICE_TABLES.fettreduktion,
    PRICE_TABLES.cellulite,
  ];

  /**
   * Preisliste von Dr. med. Andrea Leo, als Akkordeon je Bereich: dieselben
   * Zeilen wie auf /behandlungen/aesthetische-medizin, aus derselben Datei.
   */
  readonly leoGroups = PRICED_GROUPS;

  /**
   * „Was kostet …?"-Fragen je Kategorie: sichtbar als Akkordeon in der
   * jeweiligen Sektion und deckungsgleich im FAQPage-Schema (in der Sprache
   * der aktiven Route).
   */
  readonly faqs: Record<string, PriceFaqEntry> = {
    nadelepilation: {
      qDe: 'Was kostet Nadelepilation (Elektrolyse) in Nürnberg?',
      qEn: 'How much does electrolysis (needle epilation) cost in Nuremberg?',
      aDe: 'Bei FareWell in Nürnberg kostet die Nadelepilation 40 € für 30 Minuten, 60 € für 45 Minuten, 80 € für 60 Minuten und 160 € für 120 Minuten. Beantragst du die Kostenübernahme bei deiner Krankenkasse, kostet die Sitzung 120 € für 60 Minuten und 240 € für 120 Minuten, Betäubungscreme inklusive; diese Termine gibt es ausschließlich als volle Stunde. Abgerechnet wird nach Sitzungsdauer, für alle gleich. Die Behandlungsvorbereitung mit Betäubungscreme kostet 20 €, die Beratung ist kostenlos.',
      aEn: 'At FareWell in Nuremberg, electrolysis costs €40 for 30 minutes, €60 for 45 minutes, €80 for 60 minutes and €160 for 120 minutes. If you apply to your health insurer for cost coverage, a session costs €120 for 60 minutes and €240 for 120 minutes, numbing cream included; these appointments are available in full hours only. It is charged by session length, the same for everyone. Preparation with numbing cream costs €20, and the consultation is free.',
    },
    laser: {
      qDe: 'Was kostet Laser Haarentfernung in Nürnberg?',
      qEn: 'How much does laser hair removal cost in Nuremberg?',
      aDe: 'Laser Haarentfernung kostet bei FareWell in Nürnberg ab 30 € pro Zone. Beispiele: Achseln 60 €, Oberlippe 50 €, Rücken komplett 120 €, Beine komplett 180 €, Intim vorne 180 € (Penis), Intim komplett 200 € (Vulva) beziehungsweise 220 € (Penis), ganzer Körper 449 €. Der Preis für den ganzen Körper ist bereits ein Aktionspreis und nicht mit anderen Aktionen oder Rabattcodes kombinierbar. Für den Kassenantrag kosten die Komplettpakete 250 € (unteres Gesicht komplett, Rücken komplett, Intim vorne) und 300 € (Intim komplett), Endpreise inklusive Betäubungscreme. Alle Preise gelten pro Sitzung und inklusive 19% MwSt.',
      aEn: 'Laser hair removal at FareWell in Nuremberg starts at €30 per area. Examples: underarms €60, upper lip €50, complete back €120, complete legs €180, front intimate area €180 (penis), complete intimate area €200 (vulva) or €220 (penis), full body €449. The full-body price is already a promotional price and cannot be combined with other offers or discount codes. For insurance applications the complete packages cost €250 (complete lower face, complete back, front intimate area) and €300 (complete intimate area), final prices including numbing cream. All prices are per session and include 19% VAT.',
    },
    kassenantrag: {
      qDe: 'Was kostet die Behandlung, wenn ich die Kostenübernahme bei der Krankenkasse beantrage?',
      qEn: 'What does treatment cost if I apply to my health insurer for cost coverage?',
      aDe: 'Beantragst du die Kostenübernahme bei deiner Krankenkasse, gilt bei FareWell in Nürnberg diese Preisliste: Nadelepilation 120 € für 60 Minuten und 240 € für 120 Minuten, Laser unteres Gesicht komplett 250 €, Laser Rücken komplett 250 €, Laser Intim vorne 250 € und Laser Intim komplett 300 €, jeweils Endpreise inklusive Betäubungscreme. Die Behandlung ist dieselbe wie sonst auch; dazu kommen der schriftliche Kostenvoranschlag für deinen Antrag und die passenden Rechnungen für deine Kasse. Die Nadelepilation wird hier ausschließlich als volle Stunde gebucht, beim Laser gilt die Liste nur für die Komplettpakete und nicht für einzelne Zonen. Ob deine Krankenkasse die Kosten übernimmt, entscheidet allein deine Kasse.',
      aEn: 'If you apply to your health insurer for cost coverage, this price list applies at FareWell in Nuremberg: electrolysis €120 for 60 minutes and €240 for 120 minutes, laser complete lower face €250, laser complete back €250, laser front intimate area €250 and laser complete intimate area €300, all final prices including numbing cream. The treatment is the same as always; what comes with it is the written cost estimate for your application and invoices that match it. Electrolysis is booked in full hours only here; for the laser the list covers the complete packages, not single areas. Whether your health insurer covers the cost is decided by your insurer alone.',
    },
    microneedling: {
      qDe: 'Was kostet Radiofrequenz Microneedling in Nürnberg?',
      qEn: 'How much does radio-frequency microneedling cost in Nuremberg?',
      aDe: 'Radiofrequenz Microneedling kostet bei FareWell in Nürnberg 200 € für das Gesicht (45 Min.), je 180 € für Hals, Dekolleté oder Brust und 450 € für die Komplettbehandlung (90 Min.). Die Behandlungsvorbereitung mit Betäubungscreme kostet 20 €.',
      aEn: 'Radio-frequency microneedling at FareWell in Nuremberg costs €200 for the face (45 min), €180 each for the neck, décolleté or chest and €450 for the complete treatment (90 min). Preparation with numbing cream costs €20.',
    },
    narbenbehandlung: {
      qDe: 'Was kostet eine Narbenbehandlung in Nürnberg?',
      qEn: 'How much does a scar treatment cost in Nuremberg?',
      aDe: 'Die Narbenbehandlung mit Radiofrequenz Microneedling kostet bei FareWell in Nürnberg 250 € pro Sitzung (60 Min.). Behandelt werden Aknenarben, Narben nach OP und Verletzungen sowie Dehnungsstreifen. Die Behandlungsvorbereitung mit Betäubungscreme kostet 20 €.',
      aEn: 'The scar treatment with radio-frequency microneedling at FareWell in Nuremberg costs €250 per session (60 min). It covers acne scars, scars after surgery or injury and stretch marks. Preparation with numbing cream costs €20.',
    },
    bodyForming: {
      qDe: 'Was kostet Body Forming in Nürnberg?',
      qEn: 'How much does body forming cost in Nuremberg?',
      aDe: 'Body Forming mit Ultraschall Kavitation und Radiofrequenz kostet bei FareWell in Nürnberg 80 € für 30 Minuten, 140 € für 60 Minuten und 200 € für 90 Minuten. Dazu gibt es Pakete: 2 Stunden für 230 € und 5 Stunden für 550 €. Die Preise gelten für die Fettreduktion und für die Cellulite Behandlung gleichermaßen.',
      aEn: 'Body forming with ultrasound cavitation and radio frequency at FareWell in Nuremberg costs €80 for 30 minutes, €140 for 60 minutes and €200 for 90 minutes. There are also packages: 2 hours for €230 and 5 hours for €550. The same prices apply to fat reduction and to the cellulite treatment.',
    },
    massageNikolaj: {
      qDe: 'Was kostet eine Massage bei Mykola?',
      qEn: 'How much does a massage with Mykola cost?',
      aDe: 'Bei Mykola kostet die kräftige Sportmassage 95 € (60 Min.), als 5er-Karte 400 € und als 10er-Karte 710 € (je 60 Min.). Die sanfte Wellnessmassage kostet 85 € (60 Min.), die Schröpfmassage für den Rücken 95 € (60 Min.). Die Aromaöl Massage für Rücken, Schulter und Nacken kostet 78 € (45 Min.) oder 90 € (60 Min.), als 5er-Paket 350 € und als 10er-Paket 600 € (je 60 Min.).',
      aEn: 'With Mykola, the firm sports massage costs €95 (60 min), €400 as a pack of 5 and €710 as a pack of 10 (60 min each). The gentle wellness massage costs €85 (60 min), the cupping massage for the back €95 (60 min). The aroma oil massage for back, shoulders and neck costs €78 (45 min) or €90 (60 min), €350 as a pack of 5 and €600 as a pack of 10 (60 min each).',
    },
  };

  /** Reihenfolge der FAQ-Einträge im FAQPage-Schema. */
  private readonly faqOrder: (keyof PriceComponent['faqs'])[] = [
    'nadelepilation',
    'laser',
    'kassenantrag',
    'microneedling',
    'narbenbehandlung',
    'bodyForming',
    'massageNikolaj',
  ];

  ngOnInit(): void {
    this.seo.setPageSeo({
      title: this.t(PAGE_TITLE_DE, PAGE_TITLE_EN),
      description: this.t(PAGE_DESCRIPTION_DE, PAGE_DESCRIPTION_EN),
      path: PAGE_PATH,
    });

    this.seo.setJsonLd(this.jsonLdId, this.buildJsonLd());

    if (this.isBrowser) {
      const fromQuery = this.route.snapshot.queryParamMap.get('lang');
      if (fromQuery === 'de' || fromQuery === 'en') {
        this.language.setLang(fromQuery);
      }
    }
  }

  ngOnDestroy(): void {
    this.seo.clearJsonLd(this.jsonLdId);
  }

  t(de: string, en: string): string {
    return this.language.t(de, en);
  }

  /** Interner Link in der aktiven Sprache (auf /en/-Seiten das /en/-Gegenstück). */
  p(path: string): string {
    return this.language.localizePath(path);
  }

  price(row: PriceRow): string {
    if (row.price === null) {
      return this.t('Kostenlos', 'Free');
    }
    return this.lang === 'en' ? `€${row.price}` : `${row.price} €`;
  }

  /** Ein Betrag mit Cent, wo er welche hat: „47,50 €“, auf Englisch „€47.50“. */
  amount(value: number): string {
    return euroAmount(value, this.lang === 'en' ? 'en' : 'de');
  }

  duration(row: PriceRow): string {
    const each = `${row.minutes} ${this.t('Min.', 'min')}`;
    return row.sessions ? `${row.sessions} × ${each}` : each;
  }

  /** Name einer Zeile aus Dr. Leos Liste, mit ihrem Zusatz in Klammern („1 Zone (z. B. Stirn …)"). */
  leoName(item: PricedItem): string {
    const name = this.t(item.name.de, item.name.en);
    return item.detail ? `${name} (${this.t(item.detail.de, item.detail.en)})` : name;
  }

  /**
   * Preis einer Zeile aus Dr. Leos Liste: Festpreis („99 €") oder Startpreis
   * („ab 89 €"), mit Einheit („pro Faden"). Ein laufendes Angebot steht hier
   * mit seinem Preis und seinem Namen, ohne den früheren Preis daneben.
   */
  leoPrice(item: PricedItem): string {
    const amount = this.lang === 'en' ? `€${item.priceFrom}` : `${item.priceFrom} €`;
    const priced = item.fixed ? amount : this.t(`ab ${amount}`, `from ${amount}`);
    return item.unit ? `${priced} ${this.t(item.unit.de, item.unit.en)}` : priced;
  }

  /**
   * Methode hinter einer Zeile der Kassenliste („Nadelepilation", „Laser,
   * Intimbereich Penis"). Nur dort gesetzt, weil die Namen aus dem
   * Buchungssystem für sich genommen mehrdeutig wären.
   */
  scopeLabel(row: PriceRow): string {
    return row.scope ? this.t(row.scope.de, row.scope.en) : '';
  }

  /** Namenszusatz der Kassenpreise im JSON-LD. */
  get kasseLabel(): string {
    return this.t(KASSE_DE, KASSE_EN);
  }

  get stats(): GuideStat[] {
    return [
      { value: '0 €', label: this.t('Beratung', 'Consultation') },
      { value: '80+', label: this.t('Preise, 0 Zusatzkosten', 'Prices, 0 added costs') },
      {
        value: this.t('ab 30 €', 'from €30'),
        label: this.t('Laser pro Zone', 'Laser per area'),
      },
      { value: '100%', label: this.t('Transparenz', 'Transparency') },
    ];
  }

  get toc(): GuideTocItem[] {
    return [
      { id: 'beratung', label: this.t('Kostenlose Beratung', 'Free consultation') },
      { id: 'nadelepilation', label: this.t('Nadelepilation (Elektrolyse)', 'Electrolysis') },
      { id: 'laser', label: this.t('Laser (4 Wellen Diodenlaser)', 'Laser (diode laser)') },
      {
        id: 'krankenkasse',
        label: this.t('Für den Kassenantrag', 'For insurance applications'),
      },
      { id: 'microneedling', label: this.t('Radiofrequenz Microneedling', 'RF microneedling') },
      { id: 'narbenbehandlung', label: this.t('Narbenbehandlung', 'Scar treatment') },
      { id: 'body-forming', label: this.t('Body Forming', 'Body forming') },
      {
        id: 'aesthetische-medizin',
        label: this.t('Ästhetische Medizin: Dr. med. Andrea Leo', 'Aesthetic medicine: Dr. med. Andrea Leo'),
      },
      { id: 'massage-nikolaj', label: this.t('Massage bei Mykola', 'Massage with Mykola') },
      { id: 'gut-zu-wissen', label: this.t('Gut zu wissen', 'Good to know') },
    ];
  }

  /**
   * JSON-LD-Graph der Preisseite: je Kategorie ein Service mit AggregateOffer
   * (alle Einzelpreise als Offer + UnitPriceSpecification), dazu FAQPage mit
   * den „Was kostet …?"-Fragen und BreadcrumbList. Alles aus price-data.ts,
   * in der Sprache der aktiven Route (DE unter /price, EN unter /en/price).
   */
  private buildJsonLd(): object {
    const prefix = this.language.prefix();
    const pageUrl = `${ORIGIN}${prefix}${PAGE_PATH}`;

    const services = PRICE_SERVICES.map((svc) => {
      const tables: PriceTable[] = svc.tables.map((key) => PRICE_TABLES[key]);
      const offers = tables.flatMap((table) =>
        table.rows.map((row) => this.buildOffer(pageUrl, svc.anchor, table, row))
      );
      // lowPrice = günstigste buchbare Behandlung; Zusatzleistungen wie die
      // Betäubungscreme (addon) bleiben als Offer erhalten, drücken aber
      // nicht den Einstiegspreis.
      const allRows = tables.flatMap((table) => table.rows);
      const baseRows = allRows.filter((row) => !row.addon);
      const prices = (baseRows.length ? baseRows : allRows).map((row) => row.price ?? 0);

      return {
        '@type': 'Service',
        '@id': `${pageUrl}#${svc.id ?? svc.anchor}`,
        name: this.t(svc.nameDe, svc.nameEn),
        serviceType: this.t(svc.serviceTypeDe, svc.serviceTypeEn),
        description: this.t(svc.descriptionDe, svc.descriptionEn),
        url: `${pageUrl}#${svc.anchor}`,
        provider: { '@id': ORGANIZATION_ID },
        areaServed: { '@type': 'City', name: this.t('Nürnberg', 'Nuremberg') },
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'EUR',
          lowPrice: Math.min(...prices),
          highPrice: Math.max(...prices),
          offerCount: offers.length,
          offers,
        },
      };
    });

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          url: pageUrl,
          name: this.t(PAGE_TITLE_DE, PAGE_TITLE_EN),
          description: this.t(PAGE_DESCRIPTION_DE, PAGE_DESCRIPTION_EN),
          inLanguage: this.language.lang(),
          mainEntity: this.faqOrder.map((key) => ({
            '@type': 'Question',
            name: this.t(this.faqs[key].qDe, this.faqs[key].qEn),
            acceptedAnswer: {
              '@type': 'Answer',
              text: this.t(this.faqs[key].aDe, this.faqs[key].aEn),
            },
          })),
        },
        ...services,
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'FareWell',
              item: `${ORIGIN}${prefix}`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: this.t('Preise', 'Prices'),
              item: pageUrl,
            },
          ],
        },
      ],
    };
  }

  private buildOffer(pageUrl: string, anchor: string, table: PriceTable, row: PriceRow): object {
    // Herkunft der Zeile schlägt die Tabellenüberschrift: in der
    // Kassenliste hat die Tabelle keine Überschrift, dafür trägt jede
    // Zeile ihre Methode.
    const label = this.scopeLabel(row) || this.t(table.de, table.en);
    const scope = label ? `${label}, ` : '';
    const price = row.price ?? 0;
    // In der Tabelle steht der Kassenantrag als Sektionsüberschrift, im Offer
    // muss er am Namen hängen, weil das Offer für sich allein gelesen wird.
    const suffix = row.kasse ? ` ${this.kasseLabel}` : '';
    return {
      '@type': 'Offer',
      name: `${scope}${this.t(row.de, row.en)}${suffix} (${this.duration(row)})`,
      ...(row.note ? { description: this.t(row.note.de, row.note.en) } : {}),
      url: `${pageUrl}#${anchor}`,
      price,
      priceCurrency: 'EUR',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price,
        priceCurrency: 'EUR',
        valueAddedTaxIncluded: true,
      },
    };
  }
}
