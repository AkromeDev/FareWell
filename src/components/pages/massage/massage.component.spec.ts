import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PRICE_TABLES } from 'src/components/pages/price/price-data';
import { MassageComponent } from './massage.component';

const flat = (el: Element | null): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

describe('MassageComponent', () => {
  let fixture: ComponentFixture<MassageComponent>;
  let page: HTMLElement;

  const schema = (): { [key: string]: any }[] =>
    Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
      .map((script) => JSON.parse(script.textContent ?? '{}'))
      .flatMap((json) => json['@graph'] ?? [])
      .filter((node) => JSON.stringify(node).includes('/behandlungen/massage') || node['@type'] === 'FAQPage');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MassageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MassageComponent);
    fixture.detectChanges();
    page = fixture.nativeElement;
  });

  afterEach(() => fixture.destroy());

  it('zeigt die vier Massagen mit ihrer eigenen Buchung bei Salonkee', () => {
    const links = Array.from(page.querySelectorAll<HTMLAnchorElement>('#massagen a.gd-btn'));
    expect(links.map((link) => link.href.replace(/.*serviceID=/, ''))).toEqual(['238612', '238614', '238619', '211056']);
    expect(links.map(flat)).toEqual([
      'Sportmassage buchen',
      'Wellnessmassage buchen',
      'Schröpfmassage buchen',
      'Aromaöl Massage buchen',
    ]);
  });

  it('zeigt jede Preiszeile aus price-data.ts genau einmal', () => {
    const all = [...PRICE_TABLES.massageNikolaj.rows, ...PRICE_TABLES.massageAromaoel.rows];
    const cells = Array.from(page.querySelectorAll('#preise tbody td.num')).map(flat);
    expect(cells).toEqual(all.map((row) => `${row.price} €`));
  });

  it('nennt in Texten und Fragen nur Preise, die in price-data.ts stehen', () => {
    const all = [...PRICE_TABLES.massageNikolaj.rows, ...PRICE_TABLES.massageAromaoel.rows];
    const allowed = new Set<number>();
    for (const row of all as { price: number; sessions?: number }[]) {
      allowed.add(row.price);
      if (row.sessions) allowed.add(row.price / row.sessions);
    }
    const text = flat(page.querySelector('#fragen')) + flat(page.querySelector('.gd-intro')) + flat(page.querySelector('#auf-einen-blick'));
    const amounts = [...text.matchAll(/€?(\d+) ?€|€(\d+)/g)].map((m) => Number(m[1] ?? m[2]));
    expect(amounts.length).toBeGreaterThan(10);
    expect(amounts.filter((amount) => !allowed.has(amount))).toEqual([]);
  });

  it('zeigt das Bild neben dem Text im Format 4:3, trotz width und height am Bild', () => {
    document.body.appendChild(page);
    const image = page.querySelector('.gd-media__fig img') as HTMLElement;
    expect(image.offsetWidth).toBeGreaterThan(0);
    expect(image.offsetHeight / image.offsetWidth).toBeCloseTo(3 / 4, 1);
  });

  it('nennt Mykola Massagepraktiker und verspricht keine Heilung', () => {
    const text = flat(page);
    expect(text).toContain('Massagepraktiker (PRIMA Akademie Nürnberg)');
    expect(text).toContain('Keine Heilbehandlung, ersetzt keine ärztliche oder physiotherapeutische Behandlung.');
    expect(text).not.toMatch(/Nikolaj|Masseur|Therapeut|therapeutisch(?!e Behandlung)|heilt|lindert|Schmerzfrei|Ohrkerze|Lymphdrainage/);
    expect(text).not.toMatch(/blind|sehbehindert|visually impaired/i);
  });

  it('zeigt die Januar-Aktion bis 31.01.2027 und danach nicht mehr', () => {
    const promoAt = (date: string): string => {
      jasmine.clock().install();
      jasmine.clock().mockDate(new Date(date));
      try {
        const dated = TestBed.createComponent(MassageComponent);
        dated.detectChanges();
        return flat(dated.nativeElement.querySelector('#preise'));
      } finally {
        jasmine.clock().uninstall();
      }
    };
    expect(promoAt('2027-01-15T12:00:00+01:00')).toContain(
      'Die Sportmassage kostet damit 57 € statt 95 €, die Wellnessmassage 51 € statt 85 €, die Schröpfmassage 57 € statt 95 €.',
    );
    expect(promoAt('2027-02-01T00:00:00+01:00')).not.toMatch(/JANUAR40|57 €/);
  });

  it('nennt im Januar zuerst NEU50 mit 50 % für die erste Massage, dann JANUAR40 mit 40 % für alle, die wiederkommen', () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date('2027-01-15T12:00:00+01:00'));
    let text = '';
    try {
      const dated = TestBed.createComponent(MassageComponent);
      dated.detectChanges();
      const german = (dated.nativeElement.querySelector('#preise') as HTMLElement).cloneNode(true) as HTMLElement;
      german.querySelectorAll('.lang.en').forEach((el) => el.remove());
      text = flat(german);
    } finally {
      jasmine.clock().uninstall();
    }
    expect(text).toContain('Erster Besuch: 50 % mit Code');
    expect(text).toContain('Für deine erste Massage bei Mykola: Gib bei der Onlinebuchung den Code NEU50 ein, er gilt für Termine bis 31.01.2027.');
    expect(text).toContain('Die Sportmassage kostet damit 47,50 € statt 95 €, die Wellnessmassage 42,50 € statt 85 €, die Schröpfmassage 47,50 € statt 95 €.');
    expect(text).toContain('Wieder da im Januar: 40 % mit Code');
    expect(text).toContain('Du warst schon bei Mykola? Gib bei der Onlinebuchung den Code JANUAR40 ein');
    expect(text.indexOf('NEU50')).toBeLessThan(text.indexOf('JANUAR40'));
  });

  it('beschreibt im JSON-LD vier Leistungen mit Preisen und nur sichtbare Fragen', () => {
    const nodes = schema();
    const services = nodes.filter((node) => node['@type'] === 'Service');
    expect(services.map((service) => [service['name'], service['offers'].lowPrice, service['offers'].offerCount])).toEqual([
      ['Sportmassage', 95, 3],
      ['Wellnessmassage', 85, 1],
      ['Schröpfmassage', 95, 1],
      ['Aromaöl Massage', 78, 4],
    ]);
    const questions = nodes.find((node) => node['@type'] === 'FAQPage')?.['mainEntity'].map((q: { name: string }) => q.name);
    expect(questions).toEqual(Array.from(page.querySelectorAll('#fragen summary span:first-child')).map(flat));
  });
});
