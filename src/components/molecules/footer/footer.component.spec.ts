import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent],
      providers: [provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Stellenlink „Blinde:r Masseur:in“', () => {
    const jobLink = () =>
      (fixture.nativeElement as HTMLElement).querySelector('a[href$="/karriere/masseur-bademeister-blind-nuernberg"]');
    let url: jasmine.Spy<() => string>;
    beforeEach(() => {
      url = spyOnProperty(TestBed.inject(Router), 'url', 'get');
    });
    const at = (address: string) => {
      url.and.returnValue(address);
      fixture.detectChanges();
    };

    it('steht im Footer jeder anderen Seite', () => {
      at('/price');
      expect(jobLink()?.textContent).toContain('Blinde:r Masseur:in');
    });

    it('fehlt auf der Anzeigenseite der Massagen bei Nikolaj, deutsch und englisch, und mit ihm jedes Wort zur Blindheit', () => {
      for (const address of ['/promotionen/massage-nikolaj-nuernberg?gclid=abc', '/en/promotionen/massage-nikolaj-nuernberg']) {
        at(address);
        expect(jobLink()).withContext(address).toBeNull();
        const el = fixture.nativeElement as HTMLElement;
        expect(el.textContent + ' ' + el.innerHTML).withContext(address).not.toMatch(/blind|sehbehindert/i);
      }
    });
  });

  describe('Unter einem Dach', () => {
    const items = () => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.roof-list li'));

    it('nennt die drei mit je einer Zeile, der Name ist der Link', () => {
      expect(items().map((item) => item.querySelector('a')?.textContent?.trim())).toEqual([
        'FareWell',
        'Dr. med. Andrea Leo',
        'LEVEL 44',
      ]);
      const german = items().map((item) => {
        const copy = item.cloneNode(true) as HTMLElement;
        copy.querySelectorAll('.lang.en').forEach((node) => node.remove());
        return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
      });
      expect(german).toEqual([
        'FareWell · Kosmetikstudio und Haarentfernung, Frauentorgraben 5, Nürnberg',
        'Dr. med. Andrea Leo · Ästhetische Medizin',
        'LEVEL 44 · 9D Breathwork und Soul Touch mit Franziska Preusche',
      ]);
    });

    it('bleibt auf dieser Website, solange die Website eines Partners nicht öffentlich ist', () => {
      // Beide Websites sind öffentlich (LEVEL 44 seit 16.11.2026, Dr. Leo seit
      // 19.11.2026 verlinkt); hier wird der Zustand davor geprüft.
      expect(component.drLeoSite.public).toBeTrue();
      expect(component.level44Site.public).toBeTrue();
      Object.assign(component, {
        drLeoSite: { ...component.drLeoSite, public: false },
        level44Site: { ...component.level44Site, public: false },
      });
      fixture.detectChanges();
      expect(items().map((item) => item.querySelector('a')?.getAttribute('href'))).toEqual([
        '/',
        '/behandlungen/aesthetische-medizin',
        '/behandlungen/level-44',
      ]);
    });

    it('führt zu den eigenen Websites, sobald sie öffentlich sind', () => {
      Object.assign(component, {
        drLeoSite: { ...component.drLeoSite, public: true },
        level44Site: { ...component.level44Site, public: true },
      });
      fixture.detectChanges();
      expect(items().map((item) => item.querySelector('a')?.getAttribute('href'))).toEqual([
        '/',
        'https://drleoaesthetic.de',
        component.level44Site.origin,
      ]);
    });

    it('nennt keinen Wirkstoff (die Zielseite der Google Anzeigen zeigt den Block auch)', () => {
      const text = (fixture.nativeElement as HTMLElement).querySelector('.roof')?.textContent ?? '';
      expect(text).not.toMatch(/botox|botulinum|hyaluron/i);
    });
  });
});
