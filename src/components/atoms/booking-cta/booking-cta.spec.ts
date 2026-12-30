import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingCtaComponent } from './booking-cta';

describe('BookingCtaComponent', () => {
  let component: BookingCtaComponent;
  let fixture: ComponentFixture<BookingCtaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingCtaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingCtaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('counts the click and lets the link itself open Salonkee', () => {
    const calls: unknown[][] = [];
    const saved = window.gtag;
    const open = spyOn(window, 'open');
    window.gtag = (...args: unknown[]) => calls.push(args);
    try {
      const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
      expect(link.getAttribute('href')).toBe('https://salonkee.de/salon/farewell?lang=de');
      expect(link.target).toBe('_blank');
      // Der Test selbst soll keinen Tab öffnen; gezählt wird, ob die Seite es verhindert hat.
      let preventedByPage = false;
      link.addEventListener('click', (e) => {
        preventedByPage = e.defaultPrevented;
        e.preventDefault();
      });
      link.click();
      expect(calls.length).toBe(1);
      expect(calls[0][1]).toBe('generate_lead');
      expect(calls[0][2]).toEqual(jasmine.objectContaining({ destination: 'salonkee' }));
      // Nur ein echter Link bekommt Googles Kennung für salonkee.de angehängt.
      expect(preventedByPage).toBeFalse();
      expect(open).not.toHaveBeenCalled();
    } finally {
      window.gtag = saved;
    }
  });
});
