import React from 'react';
import {
  Laptop,
  Smartphone,
  Monitor,
  Keyboard,
  Headphones,
  HardDrive,
  Tablet,
  Radio,
  Box,
} from 'lucide-react';
import type { AssetCategory } from '@/types/asset';
import { cn } from '@/lib/utils';
import {
  ASSET_DEVICE_KEYWORDS,
  ASSET_DEVICE_CATEGORIES,
} from '@/components/assets/constants/AssetDeviceIcon.constants';

/**
 * Props for AssetDeviceIcon component
 * @property {AssetCategory} category - Category of the hardware asset
 * @property {string} [name] - Optional name of the asset used for keyword-based icon inference
 * @property {string} [className] - Optional CSS class name for the icon container
 */
export interface AssetDeviceIconProps {
  category: AssetCategory;
  name?: string;
  className?: string;
}

/**
 * @description: Renders a standardized device category icon container for assets
 * @param {AssetDeviceIconProps} props - Component properties containing category, name, and className
 * @returns {JSX.Element} Icon wrapper element
 */
export const AssetDeviceIcon: React.FC<AssetDeviceIconProps> = ({
  category,
  name = '',
  className,
}) => {
  const lower = name.toLowerCase();

  /**
   * @description: Get the icon for the asset based on the category
   * @returns {JSX.Element} Icon component for the asset
   */
  const getIcon = () => {
    if (
      lower.includes(ASSET_DEVICE_KEYWORDS.AIRPODS) ||
      lower.includes(ASSET_DEVICE_KEYWORDS.HEADPHONE) ||
      category === ASSET_DEVICE_CATEGORIES.AUDIO
    ) {
      return <Headphones className="size-4.5 text-slate-700 dark:text-slate-200" />;
    }
    if (
      lower.includes(ASSET_DEVICE_KEYWORDS.KEYBOARD) ||
      lower.includes(ASSET_DEVICE_KEYWORDS.MOUSE)
    ) {
      return <Keyboard className="size-4.5 text-slate-700 dark:text-slate-200" />;
    }

    switch (category) {
      case ASSET_DEVICE_CATEGORIES.LAPTOP:
        return <Laptop className="size-4.5 text-slate-700 dark:text-slate-200" />;
      case ASSET_DEVICE_CATEGORIES.MOBILE:
        return <Smartphone className="size-4.5 text-blue-600 dark:text-blue-400" />;
      case ASSET_DEVICE_CATEGORIES.MONITOR:
        return <Monitor className="size-4.5 text-indigo-600 dark:text-indigo-400" />;
      case ASSET_DEVICE_CATEGORIES.TABLET:
        return <Tablet className="size-4.5 text-purple-600 dark:text-purple-400" />;
      case ASSET_DEVICE_CATEGORIES.DESKTOP:
        return <HardDrive className="size-4.5 text-slate-700 dark:text-slate-200" />;
      case ASSET_DEVICE_CATEGORIES.NETWORKING:
        return <Radio className="size-4.5 text-cyan-600 dark:text-cyan-400" />;
      case ASSET_DEVICE_CATEGORIES.ACCESSORIES:
        return <Keyboard className="size-4.5 text-slate-700 dark:text-slate-200" />;
      default:
        return <Box className="size-4.5 text-slate-600 dark:text-slate-300" />;
    }
  };

  return (
    <div
      className={cn(
        'flex size-9.5 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/60 shadow-2xs select-none transition-transform group-hover:scale-105',
        className,
      )}
    >
      {getIcon()}
    </div>
  );
};

export default AssetDeviceIcon;
