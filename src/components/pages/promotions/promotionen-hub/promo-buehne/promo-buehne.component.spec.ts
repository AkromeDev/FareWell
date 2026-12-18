import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { currentPromoOffers } from '../../promotion-offers';
import { PromoBuehneComponent } from './promo-buehne.component';

describe('PromoBuehneComponent', () => {
  let fixture: ComponentFixture<PromoBuehneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PromoBuehneComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(PromoBuehneComponent);
    fixture.detectChanges();
  });

  it('puts every offer on the ring, each with a back side', () => {
    expect(fixture.nativeElement.querySelectorAll('.slot').length).toBe(currentPromoOffers().length);
    expect(fixture.nativeElement.querySelectorAll('.back').length).toBe(currentPromoOffers().length);
  });

  it('turns the front card over and back', () => {
    const turn: HTMLButtonElement = fixture.nativeElement.querySelector('.turn');
    turn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.flip.is-flipped').length).toBe(1);
    turn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.flip.is-flipped').length).toBe(0);
  });

  describe('compact, on top of the price page', () => {
    let small: ComponentFixture<PromoBuehneComponent>;

    beforeEach(() => {
      small = TestBed.createComponent(PromoBuehneComponent);
      small.componentRef.setInput('compact', true);
      small.componentRef.setInput('place', 'price');
      small.detectChanges();
    });

    it('leaves out the Botox card (§ 10 HWG)', () => {
      const ids = currentPromoOffers().filter((o) => o.id !== 'botox');
      expect(small.nativeElement.querySelectorAll('.slot').length).toBe(ids.length);
      expect(small.nativeElement.textContent).not.toContain('Botox');
    });

    it('shows only the stage and the front offer, no heading, tabs or code steps', () => {
      const el: HTMLElement = small.nativeElement;
      expect(el.querySelector('.fb.is-compact')).not.toBeNull();
      expect(el.querySelector('h1')).toBeNull();
      expect(el.querySelector('.tabs')).toBeNull();
      expect(el.querySelector('.steps')).toBeNull();
      expect(el.querySelector('.turn')).toBeNull();
      expect(el.querySelector('.kp-detail .btn-gold')).not.toBeNull();
    });
  });
});
