import React, { useState, useEffect, useId } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Pencil, AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrganizationListItem } from '@/types/organization';
import {
  ORGANIZATION_ITEM_MODAL_CONSTANTS,
  type OrganizationItemModalMode,
  type OrganizationItemSectionKey,
} from '@/components/settings/organization/constants/OrganizationItemModal.constants';

/**
 * Properties for OrganizationItemModal component
 * @typedef {Object} OrganizationItemModalProps
 * @property {boolean} isOpen - Visibility state of dialog
 * @property {() => void} onClose - Callback triggered when modal is closed
 * @property {(name: string) => void} onSave - Callback triggered when item name is confirmed and saved
 * @property {OrganizationItemModalMode} mode - Action mode: creating new item ('add') or modifying existing ('edit')
 * @property {string} sectionTitle - Singular title of entity taxonomy (e.g., 'Category', 'Department', 'Location')
 * @property {OrganizationItemSectionKey} [sectionKey] - Canonical taxonomy key used for purpose descriptions
 * @property {OrganizationListItem | null} initialItem - Initial item data when editing
 * @property {OrganizationListItem[]} existingItems - Collection of existing taxonomy items used for duplicate prevention
 */
export interface OrganizationItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  mode: OrganizationItemModalMode;
  sectionTitle: string;
  sectionKey?: OrganizationItemSectionKey;
  initialItem?: OrganizationListItem | null;
  existingItems?: OrganizationListItem[];
}

/**
 * @description: Creation and modification modal dialog for organization taxonomy items (categories, locations, departments)
 * @param {OrganizationItemModalProps} props - Component properties for item modal
 * @returns {JSX.Element} Organization taxonomy item modal dialog
 */
export const OrganizationItemModal: React.FC<OrganizationItemModalProps> = ({
  isOpen,
  onClose,
  onSave,
  mode,
  sectionTitle,
  sectionKey,
  initialItem,
  existingItems = [],
}) => {
  const { t: translateSettings } = useTranslation(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N_NAMESPACE);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const errorId = useId();

  useEffect(() => {
    if (isOpen) {
      setName(initialItem?.name || '');
      setError(null);
      setTouched(false);
    }
  }, [isOpen, initialItem]);

  /**
   * @description: Validate category or item name input against required, length, and uniqueness constraints
   * @param {string} value - Candidate item name
   * @returns {string | null} Error string or null if input is valid
   */
  const validate = (value: string): string | null => {
    const trimmed = value.trim();

    if (!trimmed) {
      return translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.ERRORS.REQUIRED, {
        section: sectionTitle,
        defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.VALIDATION.ERRORS.REQUIRED(sectionTitle),
      });
    }

    if (trimmed.length < ORGANIZATION_ITEM_MODAL_CONSTANTS.VALIDATION.MIN_LENGTH) {
      return translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.ERRORS.MIN_LENGTH, {
        section: sectionTitle,
        min: ORGANIZATION_ITEM_MODAL_CONSTANTS.VALIDATION.MIN_LENGTH,
        defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.VALIDATION.ERRORS.MIN_LENGTH(
          sectionTitle,
          ORGANIZATION_ITEM_MODAL_CONSTANTS.VALIDATION.MIN_LENGTH,
        ),
      });
    }

    if (trimmed.length > ORGANIZATION_ITEM_MODAL_CONSTANTS.VALIDATION.MAX_LENGTH) {
      return translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.ERRORS.MAX_LENGTH, {
        section: sectionTitle,
        max: ORGANIZATION_ITEM_MODAL_CONSTANTS.VALIDATION.MAX_LENGTH,
        defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.VALIDATION.ERRORS.MAX_LENGTH(
          sectionTitle,
          ORGANIZATION_ITEM_MODAL_CONSTANTS.VALIDATION.MAX_LENGTH,
        ),
      });
    }

    // Uniqueness / duplicate check (case-insensitive)
    const isDuplicate = existingItems.some((item) => {
      if (
        mode === ORGANIZATION_ITEM_MODAL_CONSTANTS.MODES.EDIT &&
        initialItem &&
        item.id === initialItem.id
      ) {
        return false;
      }
      return item.name.toLowerCase() === trimmed.toLowerCase();
    });

    if (isDuplicate) {
      return translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.ERRORS.DUPLICATE, {
        section: sectionTitle.toLowerCase(),
        defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.VALIDATION.ERRORS.DUPLICATE(sectionTitle),
      });
    }

    return null;
  };

  /**
   * @description: Input change handler with live validation when field has been touched
   * @param {React.ChangeEvent<HTMLInputElement>} event - Input change event
   * @returns {void}
   */
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    setName(inputValue);
    if (touched) {
      setError(validate(inputValue));
    }
  };

  /**
   * @description: Mark field as touched and trigger validation on blur
   * @returns {void}
   */
  const handleInputBlur = () => {
    setTouched(true);
    setError(validate(name));
  };

  /**
   * @description: Validate and save taxonomy item
   * @param {React.SyntheticEvent} event - Form submission event
   * @returns {void}
   */
  const handleSubmit = (event: React.SyntheticEvent) => {
    event.preventDefault();
    setTouched(true);
    const validationError = validate(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    onSave(name.trim());
    onClose();
  };

  /**
   * @description: Retrieve contextual explanatory description tailored to taxonomy section
   * @returns {string} Purpose guidance description
   */
  const getPurposeDescription = () => {
    const normalizedSection = sectionKey ?? sectionTitle.toLowerCase();
    const isCategory = normalizedSection === ORGANIZATION_ITEM_MODAL_CONSTANTS.SECTIONS.CATEGORY;
    const isDepartment =
      normalizedSection === ORGANIZATION_ITEM_MODAL_CONSTANTS.SECTIONS.DEPARTMENT;
    const isLocation = normalizedSection === ORGANIZATION_ITEM_MODAL_CONSTANTS.SECTIONS.LOCATION;
    const isAdd = mode === ORGANIZATION_ITEM_MODAL_CONSTANTS.MODES.ADD;

    if (isCategory) {
      return isAdd
        ? translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.PURPOSE.CATEGORY_ADD, {
            defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.PURPOSE.CATEGORY_ADD,
          })
        : translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.PURPOSE.CATEGORY_EDIT, {
            defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.PURPOSE.CATEGORY_EDIT,
          });
    }

    if (isDepartment) {
      return isAdd
        ? translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.PURPOSE.DEPARTMENT_ADD, {
            defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.PURPOSE.DEPARTMENT_ADD,
          })
        : translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.PURPOSE.DEPARTMENT_EDIT, {
            defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.PURPOSE.DEPARTMENT_EDIT,
          });
    }

    if (isLocation) {
      return isAdd
        ? translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.PURPOSE.LOCATION_ADD, {
            defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.PURPOSE.LOCATION_ADD,
          })
        : translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.PURPOSE.LOCATION_EDIT, {
            defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.PURPOSE.LOCATION_EDIT,
          });
    }

    return isAdd
      ? translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.PURPOSE.DEFAULT_ADD, {
          section: sectionTitle.toLowerCase(),
          defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.PURPOSE.DEFAULT_ADD(sectionTitle),
        })
      : translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.PURPOSE.DEFAULT_EDIT, {
          section: sectionTitle.toLowerCase(),
          defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.PURPOSE.DEFAULT_EDIT(sectionTitle),
        });
  };

  const hasError = Boolean(error);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        data-testid={ORGANIZATION_ITEM_MODAL_CONSTANTS.TEST_IDS.MODAL}
        onClose={onClose}
        className="max-w-md p-0 overflow-hidden rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl text-left"
      >
        <div className="h-1.5 w-full bg-primary" />
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="size-10 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary flex items-center justify-center shrink-0">
              {mode === ORGANIZATION_ITEM_MODAL_CONSTANTS.MODES.ADD ? (
                <Plus className="size-5" />
              ) : (
                <Pencil className="size-4.5" />
              )}
            </div>
            <div>
              <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                {mode === ORGANIZATION_ITEM_MODAL_CONSTANTS.MODES.ADD
                  ? translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.TITLE_ADD, {
                      section: sectionTitle,
                      defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.LABELS.TITLE(
                        mode,
                        sectionTitle,
                      ),
                    })
                  : translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.TITLE_EDIT, {
                      section: sectionTitle,
                      defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.LABELS.TITLE(
                        mode,
                        sectionTitle,
                      ),
                    })}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                {mode === ORGANIZATION_ITEM_MODAL_CONSTANTS.MODES.ADD
                  ? translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.DESC_ADD, {
                      section: sectionTitle.toLowerCase(),
                      defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.LABELS.DESCRIPTION(
                        mode,
                        sectionTitle,
                      ),
                    })
                  : translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.DESC_EDIT, {
                      section: sectionTitle.toLowerCase(),
                      defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.LABELS.DESCRIPTION(
                        mode,
                        sectionTitle,
                      ),
                    })}
              </DialogDescription>
            </div>
          </div>

          {/* Brief description callout inside the dialog box explaining its purpose */}
          <div
            data-testid={ORGANIZATION_ITEM_MODAL_CONSTANTS.TEST_IDS.PURPOSE}
            className="flex items-start gap-2.5 p-3 rounded-xl bg-primary/5 dark:bg-primary/10 border border-primary/20 text-slate-700 dark:text-slate-300 text-xs leading-relaxed"
          >
            <Info className="size-4 shrink-0 text-primary mt-0.5" />
            <p>{getPurposeDescription()}</p>
          </div>

          <div className="space-y-1.5 pt-1">
            <label
              htmlFor={ORGANIZATION_ITEM_MODAL_CONSTANTS.TEST_IDS.INPUT_ID}
              className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between"
            >
              <span>
                {translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.NAME, {
                  defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.LABELS.NAME,
                })}{' '}
                <span className="text-rose-500">
                  {ORGANIZATION_ITEM_MODAL_CONSTANTS.LABELS.REQUIRED_ASTERISK}
                </span>
              </span>
              <span className="text-[11px] font-normal text-slate-400">
                {ORGANIZATION_ITEM_MODAL_CONSTANTS.LABELS.CHARACTER_COUNT(
                  name.trim().length,
                  ORGANIZATION_ITEM_MODAL_CONSTANTS.VALIDATION.MAX_LENGTH,
                )}
              </span>
            </label>
            <Input
              id={ORGANIZATION_ITEM_MODAL_CONSTANTS.TEST_IDS.INPUT_ID}
              value={name}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              placeholder={translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.PLACEHOLDER, {
                section: sectionTitle,
                defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.LABELS.PLACEHOLDER(sectionTitle),
              })}
              aria-invalid={hasError}
              aria-describedby={hasError ? errorId : undefined}
              className={cn(
                'rounded-xl bg-slate-50/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-sm transition-all',
                hasError &&
                  'border-rose-400 dark:border-rose-500 focus-visible:ring-rose-400/20 focus-visible:border-rose-500',
              )}
              autoFocus
            />

            {/* Form Validation Feedback Error */}
            {hasError && (
              <p
                id={errorId}
                role="alert"
                data-testid={ORGANIZATION_ITEM_MODAL_CONSTANTS.TEST_IDS.ERROR_MESSAGE}
                className="text-xs font-medium text-rose-500 dark:text-rose-400 flex items-center gap-1.5 pt-0.5 animate-in fade-in duration-150"
              >
                <AlertCircle className="size-3.5 shrink-0" />
                <span>{error}</span>
              </p>
            )}
          </div>

          <DialogFooter className="mt-5 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-9 text-xs px-4 rounded-xl cursor-pointer"
            >
              {translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.CANCEL_BUTTON, {
                defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.LABELS.CANCEL_BUTTON,
              })}
            </Button>
            <Button
              type="submit"
              disabled={touched && hasError}
              className="h-9 text-xs font-semibold px-4 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer disabled:opacity-50"
            >
              {mode === ORGANIZATION_ITEM_MODAL_CONSTANTS.MODES.ADD
                ? translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.ADD_SUBMIT, {
                    section: sectionTitle,
                    defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.LABELS.SUBMIT_BUTTON(
                      mode,
                      sectionTitle,
                    ),
                  })
                : translateSettings(ORGANIZATION_ITEM_MODAL_CONSTANTS.I18N.SAVE_BUTTON, {
                    defaultValue: ORGANIZATION_ITEM_MODAL_CONSTANTS.LABELS.SUBMIT_BUTTON(
                      mode,
                      sectionTitle,
                    ),
                  })}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default OrganizationItemModal;
