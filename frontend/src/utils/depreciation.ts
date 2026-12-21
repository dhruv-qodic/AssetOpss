/**
 * Asset Depreciation Calculation Utilities
 * Straight-line depreciation model: Annual Depreciation = Purchase Cost / Useful Life
 */
import type { Asset } from '@/types/asset';

export interface DepreciationSchedulePoint {
  year: number;
  label: string;
  bookValue: number;
  accumulatedDepreciation: number;
  annualDepreciation: number;
}

export interface DepreciationSummary {
  totalPurchaseCost: number;
  usefulLifeYears: number;
  annualDepreciation: number;
  salvageValue: number;
  schedule: DepreciationSchedulePoint[];
}

/**
 * @description: Calculate straight-line annual depreciation for a given cost and useful life
 * @param {number} purchaseCost - The asset acquisition cost in USD
 * @param {number} usefulLifeYears - The useful life in years (e.g. 3, 5, 7, 10)
 * @returns {number} Annual depreciation expense
 */
export function calculateAnnualDepreciation(purchaseCost: number, usefulLifeYears: number): number {
  if (usefulLifeYears <= 0 || purchaseCost <= 0) {
    return 0;
  }
  return purchaseCost / usefulLifeYears;
}

/**
 * @description: Generate a complete depreciation forecast schedule across the useful life horizon
 * @param {number} totalPurchaseCost - Total cost of hardware assets
 * @param {number} [usefulLifeYears=5] - Number of years over which asset depreciates
 * @param {number} [startYear=new Date().getFullYear()] - Base initial year
 * @returns {DepreciationSummary} Depreciation schedule and summary
 */
export function calculateDepreciationSchedule(
  totalPurchaseCost: number,
  usefulLifeYears: number = 5,
  startYear: number = new Date().getFullYear(),
): DepreciationSummary {
  const safeUsefulLife = Math.max(1, usefulLifeYears);
  const safeCost = Math.max(0, totalPurchaseCost);
  const annualDepreciation = calculateAnnualDepreciation(safeCost, safeUsefulLife);

  const schedule: DepreciationSchedulePoint[] = [];

  for (let yearOffset = 0; yearOffset <= safeUsefulLife; yearOffset++) {
    const accumulated = Math.min(safeCost, Math.round(annualDepreciation * yearOffset));
    const bookValue = Math.max(0, safeCost - accumulated);
    const yearNumber = startYear + yearOffset;

    schedule.push({
      year: yearNumber,
      label: yearOffset === 0 ? `Yr 0 (${yearNumber})` : `Yr ${yearOffset} (${yearNumber})`,
      bookValue,
      accumulatedDepreciation: accumulated,
      annualDepreciation: yearOffset === 0 ? 0 : Math.round(annualDepreciation),
    });
  }

  return {
    totalPurchaseCost: safeCost,
    usefulLifeYears: safeUsefulLife,
    annualDepreciation: Math.round(annualDepreciation),
    salvageValue: 0,
    schedule,
  };
}

/**
 * @description: Compute total acquisition cost for an array of assets
 * @param {Asset[]} assets - Array of assets
 * @returns {number} Sum of all asset purchase costs
 */
export function calculateTotalAssetCost(assets: Asset[]): number {
  return assets.reduce((total, asset) => total + (asset.purchaseCost || 0), 0);
}
