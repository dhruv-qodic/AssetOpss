import React, { useEffect, useState, useTransition } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAssetStore } from '@/store/useAssetStore';
import { usePermission } from '@/hooks/usePermission';
import { EmployeeStatusBadge } from '@/components/employees/EmployeeStatusBadge';
import { AssetStatusBadge } from '@/components/assets/AssetStatusBadge';
import { AssetDeviceIcon } from '@/components/assets/AssetDeviceIcon';
import DeleteEmployeeModal from '@/components/employees/DeleteEmployeeModal';
import AssetQrModal from '@/components/assets/AssetQrModal';
import { Button } from '@/components/ui/button';
import EmptyState from '@/components/common/EmptyState';
import LoadingState from '@/components/common/LoadingState';
import { formatDate } from '@/utils/date';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Plus,
  Mail,
  Building2,
  Briefcase,
  MapPin,
  Calendar,
  Clock,
  Laptop,
  Check,
  Copy,
  UserX,
  Users,
  Search,
  ExternalLink,
  QrCode,
  RotateCcw,
  Hash,
  UserCog,
} from 'lucide-react';
import { EMPLOYEE_DETAIL_PAGE_CONSTANTS } from '@/pages/constants/EmployeeDetailPage.constants';

/**
 * Tab identifiers for employee detail page view
 */
type DetailTab = 'details' | 'assets';

/**
 * @description: Displays full employee profile details, work history, and currently assigned assets with user actions.
 * @returns {JSX.Element} Dedicated Employee Detail Page JSX.
 */
export const EmployeeDetailPage: React.FC = () => {
  const { t: translateEmployees } = useTranslation('employee');
  const { t: translateAssets } = useTranslation('asset');
  const { employeeId } = useParams<{ employeeId: string }>();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<DetailTab>('details');
  const [assetSearch, setAssetSearch] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const { hasPermission } = usePermission();
  const canManage = hasPermission(EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERMISSIONS.MANAGE_EMPLOYEES);
  const canAllocate = hasPermission(EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERMISSIONS.ALLOCATE_ASSET);

  const isLoading = useEmployeeStore((state) => state.isLoading);
  const getEmployeeById = useEmployeeStore((state) => state.getEmployeeById);
  const fetchEmployeeById = useEmployeeStore((state) => state.fetchEmployeeById);
  const openEditModal = useEmployeeStore((state) => state.openEditModal);
  const openDeleteModal = useEmployeeStore((state) => state.openDeleteModal);
  const accessToken = useAuthStore((state) => state.accessToken);
  const userRole = useAuthStore((state) => state.user?.role);

  useEffect(() => {
    if (
      employeeId &&
      accessToken &&
      (userRole === 'ADMIN' || userRole === 'MANAGER')
    ) {
      void fetchEmployeeById(employeeId);
    }
  }, [employeeId, accessToken, userRole, fetchEmployeeById]);

  const assets = useAssetStore((state) => state.assets);
  const openAllocateModal = useAssetStore((state) => state.openAllocateModal);
  const openQrModal = useAssetStore((state) => state.openQrModal);
  const deallocateAssetAsync = useAssetStore((state) => state.deallocateAssetAsync);

  const employee = getEmployeeById(employeeId ?? '');

  /**
   * @description: Switch between employee details tab and assigned assets tab
   * @param {DetailTab} tab - Target tab ('details' or 'assets')
   * @returns {void}
   */
  const handleTabChange = (tab: DetailTab) => {
    startTransition(() => {
      setActiveTab(tab);
    });
  };

  /**
   * @description: Copies text to clipboard and shows visual feedback
   * @param {string} text - Text to copy to clipboard
   * @param {string} label - Label name of the field copied
   * @returns {Promise<void>}
   */
  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      toast.success(EMPLOYEE_DETAIL_PAGE_CONSTANTS.TOAST.COPIED(label));
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error(EMPLOYEE_DETAIL_PAGE_CONSTANTS.TOAST.COPY_ERROR(label));
    }
  };

  /**
   * @description: Deallocates asset from this employee and returns it to inventory
   * @param {string} assetId - ID of the asset to deallocate
   * @param {string} assetName - Display name of the asset
   * @returns {void}
   */
  const handleDeallocateAsset = async (assetId: string, assetName: string) => {
    try {
      const success = await deallocateAssetAsync(assetId);
      if (success) {
        toast.success(EMPLOYEE_DETAIL_PAGE_CONSTANTS.TOAST.DEALLOCATE_SUCCESS(assetName));
      } else {
        toast.error(EMPLOYEE_DETAIL_PAGE_CONSTANTS.TOAST.DEALLOCATE_ERROR);
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : EMPLOYEE_DETAIL_PAGE_CONSTANTS.TOAST.DEALLOCATE_ERROR,
      );
    }
  };

  /**
   * @description: Navigates back to the main employee directory
   * @returns {void}
   */
  const handleBackToEmployees = () => {
    void navigate(EMPLOYEE_DETAIL_PAGE_CONSTANTS.NOT_FOUND.EMPLOYEES_PATH);
  };

  /**
   * @description: Clears active search filter in assigned assets tab
   * @returns {void}
   */
  const handleClearAssetSearch = () => {
    setAssetSearch('');
  };

  if (isLoading) {
    return (
      <div className="flex-1 p-6 max-w-[1400px] mx-auto w-full">
        <LoadingState
          icon={Users}
          title={EMPLOYEE_DETAIL_PAGE_CONSTANTS.LOADING.TITLE}
          description={EMPLOYEE_DETAIL_PAGE_CONSTANTS.LOADING.DESCRIPTION}
        />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="flex-1 p-6 max-w-[1400px] mx-auto w-full">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-xs">
          <EmptyState
            icon={UserX}
            title={EMPLOYEE_DETAIL_PAGE_CONSTANTS.NOT_FOUND.TITLE}
            description={EMPLOYEE_DETAIL_PAGE_CONSTANTS.NOT_FOUND.DESCRIPTION(employeeId ?? '')}
            actionLabel={EMPLOYEE_DETAIL_PAGE_CONSTANTS.NOT_FOUND.ACTION_LABEL}
            onAction={handleBackToEmployees}
          />
        </div>
      </div>
    );
  }

  const fullName = `${employee.firstName} ${employee.lastName}`.trim() || employee.email;
  const firstInitial = employee.firstName.trim().charAt(0) || '';
  const lastInitial = employee.lastName.trim().charAt(0) || '';
  const initials =
    (firstInitial && lastInitial
      ? `${firstInitial}${lastInitial}`
      : fullName.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2)
    ).toUpperCase() || EMPLOYEE_DETAIL_PAGE_CONSTANTS.FALLBACK.INITIALS;

  // Find all assets assigned to this employee
  const assignedAssetsList = assets.filter((asset) => {
    if (!asset.assignedTo) return false;
    return (
      asset.assignedTo.id === employee.id ||
      asset.assignedTo.employeeId === employee.employeeId ||
      asset.assignedTo.name.toLowerCase() === fullName.toLowerCase() ||
      employee.assignedAssets.includes(asset.id)
    );
  });

  const filteredAssets = assignedAssetsList.filter((asset) => {
    if (!assetSearch.trim()) return true;
    const query = assetSearch.toLowerCase();
    return (
      asset.name.toLowerCase().includes(query) ||
      asset.assetId.toLowerCase().includes(query) ||
      asset.serialNumber.toLowerCase().includes(query) ||
      asset.category.toLowerCase().includes(query)
    );
  });

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto w-full text-left">
      {/* 1. Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Link
          to={EMPLOYEE_DETAIL_PAGE_CONSTANTS.NOT_FOUND.EMPLOYEES_PATH}
          className="inline-flex items-center gap-1.5 hover:text-primary dark:hover:text-blue-400 transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>
            {translateEmployees('detailsPage.backLink', {
              defaultValue: EMPLOYEE_DETAIL_PAGE_CONSTANTS.BREADCRUMB.EMPLOYEES,
            })}
          </span>
        </Link>
        <span>{EMPLOYEE_DETAIL_PAGE_CONSTANTS.BREADCRUMB.SEPARATOR}</span>
        <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold flex items-center gap-1">
          <Hash className="size-3 text-slate-400" />
          {employee.employeeId}
        </span>
      </div>

      {/* 2. Top Profile Hero Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            {/* Avatar Initials Showcase */}
            <div className="relative shrink-0">
              <div className="flex size-16 sm:size-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-indigo-600 to-purple-600 text-white font-extrabold text-xl sm:text-2xl shadow-md select-none tracking-wider">
                {initials}
              </div>
              <span
                className={cn(
                  'absolute -bottom-1 -right-1 size-4 rounded-full border-2 border-white dark:border-slate-900',
                  employee.status === 'active'
                    ? 'bg-emerald-500'
                    : employee.status === 'inactive'
                      ? 'bg-amber-500'
                      : 'bg-rose-500',
                )}
                title={EMPLOYEE_DETAIL_PAGE_CONSTANTS.HEADER.STATUS_TITLE(employee.status)}
              />
            </div>

            {/* Profile Info */}
            <div className="space-y-1 text-left min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {fullName}
                </h1>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {employee.employeeId}
                </span>
                <EmployeeStatusBadge status={employee.status} />
                <span className="capitalize text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {translateEmployees(
                    `types.${employee.type === EMPLOYEE_DETAIL_PAGE_CONSTANTS.TYPES.FULL_TIME ? EMPLOYEE_DETAIL_PAGE_CONSTANTS.TYPES.FULL_TIME_KEY : employee.type}`,
                    { defaultValue: employee.type },
                  )}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 pt-0.5">
                <span className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Briefcase className="size-3.5 text-slate-400" />
                  {employee.position}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Building2 className="size-3.5 text-slate-400" />
                  {translateEmployees(`departments.${employee.department}`, {
                    defaultValue: employee.department,
                  })}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-slate-400" />
                  {translateAssets(`locations.${employee.location}`, {
                    defaultValue: employee.location,
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-center">
            {/* Email Button */}
            <a
              href={`mailto:${employee.email}`}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors shadow-2xs"
            >
              <Mail className="size-3.5 text-slate-500" />
              <span>
                {translateEmployees('detailsPage.actions.email', {
                  defaultValue: EMPLOYEE_DETAIL_PAGE_CONSTANTS.HEADER.EMAIL_BUTTON,
                })}
              </span>
            </a>

            {/* Allocate Asset Button */}
            {canAllocate && (
              <Button
                type="button"
                variant="outline"
                onClick={() => openAllocateModal()}
                className="h-9 text-xs border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Plus className="size-3.5 text-primary" />
                <span>
                  {translateEmployees('detailsPage.actions.assignAsset', {
                    defaultValue: EMPLOYEE_DETAIL_PAGE_CONSTANTS.HEADER.ASSIGN_ASSET_BUTTON,
                  })}
                </span>
              </Button>
            )}

            {/* Edit Profile Button */}
            {canManage && (
              <Button
                type="button"
                onClick={() => openEditModal(employee)}
                className="h-9 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-medium flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Edit2 className="size-3.5" />
                <span>
                  {translateEmployees('detailsPage.actions.edit', {
                    defaultValue: EMPLOYEE_DETAIL_PAGE_CONSTANTS.HEADER.EDIT_BUTTON,
                  })}
                </span>
              </Button>
            )}

            {/* Delete Employee Button */}
            {canManage && (
              <Button
                type="button"
                variant="outline"
                onClick={() => openDeleteModal(employee)}
                className="h-9 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900/60 dark:hover:bg-rose-950/40 flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Trash2 className="size-3.5" />
                <span>
                  {translateEmployees('detailsPage.actions.delete', {
                    defaultValue: EMPLOYEE_DETAIL_PAGE_CONSTANTS.HEADER.DELETE_BUTTON,
                  })}
                </span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 3. Four Quick Summary Stat KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Assigned Assets */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-primary shrink-0">
            <Laptop className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
              {EMPLOYEE_DETAIL_PAGE_CONSTANTS.STATS.ASSIGNED_ASSETS_TITLE}
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              {assignedAssetsList.length}{' '}
              {assignedAssetsList.length === 1
                ? EMPLOYEE_DETAIL_PAGE_CONSTANTS.STATS.UNIT
                : EMPLOYEE_DETAIL_PAGE_CONSTANTS.STATS.UNITS}
            </p>
          </div>
        </div>

        {/* Card 2: Department */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 shrink-0">
            <Building2 className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
              {EMPLOYEE_DETAIL_PAGE_CONSTANTS.STATS.DEPARTMENT_TITLE}
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-white truncate">
              {employee.department}
            </p>
          </div>
        </div>

        {/* Card 3: Role & Type */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0">
            <Briefcase className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
              {EMPLOYEE_DETAIL_PAGE_CONSTANTS.STATS.ROLE_TITLE}
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-white truncate capitalize">
              {employee.type}
            </p>
          </div>
        </div>

        {/* Card 4: Location */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 shrink-0">
            <MapPin className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
              {EMPLOYEE_DETAIL_PAGE_CONSTANTS.STATS.LOCATION_TITLE}
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-white truncate">
              {employee.location}
            </p>
          </div>
        </div>
      </div>

      {/* 4. Tab Navigation Header */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => handleTabChange('details')}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer',
            activeTab === 'details'
              ? 'border-primary text-primary dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
          )}
        >
          <UserCog className="size-4" />
          <span>
            {translateEmployees('detailsPage.tabs.details', {
              defaultValue: EMPLOYEE_DETAIL_PAGE_CONSTANTS.TABS.DETAILS,
            })}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('assets')}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer',
            activeTab === 'assets'
              ? 'border-primary text-primary dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
          )}
        >
          <Laptop className="size-4" />
          <span>
            {translateEmployees('detailsPage.tabs.assets', {
              defaultValue: EMPLOYEE_DETAIL_PAGE_CONSTANTS.TABS.ASSETS,
            })}
          </span>
          <span
            className={cn(
              'px-2 py-0.5 text-[11px] rounded-full font-bold',
              activeTab === 'assets'
                ? 'bg-primary/10 text-primary dark:bg-primary/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
            )}
          >
            {assignedAssetsList.length}
          </span>
        </button>
      </div>

      {/* 5. Tab Content: Details */}
      {activeTab === 'details' && (
        <div className={cn('space-y-6 transition-opacity duration-150', isPending && 'opacity-60')}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Card 1: Personal & Contact Information */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Mail className="size-4 text-primary" />
                    <span>{EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.TITLE}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.SUBTITLE}
                  </p>
                </div>
              </div>

              <div className="space-y-3.5 text-xs sm:text-sm">
                {/* Full Name */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.FULL_NAME}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">{fullName}</span>
                </div>

                {/* Employee ID with Copy */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.EMPLOYEE_ID}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {employee.employeeId}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        void handleCopy(
                          employee.employeeId,
                          EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.FIELD_EMPLOYEE_ID,
                        );
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                      title={EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.COPY_ID_TITLE}
                    >
                      {copiedField ===
                      EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.FIELD_EMPLOYEE_ID ? (
                        <Check className="size-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Email Address with Copy */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.EMAIL_ADDRESS}
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${employee.email}`}
                      className="font-medium text-primary hover:underline truncate max-w-[200px] sm:max-w-none"
                    >
                      {employee.email}
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        void handleCopy(
                          employee.email,
                          EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.FIELD_EMAIL,
                        );
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                      title={EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.COPY_EMAIL_TITLE}
                    >
                      {copiedField === EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.FIELD_EMAIL ? (
                        <Check className="size-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Phone Number with Copy */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.PHONE_NUMBER}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {employee.phone || EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.NOT_PROVIDED}
                    </span>
                    {employee.phone && (
                      <button
                        type="button"
                        onClick={() => {
                          void handleCopy(
                            employee.phone,
                            EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.FIELD_PHONE,
                          );
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                        title={EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.COPY_PHONE_TITLE}
                      >
                        {copiedField ===
                        EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.FIELD_PHONE ? (
                          <Check className="size-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Work Location */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.PERSONAL_INFO.LOCATION}
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {translateAssets(`locations.${employee.location}`, {
                      defaultValue: employee.location,
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Employment & Organizational Details */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Building2 className="size-4 text-purple-600 dark:text-purple-400" />
                    <span>{EMPLOYEE_DETAIL_PAGE_CONSTANTS.WORK_INFO.TITLE}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.WORK_INFO.SUBTITLE}
                  </p>
                </div>
              </div>

              <div className="space-y-3.5 text-xs sm:text-sm">
                {/* Department */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.WORK_INFO.DEPARTMENT}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {translateEmployees(`departments.${employee.department}`, {
                      defaultValue: employee.department,
                    })}
                  </span>
                </div>

                {/* Position / Title */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.WORK_INFO.POSITION}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {employee.position}
                  </span>
                </div>

                {/* Employment Type */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.WORK_INFO.EMPLOYMENT_TYPE}
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                    {translateEmployees(
                      `types.${employee.type === EMPLOYEE_DETAIL_PAGE_CONSTANTS.TYPES.FULL_TIME ? EMPLOYEE_DETAIL_PAGE_CONSTANTS.TYPES.FULL_TIME_KEY : employee.type}`,
                      { defaultValue: employee.type },
                    )}
                  </span>
                </div>

                {/* Status Badge */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.WORK_INFO.STATUS}
                  </span>
                  <EmployeeStatusBadge status={employee.status} />
                </div>

                {/* Date Created */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-slate-400" />
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.WORK_INFO.JOIN_DATE}
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {formatDate(
                      employee.createdAt,
                      EMPLOYEE_DETAIL_PAGE_CONSTANTS.WORK_INFO.NOT_AVAILABLE,
                    )}
                  </span>
                </div>

                {/* Last Updated */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                    <Clock className="size-3.5 text-slate-400" />
                    {EMPLOYEE_DETAIL_PAGE_CONSTANTS.WORK_INFO.LAST_UPDATED}
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {formatDate(
                      employee.updatedAt,
                      EMPLOYEE_DETAIL_PAGE_CONSTANTS.WORK_INFO.NOT_AVAILABLE,
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Hardware Preview Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Laptop className="size-4 text-primary" />
                  <span>{EMPLOYEE_DETAIL_PAGE_CONSTANTS.HARDWARE_PREVIEW.TITLE}</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {EMPLOYEE_DETAIL_PAGE_CONSTANTS.HARDWARE_PREVIEW.SUBTITLE(
                    assignedAssetsList.length,
                    fullName,
                  )}
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleTabChange('assets')}
                className="text-xs h-8 cursor-pointer"
              >
                <span>{EMPLOYEE_DETAIL_PAGE_CONSTANTS.HARDWARE_PREVIEW.VIEW_FULL_LIST}</span>
              </Button>
            </div>

            {assignedAssetsList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {assignedAssetsList.map((asset) => (
                  <div
                    key={asset.id}
                    className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-primary shrink-0">
                        <AssetDeviceIcon
                          category={asset.category}
                          name={asset.name}
                          className="size-4"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {asset.name}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          {asset.assetId} • {asset.category}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`${EMPLOYEE_DETAIL_PAGE_CONSTANTS.ROUTES.ASSET_DETAILS}/${asset.assetId || asset.id}`}
                      className="text-slate-400 hover:text-primary p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 transition-colors"
                      title={EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.VIEW_ASSET_TITLE}
                    >
                      <ExternalLink className="size-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/20 border border-dashed border-slate-200 dark:border-slate-800 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.EMPTY_DESCRIPTION}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. Tab Content: Assigned Assets */}
      {activeTab === 'assets' && (
        <div className={cn('space-y-4 transition-opacity duration-150', isPending && 'opacity-60')}>
          {/* Section Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={assetSearch}
                onChange={(event) => setAssetSearch(event.target.value)}
                placeholder={EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.SEARCH_PLACEHOLDER}
                className="w-full h-9 pl-9 pr-3 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-slate-800 dark:text-slate-200 placeholder:text-slate-400 shadow-2xs"
              />
            </div>

            {canAllocate && (
              <Button
                type="button"
                onClick={() => openAllocateModal()}
                className="h-9 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-medium flex items-center gap-1.5 shadow-xs cursor-pointer self-start sm:self-auto shrink-0"
              >
                <Plus className="size-3.5" />
                <span>{EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.ASSIGN_FIRST_BUTTON}</span>
              </Button>
            )}
          </div>

          {/* Asset Cards Grid or Empty State */}
          {filteredAssets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:border-primary/40 dark:hover:border-primary/40 transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    {/* Header Row */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shrink-0">
                          <AssetDeviceIcon
                            category={asset.category}
                            name={asset.name}
                            className="size-5"
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {asset.name}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {asset.model || asset.category}
                          </p>
                        </div>
                      </div>

                      <AssetStatusBadge status={asset.status} />
                    </div>

                    {/* Metadata Specs Grid */}
                    <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 font-medium block">
                          {EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.ASSET_TAG_LABEL}
                        </span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200 truncate block">
                          {asset.assetId}
                        </span>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 font-medium block">
                          {EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.SERIAL_NUMBER_LABEL}
                        </span>
                        <span className="font-mono font-medium text-slate-700 dark:text-slate-300 truncate block">
                          {asset.serialNumber}
                        </span>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 font-medium block">
                          {EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.CATEGORY_LABEL}
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-300 truncate block">
                          {asset.category}
                        </span>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 font-medium block">
                          {EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.LOCATION_LABEL}
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-300 truncate block">
                          {asset.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Action Buttons */}
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openQrModal(asset)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                        title={EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.QR_CODE_TITLE}
                      >
                        <QrCode className="size-3.5" />
                      </button>

                      {canAllocate && (
                        <button
                          type="button"
                          onClick={() => handleDeallocateAsset(asset.id, asset.name)}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 transition-colors cursor-pointer flex items-center gap-1"
                          title={EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.RETURN_TITLE}
                        >
                          <RotateCcw className="size-3" />
                          <span>
                            {EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.RETURN_BUTTON_LABEL}
                          </span>
                        </button>
                      )}
                    </div>

                    <Link
                      to={`${EMPLOYEE_DETAIL_PAGE_CONSTANTS.ROUTES.ASSET_DETAILS}/${asset.assetId || asset.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <span>
                        {EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.VIEW_DETAILS_BUTTON}
                      </span>
                      <ExternalLink className="size-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-8 shadow-xs">
              <EmptyState
                icon={Laptop}
                title={EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.EMPTY_TITLE}
                description={
                  assetSearch
                    ? EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.NO_MATCH_DESCRIPTION(
                        assetSearch,
                      )
                    : EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.EMPTY_DESCRIPTION
                }
                actionLabel={
                  canAllocate && !assetSearch
                    ? EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.ASSIGN_FIRST_BUTTON
                    : undefined
                }
                onAction={canAllocate && !assetSearch ? () => openAllocateModal() : undefined}
                secondaryActionLabel={
                  assetSearch
                    ? EMPLOYEE_DETAIL_PAGE_CONSTANTS.ASSIGNED_ASSETS.CLEAR_SEARCH_FILTER
                    : undefined
                }
                onSecondaryAction={assetSearch ? handleClearAssetSearch : undefined}
              />
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <DeleteEmployeeModal />
      <AssetQrModal />
    </div>
  );
};

export default EmployeeDetailPage;
