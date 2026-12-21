import React from 'react';
import { cn } from '@/lib/utils';
import { SETTINGS_SECTION_HEADER_CONSTANTS } from '@/components/settings/constants/SettingsSectionHeader.constants';

/**
 * Properties for SettingsSectionHeader component
 * @typedef {Object} SettingsSectionHeaderProps
 * @property {React.ElementType} icon - Icon element displayed in section header
 * @property {string} title - Title heading of the settings section
 * @property {string} description - Explanatory description of the section
 * @property {React.ReactNode} [badge] - Optional status or sync pill badge
 * @property {string} [className] - Optional custom CSS classes
 */
export interface SettingsSectionHeaderProps {
  icon: React.ElementType;
  title: string;
  description: string;
  badge?: React.ReactNode;
  className?: string;
}

/**
 * @description: Reusable header component for settings tab sections
 * @param {SettingsSectionHeaderProps} props - Component properties
 * @returns {JSX.Element} Settings section header
 */
export const SettingsSectionHeader: React.FC<SettingsSectionHeaderProps> = ({
  icon: Icon,
  title,
  description,
  badge,
  className,
}) => {
  return (
    <div className={cn(SETTINGS_SECTION_HEADER_CONSTANTS.CLASSES.CONTAINER, className)}>
      <div className={SETTINGS_SECTION_HEADER_CONSTANTS.CLASSES.LEFT_WRAPPER}>
        <div className={SETTINGS_SECTION_HEADER_CONSTANTS.CLASSES.ICON_CONTAINER}>
          <Icon className={SETTINGS_SECTION_HEADER_CONSTANTS.CLASSES.ICON} />
        </div>
        <div>
          <h2 className={SETTINGS_SECTION_HEADER_CONSTANTS.CLASSES.TITLE}>{title}</h2>
          <p className={SETTINGS_SECTION_HEADER_CONSTANTS.CLASSES.DESCRIPTION}>{description}</p>
        </div>
      </div>
      {badge && (
        <div className={SETTINGS_SECTION_HEADER_CONSTANTS.CLASSES.BADGE_CONTAINER}>{badge}</div>
      )}
    </div>
  );
};

export default SettingsSectionHeader;
