import { DEZEMBER_MASSAGE, dezemberMassageActive, dezemberMassagePrice, euroAmount } from './massage-dezember-promo';

describe('Dezember-Aktion Massage bei Mykola', () => {
  it('läuft bis 31.12.2026, 23:59 Uhr in Nürnberg, und keine Sekunde länger', () => {
    // 31.12.2026, 23:59:59 MEZ = 22:59:59 UTC.
    expect(dezemberMassageActive(Date.UTC(2026, 11, 31, 22, 59, 59), false)).toBeTrue();
    // 01.01.2027, 00:00:00 MEZ = 31.12.2026, 23:00:00 UTC.
    expect(dezemberMassageActive(Date.UTC(2026, 11, 31, 23, 0, 0), false)).toBeFalse();
    expect(dezemberMassageActive(Date.UTC(2027, 0, 15), false)).toBeFalse();
  });

  it('ist seit 08.12.2026 wieder eingeschaltet (JC)', () => {
    expect(DEZEMBER_MASSAGE.paused).toBeFalse();
    expect(dezemberMassageActive(Date.UTC(2026, 11, 15, 12))).toBeTrue();
  });

  it('ist pausiert auch im Dezember aus', () => {
    expect(dezemberMassageActive(Date.UTC(2026, 11, 15, 12), true)).toBeFalse();
  });

  it('ist eingeschaltet am 30.11. und den ganzen Dezember über aktiv', () => {
    expect(dezemberMassageActive(Date.UTC(2026, 10, 30, 12), false)).toBeTrue();
    expect(dezemberMassageActive(Date.UTC(2026, 11, 15, 12), false)).toBeTrue();
  });

  it('halbiert den Preis: 47,50 € statt 95 €, 42,50 € statt 85 €', () => {
    expect(DEZEMBER_MASSAGE.code).toBe('DEZEMBER50');
    expect(euroAmount(dezemberMassagePrice(95), 'de')).toBe('47,50 €');
    expect(euroAmount(dezemberMassagePrice(85), 'de')).toBe('42,50 €');
    expect(euroAmount(dezemberMassagePrice(95), 'en')).toBe('€47.50');
    expect(euroAmount(95, 'de')).toBe('95 €');
    expect(euroAmount(95, 'en')).toBe('€95');
  });
});
