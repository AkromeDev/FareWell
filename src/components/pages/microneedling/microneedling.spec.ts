import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PRICE_TABLES } from 'src/components/pages/price/price-data';
import { MicroneedlingComponent } from './microneedling';

describe('MicroneedlingComponent', () => {
  let component: MicroneedlingComponent;
  let fixture: ComponentFixture<MicroneedlingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MicroneedlingComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(MicroneedlingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const flat = (el: Element | null): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

  it('zeigt die Preise aus price-data.ts auf der Seite', () => {
    const cells = Array.from(fixture.nativeElement.querySelectorAll('#preise tbody td.num') as NodeListOf<Element>).map(flat);
    expect(cells).toEqual(PRICE_TABLES.hautverjuengung.rows.map((row) => `${row.price} €`));
  });

  it('nennt oben Ort, Preis und den Weg zur Buchung', () => {
    const intro: HTMLElement = fixture.nativeElement.querySelector('.gd-intro');
    expect(flat(intro)).toContain('Du findest uns am Frauentorgraben 5');
    expect(flat(intro)).toContain('kostet ab 180 €, das Gesicht 200 €');
    expect(intro.querySelector<HTMLAnchorElement>('a.gd-btn')?.href).toBe(
      'https://salonkee.de/checkout/farewell?serviceID=212696',
    );
  });

  it('zeigt jede Frage des FAQPage-Schemas sichtbar', () => {
    const questions = Array.from(
      fixture.nativeElement.querySelectorAll('#fragen summary span:first-child') as NodeListOf<Element>,
    ).map(flat);
    expect(questions).toEqual(component.faqEntries.map((entry) => entry.question));
    expect(questions).toContain('Was kostet Microneedling in Nürnberg bei FareWell?');
  });

  it('verspricht kein bestimmtes Ergebnis und nichts zu Pigmenten', () => {
    const text = flat(fixture.nativeElement);
    expect(text).toContain('ein bestimmtes Ergebnis versprechen wir deshalb nicht');
    expect(text).not.toMatch(/Pigment/);
    expect(text).not.toMatch(/Das Ergebnis:|Sichtbar straffere|sichtbare Ergebnisse/);
  });
});
