import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import { LanguageService } from 'src/services/language.service';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

@Component({
  selector: 'app-booking-cta',
  standalone: true,
  templateUrl: './booking-cta.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./booking-cta.scss']
})
export class BookingCtaComponent {
  private readonly lang = inject(LanguageService);

  /** Optional; ohne Angabe wird der zweisprachige Standard verwendet. */
  @Input() label?: string;
  @Input() location: string = 'unknown';

  get displayLabel(): string {
    return this.label ?? this.lang.t('Termin buchen', 'Book now');
  }

  /**
   * Kündigt den Sprung zur externen Buchung an. Der sichtbare Text bleibt
   * Präfix, damit Sprachsteuerung („Klick Termin buchen") weiter greift.
   */
  get ariaLabel(): string {
    return this.lang.t(
      `${this.displayLabel}: Online-Buchung bei Salonkee, öffnet in einem neuen Tab`,
      `${this.displayLabel}: online booking at Salonkee, opens in a new tab`
    );
  }

  readonly bookingUrl = 'https://salonkee.de/salon/farewell?lang=de';

  /**
   * Zählt den Klick. Der Link selbst öffnet Salonkee (neuer Tab), nicht dieses
   * Skript: nur an einen echten Link hängt Googles Tag beim Klick die Kennung
   * an, mit der Analytics den Besuch auf salonkee.de demselben Besucher
   * zuordnet (domainübergreifende Messung). Ein window.open bekommt sie nicht,
   * die Buchung stünde dann ohne Herkunft da.
   */
  trackBookingClick(): void {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;

    window.gtag('event', 'generate_lead', {
      event_category: 'engagement',
      event_label: `Termin Buchen ${this.location}`,
      link_text: this.displayLabel,
      location: this.location,
      destination: 'salonkee'
    });
  }
}