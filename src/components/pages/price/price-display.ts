import type { PriceRow } from './price-data';

/** Übersetzer einer Seite: this.language.t */
type Translate = (de: string, en: string) => string;

const ORGANIZATION_ID = 'https://farewell.salon/#organization';

/** „95 €“, auf Englisch „€95“. */
export function rowPrice(row: PriceRow, lang: string): string {
  return lang === 'en' ? `€${row.price}` : `${row.price} €`;
}

/** „60 Min.“, bei Karten und Paketen „5 × 60 Min.“. */
export function rowDuration(row: PriceRow, t: Translate): string {
  const each = `${row.minutes} ${t('Min.', 'min')}`;
  return row.sessions ? `${row.sessions} × ${each}` : each;
}

/** Eine Preiszeile mit der Dauer im Namen, für Tabellen und JSON-LD. */
export function rowName(row: PriceRow, t: Translate): string {
  return `${t(row.de, row.en)} (${rowDuration(row, t)})`;
}

/**
 * Ein Service einer Behandlungsseite mit allen Preisen aus price-data.ts als
 * JSON-LD, im selben Aufbau wie auf der Preisseite. Zusatzleistungen (addon) drücken den
 * Einstiegspreis nicht.
 */
export function serviceWithOffers(options: {
  id: string;
  url: string;
  name: string;
  serviceType: string;
  description: string;
  city: string;
  rows: readonly PriceRow[];
  t: Translate;
}): object {
  const { id, url, name, serviceType, description, city, rows, t } = options;
  const prices = rows.filter((row) => !row.addon).map((row) => row.price ?? 0);
  return {
    '@type': 'Service',
    '@id': id,
    name,
    serviceType,
    description,
    url,
    areaServed: { '@type': 'City', name: city },
    provider: { '@id': ORGANIZATION_ID },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'EUR',
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: rows.length,
      offers: rows.map((row) => ({
        '@type': 'Offer',
        name: rowName(row, t),
        url,
        price: row.price ?? 0,
        priceCurrency: 'EUR',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: row.price ?? 0,
          priceCurrency: 'EUR',
          valueAddedTaxIncluded: true,
        },
      })),
    },
  };
}
