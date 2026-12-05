import { describe, it, expect } from 'vitest';
import { geocodeLocation, jitterPoint } from '@/lib/server/geo/geocode';

describe('Geocoding and Jitter', () => {
  it('geocodes countries and known cities', () => {
    const us = geocodeLocation('San Francisco, CA');
    expect(us).not.toBeNull();
    expect(us?.country).toBe('United States');

    const uk = geocodeLocation('London, United Kingdom');
    expect(uk).not.toBeNull();
    expect(uk?.country).toBe('United Kingdom');
  });

  it('filters out junk locations', () => {
    expect(geocodeLocation('remote')).toBeNull();
    expect(geocodeLocation('earth')).toBeNull();
    expect(geocodeLocation('127.0.0.1')).toBeNull();
  });

  it('produces deterministic jitter for the same user', () => {
    const j1 = jitterPoint('torvalds', 45.5, -122.6);
    const j2 = jitterPoint('torvalds', 45.5, -122.6);
    expect(j1.lat).toBe(j2.lat);
    expect(j1.lng).toBe(j2.lng);
  });
});

