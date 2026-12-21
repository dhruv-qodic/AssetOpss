import React from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal, Eye, Edit2, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Employee } from '@/types/employee';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { usePermission } from '@/hooks/usePermission';
import { useDropdownPosition } from '@/hooks/useDropdownPosition';
import { cn } from '@/lib/utils';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';
import {
  EMPLOYEE_ROW_ACTIONS_LABELS,
  EMPLOYEE_ROW_ACTIONS_PERMISSIONS,
  EMPLOYEE_ROW_ACTIONS_ROUTES,
  EMPLOYEE_ROW_ACTIONS_KEYS,
  EMPLOYEE_ROW_ACTIONS_CONFIG,
  EMPLOYEE_ROW_ACTIONS_TRANSLATIONS,
} from '@/components/employees/constants/EmployeeRowActions.constants';

/**
 * Props for EmployeeRowActions component
 * @property {Employee} employee - Employee record for which actions menu is rendered
 * @property {(employee: Employee) => void} [onViewDetails] - Optional callback triggered when viewing details
 */
export interface EmployeeRowActionsProps {
  employee: Employee;
  onViewDetails?: (employee: Employee) => void;
}

/**
 * @description: Action dropdown menu for employee rows permitting viewing, editing, or deleting an employee.
 * @param {EmployeeRowActionsProps} props - Target employee record properties.
 * @returns {JSX.Element} Employee row actions dropdown menu JSX.
 */
export const EmployeeRowActions: React.FC<EmployeeRowActionsProps> = ({
  employee,
  onViewDetails,
}) => {
  const { t: translateEmployees } = useTranslation(EMPLOYEE_ROW_ACTIONS_TRANSLATIONS.NAMESPACE);
  const navigate = useSafeNavigate();
  const {
    ref: dropdownRef,
    menuRef,
    isOpen,
    positionStyle,
    toggleDropdown,
    closeDropdown,
    handleMenuKeyDown,
  } = useDropdownPosition({
    dropdownHeight: EMPLOYEE_ROW_ACTIONS_CONFIG.DROPDOWN_HEIGHT,
    portal: true,
  });

  const openEditModal = useEmployeeStore((state) => state.openEditModal);
  const openDeleteModal = useEmployeeStore((state) => state.openDeleteModal);
  const { hasPermission } = usePermission();

  const canManage = hasPermission(EMPLOYEE_ROW_ACTIONS_PERMISSIONS.MANAGE_EMPLOYEES);
  const menuId = `${EMPLOYEE_ROW_ACTIONS_CONFIG.MENU_ID_PREFIX}${employee.id}`;

  /**
   * @description: Navigate to employee profile or trigger detail callback
   * @returns {void}
   */
  const handleViewDetails = () => {
    closeDropdown();
    if (onViewDetails) {
      onViewDetails(employee);
    } else {
      void navigate(
        `${EMPLOYEE_ROW_ACTIONS_ROUTES.EMPLOYEE_DETAILS}/${employee.employeeId || employee.id}`,
      );
    }
  };

  /**
   * @description: Closes menu and triggers employee edit modal
   * @returns {void}
   */
  const handleEditEmployee = () => {
    closeDropdown();
    openEditModal(employee);
  };

  /**
   * @description: Closes menu and triggers employee delete confirmation modal
   * @returns {void}
   */
  const handleDeleteEmployee = () => {
    closeDropdown();
    openDeleteModal(employee);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={EMPLOYEE_ROW_ACTIONS_LABELS.ACTIONS_ARIA}
        onKeyDown={(event) => {
          if (
            event.key === EMPLOYEE_ROW_ACTIONS_KEYS.ARROW_DOWN ||
            event.key === EMPLOYEE_ROW_ACTIONS_KEYS.ENTER ||
            event.key === EMPLOYEE_ROW_ACTIONS_KEYS.SPACE
          ) {
            toggleDropdown(event);
          }
        }}
        className={cn(
          'flex size-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
          isOpen && 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
        )}
        title={EMPLOYEE_ROW_ACTIONS_LABELS.ACTIONS_TITLE}
      >
        <MoreHorizontal className="size-4.5" />
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={EMPLOYEE_ROW_ACTIONS_LABELS.ACTIONS_ARIA}
            onKeyDown={handleMenuKeyDown}
            style={positionStyle}
            className="fixed w-44 max-h-[calc(100vh-24px)] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-150"
          >
            {/* View Details */}
            <button
              type="button"
              onClick={handleViewDetails}
              className="w-full px-3 py-2 text-xs flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
            >
              <Eye className="size-3.5 text-slate-400" />
              <span>
                {translateEmployees(EMPLOYEE_ROW_ACTIONS_TRANSLATIONS.KEYS.ACTION_VIEW_DETAILS, {
                  defaultValue: EMPLOYEE_ROW_ACTIONS_LABELS.VIEW_DETAILS,
                })}
              </span>
            </button>

            {/* Edit Employee */}
            {canManage && (
              <button
                type="button"
                onClick={handleEditEmployee}
                className="w-full px-3 py-2 text-xs flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
              >
                <Edit2 className="size-3.5 text-blue-500" />
                <span>
                  {translateEmployees(EMPLOYEE_ROW_ACTIONS_TRANSLATIONS.KEYS.ACTION_EDIT, {
                    defaultValue: EMPLOYEE_ROW_ACTIONS_LABELS.EDIT_EMPLOYEE,
                  })}
                </span>
              </button>
            )}

            {/* Delete Employee */}
            {canManage && (
              <>
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                <button
                  type="button"
                  onClick={handleDeleteEmployee}
                  className="w-full px-3 py-2 text-xs flex items-center gap-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer text-left"
                >
                  <Trash2 className="size-3.5" />
                  <span>
                    {translateEmployees(EMPLOYEE_ROW_ACTIONS_TRANSLATIONS.KEYS.ACTION_DELETE, {
                      defaultValue: EMPLOYEE_ROW_ACTIONS_LABELS.DELETE_EMPLOYEE,
                    })}
                  </span>
                </button>
              </>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
};

export default EmployeeRowActions;
