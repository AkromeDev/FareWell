import { Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealOnScrollDirective } from 'src/directives/reveal.directive';
import { SeoService } from 'src/services/seo.service';
import { LanguageService } from 'src/services/language.service';
import {
  GUIDE_COMPONENTS,
  GuideLang,
  GuideStat,
  GuideTocItem,
} from 'src/components/molecules/guide';

const PAGE_PATH = '/ratgeber/betaeubungscreme';
const PAGE_TITLE_DE = 'Betäubungscreme richtig auftragen: Video & FAQ | FareWell';
const PAGE_TITLE_EN = 'How to Apply Numbing Cream: Video & FAQ | FareWell';
const PAGE_DESCRIPTION_DE =
  'Betäubungscreme vor Nadelepilation oder Microneedling: im Video rund um den Mund erklärt, mit Folie, 1 Stunde vorher, dazu die häufigsten Fragen.';
const PAGE_DESCRIPTION_EN =
  'Numbing cream before electrolysis or microneedling: a video on applying it around the mouth, with film, one hour before, plus the most common questions.';

const ORIGIN = 'https://farewell.salon';
const VIDEO_URL = `${ORIGIN}/assets/videos/betaeubungscreme-gesicht-anleitung.mp4`;
const POSTER_URL = `${ORIGIN}/assets/images/treatment/betaeubungscreme-video-poster.webp`;

interface FaqJsonLdEntry {
  question: string;
  answer: string;
}

/**
 * Ratgeber Betäubungscreme (JC 21.12.2026): das Erklärvideo „Gesicht mit
 * Stimme v3“ vom 14.12.2026 (AI Cut, Produktion 2026-12-11_betaeubungscreme-
 * tutorial), selbst gehostet statt YouTube: lädt erst beim Abspielen
 * (preload="none"), braucht keine Cookie-Einwilligung und kein fremdes
 * Skript. Untertitel DE/EN als WebVTT neben dem Video.
 */
@Component({
  standalone: true,
  selector: 'app-betaeubungscreme',
  imports: [...GUIDE_COMPONENTS, RevealOnScrollDirective, RouterLink],
  templateUrl: './betaeubungscreme.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [
    `
      .bc-video {
        display: grid;
        gap: 2rem;
        align-items: start;
        margin-top: 1.4rem;
      }
      @media (min-width: 820px) {
        .bc-video {
          grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
          gap: 3rem;
        }
      }
      .bc-video__fig {
        margin: 0 auto;
        width: 100%;
        max-width: 340px;
      }
      .bc-video__fig video {
        display: block;
        width: 100%;
        height: auto;
        aspect-ratio: 9 / 16;
        border-radius: 18px;
        background: var(--gd-sand-2);
        box-shadow: var(--gd-shadow-lg);
      }
      .bc-video__head {
        font-family: var(--gd-font-head);
        font-size: clamp(20px, 2.2vw, 24px);
        line-height: 1.2;
        color: var(--gd-forest);
        margin: 0 0 0.4rem;
      }
    `,
  ],
})
export class BetaeubungscremeComponent implements OnInit, OnDestroy {
  private readonly seo = inject(SeoService);
  private readonly language = inject(LanguageService);
  private readonly jsonLdId = 'betaeubungscreme-schema';

  get lang(): GuideLang {
    return this.language.lang();
  }

  t(de: string, en: string): string {
    return this.language.t(de, en);
  }

  p(path: string): string {
    return this.language.localizePath(path);
  }

  get stats(): GuideStat[] {
    return [
      { value: '4', label: this.t('Schritte im Video', 'steps in the video') },
      { value: this.t('1 Std.', '1 hr'), label: this.t('vorher zu Hause', 'beforehand at home') },
      { value: '15–60', label: this.t('Minuten im Salon', 'minutes in the salon') },
      { value: '20 €', label: this.t('wenn wir sie auftragen', 'if we apply it') },
    ];
  }

  get toc(): GuideTocItem[] {
    return [
      { id: 'video', label: this.t('Das Video', 'The video') },
      { id: 'fragen', label: this.t('Fragen & Antworten', 'Questions & answers') },
      { id: 'weiterlesen', label: this.t('Weiterlesen', 'Further reading') },
    ];
  }

  /**
   * Fragen und Antworten als Klartext für das FAQPage-Schema. Inhaltlich
   * deckungsgleich mit dem sichtbaren Akkordeon im Template halten!
   */
  private get faqEntries(): FaqJsonLdEntry[] {
    return [
      {
        question: this.t('Wofür ist die Betäubungscreme gut?', 'What is the numbing cream for?'),
        answer: this.t(
          'Sie betäubt die Haut an der Stelle für eine Weile oberflächlich, so wird die Behandlung deutlich angenehmer. Ganz schmerzfrei versprechen wir ehrlich gesagt nicht: Ein leichtes Pieksen oder Wärme spürst du meist trotzdem, aber viel weniger.',
          'It numbs the surface of the skin in that area for a while, which makes the treatment much more comfortable. To be honest, we do not promise it will be completely painless: you will usually still feel a light prick or warmth, just much less.',
        ),
      },
      {
        question: this.t('Bei welchen Behandlungen lohnt sie sich?', 'Which treatments is it worth it for?'),
        answer: this.t(
          'Vor allem bei der Nadelepilation, beim Radiofrequenz Microneedling und bei der Narbenbehandlung. Am häufigsten wird sie im Gesicht gebraucht, besonders rund um den Mund, deshalb zeigt das Video genau diese Stelle.',
          'Above all for electrolysis (Nadelepilation), radio-frequency microneedling and the scar treatment. It is needed most often on the face, especially around the mouth, which is why the video shows exactly that area.',
        ),
      },
      {
        question: this.t(
          'Kann ich die Creme auch im Salon auftragen lassen?',
          'Can you apply the cream for me in the salon?',
        ),
        answer: this.t(
          'Ja. Buche die Behandlungsvorbereitung mit Betäubungscreme (20 €) einfach online zu deinem Termin dazu. Wir tragen die Creme dick auf, decken sie mit Folie ab und lassen sie 15 bis 60 Minuten einwirken, plane diese Zeit vor deiner Behandlung mit ein. Alle Preise stehen in der Preisliste.',
          'Yes. Simply add preparation with numbing cream (€20) to your appointment when you book online. We apply the cream thickly, cover it with film and let it work for 15 to 60 minutes, so plan that time before your treatment. All prices are in the price list.',
        ),
      },
      {
        question: this.t(
          'Wo bekomme ich die Creme, und brauche ich ein Rezept?',
          'Where do I get the cream, and do I need a prescription?',
        ),
        answer: this.t(
          'In der Apotheke. Betäubungscremes für die Haut enthalten meist Lidocain, oft zusammen mit Prilocain, und viele davon gibt es dort ohne Rezept. Lass dich in der Apotheke beraten und lies die Packungsbeilage. Eine bestimmte Marke empfehlen wir nicht.',
          'At the pharmacy. Numbing creams for the skin usually contain lidocaine, often together with prilocaine, and many of them are available there without a prescription. Ask the pharmacist for advice and read the package leaflet. We do not recommend a particular brand.',
        ),
      },
      {
        question: this.t('Warum kommt Frischhaltefolie darüber?', 'Why does cling film go over it?'),
        answer: this.t(
          'Unter der Folie trocknet die Creme nicht aus und kann in Ruhe in die Haut einziehen. Ohne Abdeckung wirkt sie deutlich schwächer. Am Mund schneidest du eine Öffnung hinein, damit du frei atmen und sprechen kannst.',
          'Under the film the cream does not dry out and can soak into the skin properly. Without a cover it works much less well. Around the mouth you cut an opening so you can breathe and talk freely.',
        ),
      },
      {
        question: this.t('Wie lange vorher trage ich sie auf?', 'How long before do I apply it?'),
        answer: this.t(
          'Zu Hause etwa eine Stunde vor deinem Termin. Rechne den Weg zu uns mit ein, damit die Stunde ungefähr um ist, wenn die Behandlung beginnt. Lass die Creme nicht länger drauf, als die Packungsbeilage erlaubt.',
          'At home, about one hour before your appointment. Include the journey to us, so the hour is roughly up when the treatment starts. Do not leave the cream on longer than the package leaflet allows.',
        ),
      },
      {
        question: this.t(
          'Wische ich die Creme vor dem Termin ab?',
          'Do I wipe the cream off before my appointment?',
        ),
        answer: this.t(
          'Nein, komm mit Creme und Folie zu uns. Wir nehmen beides direkt vor der Behandlung ab und reinigen die Haut, so wirkt die Creme bis zur letzten Minute.',
          'No, come to us with the cream and film still on. We remove both right before the treatment and clean the skin, so the cream keeps working until the last minute.',
        ),
      },
      {
        question: this.t('Wie lange hält die Betäubung an?', 'How long does the numbness last?'),
        answer: this.t(
          'Nach dem Abnehmen hält sie meist noch eine Weile an, laut vielen Packungsbeilagen etwa ein bis zwei Stunden. Das reicht für die Behandlung. Danach kommt das Gefühl in der Haut von selbst zurück.',
          'After removal it usually lasts a while longer, according to many package leaflets about one to two hours. That is enough for the treatment. Afterwards the feeling in your skin comes back by itself.',
        ),
      },
      {
        question: this.t('Worauf muss ich achten?', 'What should I watch out for?'),
        answer: this.t(
          'Nicht auf die Lippen, nicht auf Schleimhäute und nicht in die Nähe der Augen. Nicht auf offene, verletzte oder entzündete Haut. Bei einer Allergie gegen örtliche Betäubungsmittel verwendest du die Creme nicht. In Schwangerschaft und Stillzeit, bei Vorerkrankungen oder wenn du Medikamente nimmst, frag bitte vorher in der Apotheke oder bei deiner Ärztin oder deinem Arzt nach.',
          'Not on the lips, not on mucous membranes and not near the eyes. Not on open, injured or inflamed skin. If you are allergic to local anaesthetics, do not use the cream. If you are pregnant or breastfeeding, have a medical condition or take medication, please ask your pharmacist or doctor first.',
        ),
      },
      {
        question: this.t('Muss ich euch Bescheid sagen?', 'Do I need to tell you?'),
        answer: this.t(
          'Ja, bitte. Sag uns beim Termin, dass du Betäubungscreme aufgetragen hast und welche. Und wenn du Allergien hast, sag es uns bitte schon vorher.',
          'Yes, please. Tell us at your appointment that you applied numbing cream and which one. And if you have allergies, please let us know beforehand.',
        ),
      },
    ];
  }

  ngOnInit(): void {
    const prefix = this.language.prefix();
    const title = this.t(PAGE_TITLE_DE, PAGE_TITLE_EN);
    const description = this.t(PAGE_DESCRIPTION_DE, PAGE_DESCRIPTION_EN);
    const pageUrl = `${ORIGIN}${prefix}${PAGE_PATH}`;
    const homeUrl = `${ORIGIN}${prefix}`;

    this.seo.setPageSeo({
      title,
      description,
      path: PAGE_PATH,
      type: 'article',
    });

    this.seo.setJsonLd(this.jsonLdId, {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${pageUrl}#webpage`,
          url: pageUrl,
          name: title,
          description,
          inLanguage: this.language.lang(),
          video: { '@id': `${ORIGIN}${PAGE_PATH}#video` },
        },
        {
          '@type': 'VideoObject',
          '@id': `${ORIGIN}${PAGE_PATH}#video`,
          name: 'Betäubungscreme rund um den Mund auftragen',
          description:
            'Animiertes Erklärvideo von FareWell Nürnberg: Folie zuschneiden, Betäubungscreme dick rund um den Mund auftragen (nicht auf die Lippen), Folie auflegen, eine Stunde einwirken lassen.',
          inLanguage: 'de',
          thumbnailUrl: [POSTER_URL],
          contentUrl: VIDEO_URL,
          uploadDate: '2026-12-21T12:00:00+01:00',
          duration: 'PT32S',
          width: 720,
          height: 1280,
          transcript:
            'Betäubungscreme rund um den Mund? So hält sie unter der Folie. Schneide ein Stück Frischhaltefolie zu, so breit wie dein Gesicht, mit einer Öffnung für den Mund. Trage die Creme dick auf rund um den Mund, aber nicht auf die Lippen. Leg die Folie auf. Mund und Nase bleiben frei. Lass alles eine Stunde einwirken, bevor du zu deinem Termin kommst. Die Creme bekommst du in der Apotheke. Bitte beachte die Packungsbeilage. Buche deinen Termin online auf farewell.salon.',
          publisher: { '@id': `${ORIGIN}/#organization` },
        },
        {
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          url: pageUrl,
          name: title,
          inLanguage: this.language.lang(),
          mainEntity: this.faqEntries.map((entry) => ({
            '@type': 'Question',
            name: entry.question,
            acceptedAnswer: { '@type': 'Answer', text: entry.answer },
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'FareWell', item: homeUrl },
            {
              '@type': 'ListItem',
              position: 2,
              name: this.t('Ratgeber', 'Guides'),
              item: `${ORIGIN}${this.p('/ratgeber')}`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: this.t('Betäubungscreme', 'Numbing cream'),
              item: pageUrl,
            },
          ],
        },
      ],
    });
  }

  ngOnDestroy(): void {
    this.seo.clearJsonLd(this.jsonLdId);
  }
}
