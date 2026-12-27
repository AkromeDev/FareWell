import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OverlayLang, withOverlayDictionaries } from 'src/i18n/overlay/dictionaries';
import { languageBoundaryGuard } from 'src/services/language.service';

type PageLang = 'de' | 'en' | OverlayLang;

interface PageMeta {
  title: string;
  description: string;
}

/**
 * Mehrsprachige Seiten: identische Routenstruktur unter / (deutsch), unter
 * /en/ (englisch), unter /uk/ (ukrainisch) und unter /tr/ (türkisch). Welche
 * Sprache rendert, entscheidet die URL (LanguageService); die
 * title/description hier dokumentieren die Ziel-Metadaten je Sprache — gesetzt
 * werden sie von den Komponenten über den SeoService (auf /uk/ und /tr/ per
 * Wörterbuch aus dem deutschen Text, daher hier die englischen als
 * Platzhalter). Nicht übersetzte Seiten
 * (Legal, die englische US-Forces-Sonderseite) leben ausschließlich im
 * deutschen Baum.
 */
function localizedRoutes(lang: PageLang): Routes {
  const d = (de: PageMeta, en: PageMeta): PageMeta => (lang === 'de' ? de : en);
  const prefix = lang === 'de' ? '' : `/${lang}`;

  const ratgeberChildren: Routes = [
    {
      path: '',
      pathMatch: 'full',
      loadComponent: () =>
        import('../components/pages/ratgeber/ratgeber-hub/ratgeber-hub.component')
          .then(m => m.RatgeberHubComponent),
      data: d(
        {
          title: 'Ratgeber: Haarentfernung, Körper & Kostenübernahme | FareWell Nürnberg',
          description: 'Alle Ratgeber von FareWell Nürnberg an einem Ort: Elektrolyse oder Laser, Körperbehandlungen mit Ultraschall, Kostenübernahme durch die Krankenkasse, Steuer und Mehrwertsteuerbefreiung für US-Streitkräfte.'
        },
        {
          title: 'Guides: Hair Removal, Body & Coverage | FareWell Nuremberg',
          description: "FareWell Nuremberg's guides in one place: electrolysis or laser, ultrasound body treatments, insurance coverage, tax deductions and VAT exemption for US Forces."
        }
      )
    },
    {
      path: 'epilation-krankenkasse',
      loadComponent: () =>
        import('../components/pages/ratgeber/krankenkasse-epilation/krankenkasse-epilation.component')
          .then(m => m.KrankenkasseEpilationComponent),
      data: d(
        {
          title: 'Epilation über die Krankenkasse: Leitfaden für trans Personen | FareWell Nürnberg',
          description: 'So bekommst du deine Haarentfernung im Gesicht als Kassenleistung: Ärztevorbehalt, wer bei FareWell behandelt, Antrag in 6 Schritten, Fristen und Widerspruch.'
        },
        {
          title: 'Health Insurance Coverage for Hair Removal: a Guide for Trans People | FareWell Nuremberg',
          description: 'How facial hair removal becomes a covered benefit in Germany: the physician requirement, who treats at FareWell, the application in 6 steps, deadlines and objections.'
        }
      )
    },
    {
      path: 'epilation-krankenkasse-hormonell',
      loadComponent: () =>
        import('../components/pages/ratgeber/krankenkasse-hormonell/krankenkasse-hormonell.component')
          .then(m => m.KrankenkasseHormonellComponent),
      data: d(
        {
          title: 'Hirsutismus & PCOS: Haarentfernung auf Kasse? | FareWell Nürnberg',
          description: 'Hirsutismus durch PCOS, AGS oder die Wechseljahre: welche Abklärung nötig ist, was ins ärztliche Attest gehört und wie ein Antrag bei der Kasse abläuft.'
        },
        {
          title: 'Hirsutism & PCOS: Hair Removal on Insurance? | FareWell Nuremberg',
          description: 'Hirsutism from PCOS, CAH or the menopause: which work-up is needed, what belongs in the medical certificate and how an application to a German insurer works.'
        }
      )
    },
    {
      path: 'haarentfernung-steuer-absetzen',
      loadComponent: () =>
        import('../components/pages/ratgeber/steuer-absetzen/steuer-absetzen.component')
          .then(m => m.SteuerAbsetzenComponent),
      data: d(
        {
          title: 'Haarentfernung von der Steuer absetzen: Leitfaden für trans Personen | FareWell Nürnberg',
          description: 'Laser und Nadelepilation als außergewöhnliche Belastung absetzen: welche Nachweise das Finanzamt verlangt, wie du vorgehst und was FareWell dir dafür ausstellt.'
        },
        {
          title: 'Deducting Hair Removal Costs from German Tax: a Guide | FareWell Nuremberg',
          description: 'How to deduct laser and electrolysis costs as an extraordinary burden on your German tax return: required proof, the step-by-step process, and the documents FareWell provides.'
        }
      )
    },
    {
      path: 'elektrolyse-oder-laser',
      loadComponent: () =>
        import('../components/pages/ratgeber/elektrolyse-laser/elektrolyse-laser.component')
          .then(m => m.ElektrolyseLaserComponent),
      data: d(
        {
          title: 'Elektrolyse oder Laser? Der ehrliche Vergleich zur Haarentfernung | FareWell Nürnberg',
          description: 'Elektrolyse (Nadelepilation) oder Diodenlaser? Permanent vs. dauerhaft, Haut- und Haartypen, Zonen, Sitzungen und Kosten, ehrlich verglichen, mit einer klaren Empfehlung für deine Situation.'
        },
        {
          title: 'Electrolysis or Laser? An Honest Hair-Removal Comparison | FareWell Nuremberg',
          description: 'Electrolysis (Nadelepilation) or the diode laser? Permanent vs. long-lasting, skin and hair types, areas, sessions and cost, compared honestly, with a clear recommendation for your situation.'
        }
      )
    },
    {
      path: 'betaeubungscreme',
      loadComponent: () =>
        import('../components/pages/ratgeber/betaeubungscreme/betaeubungscreme.component')
          .then(m => m.BetaeubungscremeComponent),
      data: d(
        {
          title: 'Betäubungscreme richtig auftragen: Video & FAQ | FareWell Nürnberg',
          description: 'Betäubungscreme vor Nadelepilation oder Microneedling: im Video rund um den Mund erklärt, mit Folie, 1 Stunde vorher, dazu die häufigsten Fragen.'
        },
        {
          title: 'How to Apply Numbing Cream: Video & FAQ | FareWell Nuremberg',
          description: 'Numbing cream before electrolysis or microneedling: a video on applying it around the mouth, with film, one hour before, plus the most common questions.'
        }
      )
    },
    {
      path: 'kavitation-ultraschall-fettreduktion',
      loadComponent: () =>
        import('../components/pages/ratgeber/koerperbehandlungen/koerperbehandlungen.component')
          .then(m => m.KoerperbehandlungenComponent),
      data: d(
        {
          title: 'Kavitation, Ultraschall-Fettreduktion & Cellulite: der Ratgeber | FareWell Nürnberg',
          description: 'Kavitation, Ultraschall-Fettreduktion und Cellulite-Behandlung in Nürnberg: wie sie wirken, der Rhythmus als Kur (alle 2–4 Tage), Vorbereitung, Nachsorge und für wen sie nicht geeignet sind.'
        },
        {
          title: 'Cavitation, Ultrasound Fat Reduction & Cellulite: the Guide | FareWell Nuremberg',
          description: 'Cavitation, ultrasound fat reduction and cellulite treatment in Nuremberg: how they work, the course rhythm (every 2–4 days), preparation, aftercare and who they are not suitable for.'
        }
      )
    },
  ];

  // Der deutsche MwSt-Ratgeber und seine englische Sonderseite existieren nur
  // im deutschen Baum; das Sprachpaar bilden sie über hreflang und den
  // Umschalter (LanguageService), nicht über /en/.
  if (lang === 'de') {
    ratgeberChildren.push(
      {
        path: 'mehrwertsteuer-us-streitkraefte',
        loadComponent: () =>
          import('../components/pages/ratgeber/mwst-us-streitkraefte/mwst-us-streitkraefte.component')
            .then(m => m.MwstUsStreitkraefteComponent),
        data: {
          title: 'Mehrwertsteuerbefreiung für US-Streitkräfte (SOFA): so funktioniert\'s | FareWell Nürnberg',
          description: 'NF1-Formular oder Remonon-App: So kaufen Angehörige der US-Streitkräfte in Deutschland ohne die 19% Mehrwertsteuer ein. Schritt für Schritt, mit FareWell als Beispiel.'
        }
      },
      {
        path: 'us-forces-vat-relief',
        loadComponent: () =>
          import('../components/pages/ratgeber/us-forces-vat-relief/us-forces-vat-relief.component')
            .then(m => m.UsForcesVatReliefComponent),
        data: {
          title: 'US Forces VAT Relief in Germany: NF1 Forms & Remonon Explained | FareWell Nürnberg',
          description: 'How US Forces members stop paying the 19% German VAT: NF1 and NF2 forms, the Remonon app, the five rules to keep it valid, plus 20% off laser hair removal for life.',
          lang: 'en'
        }
      }
    );
  }

  return [
    {
      path: '',
      loadComponent: () =>
        import('../components/pages/home/home.component').then(m => m.HomeComponent),
      data: d(
        {
          title: 'FareWell – Kosmetikstudio & dauerhafte Haarentfernung | Nürnberg',
          description: 'FareWell Nürnberg: spezialisiert auf Elektrolyse (permanente Haarentfernung), Laserbehandlungen, Microneedling und weitere Beauty Behandlungen.'
        },
        {
          title: 'FareWell – Kosmetikstudio & dauerhafte Haarentfernung | Nürnberg',
          description: 'FareWell in Nuremberg specialises in electrolysis (permanent hair removal), laser hair removal, RF microneedling and body treatments. Consultations in English, near the main station.'
        }
      )
    },

    {
      path: 'behandlungen',
      children: [
        {
          path: '',
          pathMatch: 'full',
          redirectTo: 'nadelepilation'
        },
        {
          path: 'nadelepilation',
          loadComponent: () =>
            import('../components/pages/nadelepilation/nadelepilation.component')
              .then(m => m.NadelepilationComponent),
          data: d(
            {
              title: 'Elektrolyse / Nadelepilation in Nürnberg | FareWell',
              description: 'Professionelle Elektrolyse (Nadelepilation) in Nürnberg: die einzige wirklich permanente Haarentfernungsmethode.'
            },
            {
              title: 'Electrolysis (Nadelepilation) in Nuremberg | FareWell',
              description: 'Professional electrolysis in Nuremberg: the only truly permanent hair removal method. Works on every hair colour and skin type. Free initial consultation in English.'
            }
          )
        },
        {
          path: 'diodenlaser-4-wellen',
          loadComponent: () =>
            import('../components/pages/diodenlaser/diodenlaser')
              .then(m => m.Diodenlaser),
          data: d(
            {
              title: 'Diodenlaser Haarentfernung Nürnberg | FareWell',
              description: 'Moderne Diodenlaser Haarentfernung in Nürnberg: effektive und schonende dauerhafte Haarreduktion.'
            },
            {
              title: 'Laser Hair Removal Nuremberg (4-Wavelength Diode Laser) | FareWell',
              description: 'Modern diode laser hair removal in Nuremberg: effective, gentle, long-lasting hair reduction for larger body areas. Free consultation, English spoken.'
            }
          )
        },
        {
          path: 'microneedling-radiofrequenz',
          loadComponent: () =>
            import('../components/pages/microneedling/microneedling')
              .then(m => m.MicroneedlingComponent),
          data: d(
            {
              title: 'Radiofrequenz Microneedling Nürnberg ab 180 € | FareWell',
              description: 'Radiofrequenz Microneedling in Nürnberg: Gesicht 200 €, Hals, Dekolleté oder Brust 180 €. Ablauf, Ausfallzeit, Sitzungen. Beratung kostenlos.'
            },
            {
              title: 'RF Microneedling Nuremberg from €180 | FareWell',
              description: 'RF microneedling in Nuremberg: face €200, neck, décolleté or chest €180. Process, downtime, sessions and prices. Free consultation in English.'
            }
          )
        },
        {
          path: 'narbenbehandlung',
          loadComponent: () =>
            import('../components/pages/narbenbehandlung/narbenbehandlung.component')
              .then(m => m.NarbenbehandlungComponent),
          data: d(
            {
              title: 'Narbenbehandlung Nürnberg: Aknenarben & Dehnungsstreifen | FareWell',
              description: 'Narbenbehandlung mit Radiofrequenz Microneedling in Nürnberg: Aknenarben, Narben nach OP und Verletzungen, Dehnungsstreifen. 250 € pro Sitzung, Beratung kostenlos.'
            },
            {
              title: 'Scar Treatment Nuremberg: Acne Scars & Stretch Marks | FareWell',
              description: 'Scar treatment with RF microneedling in Nuremberg: acne scars, scars after surgery or injury, stretch marks. €250 per session, free consultation, English spoken.'
            }
          )
        },
        {
          path: 'kavitation',
          loadComponent: () =>
            import('../components/pages/kavitation/kavitation')
              .then(m => m.KavitationComponent),
          data: d(
            {
              title: 'Body Forming Nürnberg: Ultraschall Kavitation & Cellulite | FareWell',
              description: 'Kosmetisches Body Forming in Nürnberg mit Ultraschall Kavitation und Radiofrequenz: Cellulite Behandlung und lokale Zonen, ab 80 €. Keine Abnehmbehandlung.'
            },
            {
              title: 'Body Forming Nuremberg: Ultrasound Cavitation & Cellulite | FareWell',
              description: 'Cosmetic body forming in Nuremberg with ultrasound cavitation and radio frequency: cellulite treatment and local areas, from €80. Not a weight-loss treatment.'
            }
          )
        },
        {
          path: 'massage',
          loadComponent: () =>
            import('../components/pages/massage/massage.component')
              .then(m => m.MassageComponent),
          data: d(
            {
              title: 'Massage Nürnberg: Sport, Wellness, Schröpfen | FareWell',
              description: 'Massage in Nürnberg am Hauptbahnhof: Sportmassage, Wellnessmassage, Schröpfmassage und Aromaöl Massage bei Mykola, ab 78 €. Online buchen.'
            },
            {
              title: 'Massage Nuremberg: Sports, Wellness, Cupping | FareWell',
              description: 'Massage in Nuremberg near the main station: sports, wellness, cupping and aroma oil massage with Mykola, from €78. Book online around the clock.'
            }
          )
        },
        // Die Wellness Massage und die Therapeutische Massage gibt es seit dem
        // 29.11.2026 nicht mehr (die beiden Masseurinnen arbeiten nicht mehr
        // hier). Ihre Adressen führen auf die Massageseite, im Server schon
        // per 301 in src/_redirects.
        { path: 'wellness-massage', redirectTo: `${prefix}/behandlungen/massage`, pathMatch: 'full' },
        { path: 'therapeutische-massage', redirectTo: `${prefix}/behandlungen/massage`, pathMatch: 'full' },
        // Ästhetische Medizin mit Dr. med. Andrea Leo als Kooperationsarzt.
        // Freigeschaltet am 09.11.2026: indexierbar, Sitemap, Menü, llms.txt.
        {
          path: 'aesthetische-medizin',
          loadComponent: () =>
            import('../components/pages/aesthetische-medizin/aesthetische-medizin.component')
              .then(m => m.AesthetischeMedizinComponent),
          data: d(
            {
              title: 'Ästhetische Medizin in Nürnberg: Dr. med. Andrea Leo bei FareWell',
              description: 'Botulinumtoxin, Hyaluronsäure, Skinbooster und PRP bei FareWell in Nürnberg, durchgeführt von Dr. med. Andrea Leo: approbierter Arzt seit 2016, seit 2017 in Kliniken in Bayern, seit 2018 in der ästhetischen Medizin.'
            },
            {
              title: 'Aesthetic Medicine in Nuremberg: Dr. med. Andrea Leo at FareWell',
              description: 'Botulinum toxin, hyaluronic acid, skin boosters and PRP at FareWell in Nuremberg, performed by Dr. med. Andrea Leo: licensed physician since 2016, in Bavarian hospitals since 2017, in aesthetic medicine since 2018.'
            }
          )
        },
        // Botox mit Dr. med. Andrea Leo. Bis 10.11.2026 unter
        // /promotionen/botox-nuernberg (301 in src/_redirects).
        {
          path: 'botox-nuernberg',
          loadComponent: () =>
            import('../components/pages/promotions/botox-promotion/botox-promotion.component')
              .then(m => m.BotoxPromotionComponent),
          data: d(
            {
              title: 'Botox Nürnberg: ab 89 €, Dr. med. Andrea Leo | FareWell',
              description: 'Botox in Nürnberg bei Dr. med. Andrea Leo, bei FareWell am Frauentorgraben 5. Einzelne Regionen ab 89 €, eine Zone 99 €. Ab 16.11.2026 bei FareWell.'
            },
            {
              title: 'Botox Nuremberg: from €89, Dr. med. Andrea Leo | FareWell',
              description: 'Botox in Nuremberg with Dr. med. Andrea Leo at FareWell, Frauentorgraben 5. Single regions from €89, one zone €99. From 16 November 2026.'
            }
          )
        },
        // Massage mit Ruslana Ivanova als mögliche Kooperationspartnerin.
        // Wie die ästhetische Medizin vorerst eine versteckte Vorschau für sie
        // selbst: noindex, nicht in der Sitemap, nicht im Header, Footer oder
        // in llms.txt verlinkt. Freigeschaltet erst mit Vertrag, Porträt und
        // Preisliste mit Dauer.
        {
          path: 'massage-ruslana-ivanova',
          loadComponent: () =>
            import('../components/pages/massage-ruslana-ivanova/massage-ruslana-ivanova.component')
              .then(m => m.MassageRuslanaIvanovaComponent),
          data: d(
            {
              title: 'Massage in Nürnberg: Ruslana Ivanova bei FareWell',
              description: 'Gesichts-, Rücken-, Nacken-Schulter-, Ganzkörper- und Anti-Cellulite-Massage mit Honig und Schröpfen bei FareWell in Nürnberg mit Ruslana Ivanova: Masseurin seit 2018, fünf Massagezertifikate für Gesicht und Körper.'
            },
            {
              title: 'Massage in Nuremberg: Ruslana Ivanova at FareWell',
              description: 'Facial, back, neck and shoulder, full-body and anti-cellulite massage with honey and cupping at FareWell in Nuremberg with Ruslana Ivanova: massage therapist since 2018, five massage certificates for face and body.'
            }
          )
        },
        // LEVEL 44 mit Franziska Preusche als Kooperationspartnerin: 9D Breathwork
        // und Soul Touch. Anders als die beiden Vorschauen oben zum Start bestimmt:
        // indexierbar, in der Sitemap und in llms.txt, ohne ukrainische und
        // türkische Fassung.
        {
          path: 'level-44',
          loadComponent: () =>
            import('../components/pages/level-44/level-44.component')
              .then(m => m.Level44Component),
          data: d(
            {
              title: 'LEVEL 44 bei FareWell: 9D Breathwork und Soul Touch in Nürnberg',
              description: '9D Breathwork und Soul Touch mit Franziska Preusche bei FareWell in Nürnberg. Geführte Atemreisen über Kopfhörer und achtsame Körperarbeit. Erste Journeys am 15.11. und 29.11.2026, 11:00 Uhr.'
            },
            {
              title: 'LEVEL 44 at FareWell: 9D Breathwork and Soul Touch in Nuremberg',
              description: '9D Breathwork and Soul Touch with Franziska Preusche at FareWell in Nuremberg. Guided breath journeys on headphones and mindful bodywork. First journeys on 15 and 29 November 2026, 11:00.'
            }
          )
        }
      ]
    },

    {
      path: 'price',
      loadComponent: () =>
        import('../components/pages/price/price.component').then(m => m.PriceComponent),
      data: d(
        {
          title: 'Preise Nürnberg: Laser, Nadelepilation, Microneedling & Massage | FareWell',
          description: 'Alle Preise bei FareWell Nürnberg: Laser ab 30 €, Nadelepilation ab 40 €, Microneedling ab 180 €, Body Forming ab 80 €, Massage ab 78 €. Beratung kostenlos.'
        },
        {
          title: 'Prices Nuremberg: Laser, Electrolysis, Microneedling & Massage | FareWell',
          description: 'All prices at FareWell Nuremberg: laser from €30, electrolysis from €40, RF microneedling from €180, body forming from €80, massage from €78. Free consultation.'
        }
      )
    },
    {
      path: 'zeit',
      loadChildren: () =>
        import('../components/pages/zeit/zeit.module').then(m => m.ZeitModule),
      data: d(
        {
          title: 'Behandlungsdauer | FareWell Nürnberg',
          description: 'Informationen zur Dauer unserer Beauty Behandlungen bei FareWell Nürnberg.'
        },
        {
          title: 'Electrolysis Treatment Time Calculator | FareWell Nuremberg',
          description: 'How long does permanent hair removal take? Calculate your personal electrolysis treatment time per body area at FareWell Nuremberg.'
        }
      )
    },
    {
      path: 'historie',
      loadChildren: () =>
        import('../components/pages/historie/historie.module').then(m => m.HistorieModule),
      data: d(
        {
          title: 'Die Geschichte der Elektrolyse | FareWell Nürnberg',
          description: 'Die Elektrolyse entfernt Haare seit über einem Jahrhundert permanent. Entdecke die Geschichte der einzigen wirklich permanenten Haarentfernungsmethode.'
        },
        {
          title: 'The History of Electrolysis | FareWell Nuremberg',
          description: 'Electrolysis has been removing hair permanently for over a century. Discover the history of the only truly permanent hair removal method.'
        }
      )
    },

    {
      path: 'faq',
      loadComponent: () =>
        import('../components/pages/faq/faq.component').then(m => m.FaqComponent),
      data: d(
        {
          title: 'FAQ: Häufige Fragen zu Haarentfernung & Behandlungen | FareWell Nürnberg',
          description: 'Antworten auf die häufigsten Fragen an FareWell Nürnberg: Elektrolyse vs. Diodenlaser, Termine & Preise, Kostenübernahme durch die Krankenkasse, Steuer und US-Forces-Mehrwertsteuerbefreiung.'
        },
        {
          title: 'FAQ: Hair Removal & Treatments in Nuremberg | FareWell',
          description: 'Answers to the most common questions at FareWell Nuremberg: electrolysis vs. diode laser, appointments and prices, insurance coverage, tax, and US Forces VAT exemption.'
        }
      )
    },
    {
      path: 'ratgeber',
      children: ratgeberChildren
    },

    {
      path: 'mojoclipboard-support',
      loadComponent: () =>
        import('../components/pages/mojoclipboard-support/mojoclipboard-support.component')
          .then(m => m.MojoClipboardSupportComponent),
      data: d(
        {
          title: 'MojoClipboard: Support & Anleitung | Zwischenablage-Verlauf für den Mac',
          description: 'Support für MojoClipboard, die kostenlose macOS-Menüleisten-App für den Zwischenablage-Verlauf (macOS 14+). ⌃⌘V öffnet den Verlauf. Datenschutz-first: keine Daten, nichts verlässt dein Gerät.'
        },
        {
          title: 'MojoClipboard: Support & Guide | Clipboard History for Mac',
          description: 'Support for MojoClipboard, the free macOS menu-bar clipboard-history app (macOS 14+). Press ⌃⌘V to open your history. Privacy-first: no data collected, nothing leaves your device.'
        }
      )
    },

    // Party4Friends: die Regeln für Freund:innen, die im Salon feiern
    // (Joé, 15.11.2026). Versteckt wie die Gastro Road: noindex, nicht in der
    // Sitemap, nirgends verlinkt, nur per Link erreichbar. Ohne ukrainische
    // und türkische Fassung (OVERLAY_EXCLUDED_PATHS).
    {
      path: 'party4friends',
      loadComponent: () =>
        import('../components/pages/party4friends/party4friends.component')
          .then(m => m.Party4FriendsComponent),
      data: d(
        {
          title: 'Party4Friends: im Salon feiern, die Regeln | FareWell Nürnberg',
          description: 'Die Regeln für Freund:innen, die bei FareWell in Nürnberg feiern wollen, Schritt für Schritt: erst reden, Hausregeln, Organisation, Aufräumen und Bezahlung.'
        },
        {
          title: 'Party4Friends: Partying at the Salon, the Rules | FareWell Nuremberg',
          description: 'The rules for friends who want to party at FareWell in Nuremberg, step by step: talk first, house rules, organising, cleaning up and payment.'
        }
      )
    },
    // Freelancer Road: die Schritte-Seite steht VOR der Einstiegsseite, wie
    // beim Masseur-Onboarding, damit der längere Pfad zuerst greift.
    // Die Gastro Road (Restaurant oder Kochkurse) ist eine Variante ohne
    // FareWell-Bezug, gebaut für jemanden aus Joés Umfeld: noindex, nicht in
    // der Sitemap, nirgends verlinkt, nur per Link erreichbar.
    {
      path: 'karriere/freelancer-road/gastro',
      loadComponent: () =>
        import('../components/pages/karriere/freelancer-road/gastro-road.component')
          .then(m => m.GastroRoadComponent),
      data: d(
        {
          title: 'Gastro Road: Restaurant oder Kochkurse eröffnen, alle Schritte | FareWell Nürnberg',
          description: 'Die abhakbare Checkliste für alle, die in Nürnberg ein Restaurant eröffnen oder Kochkurse geben wollen: Hygiene und Lebensmittelkontrolle, Gaststättenerlaubnis, Finanzamt und Kasse, Versicherung. Mit Nummern und Adressen. Dein Stand bleibt in deinem Browser.'
        },
        {
          title: 'Gastro Road: Opening a Restaurant or Cooking Classes, Every Step | FareWell Nuremberg',
          description: 'The tick-off checklist for anyone opening a restaurant or teaching cooking classes in Nuremberg: hygiene and food inspections, restaurant licence, tax office and till, insurance. With phone numbers and addresses. Your progress stays in your browser.'
        }
      )
    },
    {
      path: 'karriere/freelancer-road/schritte',
      loadComponent: () =>
        import('../components/pages/karriere/freelancer-road/freelancer-road-schritte.component')
          .then(m => m.FreelancerRoadSchritteComponent),
      data: d(
        {
          title: 'Freelancer Road: alle Schritte als Checkliste | FareWell Nürnberg',
          description: 'Die abhakbare Checkliste in die Selbständigkeit bei FareWell Nürnberg: Gewerbe oder freier Beruf, Finanzamt, Kammer, Berufsgenossenschaft, Versicherung, Google-Profil, Website und Marketing. Mit Nummern, Adressen und Joés Erfahrungen. Dein Stand bleibt in deinem Browser.'
        },
        {
          title: 'Freelancer Road: Every Step as a Checklist | FareWell Nuremberg',
          description: "The tick-off checklist into self-employment at FareWell Nuremberg: trade or liberal profession, tax office, chamber, accident insurer, insurance, Google profile, website and marketing. With phone numbers, addresses and Joé's experience. Your progress stays in your browser."
        }
      )
    },
    {
      path: 'karriere/freelancer-road',
      loadComponent: () =>
        import('../components/pages/karriere/freelancer-road/freelancer-road.component')
          .then(m => m.FreelancerRoadComponent),
      data: d(
        {
          title: 'Freelancer Road: der Weg in die Selbständigkeit bei FareWell Nürnberg',
          description: 'Alle Schritte in die Selbständigkeit als Kosmetiker:in, Masseur:in, Physio, Yoga-Lehrer:in oder Ärzt:in bei FareWell Nürnberg, in der richtigen Reihenfolge: Ämter, Nummern, Versicherungen, Website, Google-Profil und Marketing. Aus Joés eigener Gründung, mit abhakbarer Checkliste.'
        },
        {
          title: 'Freelancer Road: The Path into Self-Employment at FareWell Nuremberg',
          description: "Every step into self-employment as a beautician, massage therapist, physio, yoga teacher or physician at FareWell Nuremberg, in the right order: offices, phone numbers, insurance, website, Google profile and marketing. From Joé's own founding, with a checklist you can tick off."
        }
      )
    },
    {
      path: 'karriere/masseur-nuernberg/onboarding',
      loadComponent: () =>
        import('../components/pages/karriere/masseur-onboarding/masseur-onboarding.component')
          .then(m => m.MasseurOnboardingComponent),
      data: d(
        {
          title: 'Onboarding Massage: so arbeiten wir zusammen | FareWell Nürnberg',
          description: 'Der Onboarding-Leitfaden für selbständige Masseur:innen bei FareWell Nürnberg: Probe-Session, Leistungen, 70/30-Abrechnung, Kundengewinnung und der geteilte Raum. Auf Deutsch und Englisch.'
        },
        {
          title: 'Massage Onboarding: How We Work Together | FareWell Nuremberg',
          description: 'The onboarding guide for freelance massage therapists at FareWell Nuremberg: trial session, services, the 70/30 split, winning clients and the shared space. In German and English.'
        }
      )
    },
    {
      path: 'karriere/masseur-bademeister-blind-nuernberg',
      loadComponent: () =>
        import('../components/pages/karriere/masseur-bademeister-karriere/masseur-bademeister-karriere.component')
          .then(m => m.MasseurBademeisterKarriereComponent),
      data: d(
        {
          title: 'Masseur:in und medizinische:r Bademeister:in (m/w/d) in Nürnberg: für blinde und sehbehinderte Bewerber:innen | FareWell',
          description: 'FareWell Nürnberg sucht eine:n Masseur:in und medizinische:n Bademeister:in, blind oder sehbehindert: Festanstellung oder selbständige Tätigkeit, eingerichteter Arbeitsplatz, stufenfreier Weg von der U-Bahn, Blindenführhund willkommen.'
        },
        {
          title: 'Massage Therapist (m/f/d) in Nuremberg: a Role for Blind and Visually Impaired Applicants | FareWell',
          description: 'FareWell Nuremberg is hiring a blind or visually impaired massage therapist (Masseur und medizinischer Bademeister): permanent employment or freelance work, an adapted workplace, a step-free route from the U-Bahn and a welcome for guide dogs.'
        }
      )
    },
    {
      path: 'karriere/masseur-nuernberg',
      loadComponent: () =>
        import('../components/pages/karriere/masseur-karriere/masseur-karriere.component')
          .then(m => m.MasseurKarriereComponent),
      data: d(
        {
          title: 'Masseur:in (m/w/d) in Nürnberg: freiberuflich | Karriere bei FareWell',
          description: 'FareWell Nürnberg sucht Masseur:in zur freiberuflichen Zusammenarbeit: moderner Salon im Zentrum, flexible Arbeitszeiten, Online-Buchungssystem und eigener Kundenstamm.'
        },
        {
          title: 'Massage Therapist (m/f/d) in Nuremberg: Freelance | Careers at FareWell',
          description: 'FareWell Nuremberg is looking for a freelance massage therapist: modern central salon, flexible hours, an online booking system and your own client base.'
        }
      )
    },
    {
      path: 'karriere/physiotherapeut-nuernberg',
      loadComponent: () =>
        import('../components/pages/karriere/physio-karriere/physio-karriere.component')
          .then(m => m.PhysioKarriereComponent),
      data: d(
        {
          title: 'Physiotherapeut:in (m/w/d) in Nürnberg: freiberuflich auf Privatbasis | Karriere bei FareWell',
          description: 'FareWell Nürnberg sucht Physiotherapeut:innen zur freiberuflichen Zusammenarbeit auf Privatbasis: Massage und Körperarbeit ohne Kassenrezepte, moderner Salon im Zentrum, flexible Zeiten und ein eigener Kundenstamm.'
        },
        {
          title: 'Physiotherapist (m/f/d) in Nuremberg: Freelance, Private Practice | Careers at FareWell',
          description: 'FareWell Nuremberg is looking for freelance physiotherapists working privately: massage and bodywork without health-insurance prescriptions, a modern central salon, flexible hours and your own client base.'
        }
      )
    },
    {
      path: 'karriere/kosmetik-nuernberg',
      loadComponent: () =>
        import('../components/pages/karriere/kosmetik-karriere/kosmetik-karriere.component')
          .then(m => m.KosmetikKarriereComponent),
      data: d(
        {
          title: 'Kosmetiker:in (m/w/d) in Nürnberg: freiberuflich | Karriere bei FareWell',
          description: 'FareWell Nürnberg sucht selbständige Kosmetiker:innen mit eigenem Konzept: voll ausgestatteter Raum im Zentrum, Online-Buchung, flexible Zeiten, keine feste Miete und Hilfe beim eigenen Google-Business-Profil.'
        },
        {
          title: 'Beautician (m/f/d) in Nuremberg: Freelance | Careers at FareWell',
          description: 'FareWell Nuremberg is looking for freelance beauticians with a concept of their own: a fully equipped room in the city centre, online booking, flexible hours, no fixed rent and help setting up your own Google Business profile.'
        }
      )
    },
    {
      path: 'karriere/yoga-nuernberg',
      loadComponent: () =>
        import('../components/pages/karriere/yoga-karriere/yoga-karriere.component')
          .then(m => m.YogaKarriereComponent),
      data: d(
        {
          title: 'Yoga-Lehrer:in (m/w/d) in Nürnberg: freiberuflich | Karriere bei FareWell',
          description: 'FareWell Nürnberg sucht selbständige Yoga-Lehrer:innen, die ein eigenes Kursangebot aufbauen wollen: ruhiger Raum im Zentrum, Online-Buchung, flexible Zeiten, keine feste Miete und Hilfe beim eigenen Google-Business-Profil.'
        },
        {
          title: 'Yoga Teacher (m/f/d) in Nuremberg: Freelance | Careers at FareWell',
          description: 'FareWell Nuremberg is looking for freelance yoga teachers who want to build their own class offering: a quiet room in the city centre, online booking, flexible hours, no fixed rent and help setting up your own Google Business profile.'
        }
      )
    },
    {
      path: 'karriere/tanzlehrer-nuernberg',
      loadComponent: () =>
        import('../components/pages/karriere/tanz-karriere/tanz-karriere.component')
          .then(m => m.TanzKarriereComponent),
      data: d(
        {
          title: 'Tanzlehrer:in (m/w/d) in Nürnberg: freiberuflich | Karriere bei FareWell',
          description: 'FareWell Nürnberg sucht selbständige Tanzlehrer:innen mit eigenem Konzept: flexibler Raum im Zentrum für Einzelunterricht, Paare und kleine Gruppen, Online-Buchung, flexible Zeiten und keine feste Miete.'
        },
        {
          title: 'Dance Teacher (m/f/d) in Nuremberg: Freelance | Careers at FareWell',
          description: 'FareWell Nuremberg is looking for freelance dance teachers with a concept of their own: a flexible room in the city centre for one-to-one lessons, couples and small groups, online booking, flexible hours and no fixed rent.'
        }
      )
    },
    {
      path: 'karriere/botox-nuernberg',
      loadComponent: () =>
        import('../components/pages/karriere/botox-karriere/botox-karriere.component')
          .then(m => m.BotoxKarriereComponent),
      data: d(
        {
          title: 'Ärztin / Arzt (m/w/d) für Botox & ästhetische Medizin in Nürnberg | Karriere bei FareWell',
          description: 'FareWell Nürnberg sucht approbierte Ärzt:innen mit Injektionserfahrung für ein eigenes Angebot mit Botulinumtoxin: Raum im Zentrum, Online-Buchung, flexible Zeiten, keine feste Miete, in einem Studio, das bereits mit einem kooperierenden Arzt zusammenarbeitet.'
        },
        {
          title: 'Physician (m/f/d) for Botox & Aesthetic Medicine in Nuremberg | Careers at FareWell',
          description: 'FareWell Nuremberg is looking for licensed physicians with injection experience to build their own botulinum toxin offering: a room in the city centre, online booking, flexible hours, no fixed rent, in a studio that already works with a cooperating physician.'
        }
      )
    },
    {
      path: 'karriere/raum-mieten-nuernberg',
      loadComponent: () =>
        import('../components/pages/karriere/raum-mieten/raum-mieten.component')
          .then(m => m.RaumMietenComponent),
      data: d(
        {
          title: 'Raum mieten in Nürnberg für Kosmetik, Massage & Yoga | FareWell',
          description: 'Behandlungsraum zur Untermiete in Nürnberg, Frauentorgraben 5: feste Miete ab 65 € pro Tag oder 240 € im Monat für einen festen Tag pro Woche. Neue Plätze ab April 2027. Für selbständige Kosmetiker:innen, Masseur:innen, Yoga- und Tanzlehrer:innen.'
        },
        {
          title: 'Rent a Room in Nuremberg for Beauty, Massage & Yoga | FareWell',
          description: 'A treatment room to sublet in Nuremberg, Frauentorgraben 5: a fixed rent from 65 € a day or 240 € a month for one fixed day a week. New places from April 2027. For freelance beauticians, massage therapists, yoga and dance teachers.'
        }
      )
    },
    {
      path: 'karriere',
      loadComponent: () =>
        import('../components/pages/karriere/karriere-hub/karriere-hub.component')
          .then(m => m.KarriereHubComponent),
      data: d(
        {
          title: 'Karriere bei FareWell Nürnberg: freiberuflich arbeiten im Studio',
          description: 'Offene Positionen bei FareWell Nürnberg für Selbständige: Kosmetik, Massage, Yoga, Tanz und ästhetische Medizin. Voll ausgestatteter Raum im Zentrum, keine feste Miete, flexible Zeiten und Hilfe beim eigenen Google-Business-Profil.'
        },
        {
          title: 'Careers at FareWell Nuremberg: Work Freelance in Our Studio',
          description: 'Open positions at FareWell Nuremberg for freelancers: cosmetics, massage, yoga, dance and aesthetic medicine. A fully equipped room in the city centre, no fixed rent, flexible hours and help setting up your own Google Business profile.'
        }
      )
    },

    // Die Promotionen im Kopf der Seite: Übersicht, Botox-Seite für Suche und
    // KI-Dienste, und die wirkstofffreie Zielseite der Google Anzeigen (noindex).
    // A/B-Test seit 09.11.2026 (promo-experiment.service.ts): im Browser zeigt
    // /promotionen abwechselnd die beiden Varianten, bei gleicher Adresse. Im
    // Prerender bleibt es die Übersicht für Suchmaschinen und KI-Dienste. Die
    // Adressen der ersten Fassung (/promotionen/feld, /promotionen/drehbuehne)
    // führen zurück auf /promotionen, im Server schon per src/_redirects.
    {
      path: 'promotionen',
      pathMatch: 'full',
      loadComponent: () =>
        import('../components/pages/promotions/promotionen-hub/promotionen-hub.component')
          .then(m => m.PromotionenHubComponent),
      data: d(
        {
          title: 'Promotionen und Aktionen in Nürnberg | FareWell',
          description: 'Alle aktuellen Promotionen von FareWell in Nürnberg: Botox bei Dr. med. Andrea Leo, 50 % auf die erste Laser, Elektrolyse oder Microneedling Behandlung.'
        },
        {
          title: 'Promotions and offers in Nuremberg | FareWell',
          description: 'All current FareWell promotions in Nuremberg: Botox with Dr. med. Andrea Leo, 50% off your first laser, electrolysis or microneedling treatment.'
        }
      )
    },
    { path: 'promotionen/feld', redirectTo: `${prefix}/promotionen`, pathMatch: 'full' },
    { path: 'promotionen/drehbuehne', redirectTo: `${prefix}/promotionen`, pathMatch: 'full' },
    {
      path: 'promotionen/aesthetische-medizin-nuernberg',
      loadComponent: () =>
        import('../components/pages/promotions/aesthetik-promotion/aesthetik-promotion.component')
          .then(m => m.AesthetikPromotionComponent),
      data: d(
        {
          title: 'Ästhetische Medizin in Nürnberg: Dr. med. Andrea Leo | FareWell',
          description: 'Faltenbehandlung, Lippen, Hyaluron, Mesotherapie und Fadenlifting beim Arzt in Nürnberg. Dr. med. Andrea Leo bei FareWell, Frauentorgraben 5.'
        },
        {
          title: 'Aesthetic medicine in Nuremberg: Dr. med. Andrea Leo | FareWell',
          description: 'Wrinkle treatment, lips, hyaluronic acid, mesotherapy and thread lifts with a physician in Nuremberg. Dr. med. Andrea Leo at FareWell, Frauentorgraben 5.'
        }
      )
    },
    // Lips Special beendet am 24.12.2026 (JC): die frühere Anzeigenseite führt zu den
    // Hyaluron-Preisen von Dr. Leo, im Server schon per 301 in src/_redirects.
    { path: 'promotionen/lippen-nuernberg', redirectTo: `${prefix}/behandlungen/aesthetische-medizin#leistung-filler`, pathMatch: 'full' },
    // Ziel der Google-Anzeigen „DE - Massage Nikolaj“ (ab 01.12.2026). Nur für die Anzeige: noindex, in keinem Menü.
    {
      path: 'promotionen/massage-nikolaj-nuernberg',
      loadComponent: () =>
        import('../components/pages/promotions/nikolaj-massage-promotion/nikolaj-massage-promotion.component')
          .then(m => m.NikolajMassagePromotionComponent),
      data: d(
        {
          title: 'Sportmassage bei Mykola in Nürnberg, 60 Min. 95 € | FareWell',
          description: 'Kräftige Sportmassage oder sanfte Wellnessmassage, je 60 Minuten, bei Mykola, Massagepraktiker mit über 13 Jahren Erfahrung. FareWell, Nürnberg.'
        },
        {
          title: 'Sports massage with Mykola in Nuremberg, 60 min €95 | FareWell',
          description: 'Firm sports massage or gentle wellness massage, 60 minutes each, with Mykola, massage practitioner with over 13 years of experience. FareWell, Nuremberg.'
        }
      )
    },

    {
      path: 'laser-haarentfernung-aktion-nuernberg',
      loadComponent: () =>
        import('../components/pages/promotions/laser-promotion/laser-promotion.component')
          .then(m => m.LaserPromotionComponent),
      data: d(
        {
          title: 'Laser-Haarentfernung in Nürnberg: 50% Rabatt auf die erste Behandlung | FareWell',
          description: 'Dauerhafte Haarentfernung mit dem 4-Wellen-Diodenlaser in Nürnberg. 50% Rabatt auf deine erste Behandlung mit dem Code ERSTEBEHANDLUNG. Dauerhaft bis zu 30% Rabatt, je mehr Zonen du buchst.'
        },
        {
          title: 'Laser Hair Removal in Nuremberg: 50% Off Your First Treatment | FareWell',
          description: 'Long-lasting hair removal with the 4-wavelength diode laser in Nuremberg. 50% off your first treatment with the code ERSTEBEHANDLUNG. Up to 30% ongoing discount, the more areas you book.'
        }
      )
    },
    {
      path: 'ipl-dauerhafte-haarentfernung-aktion-nuernberg',
      loadComponent: () =>
        import('../components/pages/promotions/ipl-promotion/ipl-promotion.component')
          .then(m => m.IplPromotionComponent),
      data: d(
        {
          title: 'IPL-Haarentfernung in Nürnberg? Die modernere Alternative | FareWell',
          description: 'Statt IPL: dauerhafte Haarentfernung mit dem präziseren 4-Wellen-Diodenlaser in Nürnberg. 50% Rabatt auf deine erste Behandlung mit dem Code ERSTEBEHANDLUNG. Dauerhaft bis zu 30% Rabatt, je mehr Zonen du buchst.'
        },
        {
          title: 'IPL Hair Removal in Nuremberg? The More Modern Alternative | FareWell',
          description: 'Instead of IPL: long-lasting hair removal with the more precise 4-wavelength diode laser in Nuremberg. 50% off your first treatment with the code ERSTEBEHANDLUNG. Up to 30% ongoing discount, the more areas you book.'
        }
      )
    },
    {
      path: 'elektrolyse-permanente-haarentfernung-aktion-nuernberg',
      loadChildren: () =>
        import('../components/pages/promotions/electrolysis-promotion/electrolysis-promotion.module')
          .then(m => m.ElectrolysisPromotionModule),
      data: d(
        {
          title: 'Elektrolyse Aktion Nürnberg | Permanente Haarentfernung',
          description: 'Sonderangebot für Elektrolyse (permanente Haarentfernung) in Nürnberg bei FareWell.'
        },
        {
          title: 'Electrolysis Offer Nuremberg | Permanent Hair Removal | FareWell',
          description: 'Special offer for electrolysis (permanent hair removal) in Nuremberg at FareWell: 50% off your first treatment.'
        }
      )
    },
    {
      path: 'microneedling-aktion-nuernberg',
      loadChildren: () =>
        import('../components/pages/promotions/microneedling-promotion/microneedling-promotion.module')
          .then(m => m.MicroneedlingPromotionModule),
      data: d(
        {
          title: 'Microneedling Aktion Nürnberg | FareWell',
          description: 'Microneedling Sonderangebot in Nürnberg: Hautverjüngung und Hautverbesserung.'
        },
        {
          title: 'RF Microneedling Offer Nuremberg | FareWell',
          description: 'RF microneedling special offer in Nuremberg: skin rejuvenation and a better complexion. 50% off your first treatment.'
        }
      )
    },
    {
      path: 'nadelepilation-angebot-nuernberg',
      loadChildren: () =>
        import('../components/pages/promotions/nadelepilation-promotion/nadelepilation-promotion.module')
          .then(m => m.NadelepilationPromotionModule),
      data: d(
        {
          title: 'Nadelepilation Angebot Nürnberg | FareWell',
          description: 'Sonderangebot für Nadelepilation / Elektrolyse in Nürnberg.'
        },
        {
          title: 'Electrolysis (Nadelepilation) Offer Nuremberg | FareWell',
          description: 'Special offer for electrolysis (Nadelepilation) in Nuremberg: 50% off your first treatment for new clients.'
        }
      )
    },
  ];
}

const pageRoutes: Routes = [
  ...localizedRoutes('de'),

  // Englischer Spiegelbaum: gleiche Slugs unter /en/, gerendert auf Englisch.
  {
    path: 'en',
    children: localizedRoutes('en')
  },

  // Ukrainischer und türkischer Spiegelbaum: gleiche Slugs unter /uk/ und
  // /tr/ (ohne die Seiten in OVERLAY_EXCLUDED_PATHS). Jede Route lädt ihr
  // Wörterbuch (src/i18n/overlay) per Resolver, parallel zum Komponenten-Chunk.
  {
    path: 'uk',
    children: withOverlayDictionaries(localizedRoutes('uk'))
  },
  {
    path: 'tr',
    children: withOverlayDictionaries(localizedRoutes('tr'))
  },

  {
    path: 'behandlung',
    redirectTo: 'behandlungen/nadelepilation',
    pathMatch: 'full'
  },

  {
    path: 'impressum',
    loadComponent: () =>
      import('../components/pages/legal/impressum/impressum.component')
        .then(m => m.ImpressumComponent),
    data: {
      title: 'Impressum | FareWell Nürnberg',
      description: 'Impressum von FareWell, Beauty Studio in Nürnberg.'
    }
  },
  {
    path: 'datenschutz',
    loadComponent: () =>
      import('../components/pages/legal/datenschutz/datenschutz.component')
        .then(m => m.DatenschutzComponent),
    data: {
      title: 'Datenschutzerklärung | FareWell Nürnberg',
      description: 'Datenschutzerklärung von FareWell Nürnberg.'
    }
  },
  {
    path: 'agb',
    loadComponent: () =>
      import('../components/pages/legal/agb/agb.component')
        .then(m => m.AgbComponent),
    data: {
      title: 'AGB | FareWell Nürnberg',
      description: 'Allgemeine Geschäftsbedingungen von FareWell Nürnberg.'
    }
  },

  // Interner Aufgaben- & Reinigungsplan (privat, nicht indexiert, nicht in der
  // Sitemap). Vier Routen teilen sich ein konfigurierbares Dashboard; der
  // :user-Parameter bestimmt über die Access-Konfiguration Nutzer, Sichtbarkeit
  // und Rechte. Bewusst NICHT unter /en/ gespiegelt (die Task-UI schaltet die
  // Sprache intern über den bestehenden Umschalter).
  {
    path: 'tasks/:user',
    loadComponent: () =>
      import('../components/pages/tasks/task-dashboard/task-dashboard.component')
        .then(m => m.TaskDashboardComponent),
    data: {
      title: 'Aufgaben | FareWell',
      description: 'Interner Aufgaben- und Reinigungsplan für das FareWell-Team.'
    }
  },
  {
    path: 'massage-tasks/:user',
    loadComponent: () =>
      import('../components/pages/tasks/task-dashboard/task-dashboard.component')
        .then(m => m.TaskDashboardComponent),
    data: {
      title: 'Massage-Aufgaben | FareWell',
      description: 'Interner Aufgabenplan für den Massageraum bei FareWell.'
    }
  },

  // Quick Start: interne, verschlüsselte Seiten für Leo und Ruslana (drei
  // Monate Marketing ab 15.11.2026). noindex, nicht in der Sitemap, nirgends
  // verlinkt, nur Deutsch (Ruslanas Seite schaltet intern auf Ukrainisch).
  // Der Inhalt liegt versiegelt in src/assets/intern/, siehe
  // tools/seal-intern.mjs; slug und path müssen zu tools/intern-pages.json passen.
  {
    path: 'intern/quick-start/leo',
    loadComponent: () =>
      import('../components/pages/intern/quick-start/quick-start.component')
        .then(m => m.QuickStartComponent),
    data: {
      title: 'Quick Start | FareWell intern',
      description: 'Interne Seite von FareWell. Sie öffnet sich mit einem Passwort.',
      slug: 'quick-start-leo',
      path: '/intern/quick-start/leo',
      lockLangs: ['de']
    }
  },
  {
    path: 'intern/quick-start/ruslana',
    loadComponent: () =>
      import('../components/pages/intern/quick-start/quick-start.component')
        .then(m => m.QuickStartComponent),
    data: {
      title: 'Quick Start | FareWell intern',
      description: 'Interne Seite von FareWell. Sie öffnet sich mit einem Passwort.',
      slug: 'quick-start-ruslana',
      path: '/intern/quick-start/ruslana',
      lockLangs: ['de', 'uk']
    }
  },

  {
    path: 'not-found',
    loadComponent: () =>
      import('../components/pages/not-found/not-found.component').then(m => m.NotFoundComponent)
  },
  {
    path: '**',
    redirectTo: 'not-found'
  }
];

// Eine Wurzel ohne Komponente, nur für den Wächter: Navigationen in einen
// Overlay-Baum (/uk/, /tr/) oder aus ihm heraus werden zum Seitenaufruf.
const routes: Routes = [
  {
    path: '',
    canActivateChild: [languageBoundaryGuard],
    children: pageRoutes
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      scrollPositionRestoration: 'enabled',
      // Fragment-Deeplinks (…#datenschutz) sollen zur Sektion springen statt
      // an den Seitenanfang. Offset entspricht dem festen Header (vgl.
      // scroll-padding-top/-margin-top im CSS).
      anchorScrolling: 'enabled',
      scrollOffset: [0, 96],
      // Angular 22 dreht den Standard auf 'always' (jede Route erbt alle
      // Parameter und Daten ihrer Eltern). 'emptyOnly' ist das Verhalten bis
      // Angular 21 und bleibt, bis jemand das bewusst ändert.
      paramsInheritanceStrategy: 'emptyOnly'
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
