import React, { useTransition } from 'react';
import { LayoutDashboard, SlidersHorizontal, Calendar, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { PageHeader } from '@/components/common/PageHeader';
import { useDashboardStore } from '@/store/useDashboardStore';
import { DASHBOARD_TIME_RANGES, type DashboardTimeRange } from '@/constant/dashboard.constants';
import { useLocationStore } from '@/store/useLocationStore';
import { DASHBOARD_HEADER_TEXT } from '@/components/dashboard/constants/DashboardHeader.constants';
import { cn } from '@/lib/utils';

/**
 * @description: Renders the dashboard top header with title, timeframe selection, location filters, and customization trigger
 * @returns {React.ReactElement} React dashboard header component
 */
export const DashboardHeader: React.FC = () => {
  const { t: translateDashboard } = useTranslation('dashboard');
  const [isPending, startTransition] = useTransition();
  const { timeRange, setTimeRange, selectedLocation, setSelectedLocation, openCustomization } =
    useDashboardStore();

  /**
   * @description: Resolves translated label for a given timeframe range option
   * @param {string} range - Time range identifier
   * @returns {string} Translated time range label
   */
  const getTimeRangeLabel = (range: string) => {
    switch (range) {
      case 'Last 7 Days':
        return translateDashboard('timeRanges.last7Days', { defaultValue: range });
      case 'Last 30 Days':
        return translateDashboard('timeRanges.last30Days', { defaultValue: range });
      case 'Last 90 Days':
        return translateDashboard('timeRanges.last90Days', { defaultValue: range });
      case 'Year to Date':
        return translateDashboard('timeRanges.yearToDate', { defaultValue: range });
      case 'All Time':
        return translateDashboard('timeRanges.allTime', { defaultValue: range });
      default:
        return range;
    }
  };

  const timeRangeOptions = DASHBOARD_TIME_RANGES.map((range) => ({
    label: getTimeRangeLabel(range),
    value: range,
  }));

  const locations = useLocationStore((state) => state.locations);

  const locationOptions = [
    {
      label: translateDashboard('filters.allLocations', {
        defaultValue: DASHBOARD_HEADER_TEXT.ALL_LOCATIONS_LABEL,
      }),
      value: DASHBOARD_HEADER_TEXT.ALL_LOCATIONS_VALUE,
    },
    ...locations.map((location) => ({
      label: location.name,
      value: location.name,
    })),
  ];

  return (
    <PageHeader
      title={translateDashboard('title', { defaultValue: DASHBOARD_HEADER_TEXT.TITLE })}
      subtitle={translateDashboard('subtitle', { defaultValue: DASHBOARD_HEADER_TEXT.SUBTITLE })}
      icon={LayoutDashboard}
      className="pb-2 border-b border-slate-200/80 dark:border-slate-800/80 lg:flex-row lg:items-center"
      actionsClassName="flex-wrap items-center gap-2.5 sm:gap-3 self-stretch lg:self-auto"
    >
      {/* 1. Time Range Filter */}
      <div
        className={cn(
          'w-full sm:w-44 shrink-0 transition-opacity duration-150',
          isPending && 'opacity-65',
        )}
      >
        <Select
          value={timeRange}
          onValueChange={(value) => {
            startTransition(() => {
              setTimeRange(value as DashboardTimeRange);
            });
          }}
          options={timeRangeOptions.map((option) => ({
            ...option,
            icon: <Calendar className="size-3.5 text-slate-400 shrink-0" />,
          }))}
          placeholder={translateDashboard('filters.timeRangeLabel', {
            defaultValue: DASHBOARD_HEADER_TEXT.TIMEFRAME_PLACEHOLDER,
          })}
        />
      </div>

      {/* 2. Location Filter */}
      <div
        className={cn(
          'w-full sm:w-44 shrink-0 transition-opacity duration-150',
          isPending && 'opacity-65',
        )}
      >
        <Select
          value={selectedLocation}
          onValueChange={(value) => {
            startTransition(() => {
              setSelectedLocation(value);
            });
          }}
          options={locationOptions.map((option) => ({
            ...option,
            icon: <MapPin className="size-3.5 text-slate-400 shrink-0" />,
          }))}
          placeholder={translateDashboard('filters.locationLabel', {
            defaultValue: DASHBOARD_HEADER_TEXT.LOCATION_PLACEHOLDER,
          })}
        />
      </div>

      {/* Customization Button */}
      <Button
        type="button"
        variant="outline"
        onClick={openCustomization}
        className="flex items-center gap-2 h-9 px-3.5 text-xs sm:text-sm font-medium border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 shadow-2xs hover:text-primary dark:hover:text-primary transition-colors shrink-0 cursor-pointer"
      >
        <SlidersHorizontal className="size-3.5 text-slate-500" />
        <span>
          {translateDashboard('customizeWidgets', {
            defaultValue: DASHBOARD_HEADER_TEXT.CUSTOMIZE_BUTTON,
          })}
        </span>
      </Button>
    </PageHeader>
  );
};

export default DashboardHeader;
