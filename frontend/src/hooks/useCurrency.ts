import { useMemo } from 'react';
import { useThemeStore } from '@/store/useThemeStore';
import {
  SUPPORTED_CURRENCIES,
  BASE_CURRENCY,
  formatCurrency,
  convertFromBase,
  convertToBase,
  convertCurrency,
  getCurrencySymbol,
  getExchangeRates,
  type CurrencyConfig,
  type FormatCurrencyOptions,
} from '@/utils/currency';

/**
 * @description: React hook providing reactive access to the global currency preference, formatting, and conversion
 * @returns {object} Currency state and conversion utilities
 */
export function useCurrency() {
  const currency = useThemeStore((state) => state.currency);
  const setCurrency = useThemeStore((state) => state.setCurrency);

  const config: CurrencyConfig = useMemo(() => {
    return SUPPORTED_CURRENCIES[currency];
  }, [currency]);

  const symbol = config.symbol;

  /**
   * @description: Format a monetary amount in base USD currency into the selected display currency
   * @param {number | null | undefined} costInBaseUSD - Cost amount in base USD
   * @param {number | FormatCurrencyOptions} [optionsOrFractionDigits] - Options or fraction digits
   * @returns {string} Formatted currency string
   */
  const format = useMemo(() => {
    return (
      costInBaseUSD: number | null | undefined,
      optionsOrFractionDigits?: number | FormatCurrencyOptions,
    ) => {
      if (typeof optionsOrFractionDigits === 'number') {
        return formatCurrency(costInBaseUSD, {
          currency,
          fractionDigits: optionsOrFractionDigits,
          convertFromBase: true,
        });
      }
      return formatCurrency(costInBaseUSD, {
        currency,
        convertFromBase: true,
        ...optionsOrFractionDigits,
      });
    };
  }, [currency]);

  /**
   * @description: Format an amount that has already been converted to the current display currency
   * @param {number | null | undefined} amountInCurrentCurrency - Converted monetary amount
   * @param {number | FormatCurrencyOptions} [optionsOrFractionDigits] - Options or fraction digits
   * @returns {string} Formatted currency string
   */
  const formatConverted = useMemo(() => {
    return (
      amountInCurrentCurrency: number | null | undefined,
      optionsOrFractionDigits?: number | FormatCurrencyOptions,
    ) => {
      if (typeof optionsOrFractionDigits === 'number') {
        return formatCurrency(amountInCurrentCurrency, {
          currency,
          fractionDigits: optionsOrFractionDigits,
          convertFromBase: false,
        });
      }
      return formatCurrency(amountInCurrentCurrency, {
        currency,
        convertFromBase: false,
        ...optionsOrFractionDigits,
      });
    };
  }, [currency]);

  /**
   * @description: Convert a base USD amount into the active currency as a raw numeric value
   * @param {number | null | undefined} costInBaseUSD - Base cost in USD
   * @returns {number} Converted numerical value
   */
  const convert = useMemo(() => {
    return (costInBaseUSD: number | null | undefined) => {
      return convertFromBase(costInBaseUSD, currency);
    };
  }, [currency]);

  return {
    currency,
    setCurrency,
    symbol,
    config,
    baseCurrency: BASE_CURRENCY,
    format,
    formatConverted,
    convert,
    convertToBase: (amount: number | null | undefined) => convertToBase(amount, currency),
    convertCurrency,
    formatCurrency,
    getCurrencySymbol,
    rates: getExchangeRates(),
  };
}

export default useCurrency;
