import { euroAmount } from './massage-dezember-promo';
import { JANUAR_MASSAGE, januarMassageActive, januarMassagePrice } from './massage-januar-promo';

describe('Januar-Aktion Massage bei Mykola', () => {
  it('beginnt am 21.12.2026, 00:00 Uhr in Nürnberg, wie der Code in Salonkee', () => {
    // 20.12.2026, 23:59:59 MEZ = 22:59:59 UTC.
    expect(januarMassageActive(Date.UTC(2026, 11, 20, 22, 59, 59), false)).toBeFalse();
    expect(januarMassageActive(Date.UTC(2026, 11, 20, 23, 0, 0), false)).toBeTrue();
  });

  it('läuft bis 31.01.2027, 23:59 Uhr in Nürnberg, und keine Sekunde länger', () => {
    expect(januarMassageActive(Date.UTC(2027, 0, 31, 22, 59, 59), false)).toBeTrue();
    expect(januarMassageActive(Date.UTC(2027, 0, 31, 23, 0, 0), false)).toBeFalse();
    expect(januarMassageActive(Date.UTC(2027, 1, 15), false)).toBeFalse();
  });

  it('läuft im Dezember neben der Dezember-Aktion und den ganzen Januar', () => {
    expect(JANUAR_MASSAGE.paused).toBeFalse();
    expect(januarMassageActive(Date.UTC(2026, 11, 28, 12))).toBeTrue();
    expect(januarMassageActive(Date.UTC(2027, 0, 15, 12))).toBeTrue();
  });

  it('ist pausiert aus', () => {
    expect(januarMassageActive(Date.UTC(2027, 0, 15, 12), true)).toBeFalse();
  });

  it('zieht 40 % ab: 57 € statt 95 €, 51 € statt 85 €', () => {
    expect(JANUAR_MASSAGE.code).toBe('JANUAR40');
    expect(euroAmount(januarMassagePrice(95), 'de')).toBe('57 €');
    expect(euroAmount(januarMassagePrice(85), 'de')).toBe('51 €');
    expect(euroAmount(januarMassagePrice(95), 'en')).toBe('€57');
  });
});
