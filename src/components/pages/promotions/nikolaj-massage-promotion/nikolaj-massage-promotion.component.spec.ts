import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DEZEMBER_MASSAGE } from 'src/app/domain/massage-dezember-promo';
import { NikolajMassagePromotionComponent } from './nikolaj-massage-promotion.component';

describe('NikolajMassagePromotionComponent', () => {
  let fixture: ComponentFixture<NikolajMassagePromotionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NikolajMassagePromotionComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(NikolajMassagePromotionComponent);
    fixture.detectChanges();
  });

  const text = (): string => fixture.nativeElement.textContent.replace(/\s+/g, ' ');

  it('zeigt die Sportmassage für 95 € und den Titel Massagepraktiker', () => {
    expect(text()).toContain('95 €');
    expect(text()).toContain('Massagepraktiker (PRIMA Akademie Nürnberg)');
  });

  it('trägt den Pflichtsatz „keine Heilbehandlung“', () => {
    expect(text()).toContain('Keine Heilbehandlung, ersetzt keine ärztliche oder physiotherapeutische Behandlung.');
  });

  it('nennt weder einen geschützten Titel noch ein Heilversprechen noch seine Blindheit, und zeigt kein Foto', () => {
    const el: HTMLElement = fixture.nativeElement;
    const all = el.textContent + ' ' + el.innerHTML;
    expect(all).not.toMatch(/Masseur|\bTherapeut|Therapeutische|\bmed\.|heilt|lindert|Schmerz|Lymphdrainage/);
    expect(all).not.toMatch(/blind|Blind|sehbehindert|Tastsinn/);
    expect(el.querySelectorAll('img, picture, video').length).toBe(0);
  });

  it('ist nicht indexierbar und folgt keinen Links', () => {
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex,nofollow');
  });

  it('bucht direkt seine Sportmassage bei Salonkee', () => {
    const book: HTMLAnchorElement = fixture.nativeElement.querySelector('.hero a.btn-gold');
    expect(book.href).toBe('https://salonkee.de/checkout/farewell?serviceID=238612');
  });

  it('hat die Sprungziele der Sitelinks', () => {
    for (const id of ['sport', 'wellness', 'schroepf', 'ganzkoerper', 'schwedisch', 'preise', 'anfahrt']) {
      expect(fixture.nativeElement.querySelector(`#${id}`)).withContext(id).not.toBeNull();
    }
  });

  it('verlinkt jede Leistung außer den Karten auf Salonkee', () => {
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('#preise a'));
    const items = fixture.nativeElement.querySelectorAll('#preise li').length;
    expect(links.length).toBe(items - 2);
    links.forEach((a) => expect(a.href).toMatch(/^https:\/\/salonkee\.de\/checkout\/farewell\?serviceID=\d+$/));
  });

  it('zeigt genau drei Massagen von 60 Minuten und keinen Platzhalter', () => {
    expect(fixture.nativeElement.querySelectorAll('#massagen .card').length).toBe(3);
    expect(text()).toContain('Wellnessmassage');
    expect(text()).toContain('Schröpfmassage: für den Rücken');
    expect(text()).not.toMatch(/Fußmassage|Schwedische Massage|90 Min/);
    expect(text()).not.toMatch(/PLATZHALTER|PLACEHOLDER/);
  });

  it('bucht die Schröpfmassage auf ihrer Karte direkt bei Salonkee', () => {
    const book: HTMLAnchorElement = fixture.nativeElement.querySelector('#schroepf a.book');
    expect(book.href).toBe('https://salonkee.de/checkout/farewell?serviceID=238619');
  });

  it('zeigt die Dezember-Aktion nicht, wenn sie pausiert ist', () => {
    const schalter = DEZEMBER_MASSAGE as { paused: boolean };
    const vorher = schalter.paused;
    schalter.paused = true;
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date('2026-12-10T12:00:00+01:00'));
    try {
      const dated = TestBed.createComponent(NikolajMassagePromotionComponent);
      dated.detectChanges();
      const text = dated.nativeElement.textContent.replace(/\s+/g, ' ');
      expect(text).not.toMatch(/DEZEMBER50|47,50|42,50/);
      expect(text).toContain('95 €');
    } finally {
      jasmine.clock().uninstall();
      schalter.paused = vorher;
    }
  });

  describe('Dezember-Aktion DEZEMBER50', () => {
    // Diese Tests prüfen die Aktion eingeschaltet, wie auch der Schalter gerade steht.
    const schalter = DEZEMBER_MASSAGE as { paused: boolean };
    let pausiert: boolean;
    beforeEach(() => { pausiert = schalter.paused; schalter.paused = false; });
    afterEach(() => { schalter.paused = pausiert; });

    const at = (date: Date): string => {
      jasmine.clock().install();
      jasmine.clock().mockDate(date);
      try {
        const dated = TestBed.createComponent(NikolajMassagePromotionComponent);
        dated.detectChanges();
        return dated.nativeElement.textContent.replace(/\s+/g, ' ');
      } finally {
        jasmine.clock().uninstall();
      }
    };

    it('nennt im Dezember-Kasten alle drei Massagen mit dem halben Preis', () => {
      jasmine.clock().install();
      jasmine.clock().mockDate(new Date('2026-12-10T12:00:00+01:00'));
      try {
        const dated = TestBed.createComponent(NikolajMassagePromotionComponent);
        dated.detectChanges();
        const lines: string[] = Array.from(dated.nativeElement.querySelectorAll('.december-prices li') as NodeListOf<HTMLElement>).map((li) =>
          Array.from(li.children, (part) => (part.textContent ?? '').replace(/\s+/g, ' ').trim()).join(': '),
        );
        expect(lines).toEqual([
          'Sportmassage: 47,50 € statt 95 €',
          'Wellnessmassage: 42,50 € statt 85 €',
          'Schröpfmassage: 47,50 € statt 95 €',
        ]);
      } finally {
        jasmine.clock().uninstall();
      }
    });

    it('zeigt im Dezember den Code, die Preise und die Ausnahme der Karten', () => {
      const dezember = at(new Date('2026-12-10T12:00:00+01:00'));
      expect(dezember).toContain('Im Dezember: 50 % auf jede Massage bei Mykola');
      expect(dezember).toContain('DEZEMBER50');
      expect(dezember).toContain('47,50 € statt 95 €');
      expect(dezember).toContain('42,50 € statt 85 €');
      expect(dezember).toContain('Gilt für Termine vom 01.12. bis 31.12.2026. Die 5er- und 10er-Karte sind ausgenommen.');
      expect(dezember).toContain('Keine Heilbehandlung');
      expect(dezember).not.toContain('ERSTEBEHANDLUNG');
    });

    it('zeigt ab dem 01.01.2027 nichts mehr davon, nur die regulären Preise', () => {
      const januar = at(new Date('2027-01-01T00:00:00+01:00'));
      expect(januar).not.toMatch(/DEZEMBER50|Dezember|47,50|42,50/);
      expect(januar).toContain('95 €');
      expect(januar).toContain('85 €');
    });
  });

  it('meldet Buchen, Telefon und WhatsApp an Analytics', () => {
    const calls: unknown[][] = [];
    const before = window.gtag;
    window.gtag = (...args: unknown[]) => { calls.push(args); };
    try {
      const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('.hero .ctas a'));
      links.forEach((a) => {
        a.addEventListener('click', (e) => e.preventDefault());
        a.dispatchEvent(new MouseEvent('click', { cancelable: true }));
      });
    } finally {
      window.gtag = before;
    }
    expect(calls.map((c) => c[1])).toEqual(['generate_lead', 'phone_click', 'whatsapp_click']);
    expect((calls[0][2] as { page: string }).page).toBe('/promotionen/massage-nikolaj-nuernberg');
  });
});
