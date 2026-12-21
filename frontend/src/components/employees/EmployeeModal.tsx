import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FormField, FormSelectField } from '@/components/common/FormField';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useDepartmentStore } from '@/store/useDepartmentStore';
import { useLocationStore } from '@/store/useLocationStore';
import { EMPLOYEE_STATUS_OPTIONS, EMPLOYEE_TYPE_OPTIONS } from '@/constant/employee.constants';
import {
  ADD_EMPLOYEE_MODAL_TITLES,
  ADD_EMPLOYEE_MODAL_LABELS,
  ADD_EMPLOYEE_MODAL_PLACEHOLDERS,
  ADD_EMPLOYEE_MODAL_BUTTONS,
  ADD_EMPLOYEE_MODAL_MESSAGES,
  ADD_EMPLOYEE_MODAL_DEFAULTS,
  EDIT_EMPLOYEE_MODAL_TITLES,
  EDIT_EMPLOYEE_MODAL_BUTTONS,
  EDIT_EMPLOYEE_MODAL_MESSAGES,
  EMPLOYEE_MODAL_TYPES,
  generateNextEmployeeId,
} from '@/components/employees/constants/EmployeeModal.constants';
import { employeeSchema, type EmployeeFormData } from '@/schemas/employee.schema';
import { extractApiErrorMessage } from '@/services/apiClient';
import { toast } from 'sonner';
import {
  UserPlus,
  UserCog,
  Hash,
  User,
  Mail,
  Phone,
  Building2,
  Activity,
  Briefcase,
  MapPin,
} from 'lucide-react';

/**
 * @description: Unified modal dialog form for creating a new employee record or editing an existing one.
 * @returns {JSX.Element} Add or edit employee modal component
 */
export const EmployeeModal: React.FC = () => {
  const { t: translateEmployees } = useTranslation('employee');
  const { t: translateAssets } = useTranslation('asset');
  const isAddModalOpen = useEmployeeStore((state) => state.isAddModalOpen);
  const isEditModalOpen = useEmployeeStore((state) => state.isEditModalOpen);
  const selectedEmployee = useEmployeeStore((state) => state.selectedEmployee);
  const closeModals = useEmployeeStore((state) => state.closeModals);
  const createEmployee = useEmployeeStore((state) => state.createEmployee);
  const updateEmployeeAsync = useEmployeeStore((state) => state.updateEmployeeAsync);
  const employees = useEmployeeStore((state) => state.employees);

  const isOpen = isAddModalOpen || isEditModalOpen;
  const isEditMode = Boolean(isEditModalOpen && selectedEmployee);

  const defaultEmployeeId = generateNextEmployeeId(
    employees.length,
    employees.map((emp) => emp.employeeId),
  );

  const {
    handleSubmit,
    reset,
    control,
    formState: { isSubmitting },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      employeeId: defaultEmployeeId,
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      department: ADD_EMPLOYEE_MODAL_DEFAULTS.DEPARTMENT,
      position: ADD_EMPLOYEE_MODAL_DEFAULTS.POSITION,
      status: ADD_EMPLOYEE_MODAL_DEFAULTS.STATUS,
      type: ADD_EMPLOYEE_MODAL_DEFAULTS.TYPE,
      location: ADD_EMPLOYEE_MODAL_DEFAULTS.LOCATION,
    },
  });

  useEffect(() => {
    if (isEditModalOpen && selectedEmployee) {
      reset({
        employeeId: selectedEmployee.employeeId,
        firstName: selectedEmployee.firstName,
        lastName: selectedEmployee.lastName,
        email: selectedEmployee.email,
        phone: selectedEmployee.phone || '',
        department: selectedEmployee.department,
        position: selectedEmployee.position,
        status: selectedEmployee.status,
        type: selectedEmployee.type,
        location: selectedEmployee.location,
      });
    } else if (isAddModalOpen) {
      reset({
        employeeId: defaultEmployeeId,
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        department: ADD_EMPLOYEE_MODAL_DEFAULTS.DEPARTMENT,
        position: ADD_EMPLOYEE_MODAL_DEFAULTS.POSITION,
        status: ADD_EMPLOYEE_MODAL_DEFAULTS.STATUS,
        type: ADD_EMPLOYEE_MODAL_DEFAULTS.TYPE,
        location: ADD_EMPLOYEE_MODAL_DEFAULTS.LOCATION,
      });
    }
  }, [isEditModalOpen, isAddModalOpen, selectedEmployee, defaultEmployeeId, reset]);

  /**
   * @description: Submit employee form data to create a new record or update an existing employee
   * @param {EmployeeFormData} data - Form data with personal and employment details
   * @returns {Promise<void>}
   */
  const onSubmit = async (data: EmployeeFormData) => {
    try {
      if (isEditModalOpen && selectedEmployee) {
        await updateEmployeeAsync(selectedEmployee.id, data);
        toast.success(
          translateEmployees('toasts.updated', {
            name: `${data.firstName} ${data.lastName}`,
            defaultValue: `${EDIT_EMPLOYEE_MODAL_MESSAGES.SUCCESS_PREFIX}${data.firstName} ${data.lastName}${EDIT_EMPLOYEE_MODAL_MESSAGES.SUCCESS_SUFFIX}`,
          }),
        );
      } else {
        await createEmployee(data);
        toast.success(
          translateEmployees('toasts.created', {
            name: `${data.firstName} ${data.lastName}`,
            defaultValue: `${ADD_EMPLOYEE_MODAL_MESSAGES.SUCCESS_PREFIX}${data.firstName} ${data.lastName}${ADD_EMPLOYEE_MODAL_MESSAGES.SUCCESS_SUFFIX}`,
          }),
        );
      }
      reset();
      closeModals();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to save employee record.'));
    }
  };

  /**
   * @description: Reset form state and dismiss modal dialog
   * @returns {void}
   */
  const handleClose = () => {
    reset();
    closeModals();
  };

  const modalTitle = isEditMode
    ? translateEmployees('modal.editTitle', { defaultValue: EDIT_EMPLOYEE_MODAL_TITLES.TITLE })
    : translateEmployees('modal.createTitle', { defaultValue: ADD_EMPLOYEE_MODAL_TITLES.TITLE });
  const modalDescription =
    isEditModalOpen && selectedEmployee
      ? translateEmployees('modal.editSubtitleWithName', {
          name: `${selectedEmployee.firstName} ${selectedEmployee.lastName}`,
          defaultValue: `${EDIT_EMPLOYEE_MODAL_TITLES.DESCRIPTION_PREFIX}${selectedEmployee.firstName} ${selectedEmployee.lastName}${EDIT_EMPLOYEE_MODAL_TITLES.DESCRIPTION_SUFFIX}`,
        })
      : translateEmployees('modal.createSubtitle', {
          defaultValue: ADD_EMPLOYEE_MODAL_TITLES.DESCRIPTION,
        });
  const submitButtonText = isEditMode
    ? translateEmployees('modal.submitEditButton', {
        defaultValue: EDIT_EMPLOYEE_MODAL_BUTTONS.SAVE_CHANGES,
      })
    : translateEmployees('modal.submitAddButton', {
        defaultValue: ADD_EMPLOYEE_MODAL_BUTTONS.ADD_EMPLOYEE,
      });

  const typeSelectOptions = EMPLOYEE_TYPE_OPTIONS.map((typeOption) => ({
    label: translateEmployees(
      `types.${typeOption.value === EMPLOYEE_MODAL_TYPES.FULL_TIME ? EMPLOYEE_MODAL_TYPES.FULL_TIME_KEY : typeOption.value}`,
      {
        defaultValue: typeOption.label,
      },
    ),
    value: typeOption.value,
  }));

  const storeDepartments = useDepartmentStore((state) => state.departments);

  const departmentSelectOptions = React.useMemo(() => {
    const options = storeDepartments.map((department) => ({
      label: translateEmployees(`departments.${department.name}`, {
        defaultValue: department.name,
      }),
      value: department.name,
    }));

    if (
      isEditMode &&
      selectedEmployee?.department &&
      !options.some((option) => option.value === selectedEmployee.department)
    ) {
      options.push({
        label: selectedEmployee.department,
        value: selectedEmployee.department,
      });
    }

    return options;
  }, [storeDepartments, isEditMode, selectedEmployee, translateEmployees]);

  const statusSelectOptions = EMPLOYEE_STATUS_OPTIONS.map((statusOption) => ({
    label: translateEmployees(`statuses.${statusOption.value}`, {
      defaultValue: statusOption.label,
    }),
    value: statusOption.value,
  }));

  const storeLocations = useLocationStore((state) => state.locations);

  const locationSelectOptions = React.useMemo(() => {
    const options = storeLocations.map((location) => ({
      label: translateAssets(`locations.${location.name}`, { defaultValue: location.name }),
      value: location.name,
    }));

    if (
      isEditMode &&
      selectedEmployee?.location &&
      !options.some((option) => option.value === selectedEmployee.location)
    ) {
      options.push({
        label: selectedEmployee.location,
        value: selectedEmployee.location,
      });
    }

    return options;
  }, [storeLocations, isEditMode, selectedEmployee, translateAssets]);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent onClose={handleClose} className="max-w-xl max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-primary border border-indigo-100 dark:border-indigo-900/50 shadow-2xs">
              {isEditMode ? <UserCog className="size-5" /> : <UserPlus className="size-5" />}
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white">
                {modalTitle}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {modalDescription}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={(event) => {
            void handleSubmit(onSubmit)(event);
          }}
          className="space-y-4 pt-1"
        >
          {/* Employee ID */}
          <FormField
            id="employee-id-input"
            name="employeeId"
            control={control}
            label={translateEmployees('modal.employeeIdLabel', {
              defaultValue: ADD_EMPLOYEE_MODAL_LABELS.EMPLOYEE_ID,
            })}
            labelIcon={<Hash className="size-3.5 text-slate-400" />}
            placeholder={translateEmployees('modal.employeeIdPlaceholder', {
              defaultValue: ADD_EMPLOYEE_MODAL_PLACEHOLDERS.EMPLOYEE_ID,
            })}
            required
          />

          {/* First & Last Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            <FormField
              id="employee-first-name"
              name="firstName"
              control={control}
              label={translateEmployees('modal.firstNameLabel', {
                defaultValue: ADD_EMPLOYEE_MODAL_LABELS.FIRST_NAME,
              })}
              labelIcon={<User className="size-3.5 text-slate-400" />}
              placeholder={translateEmployees('modal.firstNamePlaceholder', {
                defaultValue: ADD_EMPLOYEE_MODAL_PLACEHOLDERS.FIRST_NAME,
              })}
              required
            />

            <FormField
              id="employee-last-name"
              name="lastName"
              control={control}
              label={translateEmployees('modal.lastNameLabel', {
                defaultValue: ADD_EMPLOYEE_MODAL_LABELS.LAST_NAME,
              })}
              labelIcon={<User className="size-3.5 text-slate-400" />}
              placeholder={translateEmployees('modal.lastNamePlaceholder', {
                defaultValue: ADD_EMPLOYEE_MODAL_PLACEHOLDERS.LAST_NAME,
              })}
              required
            />
          </div>

          {/* Email Address */}
          <FormField
            id="employee-email"
            name="email"
            type="email"
            control={control}
            label={translateEmployees('modal.emailLabel', {
              defaultValue: ADD_EMPLOYEE_MODAL_LABELS.EMAIL_ADDRESS,
            })}
            labelIcon={<Mail className="size-3.5 text-slate-400" />}
            placeholder={translateEmployees('modal.emailPlaceholder', {
              defaultValue: ADD_EMPLOYEE_MODAL_PLACEHOLDERS.EMAIL,
            })}
            required
          />

          {/* Phone Number & Employment Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            <FormField
              id="employee-phone"
              name="phone"
              control={control}
              label={translateEmployees('modal.phoneLabel', {
                defaultValue: ADD_EMPLOYEE_MODAL_LABELS.PHONE_NUMBER,
              })}
              labelIcon={<Phone className="size-3.5 text-slate-400" />}
              placeholder={translateEmployees('modal.phonePlaceholder', {
                defaultValue: ADD_EMPLOYEE_MODAL_PLACEHOLDERS.PHONE,
              })}
            />

            <FormSelectField
              id="employee-type-select"
              name="type"
              control={control}
              label={translateEmployees('modal.typeLabel', {
                defaultValue: ADD_EMPLOYEE_MODAL_LABELS.EMPLOYMENT_TYPE,
              })}
              labelIcon={<Briefcase className="size-3.5 text-slate-400" />}
              options={typeSelectOptions}
              placeholder={translateEmployees('modal.typePlaceholder', {
                defaultValue: ADD_EMPLOYEE_MODAL_PLACEHOLDERS.SELECT_TYPE,
              })}
              required
            />
          </div>

          {/* Department & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            <FormSelectField
              id="employee-dept-select"
              name="department"
              control={control}
              label={translateEmployees('modal.departmentLabel', {
                defaultValue: ADD_EMPLOYEE_MODAL_LABELS.DEPARTMENT,
              })}
              labelIcon={<Building2 className="size-3.5 text-slate-400" />}
              options={departmentSelectOptions}
              placeholder={translateEmployees('modal.departmentPlaceholder', {
                defaultValue: ADD_EMPLOYEE_MODAL_PLACEHOLDERS.SELECT_DEPARTMENT,
              })}
              required
            />

            <FormSelectField
              id="employee-status-select"
              name="status"
              control={control}
              label={translateEmployees('modal.statusLabel', {
                defaultValue: ADD_EMPLOYEE_MODAL_LABELS.STATUS,
              })}
              labelIcon={<Activity className="size-3.5 text-slate-400" />}
              options={statusSelectOptions}
              placeholder={translateEmployees('modal.statusPlaceholder', {
                defaultValue: ADD_EMPLOYEE_MODAL_PLACEHOLDERS.SELECT_STATUS,
              })}
              required
            />
          </div>

          {/* Position & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            <FormField
              id="employee-position-input"
              name="position"
              control={control}
              label={translateEmployees('modal.positionLabel', {
                defaultValue: ADD_EMPLOYEE_MODAL_LABELS.POSITION,
              })}
              labelIcon={<UserCog className="size-3.5 text-slate-400" />}
              placeholder={translateEmployees('modal.positionPlaceholder', {
                defaultValue: ADD_EMPLOYEE_MODAL_PLACEHOLDERS.POSITION,
              })}
              required
            />

            <FormSelectField
              id="employee-location-select"
              name="location"
              control={control}
              label={translateEmployees('modal.locationLabel', {
                defaultValue: ADD_EMPLOYEE_MODAL_LABELS.LOCATION,
              })}
              labelIcon={<MapPin className="size-3.5 text-slate-400" />}
              options={locationSelectOptions}
              placeholder={translateEmployees('modal.locationPlaceholder', {
                defaultValue: ADD_EMPLOYEE_MODAL_PLACEHOLDERS.SELECT_LOCATION,
              })}
              required
            />
          </div>

          <DialogFooter className="pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="h-9 text-xs rounded-md"
            >
              {translateEmployees('modal.cancelButton', {
                defaultValue: ADD_EMPLOYEE_MODAL_BUTTONS.CANCEL,
              })}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-9 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-medium px-5 rounded-md shadow-xs cursor-pointer"
            >
              {submitButtonText}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EmployeeModal;
