import React from 'react';
import { Layers, Building2 } from 'lucide-react';
import { AllocationOverviewKpiCard } from '@/components/allocations/AllocationOverviewKpiCard';
import {
  ASSET_ALLOCATION_KPI_TEXT,
  ASSET_ALLOCATION_KPI_CONFIG,
} from '@/components/allocations/constants/AssetAllocationKpiCards.constants';
import { useTranslation } from 'react-i18next';

/**
 * Props for AssetAllocationKpiCards component
 * @property {string} [className] - Optional styling class name
 */
export interface AssetAllocationKpiCardsProps {
  className?: string;
}

/**
 * @description: Renders summary KPI metric cards for asset allocations detailing deployment rate, allocated valuation, and recipient employees
 * @param {AssetAllocationKpiCardsProps} props - Component properties containing optional styling className
 * @returns {React.ReactElement} Asset allocation KPI metrics grid JSX
 */
export const AssetAllocationKpiCards: React.FC<AssetAllocationKpiCardsProps> = ({ className }) => {
  const { t: translateAllocations } = useTranslation('allocation');

  return (
    <AllocationOverviewKpiCard
      className={className}
      testId={ASSET_ALLOCATION_KPI_CONFIG.TEST_ID}
      title={translateAllocations('kpi.allocatedAssets', {
        defaultValue: ASSET_ALLOCATION_KPI_TEXT.TITLE,
      })}
      overline={translateAllocations('kpi.activeDeployments', {
        defaultValue: ASSET_ALLOCATION_KPI_TEXT.OVERLINE,
      })}
      icon={Layers}
      deptIcon={Building2}
      statusText={translateAllocations('kpi.operationalStatus', {
        defaultValue: ASSET_ALLOCATION_KPI_TEXT.OPERATIONAL_STATUS,
      })}
      syncText={translateAllocations('kpi.realtimeSync', {
        defaultValue: ASSET_ALLOCATION_KPI_TEXT.REALTIME_SYNC,
      })}
      backgroundColor={ASSET_ALLOCATION_KPI_CONFIG.DEFAULT_BG_COLOR}
    />
  );
};

export default AssetAllocationKpiCards;
