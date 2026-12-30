import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DEZEMBER_MASSAGE } from 'src/app/domain/massage-dezember-promo';
import { PriceComponent } from './price.component';

describe('PriceComponent', () => {
  let component: PriceComponent;
  let fixture: ComponentFixture<PriceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ PriceComponent ],
      providers: [ provideRouter([]) ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PriceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('kennzeichnet den Ganzkörper-Preis beim Laser als Aktionspreis, der nicht kombinierbar ist', () => {
    const section: HTMLElement = fixture.nativeElement.querySelector('#laser');
    const notes = section.querySelectorAll('.gd-row-note');
    expect(notes.length).toBe(1);
    const row = notes[0].closest('tr') as HTMLElement;
    expect((row.textContent ?? '').replace(/\s+/g, ' ')).toContain(
      'Ganzer Körper Aktionspreis, nicht mit anderen Aktionen oder Rabattcodes kombinierbar',
    );
    expect(row.textContent).toContain('449');
  });

  it('nennt die Dezember-Aktion nicht, wenn sie pausiert ist', () => {
    const schalter = DEZEMBER_MASSAGE as { paused: boolean };
    const vorher = schalter.paused;
    schalter.paused = true;
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date('2026-12-10T12:00:00+01:00'));
    try {
      const dated = TestBed.createComponent(PriceComponent);
      dated.detectChanges();
      const section: HTMLElement = dated.nativeElement.querySelector('#massage-nikolaj');
      expect((section.textContent ?? '').replace(/\s+/g, ' ')).not.toMatch(/DEZEMBER50|47,50|42,50/);
    } finally {
      jasmine.clock().uninstall();
      schalter.paused = vorher;
    }
  });

  describe('Dezember-Aktion der Massagen bei Mykola', () => {
    // Diese Tests prüfen die Aktion eingeschaltet, wie auch der Schalter gerade steht.
    const schalter = DEZEMBER_MASSAGE as { paused: boolean };
    let pausiert: boolean;
    beforeEach(() => { pausiert = schalter.paused; schalter.paused = false; });
    afterEach(() => { schalter.paused = pausiert; });

    const massageAt = (date: Date): string => {
      jasmine.clock().install();
      jasmine.clock().mockDate(date);
      try {
        const dated = TestBed.createComponent(PriceComponent);
        dated.detectChanges();
        const section: HTMLElement = dated.nativeElement.querySelector('#massage-nikolaj');
        const german = section.cloneNode(true) as HTMLElement;
        german.querySelectorAll('.lang.en').forEach((el) => el.remove());
        return (german.textContent ?? '').replace(/\s+/g, ' ');
      } finally {
        jasmine.clock().uninstall();
      }
    };

    it('nennt im Dezember den Code und die Preise mit Code, und lässt die Tabelle regulär', () => {
      const dezember = massageAt(new Date('2026-12-10T12:00:00+01:00'));
      expect(dezember).toContain('den Code DEZEMBER50 ein');
      expect(dezember).toContain('vom 01.12. bis 31.12.2026');
      expect(dezember).toContain('47,50 € statt 95 €');
      expect(dezember).toContain('42,50 € statt 85 €');
      expect(dezember).toContain('50 % auf die Sport-, Wellness- und Schröpfmassage bei Mykola');
      expect(dezember).toContain('die Schröpfmassage 47,50 € statt 95 €. Die Aromaöl Massage und die 5er- und 10er-Karte sind ausgenommen.');
      // Die Aromaöl Massage (Salonkee 211056) steht regulär in der Tabelle, ohne Preis mit Code.
      expect(dezember).toMatch(/Aromaöl Massage für Rücken, Schulter und Nacken \(45 Min\.\) ?78 €/);
      expect(dezember).toMatch(/Aromaöl Massage für Rücken, Schulter und Nacken \(60 Min\.\) ?90 €/);
      expect(dezember).toMatch(/Aromaöl Massage, 5er-Paket \(5 × 60 Min\.\) ?350 €/);
      expect(dezember).toMatch(/Aromaöl Massage, 10er-Paket \(10 × 60 Min\.\) ?600 €/);
      expect(dezember).not.toMatch(/39 €|45 € statt/);
      expect(dezember).toMatch(/Sportmassage \(kräftig\) \(60 Min\.\) ?95 €/);
      expect(dezember).toContain('Keine Heilbehandlung');
      expect(dezember).not.toContain('ERSTEBEHANDLUNG');
    });

    it('nennt ab dem 21.12.2026 auch die Januar-Aktion JANUAR40 mit den Preisen mit 40 %', () => {
      const text = massageAt(new Date('2026-12-28T12:00:00+01:00'));
      expect(text).toContain('den Code JANUAR40 ein. Er gilt für Termine bis 31.01.2027.');
      expect(text).toContain('Die Sportmassage kostet damit 57 € statt 95 €, die Wellnessmassage 51 € statt 85 €, die Schröpfmassage 57 € statt 95 €.');
      expect(text).toContain('den Code DEZEMBER50 ein');
      expect(text).toMatch(/Sportmassage \(kräftig\) \(60 Min\.\) ?95 €/);
    });

    it('zeigt ab dem 01.01.2027 keine Dezember-Aktion mehr, die Tabelle bleibt regulär', () => {
      const januar = massageAt(new Date('2027-01-01T00:00:00+01:00'));
      expect(januar).toMatch(/Schröpfmassage \(Rücken\) \(60 Min\.\) ?95 €/);
      expect(januar).not.toMatch(/DEZEMBER50|Dezember/);
      expect(januar).toMatch(/Sportmassage \(kräftig\) \(60 Min\.\) ?95 €/);
    });

    it('nennt im Januar beide Codes: NEU50 mit 50 % für die erste Massage, JANUAR40 mit 40 % für alle, die wiederkommen', () => {
      const januar = massageAt(new Date('2027-01-15T12:00:00+01:00'));
      expect(januar).toContain('Erster Besuch: 50 % mit Code');
      expect(januar).toContain('Für deine erste Massage bei Mykola bekommst du 50 % auf die Sport-, Wellness- oder Schröpfmassage');
      expect(januar).toContain('den Code NEU50 ein. Er gilt für Termine bis 31.01.2027.');
      expect(januar).toContain('Die Sportmassage kostet damit 47,50 € statt 95 €, die Wellnessmassage 42,50 € statt 85 €, die Schröpfmassage 47,50 € statt 95 €.');
      expect(januar).toContain('Wieder da im Januar: 40 % mit Code');
      expect(januar).toContain('Du warst schon bei Mykola? Im Januar bekommst du 40 %');
      expect(januar).toContain('den Code JANUAR40 ein. Er gilt für Termine bis 31.01.2027.');
      expect(januar.indexOf('NEU50')).toBeLessThan(januar.indexOf('JANUAR40'));
      expect(januar).not.toContain('ERSTEBEHANDLUNG');
    });

    it('zeigt ab dem 01.02.2027 keinen Code mehr', () => {
      expect(massageAt(new Date('2027-02-01T00:00:00+01:00'))).not.toMatch(/NEU50|JANUAR40|47,50|57 €/);
    });
  });
});
