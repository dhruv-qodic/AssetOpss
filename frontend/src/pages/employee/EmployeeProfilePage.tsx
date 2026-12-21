import { useState, useRef, useMemo } from 'react';
import { User, Download, Pencil, X, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/common/PageHeader';
import { EmployeeProfileSummaryCard } from '@/components/employee/EmployeeProfileSummaryCard';
import {
  EmployeeWorkDetailsCard,
  type EmployeeWorkDetailsCardHandle,
} from '@/components/employee/EmployeeWorkDetailsCard';
import { EmployeeAssignedAssetsCard } from '@/components/employee/EmployeeAssignedAssetsCard';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAssetStore } from '@/store/useAssetStore';
import { getAssetsForEmployee } from '@/utils/employeeAssetHelpers';
import { generateCustodyStatementPdf } from '@/utils/reportPdfGenerator';
import { EMPLOYEE_PROFILE_PAGE_CONSTANTS } from '@/pages/constants/EmployeeProfilePage.constants';

/**
 * @description: Displays employee profile, organizational records, hardware custody agreement, and assigned equipment with inline editing
 * @returns {JSX.Element} Employee profile page view
 */
export default function EmployeeProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const cardRef = useRef<EmployeeWorkDetailsCardHandle>(null);

  const user = useAuthStore((state) => state.user);
  const employees = useEmployeeStore((state) => state.employees);
  const assets = useAssetStore((state) => state.assets);

  const employeeRecord = useMemo(() => {
    if (!user) return null;
    const cleanEmail = user.email ? user.email.trim().toLowerCase() : '';
    const cleanEmpId = user.employeeId ? user.employeeId.trim().toLowerCase() : '';
    return (
      employees.find(
        (employee) =>
          (cleanEmail && employee.email.trim().toLowerCase() === cleanEmail) ||
          (cleanEmpId && employee.employeeId.trim().toLowerCase() === cleanEmpId) ||
          employee.id === user.id,
      ) ?? null
    );
  }, [user, employees]);

  const assignedAssets = useMemo(() => getAssetsForEmployee(user, assets), [user, assets]);
  const employee = employeeRecord ?? user;

  /**
   * @description: Export employee custody summary statement
   * @returns {void}
   */
  const handleExportProfile = () => {
    try {
      const doc = generateCustodyStatementPdf(employee, assignedAssets);
      const safeId = (
        employee?.employeeId ||
        user?.employeeId ||
        EMPLOYEE_PROFILE_PAGE_CONSTANTS.EXPORT.DEFAULT_EMPLOYEE_ID
      ).replace(/\s+/g, '_');
      doc.save(
        `${EMPLOYEE_PROFILE_PAGE_CONSTANTS.EXPORT.FILENAME_PREFIX}_${safeId}_${Date.now()}${EMPLOYEE_PROFILE_PAGE_CONSTANTS.EXPORT.FILE_EXTENSION}`,
      );
      toast.success(EMPLOYEE_PROFILE_PAGE_CONSTANTS.TOAST.EXPORTING);
    } catch {
      toast.error(EMPLOYEE_PROFILE_PAGE_CONSTANTS.TOAST.EXPORT_ERROR);
    }
  };

  /**
   * @description: Enter inline edit mode for profile details
   * @returns {void}
   */
  const handleStartEdit = () => {
    setIsEditing(true);
  };

  /**
   * @description: Cancel editing mode and revert profile card changes
   * @returns {void}
   */
  const handleCancelEdit = () => {
    cardRef.current?.cancel();
    setIsEditing(false);
  };

  /**
   * @description: Save edited employee profile information
   * @returns {void}
   */
  const handleSave = () => {
    const success = cardRef.current?.save();
    if (success) {
      setIsEditing(false);
    }
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-7 space-y-6 max-w-[1400px] w-full mx-auto animate-in fade-in duration-200 text-left">
      {/* 1. Page Header */}
      <PageHeader
        title={EMPLOYEE_PROFILE_PAGE_CONSTANTS.HEADER.TITLE}
        subtitle={EMPLOYEE_PROFILE_PAGE_CONSTANTS.HEADER.SUBTITLE}
        icon={User}
        className="pb-2 border-b border-slate-200/80 dark:border-slate-800/80"
        actionsClassName="flex items-center gap-2.5"
      >
        <Button
          type="button"
          variant="outline"
          onClick={handleExportProfile}
          className="text-xs sm:text-sm font-semibold h-9 sm:h-10 px-4 rounded-xl border-slate-200 dark:border-slate-800 shadow-2xs gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Download className="size-4" />
          <span>{EMPLOYEE_PROFILE_PAGE_CONSTANTS.HEADER.EXPORT_BUTTON}</span>
        </Button>

        {!isEditing ? (
          <Button
            type="button"
            variant="outline"
            onClick={handleStartEdit}
            className="text-xs sm:text-sm font-semibold h-9 sm:h-10 px-4 rounded-xl border-slate-200 dark:border-slate-800 shadow-2xs gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={EMPLOYEE_PROFILE_PAGE_CONSTANTS.HEADER.ARIA.EDIT}
            data-testid={EMPLOYEE_PROFILE_PAGE_CONSTANTS.TEST_IDS.EDIT_PROFILE_BTN}
          >
            <Pencil className="size-4" />
            <span>{EMPLOYEE_PROFILE_PAGE_CONSTANTS.HEADER.EDIT_BUTTON}</span>
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancelEdit}
              className="text-xs sm:text-sm font-semibold h-9 sm:h-10 px-3.5 rounded-xl border-slate-200 dark:border-slate-800 gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label={EMPLOYEE_PROFILE_PAGE_CONSTANTS.HEADER.ARIA.CANCEL}
              data-testid={EMPLOYEE_PROFILE_PAGE_CONSTANTS.TEST_IDS.HEADER_CANCEL_BTN}
            >
              <X className="size-4" />
              <span>{EMPLOYEE_PROFILE_PAGE_CONSTANTS.HEADER.CANCEL_BUTTON}</span>
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              className="text-xs sm:text-sm font-semibold h-9 sm:h-10 px-4 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xs gap-1.5 cursor-pointer transition-colors"
              aria-label={EMPLOYEE_PROFILE_PAGE_CONSTANTS.HEADER.ARIA.SAVE}
              data-testid={EMPLOYEE_PROFILE_PAGE_CONSTANTS.TEST_IDS.HEADER_SAVE_BTN}
            >
              <Save className="size-4" />
              <span>{EMPLOYEE_PROFILE_PAGE_CONSTANTS.HEADER.SAVE_BUTTON}</span>
            </Button>
          </div>
        )}
      </PageHeader>

      {/* 2. Profile Summary Card */}
      <EmployeeProfileSummaryCard />

      {/* 3. Two-Column Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side — Personal Information */}
        <div className="lg:col-span-7 space-y-6">
          <EmployeeWorkDetailsCard
            ref={cardRef}
            isEditing={isEditing}
            onStartEdit={handleStartEdit}
            onCancelEdit={handleCancelEdit}
            onSaveComplete={() => setIsEditing(false)}
          />
        </div>

        {/* Right Side — Assigned Assets */}
        <div className="lg:col-span-5 space-y-6">
          <EmployeeAssignedAssetsCard />
        </div>
      </div>
    </div>
  );
}
