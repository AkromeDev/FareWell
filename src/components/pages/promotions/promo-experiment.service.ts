import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { AnalyticsService } from 'src/services/analytics.service';
import { BOOKING_URL, PROMO_CODE } from './promotion-offers';

export type PromoVariant = 'a' | 'b';

/** Name des Tests, an jedem Ereignis als Parameter promo_test. */
export const PROMO_TEST = 'promotionen_2026_11';

/** Die beiden Seiten des Tests, als deutsche Pfade. */
export const PROMO_VARIANT_PATHS: Record<PromoVariant, string> = {
  a: '/promotionen/feld',
  b: '/promotionen/drehbuehne',
};

/** Wo die Drehbühne steht: auf /promotionen oder oben auf der Preisseite. */
export type PromoPlace = 'promotionen' | 'price';

/**
 * Die Seite /promotionen und ihre Ereignisse in Google Analytics.
 *
 * A/B-Test von 10.11. bis 18.12.2026: /promotionen zeigte abwechselnd
 * Variante A „Das Feld" und Variante B „Die Drehbühne". Nach gut fünf Wochen
 * (23 gegen 28 Besuche, 2 gegen 3 Buchungsklicks) gab es keinen messbaren
 * Sieger; Joé hat am 18.12.2026 die Drehbühne gewählt (Thread „Pick the
 * winner of the promotions page test"). Seitdem zeigt /promotionen im Browser
 * immer die Drehbühne, und eine kleine Drehbühne steht oben auf /price.
 *
 * Google Analytics führt /promotionen weiter unter /promotionen/drehbuehne,
 * damit die Zahlen an die des Tests anschließen; Ereignisse dort tragen
 * weiter promo_test und promo_variant. Ereignisse der kleinen Drehbühne auf
 * der Preisseite tragen promo_place = 'price' und bleiben auf /price.
 *
 * Suchmaschinen und KI-Dienste: vorgerendert zeigt /promotionen die schlichte
 * Übersicht mit allen Aktionen, ohne JavaScript lesbar. Die alten Adressen
 * /promotionen/feld und /promotionen/drehbuehne leiten vorübergehend (302) auf
 * /promotionen weiter. Auf dem Endgerät wird nichts gespeichert.
 */
@Injectable({ providedIn: 'root' })
export class PromoExperimentService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly analytics = inject(AnalyticsService);
  private current: PromoVariant | null = null;
  private readonly once = new Set<string>();

  /** Die Variante für dieses Öffnen von /promotionen: seit 18.12.2026 immer die Drehbühne; im Prerender null. */
  next(): PromoVariant | null {
    if (!this.isBrowser) return null;
    this.current = 'b';
    this.once.clear();
    return 'b';
  }

  /** Die Seite ist zu; Ereignisse danach gehören zu keiner Variante. */
  leave(): void {
    this.current = null;
  }

  /**
   * Ein Ereignis der Drehbühne; ohne gtag still. Auf /promotionen nur, solange
   * die Seite offen ist, auf der Preisseite mit promo_place = 'price'.
   */
  track(name: string, params: Record<string, unknown> = {}, place: PromoPlace = 'promotionen'): void {
    if (!this.isBrowser || !window.gtag) return;
    if (place === 'promotionen' && !this.current) return;
    window.gtag('event', name, { ...this.tags(place), ...params });
  }

  /** Wie track, aber nur einmal pro Besuch, Ort und Schlüssel. */
  trackOnce(key: string, name: string, params: Record<string, unknown> = {}, place: PromoPlace = 'promotionen'): void {
    const k = place + ':' + key;
    if (this.once.has(k)) return;
    this.once.add(k);
    this.track(name, params, place);
  }

  /**
   * Buchungsklick: dasselbe generate_lead wie booking-cta, dazu die Variante.
   * Öffnet Salonkee in einem neuen Tab, sobald gtag das Ereignis abgeschickt
   * hat, spätestens nach 800 ms. `url` ist der Buchungslink der Aktion, wenn
   * sie einen eigenen hat.
   */
  book(event: MouseEvent, where: string, label: string, url: string = BOOKING_URL, place: PromoPlace = 'promotionen'): void {
    if (!this.isBrowser) return;
    event.preventDefault();
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      window.open(url, '_blank', 'noopener,noreferrer');
    };
    if (!window.gtag) {
      open();
      return;
    }
    const params: Record<string, unknown> = {
      event_category: 'engagement',
      event_label: `Termin Buchen ${place}-${where}`,
      link_text: label,
      location: `${place}-${where}`,
      destination: 'salonkee',
      event_callback: open,
    };
    window.gtag('event', 'generate_lead', { ...params, ...this.tags(place) });
    setTimeout(open, 800);
  }

  /**
   * Kopiert den Code einer Aktion, ohne Angabe den Neukunden-Code; 'fail', wenn
   * der Browser es nicht erlaubt.
   */
  async copyCode(where: string, code: string = PROMO_CODE, place: PromoPlace = 'promotionen'): Promise<'ok' | 'fail'> {
    this.track('promo_code_copy', { where }, place);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        return 'ok';
      }
    } catch {
      // weiter mit dem alten Weg
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = code;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok ? 'ok' : 'fail';
    } catch {
      return 'fail';
    }
  }

  /** Auf /promotionen Test, Variante und die Adresse, unter der GA die Seite führt; auf /price der Ort. */
  private tags(place: PromoPlace = 'promotionen'): Record<string, unknown> {
    if (place === 'price') return { promo_place: 'price' };
    if (!this.current) return {};
    const tags: Record<string, unknown> = { promo_test: PROMO_TEST, promo_variant: this.current };
    const location = this.analytics.virtualLocation();
    if (location) tags['page_location'] = location;
    return tags;
  }
}
