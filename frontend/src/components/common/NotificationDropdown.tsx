import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  ArrowRight,
  Clock,
  AlertTriangle,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { filterNotificationsForUser } from '@/utils/activityFiltering';
import { formatRelativeTime } from '@/utils/date';
import { getActivityStyle } from '@/utils/activityStyles';
import {
  syncSystemAlerts,
  isWarrantyAlert,
  isMaintenanceAlert,
  isWarningAlert,
  getAssociatedAssetId,
} from '@/utils/systemAlerts';
import type { HistoryRecord } from '@/types/activity';
import { cn } from '@/lib/utils';
import { NOTIFICATION_DROPDOWN_CONSTANTS } from '@/components/common/constants/NotificationDropdown.constants';

export type NotificationTab = 'all' | 'warning' | 'other';

export interface NotificationDropdownProps {
  autoSyncWarranty?: boolean;
  autoSyncAlerts?: boolean;
}

/**
 * @description: Renders the notification bell icon with badge counter and interactive flyout menu for latest activity logs, warranty alerts, and maintenance due notices with tabbed filtering
 * @param {NotificationDropdownProps} props - Component properties for notification synchronization
 * @returns {React.ReactElement} React notification dropdown component
 */
export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  autoSyncWarranty = true,
  autoSyncAlerts = true,
}) => {
  const { t: translateHistory } = useTranslation('history');
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<NotificationTab>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const assets = useAssetStore((state) => state.assets);
  const tickets = useMaintenanceStore((state) => state.tickets);
  const requests = useEmployeePortalStore((state) => state.requests);
  const activities = useActivityStore((state) => state.activities);
  const fetchHistory = useActivityStore((state) => state.fetchHistory);
  const markAllAsRead = useActivityStore((state) => state.markAllAsRead);
  const markAsRead = useActivityStore((state) => state.markAsRead);

  useEffect(() => {
    if (
      accessToken &&
      !useActivityStore.getState().hasFetched &&
      !useActivityStore.getState().isLoading
    ) {
      void fetchHistory().then(() => {
        if (autoSyncAlerts && autoSyncWarranty && (!user || user.role !== 'EMPLOYEE')) {
          syncSystemAlerts({
            assets: useAssetStore.getState().assets,
            tickets: useMaintenanceStore.getState().tickets,
          });
        }
      });
    }
  }, [accessToken, fetchHistory, autoSyncAlerts, autoSyncWarranty, user]);

  // Role-based activity filtering: Employees see ONLY their own notifications; Admins/Managers see operational notifications
  const roleActivities = useMemo(() => {
    return filterNotificationsForUser(activities, user, assets, requests);
  }, [activities, user, assets, requests]);

  const unreadCount = useMemo(
    () => roleActivities.filter((activity) => activity.isUnread).length,
    [roleActivities],
  );

  // Sort activities newest first by timestamp
  const sortedActivities = useMemo(() => {
    return [...roleActivities].sort((activityA, activityB) => {
      const timeA = new Date(activityA.timestamp).getTime();
      const timeB = new Date(activityB.timestamp).getTime();
      return timeB - timeA;
    });
  }, [roleActivities]);

  // Group notifications into Warning alerts vs General/Other activities
  const { warningActivities, otherActivities, unreadWarningCount, unreadOtherCount } =
    useMemo(() => {
      const warnings: HistoryRecord[] = [];
      const others: HistoryRecord[] = [];

      for (const activity of sortedActivities) {
        if (isWarningAlert(activity)) {
          warnings.push(activity);
        } else {
          others.push(activity);
        }
      }

      return {
        warningActivities: warnings,
        otherActivities: others,
        unreadWarningCount: warnings.filter((warning) => warning.isUnread).length,
        unreadOtherCount: others.filter((other) => other.isUnread).length,
      };
    }, [sortedActivities]);

  // Determine which list to display based on selected tab (newest first)
  const displayedActivities = useMemo(() => {
    let sourceList: HistoryRecord[] = sortedActivities;
    if (activeTab === 'warning') {
      sourceList = warningActivities;
    } else if (activeTab === 'other') {
      sourceList = otherActivities;
    }
    return sourceList.slice(0, NOTIFICATION_DROPDOWN_CONSTANTS.MAX_DISPLAYED_ACTIVITIES);
  }, [sortedActivities, warningActivities, otherActivities, activeTab]);

  // Automatically scan system data for upcoming/expired warranties and maintenance due conditions (Admin/Manager only)
  useEffect(() => {
    if (autoSyncAlerts && autoSyncWarranty && (!user || user.role !== 'EMPLOYEE')) {
      syncSystemAlerts({ assets, tickets });
    }
  }, [assets, tickets, autoSyncAlerts, autoSyncWarranty, user]);

  // Close dropdown on click outside or escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  /**
   * @description: Marks all unread notification records as read in the activity store for the active role scope
   */
  const handleMarkAllRead = () => {
    if (user?.role === NOTIFICATION_DROPDOWN_CONSTANTS.ROLES.EMPLOYEE) {
      roleActivities.forEach((activity) => {
        if (activity.isUnread) {
          markAsRead(activity.id);
        }
      });
    } else {
      markAllAsRead();
    }
  };

  /**
   * @description: Marks a single notification item as read and navigates to the associated destination
   * @param {HistoryRecord} record: HistoryRecord representing the clicked notification
   */
  const handleNotificationClick = (record: HistoryRecord) => {
    if (record.isUnread) {
      markAsRead(record.id);
    }
    setIsOpen(false);

    // If Employee is logged in, navigate to relevant Employee Portal section
    if (user?.role === NOTIFICATION_DROPDOWN_CONSTANTS.ROLES.EMPLOYEE) {
      if (
        record.metadata?.workflowMode ||
        record.metadata?.requestId ||
        record.action.toLowerCase().includes(NOTIFICATION_DROPDOWN_CONSTANTS.KEYWORDS.REQUEST) ||
        record.action.toLowerCase().includes(NOTIFICATION_DROPDOWN_CONSTANTS.KEYWORDS.ISSUE)
      ) {
        void navigate(NOTIFICATION_DROPDOWN_CONSTANTS.ROUTES.EMPLOYEE_REQUESTS);
        return;
      }
      if (
        record.category === NOTIFICATION_DROPDOWN_CONSTANTS.CATEGORIES.EMPLOYEE ||
        record.action.toLowerCase().includes(NOTIFICATION_DROPDOWN_CONSTANTS.KEYWORDS.PROFILE)
      ) {
        void navigate(NOTIFICATION_DROPDOWN_CONSTANTS.ROUTES.EMPLOYEE_PROFILE);
        return;
      }
      if (
        record.category === NOTIFICATION_DROPDOWN_CONSTANTS.CATEGORIES.ALLOCATION ||
        isWarrantyAlert(record) ||
        isMaintenanceAlert(record)
      ) {
        void navigate(NOTIFICATION_DROPDOWN_CONSTANTS.ROUTES.EMPLOYEE_ASSETS);
        return;
      }
      void navigate(NOTIFICATION_DROPDOWN_CONSTANTS.ROUTES.EMPLOYEE_HISTORY);
      return;
    }

    if (isWarrantyAlert(record)) {
      const assetId = getAssociatedAssetId(record) || record.metadata?.assetId || record.entityId;
      if (assetId) {
        void navigate(NOTIFICATION_DROPDOWN_CONSTANTS.ROUTES.ASSETS_DETAIL(assetId));
        return;
      }
    }

    if (isMaintenanceAlert(record)) {
      void navigate(NOTIFICATION_DROPDOWN_CONSTANTS.ROUTES.MAINTENANCE);
      return;
    }

    void navigate(NOTIFICATION_DROPDOWN_CONSTANTS.ROUTES.HISTORY);
  };

  /**
   * @description: Closes the notification popover and navigates to the role-appropriate history audit log
   */
  const handleViewAllHistory = () => {
    setIsOpen(false);
    if (user?.role === NOTIFICATION_DROPDOWN_CONSTANTS.ROLES.EMPLOYEE) {
      void navigate(NOTIFICATION_DROPDOWN_CONSTANTS.ROUTES.EMPLOYEE_HISTORY);
    } else {
      void navigate(NOTIFICATION_DROPDOWN_CONSTANTS.ROUTES.HISTORY);
    }
  };

  const tabs: Array<{
    id: NotificationTab;
    label: string;
    count: number;
    unread: number;
    icon?: React.ElementType;
  }> = [
    {
      id: 'all',
      label: translateHistory(NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.TABS_ALL, {
        defaultValue: NOTIFICATION_DROPDOWN_CONSTANTS.TAB_DEFAULT_LABELS.ALL,
      }),
      count: activities.length,
      unread: unreadCount,
    },
    {
      id: 'warning',
      label: translateHistory(NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.TABS_WARNING, {
        defaultValue: NOTIFICATION_DROPDOWN_CONSTANTS.TAB_DEFAULT_LABELS.WARNING,
      }),
      count: warningActivities.length,
      unread: unreadWarningCount,
      icon: AlertTriangle,
    },
    {
      id: 'other',
      label: translateHistory(NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.TABS_OTHER, {
        defaultValue: NOTIFICATION_DROPDOWN_CONSTANTS.TAB_DEFAULT_LABELS.OTHER,
      }),
      count: otherActivities.length,
      unread: unreadOtherCount,
      icon: Layers,
    },
  ];

  return (
    <div className="relative" ref={dropdownRef} data-testid="notification-dropdown">
      {/* Bell Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((previousOpen) => !previousOpen)}
        className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer select-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls="notification-panel"
        aria-label="Notifications"
        title="Notifications"
        data-testid="notification-bell-btn"
      >
        <Bell className="size-5" />

        {/* Unread Count Badge */}
        {unreadCount > 0 && (
          <span
            data-testid="notification-unread-badge"
            className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 bg-primary text-primary-foreground text-[10px] font-extrabold rounded-full flex items-center justify-center ring-2 ring-background shadow-xs select-none"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Popover Panel */}
      {isOpen && (
        <div
          data-testid="notification-panel"
          className="fixed inset-x-3 top-18 mx-auto max-w-md sm:inset-x-auto sm:top-auto sm:mx-0 sm:max-w-none sm:absolute sm:right-0 sm:mt-2 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left"
        >
          {/* Header */}
          <div className="p-3.5 sm:p-4 bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {translateHistory(NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.TITLE)}
              </h3>
              {unreadCount > 0 ? (
                <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary rounded-full whitespace-nowrap">
                  {translateHistory(NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.NEW_COUNT, {
                    count: unreadCount,
                  })}
                </span>
              ) : (
                <span className="shrink-0 text-[10px] font-medium px-2 py-0.5 bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 rounded-full whitespace-nowrap">
                  {translateHistory(NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.ALL_CAUGHT_UP)}
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="shrink-0 text-xs font-semibold text-primary hover:text-primary/80 transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                title={translateHistory(
                  NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MARK_ALL_READ,
                )}
                data-testid="mark-all-read-btn"
              >
                <CheckCheck className="size-3.5 shrink-0" />
                <span>
                  {translateHistory(NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MARK_ALL_READ)}
                </span>
              </button>
            )}
          </div>

          {/* Tabbed Navigation Bar */}
          <div
            className="flex items-center gap-1 sm:gap-1.5 p-1.5 bg-slate-50/90 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 select-none"
            role="tablist"
            aria-label="Notification categories"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const TabIcon = tab.icon;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="notification-items-container"
                  data-testid={`notification-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex-1 min-w-0 flex items-center justify-center gap-1 sm:gap-1.5 py-1.5 px-1.5 sm:px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer select-none',
                    isActive
                      ? 'bg-primary/90 dark:bg-slate-900 text-white/90 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-800/50',
                  )}
                >
                  {TabIcon && (
                    <TabIcon
                      className={cn(
                        'size-3.5 shrink-0',
                        isActive && tab.id === 'warning' ? 'text-amber-500' : 'text-current',
                      )}
                    />
                  )}
                  <span className="truncate">{tab.label}</span>

                  {tab.unread > 0 ? (
                    <span
                      data-testid={`tab-unread-${tab.id}`}
                      className={cn(
                        'px-1.5 py-0.2 rounded-full text-[10px] font-extrabold',
                        tab.id === 'warning'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                          : 'bg-primary/90 text-white/90 dark:bg-primary/20 dark:text-primary',
                      )}
                    >
                      {tab.unread}
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-normal">
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Notifications List */}
          <div
            id="notification-items-container"
            className="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-[min(21rem,calc(100dvh-13.5rem))] sm:max-h-84 overflow-y-auto"
          >
            {displayedActivities.length === 0 ? (
              <div
                className="py-10 text-center flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 px-4"
                data-testid={`notification-empty-${activeTab}`}
              >
                {activeTab === 'warning' ? (
                  <>
                    <ShieldCheck className="size-8 text-emerald-500/80 dark:text-emerald-400/80 mb-2" />
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {translateHistory(
                        NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.EMPTY_WARNINGS,
                        {
                          defaultValue: NOTIFICATION_DROPDOWN_CONSTANTS.DEFAULTS.EMPTY_WARNINGS,
                        },
                      )}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 max-w-[220px]">
                      {translateHistory(
                        NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.EMPTY_WARNINGS_DESC,
                        {
                          defaultValue:
                            NOTIFICATION_DROPDOWN_CONSTANTS.DEFAULTS.EMPTY_WARNINGS_DESC,
                        },
                      )}
                    </p>
                  </>
                ) : activeTab === 'other' ? (
                  <>
                    <Layers className="size-8 text-slate-300 dark:text-slate-600 mb-2" />
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {translateHistory(
                        NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.EMPTY_OTHER,
                        {
                          defaultValue: NOTIFICATION_DROPDOWN_CONSTANTS.DEFAULTS.EMPTY_OTHER,
                        },
                      )}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 max-w-[220px]">
                      {translateHistory(
                        NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.EMPTY_OTHER_DESC,
                        {
                          defaultValue: NOTIFICATION_DROPDOWN_CONSTANTS.DEFAULTS.EMPTY_OTHER_DESC,
                        },
                      )}
                    </p>
                  </>
                ) : (
                  <>
                    <Bell className="size-8 text-slate-300 dark:text-slate-600 mb-2" />
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {translateHistory(
                        NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.NO_NOTIFICATIONS,
                      )}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 max-w-[220px]">
                      {translateHistory(
                        NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.NO_NOTIFICATIONS_DESC,
                      )}
                    </p>
                  </>
                )}
              </div>
            ) : (
              displayedActivities.map((item) => {
                const config = getActivityStyle(item.actionType);
                const ActionIcon = config.icon;

                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleNotificationClick(item)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        handleNotificationClick(item);
                      }
                    }}
                    className={cn(
                      'p-3 sm:p-3.5 flex items-start gap-3 cursor-pointer transition-colors group focus-visible:bg-slate-100 dark:focus-visible:bg-slate-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset text-left',
                      item.isUnread
                        ? 'bg-primary/5 hover:bg-primary/10'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40',
                    )}
                    data-testid={`notification-item-${item.id}`}
                  >
                    {/* Action Icon */}
                    <div
                      className={cn(
                        'p-2 rounded-xl shrink-0 mt-0.5 group-hover:scale-105 transition-transform',
                        config.bg,
                      )}
                    >
                      <ActionIcon className="size-4" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {item.title}
                        </p>
                        {item.isUnread && (
                          <span
                            className="size-2 rounded-full bg-primary shrink-0"
                            title="Unread notification"
                          />
                        )}
                      </div>

                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 pt-0.5">
                        <Clock className="size-3" />
                        <span>{formatRelativeTime(item.timestamp)}</span>
                        <span>•</span>
                        <span className="truncate">{item.entityName}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer View All Link */}
          <div className="p-2.5 bg-slate-50/70 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              data-testid="notification-view-all-btn"
              onClick={handleViewAllHistory}
              className="w-full py-2 px-3 text-xs font-semibold text-primary hover:text-primary/80 hover:bg-primary/10 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>
                {translateHistory(
                  NOTIFICATION_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.VIEW_ALL_HISTORY,
                )}
              </span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
