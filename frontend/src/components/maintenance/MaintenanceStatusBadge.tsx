import React from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, RefreshCw, AlertTriangle, CheckCircle2, Ban } from 'lucide-react';
import type { MaintenanceStatus } from '@/types/maintenance';
import {
  MAINTENANCE_STATUS_STYLES,
  MAINTENANCE_STATUS_KEYS,
  MAINTENANCE_STATUS_BADGE_CONSTANTS,
} from '@/components/maintenance/constants/MaintenanceStatusBadge.constants';
import { cn } from '@/lib/utils';

/**
 * Props interface for MaintenanceStatusBadge component
 * @property {MaintenanceStatus | 'Overdue'} status - Maintenance lifecycle status or Overdue tag
 * @property {boolean} [showIcon=true] - Whether to render the visual Lucide status icon
 * @property {string} [className] - Optional Tailwind CSS class name for styling customizations
 */
export interface MaintenanceStatusBadgeProps {
  status: MaintenanceStatus | 'Overdue';
  showIcon?: boolean;
  className?: string;
}

/**
 * @description: Pill badge displaying maintenance ticket status with associated Lucide icon
 * @param {MaintenanceStatusBadgeProps} props - Component properties with status, icon toggle, and class
 * @returns {React.ReactElement} Maintenance status badge component JSX
 */
export const MaintenanceStatusBadge: React.FC<MaintenanceStatusBadgeProps> = ({
  status,
  showIcon = true,
  className,
}) => {
  const { t: translateMaintenance } = useTranslation('maintenance');

  /**
   * @description: Retrieve matching Lucide icon element for current maintenance status
   * @returns {React.ReactElement | undefined} Lucide icon JSX element
   */
  const getIcon = () => {
    switch (status) {
      case MAINTENANCE_STATUS_KEYS.OPEN:
        return <Clock className="size-3 shrink-0" />;
      case MAINTENANCE_STATUS_KEYS.IN_PROGRESS:
        return <RefreshCw className="size-3 shrink-0 animate-spin-slow" />;
      case MAINTENANCE_STATUS_KEYS.COMPLETED:
        return <CheckCircle2 className="size-3 shrink-0" />;
      case MAINTENANCE_STATUS_KEYS.CANCELLED:
        return <Ban className="size-3 shrink-0" />;
      case MAINTENANCE_STATUS_KEYS.OVERDUE:
        return <AlertTriangle className="size-3 shrink-0" />;
      default:
        return undefined;
    }
  };

  const styleClass =
    MAINTENANCE_STATUS_STYLES[status] || MAINTENANCE_STATUS_BADGE_CONSTANTS.DEFAULT_STYLE;

  const statusKey = status === 'In Progress' ? 'IN_PROGRESS' : status.toUpperCase();
  const label = translateMaintenance(`statuses.${statusKey}`, {
    defaultValue: status,
  });

  return (
    <span
      className={cn(MAINTENANCE_STATUS_BADGE_CONSTANTS.BADGE_BASE_CLASS, styleClass, className)}
    >
      {showIcon && getIcon()}
      <span>{label}</span>
    </span>
  );
};

export default MaintenanceStatusBadge;
