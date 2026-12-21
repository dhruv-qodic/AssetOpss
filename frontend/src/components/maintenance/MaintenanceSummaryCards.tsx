import React from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, Wrench, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { MAINTENANCE_SUMMARY_CARDS_CONSTANTS } from '@/components/maintenance/constants/MaintenanceSummaryCards.constants';
import type { MaintenanceStatus, MaintenanceSummaryCounts } from '@/types/maintenance';
import { cn } from '@/lib/utils';

/**
 * Props interface for MaintenanceSummaryCards component
 * @property {MaintenanceSummaryCounts} counts - Aggregate counts for open, in-progress, overdue, and completed maintenance tickets
 * @property {MaintenanceStatus | 'Overdue' | 'All'} [activeStatusFilter] - Currently active status filter badge selection
 * @property {(status: MaintenanceStatus | 'Overdue' | 'All') => void} [onStatusClick] - Callback invoked when a KPI card is clicked to toggle its status filter
 * @property {string} [className] - Optional custom CSS className
 */
export interface MaintenanceSummaryCardsProps {
  counts: MaintenanceSummaryCounts;
  activeStatusFilter?: MaintenanceStatus | 'Overdue' | 'All';
  onStatusClick?: (status: MaintenanceStatus | 'Overdue' | 'All') => void;
  className?: string;
}

/**
 * @description: Grid of KPI summary metric cards displaying counts of open, in-progress, overdue, and completed maintenance tickets
 * @param {MaintenanceSummaryCardsProps} props - Component properties with counts, active filter, and click callback
 * @returns {React.ReactElement} Maintenance KPI cards grid component JSX
 */
export const MaintenanceSummaryCards: React.FC<MaintenanceSummaryCardsProps> = ({
  counts,
  activeStatusFilter = MAINTENANCE_SUMMARY_CARDS_CONSTANTS.DEFAULT_STATUS,
  onStatusClick,
  className,
}) => {
  const { t: translateMaintenance } = useTranslation('maintenance');

  /**
   * @description: Toggle active status filter on card click or reset to 'All'
   * @param {MaintenanceStatus | 'Overdue'} status - Target maintenance status to toggle
   * @returns {void}
   */
  const handleToggle = (status: MaintenanceStatus | 'Overdue') => {
    if (!onStatusClick) return;
    if (activeStatusFilter === status) {
      onStatusClick(MAINTENANCE_SUMMARY_CARDS_CONSTANTS.DEFAULT_STATUS);
    } else {
      onStatusClick(status);
    }
  };

  const { KPIS, STATUSES, THEME } = MAINTENANCE_SUMMARY_CARDS_CONSTANTS;

  return (
    <div className={cn(THEME.GRID_LAYOUT, className)}>
      {/* 1. Open Tickets */}
      <StatCard
        title={translateMaintenance('kpi.open.title', { defaultValue: KPIS.OPEN.TITLE })}
        value={counts.open}
        icon={Clock}
        iconBg={THEME.CARDS.OPEN.ICON_BG}
        barColor={THEME.CARDS.OPEN.BAR_COLOR}
        accentGlow={THEME.CARDS.OPEN.ACCENT_GLOW}
        badge={
          counts.open > 0
            ? translateMaintenance('kpi.open.badgeActive', { defaultValue: KPIS.OPEN.BADGE_ACTIVE })
            : translateMaintenance('kpi.open.badgeEmpty', { defaultValue: KPIS.OPEN.BADGE_EMPTY })
        }
        badgeStyle={THEME.CARDS.OPEN.BADGE_STYLE}
        description={translateMaintenance('kpi.open.subtitle', {
          defaultValue: KPIS.OPEN.SUBTITLE,
        })}
        onClick={() => handleToggle(STATUSES.OPEN)}
        data-testid={KPIS.OPEN.TEST_ID}
        className={cn(activeStatusFilter === STATUSES.OPEN && THEME.CARDS.OPEN.ACTIVE_RING)}
      />

      {/* 2. In Progress Tickets */}
      <StatCard
        title={translateMaintenance('kpi.inProgress.title', {
          defaultValue: KPIS.IN_PROGRESS.TITLE,
        })}
        value={counts.inProgress}
        icon={Wrench}
        iconBg={THEME.CARDS.IN_PROGRESS.ICON_BG}
        barColor={THEME.CARDS.IN_PROGRESS.BAR_COLOR}
        accentGlow={THEME.CARDS.IN_PROGRESS.ACCENT_GLOW}
        badge={translateMaintenance('kpi.inProgress.badge', {
          count: counts.inProgress,
          defaultValue: KPIS.IN_PROGRESS.BADGE(counts.inProgress),
        })}
        badgeStyle={THEME.CARDS.IN_PROGRESS.BADGE_STYLE}
        description={translateMaintenance('kpi.inProgress.subtitle', {
          defaultValue: KPIS.IN_PROGRESS.SUBTITLE,
        })}
        onClick={() => handleToggle(STATUSES.IN_PROGRESS)}
        data-testid={KPIS.IN_PROGRESS.TEST_ID}
        className={cn(
          activeStatusFilter === STATUSES.IN_PROGRESS && THEME.CARDS.IN_PROGRESS.ACTIVE_RING,
        )}
      />

      {/* 3. Overdue Tickets */}
      <StatCard
        title={translateMaintenance('kpi.overdue.title', {
          defaultValue: KPIS.OVERDUE.TITLE,
        })}
        value={counts.overdue}
        icon={AlertTriangle}
        iconBg={THEME.CARDS.OVERDUE.ICON_BG}
        barColor={THEME.CARDS.OVERDUE.BAR_COLOR}
        accentGlow={THEME.CARDS.OVERDUE.ACCENT_GLOW}
        badge={
          counts.overdue > 0
            ? translateMaintenance('kpi.overdue.badgeActive', {
                defaultValue: KPIS.OVERDUE.BADGE_ACTIVE,
              })
            : translateMaintenance('kpi.overdue.badgeEmpty', {
                defaultValue: KPIS.OVERDUE.BADGE_EMPTY,
              })
        }
        badgeStyle={THEME.CARDS.OVERDUE.BADGE_STYLE}
        description={translateMaintenance('kpi.overdue.subtitle', {
          defaultValue: KPIS.OVERDUE.SUBTITLE,
        })}
        onClick={() => handleToggle(STATUSES.OVERDUE)}
        data-testid={KPIS.OVERDUE.TEST_ID}
        className={cn(activeStatusFilter === STATUSES.OVERDUE && THEME.CARDS.OVERDUE.ACTIVE_RING)}
      />

      {/* 4. Completed Tickets */}
      <StatCard
        title={translateMaintenance('kpi.completed.title', {
          defaultValue: KPIS.COMPLETED.TITLE,
        })}
        value={counts.completed}
        icon={CheckCircle2}
        iconBg={THEME.CARDS.COMPLETED.ICON_BG}
        barColor={THEME.CARDS.COMPLETED.BAR_COLOR}
        accentGlow={THEME.CARDS.COMPLETED.ACCENT_GLOW}
        badge={translateMaintenance('kpi.completed.badge', {
          count: counts.completed,
          defaultValue: KPIS.COMPLETED.BADGE(counts.completed),
        })}
        badgeStyle={THEME.CARDS.COMPLETED.BADGE_STYLE}
        description={translateMaintenance('kpi.completed.subtitle', {
          defaultValue: KPIS.COMPLETED.SUBTITLE,
        })}
        onClick={() => handleToggle(STATUSES.COMPLETED)}
        data-testid={KPIS.COMPLETED.TEST_ID}
        className={cn(
          activeStatusFilter === STATUSES.COMPLETED && THEME.CARDS.COMPLETED.ACTIVE_RING,
        )}
      />
    </div>
  );
};

export default MaintenanceSummaryCards;
