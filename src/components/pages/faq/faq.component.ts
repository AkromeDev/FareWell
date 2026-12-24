import { Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealOnScrollDirective } from 'src/directives/reveal.directive';
import { SeoService } from 'src/services/seo.service';
import { LanguageService } from 'src/services/language.service';
import {
  GUIDE_COMPONENTS,
  GuideStat,
  GuideTocItem,
} from 'src/components/molecules/guide';

const PAGE_PATH = '/faq';
const PAGE_TITLE_DE = 'FAQ: Haarentfernung & Behandlungen | FareWell Nürnberg';
const PAGE_TITLE_EN = 'FAQ: Hair Removal & Treatments in Nuremberg | FareWell';
const PAGE_DESCRIPTION_DE =
  'Antworten von FareWell Nürnberg: Elektrolyse oder Diodenlaser, Vorbereitung und Nachsorge, Termine und Preise, Krankenkasse, Steuer und US-Forces-MwSt.';
const PAGE_DESCRIPTION_EN =
  'Answers from FareWell Nuremberg: electrolysis or diode laser, preparation and aftercare, appointments and prices, insurance, tax and US Forces VAT relief.';

interface FaqJsonLdEntry {
  question: string;
  answer: string;
}

@Component({
  standalone: true,
  selector: 'app-faq',
  imports: [...GUIDE_COMPONENTS, RevealOnScrollDirective, RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './faq.component.html',
})
export class FaqComponent implements OnInit, OnDestroy {
  private readonly seo = inject(SeoService);
  readonly lang = inject(LanguageService);
  private readonly jsonLdId = 'faq-schema';

  t(de: string, en: string): string {
    return this.lang.t(de, en);
  }

  /** Interner Link in der aktiven Sprache (auf /en/-Seiten das englische Gegenstück). */
  p(path: string): string {
    return this.lang.localizePath(path);
  }

  get stats(): GuideStat[] {
    return [
      { value: '2', label: this.t('Methoden der Haarentfernung', 'Hair removal methods') },
      { value: this.t('gratis', 'free'), label: this.t('Erstberatung', 'Initial consultation') },
      { value: '6', label: this.t('Tage pro Woche geöffnet', 'Days open per week') },
      { value: '8', label: this.t('Ratgeber zum Nachlesen', 'Guides to read') },
    ];
  }

  get toc(): GuideTocItem[] {
    return [
      { id: 'behandlungen', label: this.t('Behandlungen & Methoden', 'Treatments & methods') },
      {
        id: 'vorbereitung',
        label: this.t('Vorbereitung & Nachsorge', 'Preparation & aftercare'),
      },
      { id: 'koerper-massage', label: this.t('Körper & Massage', 'Body & massage') },
      {
        id: 'termine',
        label: this.t('Termine, Beratung & Preise', 'Appointments, consultation & prices'),
      },
      { id: 'kostenuebernahme', label: this.t('Krankenkasse & Steuer', 'Health insurance & tax') },
      {
        id: 'kostenuebernahme-hormonell',
        label: this.t('Hormoneller Haarwuchs & Krankenkasse', 'Hormonal hair growth & health insurance'),
      },
      { id: 'us-forces', label: this.t('US Forces & Mehrwertsteuer', 'US Forces & VAT') },
      { id: 'kontakt', label: this.t('Kontakt & Öffnungszeiten', 'Contact & opening hours') },
      { id: 'ratgeber', label: this.t('Ratgeber zum Vertiefen', 'Guides to go deeper') },
    ];
  }

  /**
   * Fragen und Antworten als Klartext für das FAQPage-Schema, in der Sprache
   * der aktiven Route. Inhaltlich deckungsgleich mit dem sichtbaren Akkordeon
   * im Template halten!
   */
  private get faqEntries(): FaqJsonLdEntry[] {
    return [
      {
        question: this.t(
          'Was ist der Unterschied zwischen permanenter und dauerhafter Haarentfernung?',
          'What is the difference between permanent and long-lasting hair removal?'
        ),
        answer: this.t(
          'Permanent ist in Deutschland allein die Elektrolyse (Nadelepilation): Jede Haarwurzel wird einzeln und endgültig verödet: die einzige rechtlich als permanent anerkannte Methode. Der Diodenlaser erreicht eine dauerhafte Haarentfernung, also eine deutliche, langanhaltende Reduktion, ideal für größere Zonen. Bei FareWell bekommst du beide Methoden und eine ehrliche Empfehlung, was für dich passt.',
          'In Germany, only electrolysis (Nadelepilation) is permanent: each hair root is deactivated individually and for good, the only method legally recognised as permanent. The diode laser achieves long-lasting hair removal, meaning a significant, enduring reduction, ideal for larger areas. At FareWell you get both methods and an honest recommendation on what suits you.'
        ),
      },
      {
        question: this.t(
          'Welche Behandlungen bietet FareWell an?',
          'Which treatments does FareWell offer?'
        ),
        answer: this.t(
          'Elektrolyse (Nadelepilation) zur permanenten Haarentfernung, Diodenlaser (4 Wellen) zur dauerhaften Haarentfernung, Radiofrequenz Microneedling zur Hautverjüngung, Narbenbehandlung bei Aknenarben und Dehnungsstreifen, Body Forming als kosmetische Körperbehandlung sowie Sport- und Wellnessmassagen.',
          'Electrolysis (Nadelepilation), permanent hair removal. Diode laser (4 wavelengths), long-lasting hair removal. Microneedling with radio frequency, skin rejuvenation. Cavitation, body contouring. Sports and wellness massages.'
        ),
      },
      {
        question: this.t(
          'Welche Methode der Haarentfernung passt zu mir?',
          'Which hair removal method is right for me?'
        ),
        answer: this.t(
          'Als Faustregel: Helle, feine, rötliche oder vereinzelte Haare und kleine Zonen wie das Gesicht sprechen für die Elektrolyse. Dunklere Haare auf größeren Flächen wie Beinen, Rücken oder Achseln sprechen für den Diodenlaser. In der kostenlosen Erstberatung schauen wir uns Haut und Haare gemeinsam an und empfehlen dir die passende Methode.',
          'As a rule of thumb: light, fine, reddish or isolated hairs and small areas like the face point to electrolysis. Darker hairs on larger areas like the legs, back or underarms point to the diode laser. In the free initial consultation we look at your skin and hair together and recommend the method that suits you.'
        ),
      },
      {
        question: this.t('Bietet FareWell auch IPL an?', 'Does FareWell offer IPL too?'),
        answer: this.t(
          'Nein, und das aus gutem Grund. Statt IPL setzen wir auf den 4-Wellen-Diodenlaser: Er erreicht eine dauerhafte Haarentfernung und arbeitet zuverlässiger bei mehr Haut- und Haartypen als klassische IPL-Geräte. Für die permanente Haarentfernung bieten wir zusätzlich die Elektrolyse an. Welche Methode zu dir passt, klären wir in der kostenlosen Erstberatung.',
          'No, and for good reason. Instead of IPL we rely on the four-wavelength diode laser: it achieves long-lasting hair removal and works more reliably across more skin and hair types than classic IPL devices. For permanent hair removal we also offer electrolysis. Which method suits you is something we sort out in the free initial consultation.'
        ),
      },
      {
        question: this.t('Wie viele Sitzungen brauche ich?', 'How many sessions do I need?'),
        answer: this.t(
          'Haare wachsen in Zyklen, und nur Haare in der Wachstumsphase lassen sich wirksam behandeln. Deshalb sind immer mehrere Sitzungen nötig. Wie viele genau, hängt von Körperzone, Haardichte und Hormonlage ab. Eine realistische Einschätzung bekommst du in der kostenlosen Erstberatung.',
          'Hair grows in cycles, and only hairs in the growth phase can be treated effectively, so several sessions are always needed. Exactly how many depends on the body area, hair density and hormonal situation. You will get a realistic estimate in the free initial consultation.'
        ),
      },
      {
        question: this.t(
          'Wie finde ich den richtigen Anbieter für Radiofrequenz-Microneedling in Nürnberg?',
          'How do I find the right provider for radio-frequency microneedling in Nuremberg?'
        ),
        answer: this.t(
          'Achte auf drei Dinge: geschultes Personal, ein zertifiziertes Gerät und eine ehrliche Beratung, die dir sagt, was realistisch ist. Bei FareWell arbeiten Nicole und Joé mit einem Gerät, das feine Nadeln mit Radiofrequenz verbindet, und wir besprechen vor jeder Behandlung Ablauf, Sitzungen und Kosten.',
          'Look for three things: trained staff, a certified device and honest advice that tells you what is realistic. At FareWell, Nicole and Joé work with a device that combines fine needles with radio frequency, and before every treatment we talk through the process, the sessions and the costs.'
        ),
      },
      {
        question: this.t(
          'Wie werde ich Gesichtsbehaarung dauerhaft los?',
          'How can I get rid of facial hair permanently?'
        ),
        answer: this.t(
          'In Deutschland ist die einzige rechtlich als permanent anerkannte Methode die Elektrolyse (Nadelepilation): Jede Haarwurzel wird einzeln und endgültig behandelt. Sie funktioniert bei jeder Haut- und Haarfarbe, auch bei feinen, hellen oder grauen Gesichtshaaren, die ein Laser nicht erfassen kann. Bei FareWell in Nürnberg bekommst du eine kostenlose Erstberatung und eine ehrliche Empfehlung. Am einfachsten buchst du über unser Online-Buchungssystem (salonkee.de/salon/farewell).',
          'In Germany, the only method legally recognised as permanent is electrolysis (Nadelepilation): each hair root is treated individually and for good. It works on every skin and hair colour, including fine, light or grey facial hair that a laser cannot target. At FareWell in Nürnberg you get a free consultation in English and an honest recommendation. You can book easily through our online booking system (salonkee.de/salon/farewell).'
        ),
      },
      {
        question: this.t(
          'Wie buche ich einen Termin bei FareWell?',
          'How do I book an appointment at FareWell?'
        ),
        answer: this.t(
          'Am einfachsten online über Salonkee (salonkee.de/salon/farewell), rund um die Uhr, mit sofortiger Bestätigung. Alternativ erreichst du uns per Instagram-Nachricht (@farewell.salon) oder telefonisch unter +49 157 5799 5694.',
          'The easiest way is online via Salonkee (salonkee.de/salon/farewell), around the clock and with instant confirmation. You can also reach us by message on Instagram (@farewell.salon) or by phone at +49 157 5799 5694.'
        ),
      },
      {
        question: this.t(
          'Wo kann ich Radiofrequenz-Microneedling in Nürnberg buchen?',
          'Where can I book radio-frequency microneedling in Nuremberg?'
        ),
        answer: this.t(
          'Direkt bei FareWell im Zentrum von Nürnberg, Frauentorgraben 5, wenige Gehminuten vom Hauptbahnhof. Radiofrequenz-Microneedling führen Nicole und Joé durch. Am einfachsten buchst du online über Salonkee (salonkee.de/salon/farewell), rund um die Uhr und mit sofortiger Bestätigung. Die Erstberatung ist kostenlos und unverbindlich.',
          'Right at FareWell in the centre of Nuremberg, Frauentorgraben 5, a few minutes\' walk from the main station. Radio-frequency microneedling is carried out by Nicole and Joé. The easiest way to book is online via Salonkee, around the clock and with instant confirmation. The initial consultation is free and without obligation.'
        ),
      },
      {
        question: this.t('Was kostet eine Behandlung?', 'How much does a treatment cost?'),
        answer: this.t(
          'Alle Preise stehen transparent je Körperzone auf unserer Preisseite unter farewell.salon/price. Die Erstberatung ist kostenlos, und für den Kassenantrag erstellen wir dir einen schriftlichen Kostenvoranschlag.',
          'All prices are listed transparently by body area on our price page. The initial consultation is free, and for your insurance application we prepare a written cost estimate.'
        ),
      },
      {
        question: this.t(
          'Was kostet Laser-Haarentfernung in Nürnberg?',
          'How much does laser hair removal cost in Nuremberg?'
        ),
        answer: this.t(
          'Die Preise richten sich nach der Körperzone und stehen alle auf unserer Preisseite unter farewell.salon/price. Eine Achsel ist zum Beispiel günstiger als Beine oder Rücken. Angehörige der US-Streitkräfte erhalten mit dem Promo-Code USLASER 20% lebenslang. Die kostenlose Erstberatung gibt dir eine realistische Einschätzung deiner Sitzungen und Kosten.',
          'Prices depend on the body area and are all listed on our price page. An underarm, for example, costs less than the legs or the back. US Forces members get 20% off for life with the promo code USLASER. The free initial consultation gives you a realistic estimate of your sessions and costs.'
        ),
      },
      {
        question: this.t(
          'Was kostet Radiofrequenz-Microneedling in Nürnberg?',
          'How much does radio-frequency microneedling cost in Nuremberg?'
        ),
        answer: this.t(
          'Alle Preise stehen transparent je Behandlung auf unserer Preisseite unter farewell.salon/price. In der kostenlosen Erstberatung schauen wir uns dein Hautbild an und sagen dir ehrlich, wie viele Sitzungen sinnvoll sind und was sie kosten, ohne Verpflichtung.',
          'All prices are listed transparently by treatment on our price page. In the free initial consultation we look at your skin and tell you honestly how many sessions make sense and what they cost, with no obligation.'
        ),
      },
      {
        question: this.t(
          'Ist die Erstberatung wirklich kostenlos?',
          'Is the initial consultation really free?'
        ),
        answer: this.t(
          'Ja. Wir schauen uns deine Haut- und Haarsituation an, besprechen Methode, Ablauf, Sitzungsanzahl und Kosten, ohne Berechnung und ohne Verpflichtung.',
          'Yes. We look at your skin and hair, discuss the method, the process, the number of sessions and the costs, with no charge and no obligation.'
        ),
      },
      {
        question: this.t(
          'Übernimmt die Krankenkasse die Epilation bei der Transition?',
          'Does health insurance cover epilation for gender confirmation?'
        ),
        answer: this.t(
          'Ja, das ist möglich. § 27 SGB V gibt dir Anspruch auf Krankenbehandlung, wenn sie medizinisch notwendig ist, etwa bei der Diagnose Geschlechtsinkongruenz (ICD F64.0). Der Knackpunkt ist der Ärztevorbehalt (§ 28 SGB V): Die Behandlung muss als ärztliche Leistung gelten. Bei FareWell behandelt unsere geschulte Elektrolyse-Fachkraft in eigener Verantwortung, nicht im Auftrag eines Arztes. Ob deine Kasse die Behandlung bei uns übernimmt, entscheidet sie im Einzelfall. Bei uns läuft es als Kostenerstattung: Du bezahlst die Behandlung und reichst die Rechnungen bei deiner Kasse ein, eine Direktabrechnung bieten wir nicht an. Wichtig: Der Antrag muss vor Behandlungsbeginn gestellt werden. Alle Schritte erklärt unser Leitfaden „Epilation über die Krankenkasse“.',
          'Yes, that is possible. § 27 SGB V entitles you to medical treatment where it is necessary, for example with a diagnosis of gender incongruence (ICD F64.0). The key point is the physician requirement (§ 28 SGB V): the treatment must count as a medical service. At FareWell the treatment is carried out by our trained electrolysis specialist on our own responsibility, not on a doctor\'s orders. Whether your insurer covers treatment with us is decided case by case. With us it runs as reimbursement: you pay for the treatment and submit the invoices to your insurer, as we do not offer direct billing. Important: the application must be submitted before treatment begins. Every step, deadline and appeal is explained in our guide on insurance-covered epilation (in German).'
        ),
      },
      {
        question: this.t(
          'Welche Rolle hat der kooperierende Arzt bei FareWell?',
          'What is the cooperating physician\'s role at FareWell?'
        ),
        answer: this.t(
          'Behandelt wird bei FareWell von Joé Chatelain, Inhaber und geschulte Elektrolyse-Fachkraft, in eigener Verantwortung und auf eigene Rechnung. Ein kooperierender Arzt, Dr. med. univ. Noam Degner, berät FareWell auf Grundlage eines Beratungsvertrags und kann bei individuellen medizinischen Fragen sowie zur Beurteilung von Risiken und Kontraindikationen hinzugezogen werden. Er ordnet die Behandlung nicht an, führt sie nicht durch und beaufsichtigt sie nicht; es gibt keine zwei Arten von Behandlung, nur eine eigene Preisliste für den Kassenantrag. Ob deine Krankenkasse die Kosten übernimmt, entscheidet allein deine Kasse. Für deinen Antrag erstellen wir gemeinsam den Kostenvoranschlag.',
          'At FareWell the treatment is carried out by Joé Chatelain, owner and trained electrolysis specialist, on FareWell\'s own responsibility and account. A cooperating physician, Dr. med. univ. Noam Degner, advises FareWell under a consulting contract and can be consulted on individual medical questions and to assess risks and contraindications. He does not order, perform or supervise the treatment; there are not two kinds of treatment, only a separate price list for insurance applications. Whether your health insurer covers the cost is decided by your insurer alone. For your application we prepare the cost estimate together.'
        ),
      },
      {
        question: this.t(
          'Kann ich die Behandlungskosten von der Steuer absetzen?',
          'Can I deduct treatment costs from my taxes?'
        ),
        answer: this.t(
          'Ja. Den Anteil, den du selbst trägst, kannst du als außergewöhnliche Belastung in der Steuererklärung geltend machen, wenn die medizinische Notwendigkeit dokumentiert ist (z. B. bei Behandlungen im Zuge der Transition). Elektrolyse und Diodenlaser werden steuerlich gleich behandelt. Du brauchst drei Bausteine: den medizinischen Nachweis, ordentliche Rechnungen von FareWell und Zahlungsbelege. Details stehen in unserem Steuer-Leitfaden.',
          'Yes. The share you pay yourself can be claimed as an extraordinary burden on your tax return when the medical necessity is documented (for example for treatments as part of gender confirmation). Electrolysis and the diode laser are treated the same way for tax purposes. You need three building blocks: the medical evidence, proper invoices from FareWell and proof of payment. The details are in our tax guide (in German).'
        ),
      },
      {
        question: this.t(
          'Was brauche ich von meiner Ärztin oder meinem Arzt, bevor ich starte?',
          'What do I need from my doctor before I start?'
        ),
        answer: this.t(
          'Die Diagnose (Geschlechtsdysphorie bzw. Geschlechtsinkongruenz, ICD F64.0) und eine Bescheinigung, dass die Haarentfernung zur Transition medizinisch notwendig ist, idealerweise ausgestellt vor der ersten Sitzung. Für den Kassenantrag kommt der ärztliche Bericht dazu.',
          'The diagnosis (gender dysphoria or gender incongruence, ICD F64.0) and a certificate confirming that the hair removal is medically necessary for gender confirmation, ideally issued before the first session. For the insurance application, the medical report is added.'
        ),
      },
      {
        question: this.t(
          'Welche Angaben und Unterlagen braucht FareWell für den Kostenvoranschlag?',
          'What information and documents does FareWell need for the cost estimate?'
        ),
        answer: this.t(
          'Der Kostenvoranschlag ist das Dokument, das deine Kasse prüft, und die Rechnungen müssen später genau dazu passen. Deshalb sammeln wir vorher einmal alles ein: Deine Daten: vollständiger Name genau so, wie er auf den ärztlichen Unterlagen steht, Geburtsdatum, private Anschrift, Mailadresse. Ohne Geburtsdatum und Anschrift trägt ein Kassenantrag das Dokument in der Regel nicht. Deine Kasse: der genaue Name, gesetzlich oder privat, und deine Versichertennummer oder dein Aktenzeichen, sobald du eins hast. Die ärztlichen Unterlagen: die Diagnose mit ICD Ziffer (F64.0) und die schriftliche Feststellung, dass die Haarentfernung medizinisch notwendig ist. Am besten stehen die Körperregionen ausdrücklich darin. Fehlen sie, weisen wir jede Region im Voranschlag einzeln aus, damit die Kasse den gut belegten Teil bewilligen kann, statt alles auf einmal abzulehnen. Deine Gesundheitsangaben: Vorerkrankungen, Medikamente, Hautbesonderheiten, Herzschrittmacher, Schwangerschaft. Dafür bekommst du vor dem Termin unser Formular zur Nadelepilation über das Buchungssystem. Unser kooperierender Arzt zeichnet den Kostenvoranschlag nur gegen, wenn er diese Angaben kennt. Fotos der Region: bei Tageslicht, ohne Blitz und ohne Filter, ein Bild vom ganzen Bereich und eines aus etwa 20 bis 30 cm Abstand. Lass die Haare drei bis fünf Tage stehen, damit Dichte und Farbe zu erkennen sind. Helle, weiße oder graue Haare müssen wir sehen: sie lassen sich ausschließlich mit der Elektrolyse behandeln, ein Laser erfasst sie nicht. Regionen und Zeitrahmen: welche Zonen behandelt werden sollen und ob ein Datum drückt, etwa eine geplante Operation. Später kommt nur noch der Bescheid dazu, sobald er bei dir liegt. Er nennt die bewilligten Sitzungen und Preise, und daran richten wir Termine und Rechnungen aus. Schick uns alles an info@farewell.salon oder bring es zur kostenlosen Erstberatung mit. Fotos und Gesundheitsangaben sind Gesundheitsdaten. Sie bleiben in deiner Akte und gehen an niemanden außer an unseren kooperierenden Arzt, der den Voranschlag gegenzeichnet. Was du bei deiner Kasse einreichst, entscheidest du. Auf Wunsch löschen wir die Fotos. Alle Schritte des Antrags stehen im Leitfaden „Epilation über die Krankenkasse“.',
          'The cost estimate is the document your insurer examines, and the later invoices have to match it exactly. So we collect everything once, upfront: Your details: your full name exactly as it appears on your medical papers, date of birth, private address, email address. Without a date of birth and an address, an application usually does not carry the document. Your insurer: the exact name, statutory or private, and your insurance number or file reference as soon as you have one. The medical papers: the diagnosis with its ICD code (F64.0) and a written statement that the hair removal is medically necessary. Ideally the body areas are named explicitly. If they are not, we list each area separately in the estimate, so your insurer can approve the well-documented part instead of refusing everything at once. Your health information: pre-existing conditions, medication, anything particular about your skin, pacemaker, pregnancy. You get our electrolysis form through the booking system before your appointment. Our cooperating physician countersigns the estimate only once he knows these details. Photos of the area: in daylight, no flash, no filter, one image of the whole area and one from about 20 to 30 cm away. Let the hair grow for three to five days so density and colour are visible. We need to see light, white or grey hairs: they can only be treated with electrolysis, a laser cannot pick them up. Areas and timing: which zones are to be treated, and whether a date is pressing, such as planned surgery. After that, only the decision letter follows, once it reaches you. It names the approved sessions and prices, and we align appointments and invoices with it. Send everything to info@farewell.salon or bring it to your free initial consultation. Photos and health information are health data. They stay in your file and go to nobody except our cooperating physician, who countersigns the estimate. What you submit to your insurer is your decision, and we delete the photos on request. Every step of the application is in our guide on insurance-covered epilation (in German).'
        ),
      },
      {
        question: this.t(
          'Zahlt die Krankenkasse die Haarentfernung bei PCOS?',
          'Does health insurance pay for hair removal with PCOS?'
        ),
        answer: this.t(
          'Sie kann. Entscheidend ist nicht die Diagnose allein, sondern ob der Haarwuchs krankhaft und entstellend ist und die Haarentfernung deshalb medizinisch notwendig. Die Kassen rechnen dafür die Nadelepilation (Elektroepilation) im Gesicht und an den Händen ab. Zusagen kann dir das niemand, jeder Bescheid ist eine Einzelfallentscheidung, aber der Antrag ist einen Versuch wert. Alle Schritte stehen im Leitfaden Haarentfernung bei PCOS, Hirsutismus und Hypertrichose.',
          'It can. What decides it is not the diagnosis alone but whether the hair growth is pathological and disfiguring, making the removal medically necessary. Insurers bill electrolysis (Nadelepilation) on the face and hands for this. Nobody can promise you an outcome, every decision is an individual one, but the application is worth a try. Every step is in our guide to hair removal with PCOS, hirsutism and hypertrichosis.'
        ),
      },
      {
        question: this.t(
          'Ich bin nicht trans, gilt das trotzdem für mich?',
          'I am not trans, does this still apply to me?'
        ),
        answer: this.t(
          'Ja. Die Kasse zahlt nicht, weil jemand trans ist, sondern weil krankhafter Haarwuchs behandlungsbedürftig sein kann. Bei einer Hormonstörung gilt derselbe Gedanke. Zwei Unterschiede gibt es in der Praxis: Bei trans Personen sind Gesicht, Hals und Hände vorgesehen und auch der Laser ist abrechenbar, bei krankhaftem Haarwuchs sind es Gesicht und Hände und die Nadelepilation.',
          'Yes. Insurers do not pay because someone is trans, but because pathological hair growth can require treatment. With a hormonal condition the same reasoning applies. Two differences exist in practice: for trans people the face, neck and hands are provided for and the laser is billable too, whereas for pathological hair growth it is the face and hands, with electrolysis.'
        ),
      },
      {
        question: this.t(
          'Welche Körperstellen übernimmt die Kasse?',
          'Which body areas does an insurer cover?'
        ),
        answer: this.t(
          'Realistisch sind Gesicht und Hände. Beine, Bikinizone, Rücken oder Achseln werden fast immer abgelehnt, weil Kleidung sie bedeckt. Setz deinen Antrag deshalb auf die Regionen, die dich wirklich belasten, das erspart dir vergebliche Anträge.',
          'Realistically the face and hands. Legs, bikini line, back or underarms are almost always refused because clothing covers them. So build your application around the areas that genuinely burden you; it saves you futile applications.'
        ),
      },
      {
        question: this.t(
          'Was muss in dem ärztlichen Attest stehen?',
          'What has to be in the medical certificate?'
        ),
        answer: this.t(
          'Zwei Dinge: die Diagnose mit ihrer ICD-Ziffer, etwa E28.2 beim PCOS oder L68.0 beim Hirsutismus, und die ausdrückliche Feststellung, dass die Haarentfernung medizinisch notwendig ist. Hilfreich sind außerdem der bisherige Verlauf, was du schon versucht hast und was die Behandlung der Grunderkrankung gebracht hat.',
          'Two things: the diagnosis with its ICD code, for example E28.2 for PCOS or L68.0 for hirsutism, and an explicit statement that the hair removal is medically necessary. It also helps to describe the history, what you have already tried and what treating the underlying condition has achieved.'
        ),
      },
      {
        question: this.t(
          'Was kostet mich das, wenn die Kasse ablehnt?',
          'What does it cost me if my insurer says no?'
        ),
        answer: this.t(
          'Dann zahlst du die Behandlung selbst, zu den Preisen, die offen auf unserer Preisseite stehen. Eine Sitzung Nadelepilation kostet bei uns zwischen 40,00 € für 30 Minuten und 160,00 € für 120 Minuten. Was du selbst trägst, kannst du unter Umständen als außergewöhnliche Belastung von der Steuer absetzen.',
          'Then you pay for the treatment yourself, at the prices listed openly on our price page. A session of electrolysis costs between €40,00 for 30 minutes and €160,00 for 120 minutes with us. What you pay yourself may be deductible from your taxes as an extraordinary burden.'
        ),
      },
      {
        question: this.t(
          'Wie lange dauert es, bis die Kasse entscheidet?',
          'How long does the insurer take to decide?'
        ),
        answer: this.t(
          'Drei Wochen ab Eingang deines Antrags. Schaltet die Kasse den Medizinischen Dienst ein und teilt dir das mit, sind es fünf Wochen. Verstreicht die Frist ohne Nachricht, gilt die Leistung als genehmigt (§ 13 Abs. 3a SGB V): Du darfst dir die Behandlung dann selbst beschaffen und die Kosten erstattet verlangen. Die Gerichte legen das eng aus, lass dich vorher beraten.',
          'Three weeks from the day your application arrives. If your insurer calls in the Medical Service and tells you so, it is five weeks. If the deadline passes without word, the benefit is deemed approved (§ 13 Abs. 3a SGB V): you may then obtain the treatment yourself and claim the costs back. The courts read this narrowly, so get advice first.'
        ),
      },
      {
        question: this.t('Muss ich in Vorkasse gehen?', 'Do I have to pay up front?'),
        answer: this.t(
          'Bei FareWell ja. Wir rechnen nicht direkt mit den Krankenkassen ab, eine Direktabrechnung bieten wir nicht an. Du bezahlst deine Behandlung bei uns und reichst die Rechnungen bei deiner Kasse ein. Deshalb ist es so wichtig, die Bewilligung abzuwarten, bevor die Behandlung beginnt.',
          'At FareWell, yes. We do not bill insurers directly and do not offer direct billing. You pay us for your treatment and submit the invoices to your insurer. That is why it matters so much to wait for the approval before treatment starts.'
        ),
      },
      {
        question: this.t(
          'Welche Unterlagen braucht FareWell von mir?',
          'Which documents does FareWell need from me?'
        ),
        answer: this.t(
          'Damit der Kostenvoranschlag bei deiner Kasse Bestand hat, brauchen wir das hier: Deine Daten: vollständiger Name genau so, wie er auf den ärztlichen Unterlagen steht, Geburtsdatum, private Anschrift, Mailadresse. Ohne Geburtsdatum und Anschrift trägt ein Kassenantrag das Dokument in der Regel nicht. Deine Kasse: der genaue Name, gesetzlich oder privat, und deine Versichertennummer oder dein Aktenzeichen, sobald du eins hast. Das ärztliche Attest: die Diagnose mit ICD Ziffer, etwa E28.2 beim PCOS oder L68.0 beim Hirsutismus, und die ausdrückliche Feststellung, dass die Haarentfernung medizinisch notwendig ist. Hilfreich sind der bisherige Verlauf und was die Behandlung der Grunderkrankung gebracht hat. Deine Gesundheitsangaben: Vorerkrankungen, Medikamente, Hautbesonderheiten, Herzschrittmacher, Schwangerschaft. Dafür bekommst du vor dem Termin unser Formular zur Nadelepilation über das Buchungssystem. Unser kooperierender Arzt zeichnet den Kostenvoranschlag nur gegen, wenn er diese Angaben kennt. Fotos der Region: bei Tageslicht, ohne Blitz und ohne Filter, ein Bild vom ganzen Bereich und eines aus etwa 20 bis 30 cm Abstand. Lass die Haare drei bis fünf Tage stehen, damit Dichte und Farbe zu erkennen sind. Bei hormonell bedingtem Haarwuchs sind realistisch Gesicht und Hände, fotografiere deshalb genau diese Bereiche. Zeitrahmen: ob ein Datum drückt und wann du starten möchtest. Der Antrag muss vor der ersten Sitzung gestellt sein. Den Bescheid schickst du uns nach, sobald er da ist. Er nennt die bewilligten Sitzungen und Preise, und daran richten wir Termine und Rechnungen aus. Schick uns alles an info@farewell.salon oder bring es zur kostenlosen Erstberatung mit. Fotos und Gesundheitsangaben sind Gesundheitsdaten. Sie bleiben in deiner Akte und gehen an niemanden außer an unseren kooperierenden Arzt, der den Voranschlag gegenzeichnet. Auf Wunsch löschen wir die Fotos. Die vollständige Liste steht im Leitfaden.',
          'For the cost estimate to hold up with your insurer, we need the following: Your details: your full name exactly as it appears on your medical papers, date of birth, private address, email address. Without a date of birth and an address, an application usually does not carry the document. Your insurer: the exact name, statutory or private, and your insurance number or file reference as soon as you have one. The medical certificate: the diagnosis with its ICD code, for example E28.2 for PCOS or L68.0 for hirsutism, and an explicit statement that the hair removal is medically necessary. The history so far and what treating the underlying condition achieved both help. Your health information: pre-existing conditions, medication, anything particular about your skin, pacemaker, pregnancy. You get our electrolysis form through the booking system before your appointment. Our cooperating physician countersigns the estimate only once he knows these details. Photos of the area: in daylight, no flash, no filter, one image of the whole area and one from about 20 to 30 cm away. Let the hair grow for three to five days so density and colour are visible. For hormonally driven hair growth the realistic areas are the face and the hands, so photograph exactly those. Timing: whether a date is pressing and when you would like to start. The application has to be filed before the first session. You send us the decision letter once it arrives. It names the approved sessions and prices, and we align appointments and invoices with it. Send everything to info@farewell.salon or bring it to your free initial consultation. Photos and health information are health data. They stay in your file and go to nobody except our cooperating physician, who countersigns the estimate, and we delete the photos on request. The full list is in the guide.'
        ),
      },
      {
        question: this.t(
          'Ich gehöre zu den US-Streitkräften: Kann ich ohne Mehrwertsteuer zahlen?',
          'I am a member of the US Forces, can I pay without VAT?'
        ),
        answer: this.t(
          'Ja. Dank des NATO-Truppenstatuts (SOFA) stellen wir dir mit einem NF1-Formular die Behandlung ohne die deutsche Mehrwertsteuer von 19% aus. Das Formular musst du vor der Zahlung vorlegen. Alternativ zahlst du voll und holst dir die Mehrwertsteuer über die Remonon-App zurück. Beide Wege erklärt unser Leitfaden zur Mehrwertsteuerbefreiung, auf Deutsch und Englisch.',
          'Yes. Thanks to the NATO Status of Forces Agreement (SOFA), with an NF1 form we bill your treatment without the 19% German VAT. You must present the form before payment. Alternatively, you pay in full and reclaim the VAT through the Remonon app. Both routes are explained in our guide to VAT exemption, also available in English.'
        ),
      },
      {
        question: this.t(
          'Bietet ihr für Angehörige der US-Streitkräfte mehrwertsteuerfreie Behandlungen an?',
          'Do you offer VAT-free treatments for US Forces members?'
        ),
        answer: this.t(
          'Ja. Dank des NATO-Truppenstatuts (SOFA) legst du vor der Zahlung dein NF1-Formular vor und wir stellen dir die Behandlung ohne die deutsche Mehrwertsteuer von 19% aus. Alternativ zahlst du voll und holst dir die Mehrwertsteuer über die Remonon-App zurück. Zusätzlich erhalten Angehörige der US-Streitkräfte mit dem Promo-Code USLASER 20% lebenslang auf Laser-Haarentfernung. Alle Schritte erklärt unser englischer Leitfaden „US Forces VAT relief in Germany“.',
          'Yes. Under the Status of Forces Agreement, present your NF1 form before you pay and we bill you without the 19% German VAT. You can also pay in full and reclaim the VAT through the Remonon app. On top of that, US Forces members get 20% off laser hair removal for life with the promo code USLASER. Read our English guide “US Forces VAT relief in Germany” for the full walkthrough.'
        ),
      },
      {
        question: this.t(
          'Gibt es einen Rabatt für US-Streitkräfte?',
          'Is there a discount for US Forces?'
        ),
        answer: this.t(
          'Ja: 20% lebenslang auf Laser-Haarentfernung mit dem Promo-Code USLASER, zusätzlich kombinierbar mit der Mehrwertsteuerbefreiung. Eine Laserbehandlung von 150 € kostet so rund 100 €, etwa ein Drittel weniger.',
          'Yes: 20% for life on laser hair removal with the promo code USLASER, and it combines with the VAT exemption on top. A laser treatment of €150 then costs around €100, roughly a third less.'
        ),
      },
      {
        question: this.t('Wo finde ich FareWell?', 'Where can I find FareWell?'),
        answer: this.t(
          'Im Zentrum von Nürnberg: Frauentorgraben 5, 90443 Nürnberg, wenige Gehminuten vom Hauptbahnhof und Opernhaus entfernt.',
          'In the centre of Nuremberg: Frauentorgraben 5, 90443 Nürnberg, a few minutes\' walk from the main station and the opera house.'
        ),
      },
      {
        question: this.t(
          'Welche Öffnungszeiten hat FareWell?',
          'What are the opening hours at FareWell?'
        ),
        answer: this.t(
          'Montag bis Freitag 10–20 Uhr, Samstag 8–17 Uhr. Termine vereinbarst du am besten online über Salonkee.',
          'Monday to Friday 10 am to 8 pm, Saturday 8 am to 5 pm. The best way to make an appointment is online via Salonkee.'
        ),
      },
      {
        question: this.t(
          'Wie bereite ich mich auf meine Laser-Haarentfernung vor?',
          'How do I prepare for laser hair removal?'
        ),
        answer: this.t(
          'Rasiere das Areal am besten etwa zwei Tage vor dem Termin, denn die Haarwurzel muss in der Haut bleiben, also bitte nicht zupfen oder wachsen. Mindestens sechs Wochen vorher solltest du nicht epilieren, und Sonne oder Solarium meidest du vor und nach der Behandlung; je heller die Haut, desto besser wirkt der Laser. Am Behandlungstag kommst du ohne Deo, Creme oder Parfum im Bereich. Alle Details stehen im Abschnitt „Vorbereitung & Nachsorge“ auf der Diodenlaser-Seite.',
          'Shave the area ideally about two days before, because the hair root has to stay in the skin, so please don\'t pluck or wax. Don\'t epilate for at least six weeks beforehand, and avoid sun or tanning beds before and after; the lighter the skin, the better the laser works. On the day, come without deodorant, cream or perfume on the area. Every detail is in the preparation & aftercare section of the diode laser page.'
        ),
      },
      {
        question: this.t(
          'Wie trage ich Betäubungscreme vor der Behandlung richtig auf?',
          'How do I apply numbing cream before my treatment?'
        ),
        answer: this.t(
          'Creme aus der Apotheke dick auftragen, nicht einmassieren, mit Frischhaltefolie abdecken und etwa eine Stunde einwirken lassen, bevor du zu uns kommst. Im Gesicht kommt keine Creme auf die Lippen, und Mund und Nase bleiben frei von Folie. Oder du buchst die Betäubung zu deinem Termin dazu, dann tragen wir sie im Salon für dich auf. Wie das rund um den Mund geht, zeigt unser Video mit allen Fragen zur Betäubungscreme.',
          'Apply cream from the pharmacy thickly, do not rub it in, cover it with cling film and let it work for about an hour before you come to us. On the face, no cream goes on the lips, and mouth and nose stay free of film. Or add the numbing to your booking and we apply it for you in the salon. Our video with all questions on numbing cream shows how it works around the mouth.'
        ),
      },
      {
        question: this.t(
          'Nach der Laserbehandlung fallen Haare aus und es wirken kurz mehr, ist das normal?',
          'After laser, hairs shed and there briefly seem to be more, is that normal?'
        ),
        answer: this.t(
          'Ja. In den ersten rund zwei Wochen nach einer Sitzung stoßen die behandelten Haare ab, das sieht aus wie Nachwachsen, tatsächlich fallen sie aus. Und nach der dritten bis vierten Sitzung können kurzzeitig mehr Haare sichtbar sein, weil ruhende Follikel aktiviert werden und erst dann mitbehandelt werden können. Beides gehört zum normalen Verlauf.',
          'Yes. Over the first couple of weeks after a session the treated hairs shed, which looks like regrowth but is actually them falling out. And after the third to fourth session you may briefly see more hairs, because dormant follicles get activated and can only then be treated too. Both are part of the normal process.'
        ),
      },
      {
        question: this.t(
          'Wie bereite ich mich auf die Nadelepilation vor?',
          'How do I prepare for electrolysis (Nadelepilation)?'
        ),
        answer: this.t(
          'Lass die Haare auf etwa 2 bis 5 mm wachsen, damit sie gut erfasst werden können, also vier bis sechs Wochen vorher nicht zupfen, wachsen oder epilieren; Rasieren oder Schneiden zwischen den Terminen ist in Ordnung. Komm mit sauberer Haut ohne Make-up, Deo oder Öl und verzichte kurz vorher möglichst auf Kaffee, Energydrinks und Alkohol, weil sie die Haut empfindlicher machen. Die vollständige Checkliste findest du im Abschnitt „Vorbereitung & Nachsorge“ der Nadelepilation.',
          'Let the hair grow to about 2 to 5 mm so it can be grasped well, so don\'t pluck, wax or epilate for four to six weeks beforehand; shaving or trimming between appointments is fine. Come with clean skin, free of make-up, deodorant or oil, and ideally avoid coffee, energy drinks and alcohol just before, as they make the skin more sensitive. You will find the full checklist in the preparation & aftercare section for electrolysis.'
        ),
      },
      {
        question: this.t(
          'Kann ich mich mit Tattoos oder Permanent Make-up behandeln lassen?',
          'Can I be treated if I have tattoos or permanent make-up?'
        ),
        answer: this.t(
          'Beim Diodenlaser nicht: Über Tattoos, Permanent Make-up, Microblading oder Henna kann das Gerät Farbpartikel nicht von Haarpigment unterscheiden, es besteht Verbrennungsgefahr. Die Elektrolyse (Nadelepilation) arbeitet dagegen mit Strom statt Licht und lässt sich in der Regel auch auf tätowierter Haut oder in Bereichen mit Permanent Make-up einsetzen, sie ist hier die Methode der Wahl.',
          'Not with the diode laser: over tattoos, permanent make-up, microblading or henna the device cannot tell ink from hair pigment, so there is a risk of burns. Electrolysis (Nadelepilation), on the other hand, works with current instead of light and can usually be used even on tattooed skin or areas with permanent make-up, it is the method of choice here.'
        ),
      },
      {
        question: this.t(
          'Kann ich mich in der Schwangerschaft oder Stillzeit behandeln lassen?',
          'Can I be treated during pregnancy or breastfeeding?'
        ),
        answer: this.t(
          'In der Schwangerschaft führen wir weder Nadelepilation noch Laser oder Kavitation durch. In der Stillzeit kann die Haut empfindlicher reagieren, deshalb entscheiden wir individuell. Bitte informiere uns in beiden Fällen vorab, dann finden wir gemeinsam den sichersten Weg.',
          'During pregnancy we do not perform electrolysis, laser or cavitation. During breastfeeding the skin can react more sensitively, so we decide individually. Please tell us in advance in either case, and we will find the safest way together.'
        ),
      },
      {
        question: this.t(
          'Welche Pflege empfehlt ihr nach der Behandlung?',
          'What aftercare do you recommend?'
        ),
        answer: this.t(
          'Fass die behandelten Stellen möglichst wenig an, kühle bei Bedarf sanft und verzichte 24 bis 48 Stunden auf Sauna, Solarium, Schwimmbad und intensiven Sport. Für die Pflege empfehlen wir Aloe Vera Gel (99 %), Bepanthen Wund- und Heilsalbe sowie einen hohen Sonnenschutz für empfindliche Haut. Deine genaue Nachsorge-Routine besprechen wir mit dir beim Termin.',
          'Touch the treated areas as little as possible, cool them gently if needed, and avoid sauna, tanning beds, swimming pools and intense sport for 24 to 48 hours. For care we recommend Aloe Vera gel (99%), Bepanthen wound and healing ointment and a high sunscreen for sensitive skin. We will go through your exact aftercare routine with you at your appointment.'
        ),
      },
      {
        question: this.t(
          'Ich nehme Medikamente oder habe eine Hauterkrankung, kann ich behandelt werden?',
          'I take medication or have a skin condition, can I still be treated?'
        ),
        answer: this.t(
          'Sag uns das bitte vorab. Manche Medikamente (etwa Blutverdünner, Kortison, Aknemittel wie Isotretinoin oder Antibiotika) und Erkrankungen (z. B. Diabetes, Herpes, aktive Akne, Schuppenflechte oder Lichtempfindlichkeit) beeinflussen, ob und wie wir behandeln. Wir schätzen das individuell ein und bitten dich im Zweifel, es vorher ärztlich abklären zu lassen. Bei akuten Infekten, Fieber, frischem Sonnenbrand oder offenen Wunden verschieben wir den Termin.',
          'Please tell us in advance. Some medication (such as blood thinners, cortisone, acne medication like isotretinoin, or antibiotics) and conditions (e.g. diabetes, herpes, active acne, psoriasis or light sensitivity) affect whether and how we treat. We assess this individually and, if in doubt, ask you to clarify it with your doctor first. With acute infections, fever, fresh sunburn or open wounds we postpone the appointment.'
        ),
      },
      {
        question: this.t(
          'Wie bereite ich mich auf Microneedling vor?',
          'How do I prepare for microneedling?'
        ),
        answer: this.t(
          'Komm ungeschminkt und mit sauberer Haut; drei bis fünf Tage vorher bitte keine Peelings, kein Retinol, keine Fruchtsäuren und keinen Selbstbräuner. Zwischen Botox und RF-Microneedling sollten mindestens zwei Wochen liegen. Alle Punkte stehen im Abschnitt „Wichtige Hinweise“ auf der Microneedling-Seite.',
          'Come without make-up and with clean skin; for three to five days beforehand please avoid peels, retinol, fruit acids and self-tanner. Leave at least two weeks between Botox and RF microneedling. Every point is in the important notes on the microneedling page.'
        ),
      },
      {
        question: this.t(
          'Wie läuft eine Kavitation ab und wie oft sollte ich kommen?',
          'How does cavitation work and how often should I come?'
        ),
        answer: this.t(
          'Die Kavitation wirkt am besten als Kur: Weil sich das Gewebe schrittweise verändert, sind mehrere Sitzungen nötig. Zwischen zwei Terminen sollten etwa zwei bis vier Tage liegen, damit Lymphe und Stoffwechsel die gelösten Stoffe abtransportieren können. Trink schon vorher ausreichend Wasser, komm ohne Bodylotion oder Öl auf der Haut, und ein Spaziergang nach der Behandlung unterstützt den Abtransport zusätzlich.',
          'Cavitation works best as a course of treatments: because the tissue changes gradually, several sessions are needed. Leave about two to four days between appointments so your lymphatic system and metabolism can carry away what has been released. Drink plenty of water beforehand, come without body lotion or oil on the skin, and a walk after the treatment further supports the drainage.'
        ),
      },
      {
        question: this.t(
          'Für wen ist eine Kavitation nicht geeignet?',
          'Who is cavitation not suitable for?'
        ),
        answer: this.t(
          'Bitte nicht während der Schwangerschaft, bei Herzschrittmacher, schweren Herz-Kreislauf-Erkrankungen oder akuten Entzündungen. Auch bei akuten Infekten, Fieber, offenen Wunden oder frischen Narben im Bereich sowie bei schweren Leber- oder Nierenerkrankungen behandeln wir nicht. Bei einer Krebserkrankung oder in der Nachsorge nur nach ärztlicher Rücksprache. Am Behandlungstag bitte keinen Alkohol.',
          "Please not during pregnancy, with a pacemaker, severe cardiovascular conditions or acute inflammation. We also don't treat with acute infections, fever, open wounds or fresh scars in the area, or with severe liver or kidney disease. With a cancer diagnosis or during aftercare, only after consulting your doctor. Please avoid alcohol on the day of treatment."
        ),
      },
      {
        question: this.t(
          'Kavitation, Ultraschall-Fettreduktion, Cellulite-Behandlung: Was ist der Unterschied?',
          'Cavitation, ultrasound fat reduction, cellulite treatment: what is the difference?'
        ),
        answer: this.t(
          'Alle drei arbeiten mit Ultraschall am Körper, setzen aber unterschiedliche Schwerpunkte: Die Ultraschall-Fettreduktion zielt auf hartnäckige Fettdepots, die Cellulite-Behandlung auf ein glatteres Hautbild, und die Kavitation ist das Verfahren dahinter. Welche Kombination für dich sinnvoll ist, klären wir in der kostenlosen Erstberatung.',
          'All three use ultrasound on the body but with different emphases: ultrasound fat reduction targets stubborn fat deposits, the cellulite treatment a smoother skin appearance, and cavitation is the technique behind them. Which combination makes sense for you is something we clarify in the free initial consultation.'
        ),
      },
      {
        question: this.t(
          'Was soll ich zur Massage anziehen, und wie läuft sie ab?',
          'What should I wear to a massage, and how does it work?'
        ),
        answer: this.t(
          'Während der gesamten Massage bleibt die Unterwäsche an, und Intimbereiche bleiben jederzeit bedeckt. Trag am besten bequeme Kleidung, trink vorher ausreichend Wasser und komm möglichst ohne Bodylotion oder Öl, damit die Massageöle wirken können. Am Behandlungstag solltest du möglichst auf Alkohol verzichten.',
          'Throughout the whole massage your underwear stays on, and intimate areas remain covered at all times. Wear comfortable clothing, drink enough water beforehand and come without body lotion or oil if you can, so the massage oils can work. Try to avoid alcohol on the day of your appointment.'
        ),
      },
      {
        question: this.t(
          'Für wen ist eine Wellness-Massage nicht geeignet?',
          'Who is a wellness massage not suitable for?'
        ),
        answer: this.t(
          'Bei akuten Infekten, Fieber oder starker Erkältung bitte nicht. Bei schweren Herz-Kreislauf-Erkrankungen oder akuten Entzündungen nur nach ärztlicher Rücksprache. Bei frischen Verletzungen, offenen Wunden oder akuten Schmerzen im Bereich sowie nach frischen Operationen verzichten wir auf die Massage. In der Schwangerschaft passen wir die Behandlung individuell an, bitte informiere uns vorab.',
          "Please not with acute infections, fever or a heavy cold. With severe cardiovascular conditions or acute inflammation, only after consulting your doctor. With fresh injuries, open wounds or acute pain in the area, or after recent surgery, we don't massage. During pregnancy we adapt the treatment individually, so please tell us in advance."
        ),
      },
    ];
  }

  ngOnInit(): void {
    const prefix = this.lang.prefix();
    const pageUrl = `https://farewell.salon${prefix}${PAGE_PATH}`;
    const title = this.t(PAGE_TITLE_DE, PAGE_TITLE_EN);
    const description = this.t(PAGE_DESCRIPTION_DE, PAGE_DESCRIPTION_EN);

    this.seo.setPageSeo({
      title,
      description,
      path: PAGE_PATH,
    });

    this.seo.setJsonLd(this.jsonLdId, {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          url: pageUrl,
          name: title,
          description,
          inLanguage: this.lang.lang(),
          mainEntity: this.faqEntries.map((entry) => ({
            '@type': 'Question',
            name: entry.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: entry.answer,
            },
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'FareWell',
              item: `https://farewell.salon${prefix}`,
            },
            { '@type': 'ListItem', position: 2, name: 'FAQ', item: pageUrl },
          ],
        },
      ],
    });
  }

  ngOnDestroy(): void {
    this.seo.clearJsonLd(this.jsonLdId);
  }
}
