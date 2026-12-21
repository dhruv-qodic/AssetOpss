import React from 'react';
import { useTranslation } from 'react-i18next';
import type { MaintenancePriority } from '@/types/maintenance';
import {
  MAINTENANCE_PRIORITY_STYLES,
  MAINTENANCE_PRIORITY_DOT_STYLES,
  MAINTENANCE_PRIORITY_BADGE_CONSTANTS,
} from '@/components/maintenance/constants/MaintenancePriorityBadge.constants';
import { cn } from '@/lib/utils';

/**
 * Props interface for MaintenancePriorityBadge component
 * @property {MaintenancePriority} [priority] - The priority level of the maintenance ticket (Low, Medium, High, Critical)
 * @property {string} [className] - Optional Tailwind CSS class name for styling customizations
 */
export interface MaintenancePriorityBadgeProps {
  priority?: MaintenancePriority;
  className?: string;
}

/**
 * @description: Color-coded priority pill badge for maintenance tickets with pulsing indicator dots
 * @param {MaintenancePriorityBadgeProps} props - Component properties with priority level and optional classes
 * @returns {React.ReactElement} Maintenance priority badge component JSX
 */
export const MaintenancePriorityBadge: React.FC<MaintenancePriorityBadgeProps> = ({
  priority = MAINTENANCE_PRIORITY_BADGE_CONSTANTS.DEFAULT_PRIORITY,
  className,
}) => {
  const { t: translateMaintenance } = useTranslation('maintenance');

  /**
   * @description: Retrieve CSS class for priority dot indicator color
   * @returns {string} Tailwind CSS background class
   */
  const getDotColor = () => {
    return (
      MAINTENANCE_PRIORITY_DOT_STYLES[priority] ||
      MAINTENANCE_PRIORITY_BADGE_CONSTANTS.DEFAULT_DOT_STYLE
    );
  };

  const styleClass =
    MAINTENANCE_PRIORITY_STYLES[priority] || MAINTENANCE_PRIORITY_BADGE_CONSTANTS.DEFAULT_STYLE;

  const label = translateMaintenance(`priorities.${priority.toUpperCase()}`, {
    defaultValue: priority,
  });

  return (
    <span
      className={cn(MAINTENANCE_PRIORITY_BADGE_CONSTANTS.BADGE_BASE_CLASS, styleClass, className)}
    >
      <span className={cn(MAINTENANCE_PRIORITY_BADGE_CONSTANTS.DOT_BASE_CLASS, getDotColor())} />
      <span>{label}</span>
    </span>
  );
};

export default MaintenancePriorityBadge;
