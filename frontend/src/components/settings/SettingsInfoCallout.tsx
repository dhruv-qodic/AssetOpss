import React from 'react';
import { cn } from '@/lib/utils';
import { SETTINGS_INFO_CALLOUT_CONSTANTS } from '@/components/settings/constants/SettingsInfoCallout.constants';

/**
 * Properties for SettingsInfoCallout component
 * @typedef {Object} SettingsInfoCalloutProps
 * @property {React.ElementType} icon - Leading icon element
 * @property {string} title - Title text for callout
 * @property {React.ReactNode} children - Inner content and description
 * @property {string} [className] - Optional custom CSS classes
 */
export interface SettingsInfoCalloutProps {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * @description: Reusable informational callout banner for settings panels
 * @param {SettingsInfoCalloutProps} props - Component properties
 * @returns {JSX.Element} Informational callout banner
 */
export const SettingsInfoCallout: React.FC<SettingsInfoCalloutProps> = ({
  icon: Icon,
  title,
  children,
  className,
}) => {
  return (
    <div className={cn(SETTINGS_INFO_CALLOUT_CONSTANTS.CLASSES.CONTAINER, className)}>
      <Icon className={SETTINGS_INFO_CALLOUT_CONSTANTS.CLASSES.ICON} />
      <div className={SETTINGS_INFO_CALLOUT_CONSTANTS.CLASSES.CONTENT}>
        <p className={SETTINGS_INFO_CALLOUT_CONSTANTS.CLASSES.TITLE}>{title}</p>
        <div className={SETTINGS_INFO_CALLOUT_CONSTANTS.CLASSES.BODY}>{children}</div>
      </div>
    </div>
  );
};

export default SettingsInfoCallout;
