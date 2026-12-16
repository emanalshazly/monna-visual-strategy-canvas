import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  getAnalyticsService,
  resetAnalyticsService,
} from '@/services/analyticsService';
import { resetABTestingService } from '@/services/abTestingService';
import { AnalyticsEventType } from '@/types/abTesting';

beforeEach(() => {
  resetAnalyticsService();
  resetABTestingService();
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  resetAnalyticsService();
  resetABTestingService();
  localStorage.clear();
  sessionStorage.clear();
});

describe('conversion goals on the form-submit event', () => {
  it('records one conversion instead of recursing on its own conversion event', () => {
    const analytics = getAnalyticsService();
    analytics.registerConversionGoal({
      id: 'form-submitted',
      name: 'Form Submitted',
      eventType: AnalyticsEventType.FORM_SUBMIT,
      value: 10,
    });

    expect(() =>
      analytics.trackEvent(AnalyticsEventType.FORM_SUBMIT, { formId: 'brief' })
    ).not.toThrow();

    const stored = JSON.parse(localStorage.getItem('abtest_events') ?? '[]');
    expect(stored).toHaveLength(2);
    expect(stored[0].properties).toEqual({ formId: 'brief' });
    expect(stored[1].properties).toMatchObject({
      conversionGoal: 'form-submitted',
      originalEvent: AnalyticsEventType.FORM_SUBMIT,
    });
  });

  it('still records a conversion for a goal on another event type', () => {
    const analytics = getAnalyticsService();
    analytics.registerConversionGoal({
      id: 'first-canvas-created',
      name: 'First Canvas Created',
      eventType: AnalyticsEventType.FIRST_CANVAS_CREATED,
      value: 100,
    });

    analytics.trackEvent(AnalyticsEventType.FIRST_CANVAS_CREATED, {
      canvasType: 'swot',
    });

    const stored = JSON.parse(localStorage.getItem('abtest_events') ?? '[]');
    expect(stored).toHaveLength(2);
    expect(stored[1].properties).toMatchObject({
      conversionGoal: 'first-canvas-created',
    });
  });
});
