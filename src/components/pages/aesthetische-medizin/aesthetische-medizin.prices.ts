/**
 * Die Preisliste von Dr. med. Andrea Leo: die eine Quelle für die Seite
 * Ästhetische Medizin (/behandlungen/aesthetische-medizin) und für seinen
 * Abschnitt in der Preisliste (/price). Ein Preis wird nur hier geändert.
 */
import { Bi, LIPS_SPECIAL } from '../promotions/promotion-page.model';

/** Eine Zeile der Preisliste: Startpreis („ab“) in Euro, optional mit Zusatz und Einheit. */
export interface TreatmentItem {
  name: Bi;
  /** Startpreis in Euro laut Preisliste vom 02.10.2026, oder mit `fixed` der Festpreis vom 15.11.2026 oder aus seiner Liste vom 18.11.2026. */
  priceFrom: number;
  /** Festpreis, ohne „ab“ gezeigt (Dr. Leo, 15.11.2026). */
  fixed?: boolean;
  /** Früherer Preis, durchgestrichen neben dem Preis, solange ein Angebot läuft. */
  was?: number;
  /** Kleingedrucktes unter dem Namen, z. B. die Beispielzonen. */
  detail?: Bi;
  /** Einheit hinter dem Preis, z. B. „pro Faden“. */
  unit?: Bi;
}

export interface TreatmentGroup {
  id: string;
  num: string;
  title: Bi;
  blurb: Bi;
  /** Volle Breite im Raster, mit zweispaltiger Preisliste. */
  wide?: boolean;
  items: TreatmentItem[];
}

/** Zeile mit fertig formatiertem Preis für das Template. */
export interface PricedItem extends TreatmentItem {
  price: Bi;
  /** Der frühere Preis, hinter dem Preis gezeigt: „statt 249 €“. */
  wasPrice?: { word: Bi; amount: Bi };
}

export interface PricedGroup extends Omit<TreatmentGroup, 'items'> {
  items: PricedItem[];
}

/**
 * Behandlungsangebot und Startpreise aus seiner Preisliste (Datei vom
 * 02.10.2026, eingegangen am 06.10.2026). Gruppen und Zeilen wie dort, nur
 * die Einordnungssätze stammen von uns. Eine Dauer je Behandlung liegt
 * weiterhin nicht vor.
 */
export const TREATMENT_GROUPS: TreatmentGroup[] = [
  {
    id: 'botulinumtoxin',
    num: '01',
    wide: true,
    title: { de: 'Botulinumtoxin', en: 'Botulinum toxin' },
    blurb: {
      de: 'Entspannt gezielt die Muskeln, die Mimikfalten entstehen lassen. Die Wirkung baut sich über einige Tage auf und lässt nach einigen Monaten von selbst wieder nach. Abgerechnet wird nach Zonen, einzelne Regionen stehen eigens in der Liste.',
      en: 'Precisely relaxes the muscles that create expression lines. The effect builds over a few days and wears off on its own after a few months. Priced by zones, with individual regions listed separately.',
    },
    items: [
      {
        name: { de: '1 Zone', en: '1 zone' },
        detail: { de: 'z. B. Stirn, Glabella oder Krähenfüße', en: 'e.g. forehead, glabella or crow\'s feet' },
        priceFrom: 99,
        fixed: true,
      },
      { name: { de: '2 Zonen', en: '2 zones' }, priceFrom: 149, fixed: true },
      { name: { de: '3 Zonen', en: '3 zones' }, priceFrom: 199, fixed: true },
      { name: { de: '4 Zonen', en: '4 zones' }, priceFrom: 279 },
      { name: { de: 'Brow Lift', en: 'Brow lift' }, priceFrom: 99 },
      { name: { de: 'Bunny Lines', en: 'Bunny lines' }, priceFrom: 89 },
      { name: { de: 'Gummy Smile', en: 'Gummy smile' }, priceFrom: 89 },
      { name: { de: 'Lip Flip', en: 'Lip flip' }, priceFrom: 89 },
      { name: { de: 'Kinn (Pflastersteinkinn)', en: 'Chin (cobblestone chin)' }, priceFrom: 89 },
      { name: { de: 'Mundwinkel (DAO)', en: 'Corners of the mouth (DAO)' }, priceFrom: 89 },
      { name: { de: 'Masseter, Bruxismus (Zähneknirschen)', en: 'Masseter, bruxism (teeth grinding)' }, priceFrom: 199, fixed: true },
      { name: { de: 'Nefertiti Lift (Platysma)', en: 'Nefertiti lift (platysma)' }, priceFrom: 149, fixed: true },
      { name: { de: 'Hyperhidrose (übermäßiges Schwitzen)', en: 'Hyperhidrosis (excessive sweating)' }, priceFrom: 199, fixed: true },
    ],
  },
  {
    id: 'filler',
    num: '02',
    wide: true,
    title: { de: 'Hyaluronsäure und Konturierung', en: 'Hyaluronic acid and contouring' },
    blurb: {
      de: 'Gibt Volumen zurück, zeichnet Konturen nach und harmonisiert Proportionen. Immer mit dem Ziel, dass das Gesicht deins bleibt.',
      en: 'Restores volume, redraws contours and harmonises proportions. Always with the aim that your face stays yours.',
    },
    items: [
      { name: { de: 'Lippen, 0,5 ml', en: 'Lips, 0.5 ml' }, priceFrom: 159 },
      { name: { de: 'Lippen, 1 ml', en: 'Lips, 1 ml' }, detail: LIPS_SPECIAL.label, priceFrom: LIPS_SPECIAL.price, fixed: true, was: LIPS_SPECIAL.was },
      { name: { de: 'Russian Lips, 1 ml', en: 'Russian lips, 1 ml' }, priceFrom: 249, fixed: true },
      { name: { de: 'Kinnaufbau', en: 'Chin augmentation' }, priceFrom: 249, fixed: true },
      { name: { de: 'Jawline Contouring', en: 'Jawline contouring' }, priceFrom: 250 },
      { name: { de: 'Wangen (Cheek Contouring)', en: 'Cheeks (cheek contouring)' }, priceFrom: 199 },
      { name: { de: 'Nasolabialfalten', en: 'Nasolabial folds' }, priceFrom: 249, fixed: true },
      { name: { de: 'Marionettenfalten', en: 'Marionette lines' }, priceFrom: 180, fixed: true },
      { name: { de: 'Rhinofiller, nicht-operative Nasenkorrektur', en: 'Rhinofiller, non-surgical nose correction' }, priceFrom: 300, fixed: true },
      { name: { de: 'Tränenrinne, Augenregion', en: 'Tear trough, eye area' }, priceFrom: 199, fixed: true },
      { name: { de: 'Jeder weitere ml in derselben Sitzung', en: 'Each additional ml in the same session' }, priceFrom: 189 },
      { name: { de: 'Full-Face- und Profilharmonisierung', en: 'Full-face and profile harmonisation' }, priceFrom: 649 },
    ],
  },
  {
    id: 'biostimulation',
    num: '03',
    title: { de: 'Biostimulation und Hautqualität', en: 'Biostimulation and skin quality' },
    blurb: {
      de: 'Regt die Haut an, selbst wieder Kollagen zu bilden. Weniger Volumen, mehr Struktur: für Gesicht, Hals, Dekolleté, Augenregion und Kopfhaut.',
      en: 'Encourages the skin to build its own collagen again. Less volume, more structure: for face, neck, décolleté, eye area and scalp.',
    },
    items: [
      { name: { de: 'Sculptra (Poly-L-Milchsäure)', en: 'Sculptra (poly-L-lactic acid)' }, priceFrom: 499 },
      { name: { de: 'Radiesse (Calciumhydroxylapatit)', en: 'Radiesse (calcium hydroxylapatite)' }, priceFrom: 380 },
      { name: { de: 'Profhilo', en: 'Profhilo' }, priceFrom: 259 },
      { name: { de: 'Skinbooster', en: 'Skin booster' }, priceFrom: 229 },
      { name: { de: 'Polynukleotide, Augenregion', en: 'Polynucleotides, eye area' }, priceFrom: 259 },
      { name: { de: 'Polynukleotide, Gesicht', en: 'Polynucleotides, face' }, priceFrom: 279 },
      { name: { de: 'Mesotherapie Gesicht', en: 'Mesotherapy, face' }, priceFrom: 149 },
      { name: { de: 'Mesotherapie Hals und Dekolleté', en: 'Mesotherapy, neck and décolleté' }, priceFrom: 149 },
      { name: { de: 'Haar-Mesotherapie', en: 'Hair mesotherapy' }, priceFrom: 149 },
    ],
  },
  {
    id: 'prp',
    num: '04',
    title: { de: 'PRP und regenerative Therapien', en: 'PRP and regenerative therapies' },
    blurb: {
      de: 'Eigenblutbehandlung: Aus einer kleinen Blutprobe wird plättchenreiches Plasma gewonnen und gezielt in Haut oder Kopfhaut eingebracht.',
      en: 'Autologous blood treatment: platelet-rich plasma is prepared from a small blood sample and placed precisely into the skin or scalp.',
    },
    items: [
      { name: { de: 'PRP Gesicht', en: 'PRP face' }, priceFrom: 229 },
      { name: { de: 'PRP Kopfhaut und Haartherapie', en: 'PRP scalp and hair therapy' }, priceFrom: 229 },
      { name: { de: 'PRP nach Haartransplantation', en: 'PRP after hair transplantation' }, priceFrom: 229 },
      { name: { de: 'PRP mit Microneedling', en: 'PRP with microneedling' }, priceFrom: 239, fixed: true },
      { name: { de: 'PRP mit Microneedling, Kur mit 4 Sitzungen', en: 'PRP with microneedling, course of 4 sessions' }, priceFrom: 799, fixed: true },
      { name: { de: 'Individuelle regenerative Kombinationstherapie', en: 'Individual regenerative combination therapy' }, priceFrom: 269 },
    ],
  },
  {
    id: 'microneedling',
    num: '05',
    title: { de: 'Microneedling', en: 'Microneedling' },
    blurb: {
      de: 'Medizinisches Microneedling, auf Wunsch mit Wirkstoffen, die dort ankommen, wo sie gebraucht werden: für Hautbild und Hautstruktur.',
      en: 'Medical microneedling, if you wish with active ingredients that reach where they are needed: for skin texture and structure.',
    },
    items: [
      { name: { de: 'Medizinisches Microneedling', en: 'Medical microneedling' }, priceFrom: 149 },
      { name: { de: 'Microneedling mit Mesotherapie', en: 'Microneedling with mesotherapy' }, priceFrom: 189 },
    ],
  },
  {
    id: 'faeden',
    num: '06',
    title: { de: 'Fadenbehandlungen', en: 'Thread treatments' },
    blurb: {
      de: 'Resorbierbare Fäden, die Konturen stützen und die Kollagenbildung anregen. Für eine sanfte Straffung ohne Operation.',
      en: 'Absorbable threads that support contours and stimulate collagen. For gentle lifting without surgery.',
    },
    items: [
      {
        name: { de: 'PDO- und kollagenstimulierende Fäden', en: 'PDO and collagen-stimulating threads' },
        priceFrom: 79,
        unit: { de: 'pro Faden', en: 'per thread' },
      },
      { name: { de: 'Fadenlifting', en: 'Thread lift' }, priceFrom: 449 },
    ],
  },
  {
    id: 'infusionen',
    num: '07',
    title: { de: 'Infusionstherapien', en: 'Infusion therapies' },
    blurb: {
      de: 'Vitamine und Flüssigkeit direkt über die Vene, individuell zusammengestellt und nur nach ärztlicher Indikation.',
      en: 'Vitamins and fluids delivered intravenously, individually composed and only on medical indication.',
    },
    items: [
      { name: { de: 'Vitamininfusion', en: 'Vitamin infusion' }, priceFrom: 89 },
      { name: { de: 'Hydration-, Energy- oder Recovery-Infusion', en: 'Hydration, energy or recovery infusion' }, priceFrom: 129 },
      { name: { de: 'Individuelle Premium-Infusion', en: 'Individual premium infusion' }, priceFrom: 179 },
    ],
  },
];

/**
 * „ab 89 €“ bzw. „from €89“, bei einem Festpreis „99 €“ bzw. „€99“, mit geschütztem
 * Leerzeichen vor dem Euro und optionaler Einheit.
 */
function priceLabel(item: TreatmentItem): Bi {
  const de = `${item.priceFrom}\u00a0€`;
  const en = `€${item.priceFrom}`;
  return {
    de: `${item.fixed ? '' : 'ab '}${de}${item.unit ? ` ${item.unit.de}` : ''}`,
    en: `${item.fixed ? '' : 'from '}${en}${item.unit ? ` ${item.unit.en}` : ''}`,
  };
}

/** Der frühere Preis eines Angebots, hinter dem Preis: „180 € statt 249 €“, der alte Betrag durchgestrichen. */
function wasPrice(item: TreatmentItem): PricedItem['wasPrice'] {
  if (item.was === undefined) return undefined;
  return {
    word: { de: 'statt', en: 'instead of' },
    amount: { de: `${item.was}\u00a0€`, en: `€${item.was}` },
  };
}

export const PRICED_GROUPS: PricedGroup[] = TREATMENT_GROUPS.map((group) => ({
  ...group,
  items: group.items.map((item) => ({ ...item, price: priceLabel(item), wasPrice: wasPrice(item) })),
}));
