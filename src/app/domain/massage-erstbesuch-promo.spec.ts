import { euroAmount } from './massage-dezember-promo';
import { ERSTBESUCH_MASSAGE, erstbesuchMassageActive, erstbesuchMassagePrice } from './massage-erstbesuch-promo';
import { JANUAR_MASSAGE } from './massage-januar-promo';

describe('Erstbesuch-Aktion Massage bei Mykola (NEU50)', () => {
  it('beginnt am 30.12.2026, 00:00 Uhr in Nürnberg, wie der Code in Salonkee', () => {
    // 29.12.2026, 23:59:59 MEZ = 22:59:59 UTC.
    expect(erstbesuchMassageActive(Date.UTC(2026, 11, 29, 22, 59, 59), false)).toBeFalse();
    expect(erstbesuchMassageActive(Date.UTC(2026, 11, 29, 23, 0, 0), false)).toBeTrue();
  });

  it('läuft bis 31.01.2027, 23:59 Uhr in Nürnberg, so lange wie JANUAR40', () => {
    expect(ERSTBESUCH_MASSAGE.endsAt).toBe(JANUAR_MASSAGE.endsAt);
    expect(erstbesuchMassageActive(Date.UTC(2027, 0, 31, 22, 59, 59), false)).toBeTrue();
    expect(erstbesuchMassageActive(Date.UTC(2027, 0, 31, 23, 0, 0), false)).toBeFalse();
  });

  it('läuft den ganzen Januar und ist pausiert aus', () => {
    expect(ERSTBESUCH_MASSAGE.paused).toBeFalse();
    expect(erstbesuchMassageActive(Date.UTC(2027, 0, 15, 12))).toBeTrue();
    expect(erstbesuchMassageActive(Date.UTC(2027, 0, 15, 12), true)).toBeFalse();
  });

  it('zieht 50 % ab: 47,50 € statt 95 €, 42,50 € statt 85 €', () => {
    expect(ERSTBESUCH_MASSAGE.code).toBe('NEU50');
    expect(euroAmount(erstbesuchMassagePrice(95), 'de')).toBe('47,50 €');
    expect(euroAmount(erstbesuchMassagePrice(85), 'de')).toBe('42,50 €');
    expect(euroAmount(erstbesuchMassagePrice(95), 'en')).toBe('€47.50');
  });
});
