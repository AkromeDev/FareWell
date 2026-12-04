import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PROMO_CODE, currentPromoOffers } from '../promotion-offers';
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

  describe('Dezember-Aktion der Massagen bei Nikolaj', () => {
    const dezember = Date.parse('2026-12-10T12:00:00+01:00');
    const januar = Date.parse('2027-01-01T00:00:00+01:00');

    it('steht im Dezember vorn, mit eigenem Code und dem Link zur Preisliste', () => {
      const [first, ...rest] = currentPromoOffers(dezember);
      expect(first.id).toBe('massage');
      expect(first.code).toBe('DEZEMBER50');
      expect(first.code).not.toBe(PROMO_CODE);
      expect(first.path + '#' + first.fragment).toBe('/price#massage-nikolaj');
      expect(first.text.de.replace(/\u00a0/g, ' ')).toContain('Sportmassage 47,50 € statt 95 €, Wellnessmassage 42,50 € statt 85 €, Schröpfmassage 47,50 € statt 95 €');
      expect(rest.length).toBe(6);
    });

    it('fällt ab dem 01.01.2027 weg, die anderen Aktionen bleiben', () => {
      const offers = currentPromoOffers(januar);
      expect(offers.map((o) => o.id)).toEqual(['botox', 'laser', 'ipl', 'elektrolyse', 'nadelepilation', 'microneedling']);
    });

    it('nennt weder einen geschützten Titel noch ein Heilversprechen noch seine Blindheit', () => {
      const massage = JSON.stringify(currentPromoOffers(dezember)[0]);
      expect(massage).toContain('Massagepraktiker');
      expect(massage).not.toMatch(/Masseur|\bTherapeut|Therapeutische|\bmed\.|heilt|lindert|Schmerz|blind|Blind|sehbehindert/);
    });
  });
});
