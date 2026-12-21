import React, { useMemo, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import {
  UserCheck,
  Calendar,
  MapPin,
  Phone,
  Copy,
  Check,
  Pencil,
  X,
  Save,
  Lock,
  User,
  Briefcase,
  Mail,
  Building2,
  Hash,
  Clock,
  Activity,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { formatDate } from '@/utils/date';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  syncEmployeeProfileUpdate,
  type EmployeeProfileUpdateInput,
} from '@/utils/employeeProfile';
import { EMPLOYEE_WORK_DETAILS_CONSTANTS } from '@/components/employee/constants/EmployeeWorkDetailsCard.constants';

/**
 * Props for EmployeeWorkDetailsCard component
 * @property {string} [displayName] - Employee display name
 * @property {string} [employeeId] - Unique employee ID code
 * @property {string} [designation] - Professional job designation
 * @property {string} [department] - Department assignment
 * @property {string} [email] - Work email address
 * @property {string} [phone] - Contact phone number
 * @property {string} [location] - Base office location
 * @property {string} [employmentType] - Employment contract type
 * @property {string} [joiningDate] - Date employee joined organization
 * @property {string} [status] - Employment active status
 * @property {boolean} [isEditing] - Controlled edit mode state
 * @property {() => void} [onStartEdit] - Callback to enter edit mode
 * @property {() => void} [onCancelEdit] - Callback to discard edits
 * @property {() => void} [onSaveComplete] - Callback executed upon successful save
 * @property {(updatedData: EmployeeProfileUpdateInput) => void} [onSave] - Callback invoked with form payload
 */
export interface EmployeeWorkDetailsCardProps {
  displayName?: string;
  employeeId?: string;
  designation?: string;
  department?: string;
  email?: string;
  phone?: string;
  location?: string;
  employmentType?: string;
  joiningDate?: string;
  status?: string;
  isEditing?: boolean;
  onStartEdit?: () => void;
  onCancelEdit?: () => void;
  onSaveComplete?: () => void;
  onSave?: (updatedData: EmployeeProfileUpdateInput) => void;
}

export interface EmployeeWorkDetailsCardHandle {
  save: () => boolean;
  cancel: () => void;
  getFormData: () => EmployeeProfileUpdateInput;
}

/**
 * @description: Displays complete employment parameters and contact information with inline editing, Lucide icons, and copy utilities
 * @returns {JSX.Element} Work & employment details card
 */
export const EmployeeWorkDetailsCard = forwardRef<
  EmployeeWorkDetailsCardHandle,
  EmployeeWorkDetailsCardProps
>(
  (
    {
      displayName: propDisplayName,
      employeeId: propEmployeeId,
      designation: propDesignation,
      department: propDepartment,
      email: propEmail,
      phone: propPhone,
      location: propLocation,
      employmentType: propEmploymentType,
      joiningDate: propJoiningDate,
      status: propStatus,
      isEditing: propIsEditing,
      onStartEdit,
      onCancelEdit,
      onSaveComplete,
      onSave,
    },
    ref,
  ) => {
    const user = useAuthStore((state) => state.user);
    const employees = useEmployeeStore((state) => state.employees);

    const [internalIsEditing, setInternalIsEditing] = useState(false);
    const isEditing = propIsEditing ?? internalIsEditing;

    const [copiedField, setCopiedField] = useState<string | null>(null);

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

    const displayName =
      propDisplayName ??
      user?.name ??
      (employeeRecord
        ? `${employeeRecord.firstName} ${employeeRecord.lastName}`
        : EMPLOYEE_WORK_DETAILS_CONSTANTS.DEFAULTS.NAME);
    const employeeId =
      propEmployeeId ??
      user?.employeeId ??
      employeeRecord?.employeeId ??
      EMPLOYEE_WORK_DETAILS_CONSTANTS.DEFAULTS.EMPLOYEE_ID;
    const designation =
      propDesignation ??
      user?.position ??
      employeeRecord?.position ??
      EMPLOYEE_WORK_DETAILS_CONSTANTS.DEFAULTS.DESIGNATION;
    const department =
      propDepartment ??
      user?.department ??
      employeeRecord?.department ??
      EMPLOYEE_WORK_DETAILS_CONSTANTS.DEFAULTS.DEPARTMENT;
    const email =
      propEmail ??
      user?.email ??
      employeeRecord?.email ??
      EMPLOYEE_WORK_DETAILS_CONSTANTS.DEFAULTS.EMAIL;
    const phone =
      propPhone ??
      user?.phone ??
      employeeRecord?.phone ??
      EMPLOYEE_WORK_DETAILS_CONSTANTS.DEFAULTS.PHONE;
    const location =
      propLocation ??
      user?.location ??
      employeeRecord?.location ??
      EMPLOYEE_WORK_DETAILS_CONSTANTS.DEFAULTS.LOCATION;
    const status =
      propStatus ??
      user?.status ??
      employeeRecord?.status ??
      EMPLOYEE_WORK_DETAILS_CONSTANTS.DEFAULTS.STATUS;

    const defaultEmploymentType = employeeRecord?.type
      ? employeeRecord.type === EMPLOYEE_WORK_DETAILS_CONSTANTS.EMPLOYEE_TYPES.FULL_TIME
        ? EMPLOYEE_WORK_DETAILS_CONSTANTS.EMPLOYMENT_TYPES[0]
        : employeeRecord.type === EMPLOYEE_WORK_DETAILS_CONSTANTS.EMPLOYEE_TYPES.CONTRACTOR
          ? EMPLOYEE_WORK_DETAILS_CONSTANTS.EMPLOYMENT_TYPES[1]
          : EMPLOYEE_WORK_DETAILS_CONSTANTS.EMPLOYMENT_TYPES[2]
      : EMPLOYEE_WORK_DETAILS_CONSTANTS.DEFAULTS.EMPLOYMENT_TYPE;
    const employmentType = propEmploymentType ?? defaultEmploymentType;

    const defaultJoiningDate = formatDate(
      employeeRecord?.createdAt ?? EMPLOYEE_WORK_DETAILS_CONSTANTS.DEFAULTS.JOINING_DATE_ISO,
    );
    const joiningDate = propJoiningDate ?? defaultJoiningDate;

    // Form data state for inline editing
    const [formData, setFormData] = useState<EmployeeProfileUpdateInput>({
      displayName,
      employeeId,
      designation,
      department,
      email,
      phone,
      location,
      employmentType,
      status,
    });

    // Synchronize form state with latest props and store values whenever view mode is active
    useEffect(() => {
      if (!isEditing) {
        setFormData({
          displayName,
          employeeId,
          designation,
          department,
          email,
          phone,
          location,
          employmentType,
          status,
        });
      }
    }, [
      isEditing,
      displayName,
      employeeId,
      designation,
      department,
      email,
      phone,
      location,
      employmentType,
      status,
    ]);

    /**
     * @description: Update specific field value in editable form data
     * @param {keyof EmployeeProfileUpdateInput} field - Form field key to update
     * @param {string} value - New value for the field
     * @returns {void}
     */
    const handleFieldChange = (field: keyof EmployeeProfileUpdateInput, value: string) => {
      setFormData((previousFormData) => ({ ...previousFormData, [field]: value }));
    };

    /**
     * @description: Reset inline form data back to initial/prop values
     * @returns {void}
     */
    const resetForm = () => {
      setFormData({
        displayName,
        employeeId,
        designation,
        department,
        email,
        phone,
        location,
        employmentType,
        status,
      });
    };

    /**
     * @description: Transition card into inline editing mode
     * @returns {void}
     */
    const handleStartEdit = () => {
      if (onStartEdit) {
        onStartEdit();
      } else {
        setInternalIsEditing(true);
      }
    };

    /**
     * @description: Cancel editing mode and revert changes back to original state
     * @returns {void}
     */
    const handleCancel = () => {
      resetForm();
      if (onCancelEdit) {
        onCancelEdit();
      } else {
        setInternalIsEditing(false);
      }
    };

    /**
     * @description: Synchronize profile update payload across user store and employee directory
     * @returns {boolean} Whether the save operation succeeded
     */
    const executeSave = (): boolean => {
      const syncResult = syncEmployeeProfileUpdate(formData);

      if (!syncResult.success) {
        toast.error(
          syncResult.error || EMPLOYEE_WORK_DETAILS_CONSTANTS.TOASTS.UPDATE_ERROR_FALLBACK,
        );
        return false;
      }

      if (onSave) {
        onSave(formData);
      }

      toast.success(EMPLOYEE_WORK_DETAILS_CONSTANTS.TOASTS.UPDATE_SUCCESS);
      return true;
    };

    /**
     * @description: Handle profile save action and exit edit mode upon success
     * @returns {boolean} Whether save succeeded
     */
    const handleSave = (): boolean => {
      const success = executeSave();
      if (success) {
        if (onSaveComplete) {
          onSaveComplete();
        } else if (onCancelEdit) {
          onCancelEdit();
        } else {
          setInternalIsEditing(false);
        }
      }
      return success;
    };

    useImperativeHandle(ref, () => ({
      save: executeSave,
      cancel: resetForm,
      getFormData: () => formData,
    }));

    /**
     * @description: Copies specified text to clipboard with feedback
     * @param {string} text - Text to copy
     * @param {string} label - Field label to display in confirmation toast
     * @returns {Promise<void>}
     */
    const handleCopy = async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedField(label);
        toast.success(EMPLOYEE_WORK_DETAILS_CONSTANTS.TOASTS.COPY_SUCCESS(label));
        setTimeout(() => setCopiedField(null), 2000);
      } catch {
        toast.error(EMPLOYEE_WORK_DETAILS_CONSTANTS.TOASTS.COPY_ERROR(label));
      }
    };

    /**
     * @description: Helper click handler wrapping clipboard copy function
     * @param {string} text - Text to copy
     * @param {string} label - Field label
     * @returns {void}
     */
    const handleCopyClick = (text: string, label: string) => {
      void handleCopy(text, label);
    };

    /**
     * @description: Form submission handler executing profile save
     * @param {React.SyntheticEvent} event - Form submission event
     * @returns {void}
     */
    const handleFormSubmit = (event: React.SyntheticEvent) => {
      event.preventDefault();
      handleSave();
    };

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-6 text-left">
        {/* Card Header with Title and Edit Trigger Actions */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary">
              <UserCheck className="size-4 sm:size-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-foreground">
                {EMPLOYEE_WORK_DETAILS_CONSTANTS.SECTIONS.TITLE}
              </h2>
              <p className="text-xs text-muted-foreground">
                {EMPLOYEE_WORK_DETAILS_CONSTANTS.SECTIONS.SUBTITLE}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div>
            {!isEditing ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleStartEdit}
                className="text-xs font-semibold h-8 px-3 rounded-xl border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer shadow-2xs transition-colors"
                aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.EDIT_PROFILE}
                data-testid="card-edit-btn"
              >
                <Pencil className="size-3.5 text-primary" />
                <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.EDIT}</span>
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  className="h-8 px-3 rounded-xl text-xs font-semibold border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.CANCEL}
                  data-testid="card-cancel-btn"
                >
                  <X className="size-3 mr-1" />
                  {EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.CANCEL}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleSave}
                  className="h-8 px-3.5 rounded-xl text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer transition-colors shadow-2xs"
                  aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.SAVE_CHANGES}
                  data-testid="card-save-btn"
                >
                  <Save className="size-3 mr-1" />
                  {EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.SAVE}
                </Button>
              </div>
            )}
          </div>
        </div>

        <form id="employee-profile-form" onSubmit={handleFormSubmit} className="space-y-6">
          {/* Section 1: Personal Details */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pb-1 border-b border-slate-100 dark:border-slate-800/80">
              <User className="size-3.5 text-primary" />
              <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.SECTIONS.PERSONAL}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              {/* Full Legal Name */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <Label
                  htmlFor="edit-displayName"
                  className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium cursor-pointer"
                >
                  <User className="size-3.5 text-primary shrink-0" />
                  <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.FULL_NAME}</span>
                </Label>
                {!isEditing ? (
                  <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <User className="size-3.5 text-slate-400 shrink-0" />
                    <span>{displayName}</span>
                  </p>
                ) : (
                  <div className="relative flex items-center">
                    <User className="absolute left-2.5 size-3.5 text-slate-400 pointer-events-none" />
                    <Input
                      id="edit-displayName"
                      name="displayName"
                      aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.FULL_NAME}
                      type="text"
                      value={formData.displayName}
                      onChange={(event) => handleFieldChange('displayName', event.target.value)}
                      className="h-8 pl-8 text-xs sm:text-sm font-semibold rounded-lg border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      placeholder={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.FULL_NAME}
                      data-testid="input-displayName"
                    />
                  </div>
                )}
              </div>

              {/* Work Email */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="edit-email"
                    className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium cursor-pointer"
                  >
                    <Mail className="size-3.5 text-primary shrink-0" />
                    <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.WORK_EMAIL}</span>
                  </Label>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyClick(email, EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.WORK_EMAIL)
                      }
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                      title={EMPLOYEE_WORK_DETAILS_CONSTANTS.TOASTS.COPY_TITLE(
                        EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.WORK_EMAIL,
                      )}
                    >
                      {copiedField === EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.WORK_EMAIL ? (
                        <Check className="size-3 text-emerald-600" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                    </button>
                  )}
                </div>
                {!isEditing ? (
                  <p className="font-medium text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                    <Mail className="size-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{email}</span>
                  </p>
                ) : (
                  <div className="relative flex items-center">
                    <Mail className="absolute left-2.5 size-3.5 text-slate-400 pointer-events-none" />
                    <Input
                      id="edit-email"
                      name="email"
                      aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.WORK_EMAIL}
                      type="email"
                      value={formData.email}
                      onChange={(event) => handleFieldChange('email', event.target.value)}
                      className="h-8 pl-8 text-xs sm:text-sm font-medium rounded-lg border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      placeholder={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.WORK_EMAIL}
                      data-testid="input-email"
                    />
                  </div>
                )}
              </div>

              {/* Contact Phone */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="edit-phone"
                    className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium cursor-pointer"
                  >
                    <Phone className="size-3.5 text-primary shrink-0" />
                    <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.CONTACT_PHONE}</span>
                  </Label>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyClick(phone, EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.CONTACT_PHONE)
                      }
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                      title={EMPLOYEE_WORK_DETAILS_CONSTANTS.TOASTS.COPY_TITLE(
                        EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.CONTACT_PHONE,
                      )}
                    >
                      {copiedField === EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.CONTACT_PHONE ? (
                        <Check className="size-3 text-emerald-600" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                    </button>
                  )}
                </div>
                {!isEditing ? (
                  <p className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Phone className="size-3.5 text-slate-400 shrink-0" />
                    <span>{phone}</span>
                  </p>
                ) : (
                  <div className="relative flex items-center">
                    <Phone className="absolute left-2.5 size-3.5 text-slate-400 pointer-events-none" />
                    <Input
                      id="edit-phone"
                      name="phone"
                      aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.CONTACT_PHONE}
                      type="tel"
                      value={formData.phone}
                      onChange={(event) => handleFieldChange('phone', event.target.value)}
                      className="h-8 pl-8 text-xs sm:text-sm font-medium rounded-lg border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      placeholder={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.CONTACT_PHONE}
                      data-testid="input-phone"
                    />
                  </div>
                )}
              </div>

              {/* Primary Work Location */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <Label
                  htmlFor="edit-location"
                  className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium cursor-pointer"
                >
                  <MapPin className="size-3.5 text-primary shrink-0" />
                  <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.PRIMARY_LOCATION}</span>
                </Label>
                {!isEditing ? (
                  <p className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-slate-400 shrink-0" />
                    <span>{location}</span>
                  </p>
                ) : (
                  <div className="relative flex items-center">
                    <MapPin className="absolute left-2.5 size-3.5 text-slate-400 pointer-events-none" />
                    <Input
                      id="edit-location"
                      name="location"
                      aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.PRIMARY_LOCATION}
                      type="text"
                      value={formData.location}
                      onChange={(event) => handleFieldChange('location', event.target.value)}
                      className="h-8 pl-8 text-xs sm:text-sm font-medium rounded-lg border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      placeholder={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.PRIMARY_LOCATION}
                      data-testid="input-location"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Work Details */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pb-1 border-b border-slate-100 dark:border-slate-800/80">
              <Briefcase className="size-3.5 text-primary" />
              <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.SECTIONS.WORK}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              {/* Employee ID */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="edit-employeeId"
                    className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium cursor-pointer"
                  >
                    <Hash className="size-3.5 text-primary shrink-0" />
                    <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.EMPLOYEE_ID}</span>
                  </Label>
                  {!isEditing ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyClick(
                          employeeId,
                          EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.EMPLOYEE_ID,
                        )
                      }
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                      title={EMPLOYEE_WORK_DETAILS_CONSTANTS.TOASTS.COPY_TITLE(
                        EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.EMPLOYEE_ID,
                      )}
                    >
                      {copiedField === EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.EMPLOYEE_ID ? (
                        <Check className="size-3 text-emerald-600" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                    </button>
                  ) : (
                    <Badge
                      variant="secondary"
                      className="gap-1 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                    >
                      <Lock className="size-2.5" />
                      {EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.SYSTEM_LOCKED}
                    </Badge>
                  )}
                </div>
                {!isEditing ? (
                  <p className="font-mono font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Hash className="size-3.5 text-slate-400 shrink-0" />
                    <span>{employeeId}</span>
                  </p>
                ) : (
                  <div className="relative flex items-center">
                    <Hash className="absolute left-2.5 size-3.5 text-slate-400 pointer-events-none" />
                    <Input
                      id="edit-employeeId"
                      name="employeeId"
                      aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.EMPLOYEE_ID}
                      type="text"
                      value={formData.employeeId}
                      disabled
                      className="h-8 pl-8 font-mono text-xs sm:text-sm font-semibold rounded-lg border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 cursor-not-allowed select-none"
                      data-testid="input-employeeId"
                    />
                  </div>
                )}
              </div>

              {/* Role / Designation */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <Label
                  htmlFor="edit-designation"
                  className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium cursor-pointer"
                >
                  <Briefcase className="size-3.5 text-primary shrink-0" />
                  <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.ROLE_DESIGNATION}</span>
                </Label>
                {!isEditing ? (
                  <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Briefcase className="size-3.5 text-slate-400 shrink-0" />
                    <span>{designation}</span>
                  </p>
                ) : (
                  <div className="relative flex items-center">
                    <Briefcase className="absolute left-2.5 size-3.5 text-slate-400 pointer-events-none" />
                    <Input
                      id="edit-designation"
                      name="designation"
                      aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.ROLE_DESIGNATION}
                      type="text"
                      value={formData.designation}
                      onChange={(event) => handleFieldChange('designation', event.target.value)}
                      className="h-8 pl-8 text-xs sm:text-sm font-semibold rounded-lg border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      placeholder={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.ROLE_DESIGNATION}
                      data-testid="input-designation"
                    />
                  </div>
                )}
              </div>

              {/* Department */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <Label
                  htmlFor="edit-department"
                  className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium cursor-pointer"
                >
                  <Building2 className="size-3.5 text-primary shrink-0" />
                  <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.DEPARTMENT}</span>
                </Label>
                {!isEditing ? (
                  <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Building2 className="size-3.5 text-slate-400 shrink-0" />
                    <span>{department}</span>
                  </p>
                ) : (
                  <div className="relative flex items-center">
                    <Building2 className="absolute left-2.5 size-3.5 text-slate-400 pointer-events-none" />
                    <Input
                      id="edit-department"
                      name="department"
                      aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.DEPARTMENT}
                      type="text"
                      value={formData.department}
                      onChange={(event) => handleFieldChange('department', event.target.value)}
                      className="h-8 pl-8 text-xs sm:text-sm font-semibold rounded-lg border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      placeholder={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.DEPARTMENT}
                      data-testid="input-department"
                    />
                  </div>
                )}
              </div>

              {/* Employment Type */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <Label
                  htmlFor="edit-employmentType"
                  className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium cursor-pointer"
                >
                  <Clock className="size-3.5 text-primary shrink-0" />
                  <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.EMPLOYMENT_TYPE}</span>
                </Label>
                {!isEditing ? (
                  <p className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Clock className="size-3.5 text-slate-400 shrink-0" />
                    <span>{employmentType}</span>
                  </p>
                ) : (
                  <div className="relative flex items-center">
                    <Clock className="absolute left-2.5 size-3.5 text-slate-400 pointer-events-none" />
                    <select
                      id="edit-employmentType"
                      name="employmentType"
                      aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.EMPLOYMENT_TYPE}
                      value={formData.employmentType}
                      onChange={(event) => handleFieldChange('employmentType', event.target.value)}
                      className="h-8 w-full text-xs sm:text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white pl-8 pr-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                      data-testid="input-employmentType"
                    >
                      {EMPLOYEE_WORK_DETAILS_CONSTANTS.EMPLOYMENT_TYPES.map((typeOption) => (
                        <option key={typeOption} value={typeOption}>
                          {typeOption}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Joining / Hire Date */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="edit-joiningDate"
                    className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium cursor-pointer"
                  >
                    <Calendar className="size-3.5 text-primary shrink-0" />
                    <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.JOINING_DATE}</span>
                  </Label>
                  {isEditing && (
                    <Badge
                      variant="secondary"
                      className="gap-1 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                    >
                      <Lock className="size-2.5" />
                      {EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.SYSTEM_LOCKED}
                    </Badge>
                  )}
                </div>
                {!isEditing ? (
                  <p className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-slate-400 shrink-0" />
                    <span>{joiningDate}</span>
                  </p>
                ) : (
                  <div className="relative flex items-center">
                    <Calendar className="absolute left-2.5 size-3.5 text-slate-400 pointer-events-none" />
                    <Input
                      id="edit-joiningDate"
                      name="joiningDate"
                      aria-label={EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.JOINING_DATE}
                      type="text"
                      value={joiningDate}
                      disabled
                      className="h-8 pl-8 font-mono text-xs sm:text-sm font-medium rounded-lg border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 cursor-not-allowed select-none"
                      data-testid="input-joiningDate"
                    />
                  </div>
                )}
              </div>

              {/* Employment Status */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                    <Activity className="size-3.5 text-primary shrink-0" />
                    <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.ACCOUNT_STATUS}</span>
                  </Label>
                  {isEditing && (
                    <Badge
                      variant="secondary"
                      className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                    >
                      {EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.HR_MANAGED}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 pt-0.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 capitalize">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    {status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Inline Edit Bottom Save & Cancel Bar */}
          {isEditing && (
            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="h-9 px-4 rounded-xl text-xs font-semibold border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                data-testid="footer-cancel-btn"
              >
                {EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.CANCEL}
              </Button>
              <Button
                type="submit"
                className="h-9 px-4 rounded-xl text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer transition-colors shadow-2xs gap-1.5"
                data-testid="footer-save-btn"
              >
                <Save className="size-3.5" />
                <span>{EMPLOYEE_WORK_DETAILS_CONSTANTS.LABELS.SAVE_CHANGES}</span>
              </Button>
            </div>
          )}
        </form>
      </div>
    );
  },
);

EmployeeWorkDetailsCard.displayName = 'EmployeeWorkDetailsCard';
