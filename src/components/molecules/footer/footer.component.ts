import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { hidesBlindJobLink, hidesDrugTermLinks } from 'src/app/domain/ad-pages';
import { DR_LEO_SITE, LEVEL44_SITE } from 'src/app/domain/partner-sites';
import { ScrollToDirective } from 'src/directives/scroll-to.directive';
import { ConsentService } from 'src/services/consent.service';
import { LanguageService } from 'src/services/language.service';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, ScrollToDirective],
  templateUrl: './footer.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './footer.component.scss',
})
export class FooterComponent {

  readonly lang = inject(LanguageService);

  private readonly consent = inject(ConsentService);

  private readonly router = inject(Router);

  /**
   * Die wirkstofffreien Seiten: die Anzeigenseiten (Google: aesthetik-promotion und
   * die Massagen bei Nikolaj; die Instagram-Seite lippen-promotion endete am
   * 24.12.2026) und die Seiten, auf die eine eigenständige
   * Anzeigenseite verlinkt (src/app/domain/ad-pages.ts).
   */
  get isAdLandingPage(): boolean {
    return hidesDrugTermLinks(this.router.url);
  }

  /**
   * Die Anzeigenseite der Massagen bei Nikolaj: dort fehlt der Link zur
   * Stellenanzeige „Blinde:r Masseur:in“ (src/app/domain/ad-pages.ts).
   */
  get hidesBlindJobLink(): boolean {
    return hidesBlindJobLink(this.router.url);
  }

  private readonly bookingUrl = 'https://salonkee.de/salon/farewell?lang=de';

  /** „Unter einem Dach“: wohin die beiden Partnernamen führen (partner-sites.ts). */
  readonly drLeoSite = DR_LEO_SITE;
  readonly level44Site = LEVEL44_SITE;

  /**
   * Ein Link zu einer der beiden Partner-Websites: das gemeinsame Ereignis
   * crosslink_click (AI-SEO-STRATEGY.md, „Shared analytics events“). Der Link
   * öffnet normal weiter.
   */
  trackCrosslink(toSite: string): void {
    if (typeof window === 'undefined' || !window.gtag) return;
    window.gtag('event', 'crosslink_click', {
      from_site: 'farewell.salon',
      from_page: this.router.url.split(/[?#]/)[0],
      to_site: new URL(toSite).host,
      location: 'footer',
    });
  }

  /** Art. 7 Abs. 3 DSGVO: Widerruf muss so einfach sein wie die Erteilung. */
  openConsentSettings(): void {
    this.consent.reopen();
  }

  t(de: string, en: string): string {
    return this.lang.t(de, en);
  }

  /** Interner Link in der aktiven Sprache (auf /en/-Seiten mit /en-Präfix). */
  p(path: string): string {
    return this.lang.localizePath(path);
  }

  trackBookingClick(event: MouseEvent): void {
    event.preventDefault();

    if (!window.gtag) {
      window.open(this.bookingUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    let opened = false;

    const openBooking = () => {
      if (opened) return;
      opened = true;
      window.open(this.bookingUrl, '_blank', 'noopener,noreferrer');
    };

    window.gtag('event', 'generate_lead', {
      event_category: 'engagement',
      event_label: 'Termin Buchen Footer',
      link_text: 'TERMIN BUCHEN',
      location: 'footer',
      destination: 'salonkee',
      event_callback: openBooking
    });

    setTimeout(openBooking, 800);
  }
}