import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from 'src/services/language.service';

/**
 * Aufnahmestopp: großes Banner oben auf jeder Karriere-Seite und auf der
 * Raum-mieten-Seite (Joé, 17.12.2026: „say really big on the freelancer pages
 * that there is a freeze for the moment, that we do not take anybody, but that
 * will take some people in April“). Im April 2027 bekommt FareWell neue Räume;
 * bis dahin nimmt das Studio niemanden neu auf, Anfragen werden vorgemerkt.
 *
 * Steht als erstes Kind in `.gd-wrap`, direkt unter Hero und Kennzahlen; mobil
 * hält _guide.scss es mit `order: 0` über dem „Kurz gesagt“-Intro.
 *
 * Ausnahme seit 30.12.2026 (Joé): Ärzt:innen für ästhetische Medizin suchen wir
 * ab sofort. Ihre Stellenseite (botox-karriere) trägt kein Banner mehr und setzt
 * `open`; hier steht der Hinweis mit Link dorthin.
 *
 * Endet der Stopp, das Banner aus allen Seiten nehmen und die Texte mitziehen,
 * die auf April 2027 verweisen: Bewerbungskarte (karriere-apply), Zeitenraster
 * (karriere-zeiten), Eintrittstermin (karriere-detail-page.jobStartDate),
 * Raum-mieten-Seite, llms.txt.
 */
@Component({
  selector: 'app-karriere-pause',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <section class="ka-pause" aria-labelledby="ka-pause-heading">
      <p class="ka-pause__kick">{{ kicker }}</p>
      <h2 id="ka-pause-heading" class="ka-pause__heading">{{ heading }}</h2>
      <p class="ka-pause__text">{{ text }}</p>
      <p class="ka-pause__date">{{ dateLine }}</p>
      <p class="ka-pause__except">
        {{ exceptionText }}
        <a [routerLink]="doctorPath">{{ exceptionLink }}</a>
      </p>
    </section>
  `,
})
export class KarrierePauseComponent {
  private readonly language = inject(LanguageService);

  get kicker(): string {
    return this.language.t('Aufnahmestopp bis April 2027', 'Hiring freeze until April 2027');
  }

  get heading(): string {
    return this.language.t(
      'Im Moment nehmen wir niemanden neu auf',
      'We are not taking anyone new at the moment'
    );
  }

  get text(): string {
    return this.language.t(
      'FareWell ist gerade voll: Wir nehmen zurzeit keine neuen Selbständigen und keine neuen Mieter:innen auf. Im April 2027 bekommen wir neue Räume, dann haben wir wieder Platz für neue Kolleginnen und Kollegen. Schreib uns trotzdem gern: Wir merken dich vor und melden uns im April bei dir.',
      'FareWell is full right now: we are currently not taking on any new freelancers or room tenants. In April 2027 we get new rooms, and then we will have space for new colleagues again. You are still welcome to write to us: we will note your enquiry and get back to you in April.'
    );
  }

  /** Die eine Stelle, die trotz Aufnahmestopp offen ist. */
  get exceptionText(): string {
    return this.language.t(
      'Ausnahme: Eine Ärztin oder einen Arzt für ästhetische Medizin suchen wir ab sofort.',
      'One exception: we are looking for a physician for aesthetic medicine right now.'
    );
  }

  get exceptionLink(): string {
    return this.language.t('Zur Stelle für Ärzt:innen', 'View the physician role');
  }

  get doctorPath(): string {
    return this.language.localizePath('/karriere/botox-nuernberg');
  }

  get dateLine(): string {
    return this.language.t(
      'Neue Plätze ab April 2027',
      'New places from April 2027'
    );
  }
}
