import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PROMO_CODE, currentPromoOffers } from '../promotion-offers';
import { DEZEMBER_MASSAGE } from 'src/app/domain/massage-dezember-promo';
import { ERSTBESUCH_MASSAGE } from 'src/app/domain/massage-erstbesuch-promo';
import { JANUAR_MASSAGE } from 'src/app/domain/massage-januar-promo';
import { PromotionenHubComponent } from './promotionen-hub.component';

describe('PromotionenHubComponent', () => {
  let fixture: ComponentFixture<PromotionenHubComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PromotionenHubComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PromotionenHubComponent);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('lässt die Dezember-Aktion weg, wenn sie pausiert ist', () => {
    const schalter = DEZEMBER_MASSAGE as { paused: boolean };
    const vorher = schalter.paused;
    schalter.paused = true;
    try {
      const offers = currentPromoOffers(Date.parse('2026-12-10T12:00:00+01:00'));
      expect(offers.map((o) => o.id)).toEqual(['botox', 'laser', 'ipl', 'elektrolyse', 'nadelepilation', 'microneedling']);
    } finally {
      schalter.paused = vorher;
    }
  });

  describe('Dezember-Aktion der Massagen bei Mykola', () => {
    const dezember = Date.parse('2026-12-10T12:00:00+01:00');
    const januar = Date.parse('2027-01-01T00:00:00+01:00');
    // Diese Tests prüfen die Aktion eingeschaltet, wie auch der Schalter gerade steht.
    const schalter = DEZEMBER_MASSAGE as { paused: boolean };
    let pausiert: boolean;
    beforeEach(() => { pausiert = schalter.paused; schalter.paused = false; });
    afterEach(() => { schalter.paused = pausiert; });


    it('steht im Dezember vorn, mit eigenem Code und dem Link zur Preisliste', () => {
      const [first, ...rest] = currentPromoOffers(dezember);
      expect(first.id).toBe('massage');
      expect(first.code).toBe('DEZEMBER50');
      expect(first.code).not.toBe(PROMO_CODE);
      expect(first.path + '#' + first.fragment).toBe('/price#massage-nikolaj');
      expect(first.text.de.replace(/\u00a0/g, ' ')).toContain('Sportmassage 47,50 € statt 95 €, Wellnessmassage 42,50 € statt 85 €, Schröpfmassage 47,50 € statt 95 €');
      expect(rest.length).toBe(6);
    });

    it('fällt ab dem 01.01.2027 weg, die beiden Januar-Aktionen und die anderen Aktionen bleiben', () => {
      const offers = currentPromoOffers(januar);
      expect(offers.map((o) => o.id)).toEqual(['massage-erstbesuch', 'massage-januar', 'botox', 'laser', 'ipl', 'elektrolyse', 'nadelepilation', 'microneedling']);
    });

    it('nennt weder einen geschützten Titel noch ein Heilversprechen noch seine Blindheit', () => {
      const massage = JSON.stringify(currentPromoOffers(dezember)[0]);
      expect(massage).toContain('Massagepraktiker');
      expect(massage).not.toMatch(/Masseur|\bTherapeut|Therapeutische|\bmed\.|heilt|lindert|Schmerz|blind|Blind|sehbehindert/);
    });
  });
  describe('Januar-Aktion der Massagen bei Mykola (JANUAR40)', () => {
    const schalter = JANUAR_MASSAGE as { paused: boolean };
    let pausiert: boolean;
    beforeEach(() => { pausiert = schalter.paused; schalter.paused = false; });
    afterEach(() => { schalter.paused = pausiert; });

    it('fehlt bis 20.12.2026, 23:59 Uhr', () => {
      const ids = currentPromoOffers(Date.parse('2026-12-20T23:59:00+01:00')).map((o) => o.id);
      expect(ids).not.toContain('massage-januar');
    });

    it('steht ab dem 21.12.2026 vorn, vor der Dezember-Aktion, mit eigenem Code und den Preisen mit 40 %', () => {
      const [first, second] = currentPromoOffers(Date.parse('2026-12-28T12:00:00+01:00'));
      expect(first.id).toBe('massage-januar');
      expect(first.code).toBe('JANUAR40');
      expect(second.id).toBe('massage');
      expect(first.path + '#' + first.fragment).toBe('/price#massage-nikolaj');
      expect(first.text.de.replace(/\u00a0/g, ' ')).toContain('Sportmassage 57 € statt 95 €, Wellnessmassage 51 € statt 85 €, Schröpfmassage 57 € statt 95 €');
      expect(first.codeNote?.de).toBe('Gilt für Termine bis 31.01.2027. Die 5er- und 10er-Karte sind ausgenommen.');
    });

    it('fällt ab dem 01.02.2027 weg', () => {
      const offers = currentPromoOffers(Date.parse('2027-02-01T00:00:00+01:00'));
      expect(offers.map((o) => o.id)).toEqual(['botox', 'laser', 'ipl', 'elektrolyse', 'nadelepilation', 'microneedling']);
    });
  });

  describe('Erstbesuch-Aktion der Massagen bei Mykola (NEU50)', () => {
    const schalter = ERSTBESUCH_MASSAGE as { paused: boolean };
    let pausiert: boolean;
    beforeEach(() => { pausiert = schalter.paused; schalter.paused = false; });
    afterEach(() => { schalter.paused = pausiert; });

    it('fehlt bis 29.12.2026, 23:59 Uhr', () => {
      const ids = currentPromoOffers(Date.parse('2026-12-29T23:59:00+01:00')).map((o) => o.id);
      expect(ids).not.toContain('massage-erstbesuch');
    });

    it('steht im Januar vorn mit 50 % und eigenem Code, JANUAR40 mit 40 % für alle, die wiederkommen, direkt danach', () => {
      const [first, second] = currentPromoOffers(Date.parse('2027-01-15T12:00:00+01:00'));
      expect(first.id).toBe('massage-erstbesuch');
      expect(first.code).toBe('NEU50');
      expect(first.code).not.toBe(PROMO_CODE);
      expect(first.title.de).toBe('Dein erster Besuch bei Mykola: 50 % auf deine Massage');
      expect(first.text.de.replace(/\u00a0/g, ' ')).toContain('Sportmassage 47,50 € statt 95 €, Wellnessmassage 42,50 € statt 85 €, Schröpfmassage 47,50 € statt 95 €');
      expect(first.codeNote?.de).toBe('Gilt für deine erste Massage bei Mykola, für Termine bis 31.01.2027. Die 5er- und 10er-Karte sind ausgenommen.');
      expect(second.id).toBe('massage-januar');
      expect(second.code).toBe('JANUAR40');
      expect(second.title.de).toBe('Wieder bei Mykola: im Januar 40 % auf jede Massage');
    });

    it('nennt weder einen geschützten Titel noch ein Heilversprechen noch seine Blindheit', () => {
      const massage = JSON.stringify(currentPromoOffers(Date.parse('2027-01-15T12:00:00+01:00'))[0]);
      expect(massage).toContain('Massagepraktiker');
      expect(massage).not.toMatch(/Masseur|\bTherapeut|Therapeutische|\bmed\.|heilt|lindert|Schmerz|blind|Blind|sehbehindert/);
    });

    it('fällt weg, wenn sie pausiert ist, JANUAR40 bleibt', () => {
      schalter.paused = true;
      const ids = currentPromoOffers(Date.parse('2027-01-15T12:00:00+01:00')).map((o) => o.id);
      expect(ids[0]).toBe('massage-januar');
      expect(ids).not.toContain('massage-erstbesuch');
    });
  });
});
