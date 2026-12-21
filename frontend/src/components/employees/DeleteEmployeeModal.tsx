import React from 'react';
import { useTranslation } from 'react-i18next';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAssetStore } from '@/store/useAssetStore';
import { extractApiErrorMessage } from '@/services/apiClient';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
  DELETE_EMPLOYEE_MODAL_TITLES,
  DELETE_EMPLOYEE_MODAL_BUTTONS,
  DELETE_EMPLOYEE_MODAL_MESSAGES,
  DELETE_EMPLOYEE_MODAL_VARIANTS,
} from '@/components/employees/constants/DeleteEmployeeModal.constants';
import { useOptimisticAssets } from '@/context/OptimisticAssetContext';

/**
 * @description: Confirmation dialog modal for permanently deleting an employee and deallocating any assigned assets
 * @returns {JSX.Element | null} Delete employee modal dialog JSX
 */
export const DeleteEmployeeModal: React.FC = () => {
  const { t: translateEmployees } = useTranslation('employee');
  const isDeleteModalOpen = useEmployeeStore((state) => state.isDeleteModalOpen);
  const selectedEmployee = useEmployeeStore((state) => state.selectedEmployee);
  const closeModals = useEmployeeStore((state) => state.closeModals);
  const deleteEmployeeAsync = useEmployeeStore((state) => state.deleteEmployeeAsync);
  const assets = useAssetStore((state) => state.assets);
  const { optimisticDeallocate } = useOptimisticAssets();

  if (!selectedEmployee) return null;

  const fullName = `${selectedEmployee.firstName} ${selectedEmployee.lastName}`.trim();

  /**
   * @description: Deallocates any assets assigned to the employee and deactivates the employee via API
   * @returns {Promise<void>}
   */
  const handleDelete = async () => {
    try {
      // Deallocate any assets currently assigned to this employee
      const assigned = assets.filter(
        (asset) =>
          asset.assignedTo?.id === selectedEmployee.id ||
          asset.assignedTo?.employeeId === selectedEmployee.employeeId,
      );
      assigned.forEach((assignedAsset) => {
        void optimisticDeallocate(assignedAsset.id, selectedEmployee.id);
      });

      await deleteEmployeeAsync(selectedEmployee.id);
      toast.success(
        translateEmployees('toasts.deleted', {
          name: fullName,
          defaultValue: `${DELETE_EMPLOYEE_MODAL_MESSAGES.SUCCESS_PREFIX}${fullName}${DELETE_EMPLOYEE_MODAL_MESSAGES.SUCCESS_SUFFIX}`,
        }),
      );
      closeModals();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to deactivate employee.'));
    }
  };

  return (
    <ConfirmDialog
      isOpen={isDeleteModalOpen}
      onClose={closeModals}
      onConfirm={handleDelete}
      title={translateEmployees('deleteModal.title', {
        defaultValue: DELETE_EMPLOYEE_MODAL_TITLES.TITLE,
      })}
      description={translateEmployees('deleteModal.subtitle', {
        name: fullName,
        defaultValue: DELETE_EMPLOYEE_MODAL_TITLES.DESCRIPTION,
      })}
      cancelLabel={translateEmployees('deleteModal.cancelButton', {
        defaultValue: DELETE_EMPLOYEE_MODAL_BUTTONS.CANCEL,
      })}
      confirmLabel={translateEmployees('deleteModal.confirmButton', {
        defaultValue: DELETE_EMPLOYEE_MODAL_BUTTONS.DELETE,
      })}
      confirmVariant={DELETE_EMPLOYEE_MODAL_VARIANTS.DESTRUCTIVE}
    >
      <div className="py-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
        {translateEmployees('deleteModal.confirmationQuestion', {
          defaultValue: DELETE_EMPLOYEE_MODAL_TITLES.CONFIRMATION_QUESTION,
        })}
        <span className="font-semibold text-slate-900 dark:text-white">
          {fullName} ({selectedEmployee.employeeId})
        </span>
        ?
      </div>
    </ConfirmDialog>
  );
};

export default DeleteEmployeeModal;
