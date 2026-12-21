import React from 'react';
import { UserCheck, Building2 } from 'lucide-react';
import { AllocationOverviewKpiCard } from '@/components/allocations/AllocationOverviewKpiCard';
import {
  ACTIVE_ALLOCATIONS_KPI_TEXT,
  ACTIVE_ALLOCATIONS_KPI_CONFIG,
} from '@/components/allocations/constants/ActiveAllocationsKpiCard.constants';
import { useTranslation } from 'react-i18next';
import type { Asset } from '@/types/asset';

/**
 * Props for ActiveAllocationsKpiCard component
 * @property {string} [className] - Optional custom styling class name
 * @property {Asset[]} [assets] - Optional array of assets to compute KPI metrics
 */
export interface ActiveAllocationsKpiCardProps {
  className?: string;
  assets?: Asset[];
}

/**
 * @description: Displays metric KPI cards summarizing active allocations count, valuation, utilization rate, and recipients
 * @param {ActiveAllocationsKpiCardProps} props - Component properties containing optional className and assets array
 * @returns {React.ReactElement} KPI cards grid component JSX
 */
export const ActiveAllocationsKpiCard: React.FC<ActiveAllocationsKpiCardProps> = ({
  className,
  assets,
}) => {
  const { t: translateAllocations } = useTranslation('allocation');

  return (
    <AllocationOverviewKpiCard
      className={className}
      assets={assets}
      testId={ACTIVE_ALLOCATIONS_KPI_CONFIG.TEST_ID}
      title={translateAllocations('kpi.allocatedAssets', {
        defaultValue: ACTIVE_ALLOCATIONS_KPI_TEXT.TITLE,
      })}
      overline={translateAllocations('kpi.activeDeployments', {
        defaultValue: ACTIVE_ALLOCATIONS_KPI_TEXT.OVERLINE,
      })}
      icon={UserCheck}
      deptIcon={Building2}
      statusText={translateAllocations('kpi.operationalStatus', {
        defaultValue: ACTIVE_ALLOCATIONS_KPI_TEXT.OPERATIONAL_STATUS,
      })}
      syncText={translateAllocations('kpi.realtimeSync', {
        defaultValue: ACTIVE_ALLOCATIONS_KPI_TEXT.REALTIME_SYNC,
      })}
      backgroundColor={ACTIVE_ALLOCATIONS_KPI_CONFIG.DEFAULT_BG_COLOR}
    />
  );
};

export default ActiveAllocationsKpiCard;
