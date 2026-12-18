import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnalyticsService } from 'src/services/analytics.service';
import { PromoExperimentService } from './promo-experiment.service';

describe('PromoExperimentService', () => {
  it('always shows the Drehbühne since the test ended', () => {
    const service = TestBed.inject(PromoExperimentService);
    expect([service.next(), service.next(), service.next()]).toEqual(['b', 'b', 'b']);
  });

  it('has no variant while prerendering', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    expect(TestBed.inject(PromoExperimentService).next()).toBeNull();
  });

  it('neither reads nor writes the device', () => {
    const get = spyOn(Storage.prototype, 'getItem').and.callThrough();
    const set = spyOn(Storage.prototype, 'setItem').and.callThrough();
    TestBed.inject(PromoExperimentService).next();
    expect(get).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });

  it('tags events on the price page with the place, without the test', () => {
    const calls: unknown[][] = [];
    const saved = window.gtag;
    window.gtag = (...args: unknown[]) => calls.push(args);
    try {
      const service = TestBed.inject(PromoExperimentService);
      service.track('promo_stage_interact', { how: 'arrow' }, 'price');
      service.trackOnce('stage', 'promo_stage_interact', {}, 'price');
      service.trackOnce('stage', 'promo_stage_interact', {}, 'price');
      expect(calls.length).toBe(2);
      expect(calls[0][2]).toEqual(jasmine.objectContaining({ promo_place: 'price', how: 'arrow' }));
      expect(calls[0][2]).not.toEqual(jasmine.objectContaining({ promo_test: jasmine.anything() }));
    } finally {
      window.gtag = saved;
    }
  });

  it('reports a booking click on the price page as price-…', () => {
    const calls: unknown[][] = [];
    const saved = window.gtag;
    const open = spyOn(window, 'open');
    window.gtag = (...args: unknown[]) => calls.push(args);
    try {
      const service = TestBed.inject(PromoExperimentService);
      service.book(new MouseEvent('click'), 'buehne-laser', 'Termin buchen', 'https://example.org', 'price');
      expect(calls[0][1]).toBe('generate_lead');
      expect(calls[0][2]).toEqual(jasmine.objectContaining({ location: 'price-buehne-laser', promo_place: 'price' }));
      (calls[0][2] as { event_callback: () => void }).event_callback();
      expect(open).toHaveBeenCalledTimes(1);
    } finally {
      window.gtag = saved;
    }
  });

  it('tags every event with the test, the variant and its GA address', () => {
    const calls: unknown[][] = [];
    const saved = window.gtag;
    window.gtag = (...args: unknown[]) => calls.push(args);
    try {
      TestBed.inject(AnalyticsService).setVirtualPath('/promotionen/drehbuehne');
      const service = TestBed.inject(PromoExperimentService);
      const variant = service.next();
      service.track('promo_view');
      expect(calls.length).toBe(1);
      expect(calls[0][1]).toBe('promo_view');
      expect(calls[0][2]).toEqual(
        jasmine.objectContaining({
          promo_test: 'promotionen_2026_11',
          promo_variant: variant,
          page_location: jasmine.stringMatching(/\/promotionen\/drehbuehne/),
        }),
      );
      service.leave();
      service.track('promo_view');
      expect(calls.length).toBe(1);
    } finally {
      window.gtag = saved;
    }
  });
});
