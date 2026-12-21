import React from 'react';
import { SETTINGS_TAB_SKELETON_CONSTANTS } from '@/components/settings/constants/SettingsTabSkeleton.constants';

/**
 * @description: Sleek skeleton loader for lazy-loaded settings tab panels
 * @returns {JSX.Element} Settings tab skeleton loader
 */
export const SettingsTabSkeleton: React.FC = () => {
  return (
    <div className={SETTINGS_TAB_SKELETON_CONSTANTS.CLASSES.CONTAINER}>
      {/* Header Skeleton */}
      <div className={SETTINGS_TAB_SKELETON_CONSTANTS.CLASSES.HEADER_WRAPPER}>
        <div className={SETTINGS_TAB_SKELETON_CONSTANTS.CLASSES.HEADER_ICON} />
        <div className="space-y-2 flex-1">
          <div className={SETTINGS_TAB_SKELETON_CONSTANTS.CLASSES.HEADER_TITLE} />
          <div className={SETTINGS_TAB_SKELETON_CONSTANTS.CLASSES.HEADER_DESCRIPTION} />
        </div>
      </div>

      {/* Content Grid Skeleton */}
      <div className={SETTINGS_TAB_SKELETON_CONSTANTS.CLASSES.GRID_WRAPPER}>
        {Array.from({ length: SETTINGS_TAB_SKELETON_CONSTANTS.GRID_ITEMS_COUNT }).map(
          (_, index) => (
            <div key={index} className={SETTINGS_TAB_SKELETON_CONSTANTS.CLASSES.GRID_ITEM} />
          ),
        )}
      </div>

      {/* Footer Banner Skeleton */}
      <div className={SETTINGS_TAB_SKELETON_CONSTANTS.CLASSES.FOOTER} />
    </div>
  );
};

export default SettingsTabSkeleton;
