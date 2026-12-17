import { describe, expect, it } from 'vitest';

import {
  formatCount,
  formatCurrency,
  formatPercentage,
  formatSignedCurrency,
  getNetVariant,
} from './utils';

describe('Dashboard utils', () => {
  describe('formatCurrency', () => {
    it('formats amount with currency in en-US', () => {
      const result = formatCurrency(1234.5, 'PLN', 'en-US');
      expect(result).toBe('1,234.50 PLN');
    });

    it('formats amount without currency when undefined', () => {
      const result = formatCurrency(500, undefined, 'en-US');
      expect(result).toBe('500.00');
    });
  });

  describe('formatSignedCurrency', () => {
    it('formats positive amount with plus sign', () => {
      const result = formatSignedCurrency(12559.5, 'PLN', 'en-US');
      expect(result).toBe('+12,559.50 PLN');
    });

    it('formats negative amount with minus sign', () => {
      const result = formatSignedCurrency(-8450.2, 'PLN', 'en-US');
      expect(result).toBe('-8,450.20 PLN');
    });

    it('formats 0 without sign', () => {
      const result = formatSignedCurrency(0, 'PLN', 'en-US');
      expect(result).toBe('0.00 PLN');
    });
  });

  describe('getNetVariant', () => {
    it('returns positive for amounts greater than 0', () => {
      expect(getNetVariant(100)).toBe('positive');
    });

    it('returns negative for amounts less than 0', () => {
      expect(getNetVariant(-50)).toBe('negative');
    });

    it('returns neutral for 0', () => {
      expect(getNetVariant(0)).toBe('neutral');
    });
  });

  describe('formatPercentage', () => {
    it('adds plus sign for positive percentages', () => {
      const result = formatPercentage(12.34, 'en-US');
      expect(result).toBe('+12.34%');
    });

    it('formats negative percentages with minus sign', () => {
      const result = formatPercentage(-5.6, 'en-US');
      expect(result).toBe('-5.60%');
    });

    it('formats 0 without sign', () => {
      const result = formatPercentage(0, 'en-US');
      expect(result).toBe('0.00%');
    });
  });

  describe('formatCount', () => {
    it('formats integer count', () => {
      const result = formatCount(1000, 'en-US');
      expect(result).toBe('1,000');
    });
  });
});
