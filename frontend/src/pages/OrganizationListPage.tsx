import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, Settings, RotateCcw, Info, LayoutGrid, MapPin, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { OrganizationListCard } from '@/components/settings/organization/OrganizationListCard';
import { OrganizationItemModal } from '@/components/settings/organization/OrganizationItemModal';
import {
  type OrganizationListItem,
  type OrganizationActiveSection,
  type OrganizationModalMode,
  ORGANIZATION_LIST_PAGE_CONSTANTS,
} from './constants/OrganizationListPage.constants';
import { useCategoryStore } from '@/store/useCategoryStore';
import { useDepartmentStore } from '@/store/useDepartmentStore';
import { useLocationStore } from '@/store/useLocationStore';
import { toast } from 'sonner';

/**
 * @description: Master management page for organization taxonomy including categories, locations, and departments
 * @returns {JSX.Element} Organization list page component
 */
export function OrganizationListPage() {
  const { t: translateSettings } = useTranslation(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N_NAMESPACE);
  // Category, Department & Location are dynamic and persistent across the application
  const categories = useCategoryStore((state) => state.categories);
  const addCategory = useCategoryStore((state) => state.addCategory);
  const updateCategory = useCategoryStore((state) => state.updateCategory);
  const deleteCategory = useCategoryStore((state) => state.deleteCategory);
  const resetCategories = useCategoryStore((state) => state.resetCategories);

  const departments = useDepartmentStore((state) => state.departments);
  const addDepartment = useDepartmentStore((state) => state.addDepartment);
  const updateDepartment = useDepartmentStore((state) => state.updateDepartment);
  const deleteDepartment = useDepartmentStore((state) => state.deleteDepartment);
  const resetDepartments = useDepartmentStore((state) => state.resetDepartments);

  const locations = useLocationStore((state) => state.locations);
  const addLocation = useLocationStore((state) => state.addLocation);
  const updateLocation = useLocationStore((state) => state.updateLocation);
  const deleteLocation = useLocationStore((state) => state.deleteLocation);
  const resetLocations = useLocationStore((state) => state.resetLocations);

  // Search input state
  const [categorySearch, setCategorySearch] = useState('');
  const [locationSearch, setLocationSearch] = useState('');
  const [departmentSearch, setDepartmentSearch] = useState('');

  // Modal dialog states
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<OrganizationModalMode>(
    ORGANIZATION_LIST_PAGE_CONSTANTS.MODES.ADD,
  );
  const [activeSection, setActiveSection] = useState<OrganizationActiveSection>(
    ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.CATEGORY,
  );
  const [selectedItem, setSelectedItem] = useState<OrganizationListItem | null>(null);

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{
    item: OrganizationListItem;
    section: OrganizationActiveSection;
  } | null>(null);

  // Reset modal state
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  /**
   * @description: Open item creation modal for specified organization taxonomy section
   * @param {ActiveSectionType} section - Section type ('category', 'location', or 'department')
   * @returns {void}
   */
  const handleOpenAdd = (section: OrganizationActiveSection) => {
    setActiveSection(section);
    setModalMode(ORGANIZATION_LIST_PAGE_CONSTANTS.MODES.ADD);
    setSelectedItem(null);
    setIsItemModalOpen(true);
  };

  /**
   * @description: Open item editing modal for specified taxonomy item
   * @param {OrganizationListItem} item - Existing item to edit
   * @param {OrganizationActiveSection} section - Section type ('category', 'location', or 'department')
   * @returns {void}
   */
  const handleOpenEdit = (item: OrganizationListItem, section: OrganizationActiveSection) => {
    setActiveSection(section);
    setModalMode(ORGANIZATION_LIST_PAGE_CONSTANTS.MODES.EDIT);
    setSelectedItem(item);
    setIsItemModalOpen(true);
  };

  /**
   * @description: Open item deletion confirmation dialog
   * @param {OrganizationListItem} item - Item to be deleted
   * @param {OrganizationActiveSection} section - Section type ('category', 'location', or 'department')
   * @returns {void}
   */
  const handleOpenDelete = (item: OrganizationListItem, section: OrganizationActiveSection) => {
    setItemToDelete({ item, section });
    setIsDeleteModalOpen(true);
  };

  /**
   * @description: Persist newly created or updated taxonomy item to respective store
   * @param {string} name - Name of the category, location, or department
   * @returns {void}
   */
  const getSectionTitle = (section: OrganizationActiveSection = activeSection) => {
    switch (section) {
      case ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.CATEGORY:
        return translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.CATEGORY.SINGULAR, {
          defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.CATEGORY.SINGULAR,
        });
      case ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.LOCATION:
        return translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.LOCATION.SINGULAR, {
          defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.LOCATION.SINGULAR,
        });
      case ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.DEPARTMENT:
        return translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.DEPARTMENT.SINGULAR, {
          defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.DEPARTMENT.SINGULAR,
        });
      default:
        return ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.FALLBACK_ITEM;
    }
  };

  const handleSaveItem = (name: string) => {
    const sectionLabel = getSectionTitle(activeSection);
    if (modalMode === ORGANIZATION_LIST_PAGE_CONSTANTS.MODES.ADD) {
      if (activeSection === ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.CATEGORY) {
        addCategory(name);
      } else if (activeSection === ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.LOCATION) {
        addLocation(name);
      } else {
        addDepartment(name);
      }
      toast.success(
        translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.TOAST.ITEM_ADDED, {
          section: sectionLabel,
          name,
          defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.TOAST.ITEM_ADDED(
            sectionLabel,
            name,
          ),
        }),
      );
    } else if (selectedItem) {
      if (activeSection === ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.CATEGORY) {
        updateCategory(selectedItem.id, name);
      } else if (activeSection === ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.LOCATION) {
        updateLocation(selectedItem.id, name);
      } else {
        updateDepartment(selectedItem.id, name);
      }
      toast.success(
        translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.TOAST.ITEM_UPDATED, {
          section: sectionLabel,
          defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.TOAST.ITEM_UPDATED(sectionLabel),
        }),
      );
    }
  };

  /**
   * @description: Execute deletion of selected taxonomy item from active store
   * @returns {void}
   */
  const handleConfirmDelete = () => {
    if (!itemToDelete) return;
    const { item, section } = itemToDelete;
    const sectionLabel = getSectionTitle(section);

    if (section === ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.CATEGORY) {
      deleteCategory(item.id);
    } else if (section === ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.LOCATION) {
      deleteLocation(item.id);
    } else {
      deleteDepartment(item.id);
    }
    toast.success(
      translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.TOAST.ITEM_DELETED, {
        section: sectionLabel,
        name: item.name,
        defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.TOAST.ITEM_DELETED(
          sectionLabel,
          item.name,
        ),
      }),
    );

    setIsDeleteModalOpen(false);
    setItemToDelete(null);
  };

  /**
   * @description: Reset categories, departments, and locations to factory defaults
   * @returns {void}
   */
  const handleConfirmReset = () => {
    resetCategories();
    resetDepartments();
    resetLocations();
    setCategorySearch('');
    setLocationSearch('');
    setDepartmentSearch('');
    setIsResetModalOpen(false);
    toast.success(
      translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.TOAST.RESET_SUCCESS, {
        defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.TOAST.RESET_SUCCESS,
      }),
    );
  };

  return (
    <div
      data-testid={ORGANIZATION_LIST_PAGE_CONSTANTS.TEST_IDS.PAGE}
      className="flex-1 lg:h-full lg:min-h-0 flex flex-col p-4 sm:p-6 lg:p-8 gap-5 max-w-[1440px] w-full mx-auto text-left animate-in fade-in duration-200 overflow-y-auto lg:overflow-hidden"
    >
      {/* 1. Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
        <Link
          to="/"
          aria-label={translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.BREADCRUMB_HOME, {
            defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.BREADCRUMBS.HOME,
          })}
          className="inline-flex items-center gap-1 hover:text-primary transition-colors"
        >
          <Home className="size-3.5" />
        </Link>
        <span>/</span>
        <Link
          to="/settings"
          className="hover:text-primary transition-colors text-slate-500 dark:text-slate-400"
        >
          {translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.BREADCRUMB_SETTINGS, {
            defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.BREADCRUMBS.SETTINGS,
          })}
        </Link>
        <span>/</span>
        <span className="text-slate-900 dark:text-slate-200 font-semibold">
          {translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.BREADCRUMB_CURRENT, {
            defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.BREADCRUMBS.CURRENT,
          })}
        </span>
      </div>

      {/* 2. Page Header with Title, Description, and Reset to Defaults Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1 shrink-0">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary border border-primary/20 shadow-xs shrink-0 mt-0.5 sm:mt-0">
            <Settings className="size-6 sm:size-7" />
          </div>
          <div className="space-y-0.5 text-left">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.TITLE, {
                defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.TITLE,
              })}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.DESCRIPTION, {
                defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DESCRIPTION,
              })}
            </p>
          </div>
        </div>

        {/* Reset to defaults Action Button */}
        <Button
          type="button"
          variant="outline"
          data-testid={ORGANIZATION_LIST_PAGE_CONSTANTS.TEST_IDS.RESET_BUTTON}
          onClick={() => setIsResetModalOpen(true)}
          className="flex items-center gap-2 rounded-xl border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs cursor-pointer self-start sm:self-auto shrink-0"
        >
          <RotateCcw className="size-4 text-slate-500 dark:text-slate-400" />
          <span>
            {translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.RESET_BUTTON_LABEL, {
              defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.RESET_BUTTON_LABEL,
            })}
          </span>
        </Button>
      </div>

      {/* 3. Live Sync Info Alert Callout Banner */}
      <div
        data-testid={ORGANIZATION_LIST_PAGE_CONSTANTS.TEST_IDS.INFO_BANNER}
        className="flex items-center gap-3 p-3.5 sm:px-4 rounded-xl bg-primary/5 dark:bg-primary/10 border border-primary/20 text-primary dark:text-primary shrink-0"
      >
        <div className="size-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
          <Info className="size-3.5" />
        </div>
        <p className="text-xs sm:text-sm font-medium">
          {translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.INFO_BANNER_TEXT, {
            defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.INFO_BANNER_TEXT,
          })}
        </p>
      </div>

      {/* 5. 3-Column Responsive Grid: Categories, Locations, and Departments */}
      <div className="lg:flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch pb-2 lg:pb-1">
        {/* Card 1: Asset Categories */}
        <OrganizationListCard
          title={translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.CATEGORY.TITLE, {
            defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.CATEGORY.TITLE,
          })}
          subtitle={translateSettings(
            ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.CATEGORY.SUBTITLE,
            {
              defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.CATEGORY.SUBTITLE,
            },
          )}
          testIdKey={ORGANIZATION_LIST_PAGE_CONSTANTS.CARD_TEST_ID_KEYS.CATEGORY}
          icon={LayoutGrid}
          items={categories}
          searchPlaceholder={translateSettings(
            ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.CATEGORY.SEARCH_PLACEHOLDER,
            {
              defaultValue:
                ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.CATEGORY.SEARCH_PLACEHOLDER,
            },
          )}
          addButtonLabel={translateSettings(
            ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.CATEGORY.ADD_BUTTON,
            {
              defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.CATEGORY.ADD_BUTTON,
            },
          )}
          searchValue={categorySearch}
          onSearchChange={setCategorySearch}
          onAdd={() => handleOpenAdd(ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.CATEGORY)}
          onEdit={(item) =>
            handleOpenEdit(item, ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.CATEGORY)
          }
          onDelete={(item) =>
            handleOpenDelete(item, ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.CATEGORY)
          }
        />

        {/* Card 2: Office Locations */}
        <OrganizationListCard
          title={translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.LOCATION.TITLE, {
            defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.LOCATION.TITLE,
          })}
          subtitle={translateSettings(
            ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.LOCATION.SUBTITLE,
            {
              defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.LOCATION.SUBTITLE,
            },
          )}
          testIdKey={ORGANIZATION_LIST_PAGE_CONSTANTS.CARD_TEST_ID_KEYS.LOCATION}
          icon={MapPin}
          items={locations}
          searchPlaceholder={translateSettings(
            ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.LOCATION.SEARCH_PLACEHOLDER,
            {
              defaultValue:
                ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.LOCATION.SEARCH_PLACEHOLDER,
            },
          )}
          addButtonLabel={translateSettings(
            ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.LOCATION.ADD_BUTTON,
            {
              defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.LOCATION.ADD_BUTTON,
            },
          )}
          searchValue={locationSearch}
          onSearchChange={setLocationSearch}
          onAdd={() => handleOpenAdd(ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.LOCATION)}
          onEdit={(item) =>
            handleOpenEdit(item, ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.LOCATION)
          }
          onDelete={(item) =>
            handleOpenDelete(item, ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.LOCATION)
          }
        />

        {/* Card 3: Departments */}
        <OrganizationListCard
          title={translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.DEPARTMENT.TITLE, {
            defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.DEPARTMENT.TITLE,
          })}
          subtitle={translateSettings(
            ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.DEPARTMENT.SUBTITLE,
            {
              defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.DEPARTMENT.SUBTITLE,
            },
          )}
          testIdKey={ORGANIZATION_LIST_PAGE_CONSTANTS.CARD_TEST_ID_KEYS.DEPARTMENT}
          icon={Users}
          items={departments}
          searchPlaceholder={translateSettings(
            ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.DEPARTMENT.SEARCH_PLACEHOLDER,
            {
              defaultValue:
                ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.DEPARTMENT.SEARCH_PLACEHOLDER,
            },
          )}
          addButtonLabel={translateSettings(
            ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.CARDS.DEPARTMENT.ADD_BUTTON,
            {
              defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.CARDS.DEPARTMENT.ADD_BUTTON,
            },
          )}
          searchValue={departmentSearch}
          onSearchChange={setDepartmentSearch}
          onAdd={() => handleOpenAdd(ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.DEPARTMENT)}
          onEdit={(item) =>
            handleOpenEdit(item, ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.DEPARTMENT)
          }
          onDelete={(item) =>
            handleOpenDelete(item, ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.DEPARTMENT)
          }
        />
      </div>

      {/* 6. Static UI Modals: Add / Edit Item */}
      <OrganizationItemModal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        onSave={handleSaveItem}
        mode={modalMode}
        sectionTitle={getSectionTitle()}
        sectionKey={activeSection}
        initialItem={selectedItem}
        existingItems={
          activeSection === ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.CATEGORY
            ? categories
            : activeSection === ORGANIZATION_LIST_PAGE_CONSTANTS.SECTIONS.LOCATION
              ? locations
              : departments
        }
      />

      {/* 7. Static UI Modals: Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setItemToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title={translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.DELETE_MODAL.TITLE, {
          name: itemToDelete?.item.name || ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.FALLBACK_ITEM,
          defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DELETE_MODAL.TITLE(
            itemToDelete?.item.name || ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.FALLBACK_ITEM,
          ),
        })}
        description={translateSettings(
          ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.DELETE_MODAL.DESCRIPTION,
          {
            section: itemToDelete
              ? getSectionTitle(itemToDelete.section).toLowerCase()
              : ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.FALLBACK_SECTION_LOWER,
            defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DELETE_MODAL.DESCRIPTION(
              itemToDelete?.section ||
                ORGANIZATION_LIST_PAGE_CONSTANTS.DEFAULTS.FALLBACK_SECTION_LOWER,
            ),
          },
        )}
        confirmLabel={translateSettings(
          ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.DELETE_MODAL.CONFIRM_LABEL,
          {
            defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.DELETE_MODAL.CONFIRM_LABEL,
          },
        )}
        confirmVariant="destructive"
      />

      {/* 8. Static UI Modals: Reset to Defaults Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleConfirmReset}
        title={translateSettings(ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.RESET_MODAL.TITLE, {
          defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.RESET_MODAL.TITLE,
        })}
        description={translateSettings(
          ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.RESET_MODAL.DESCRIPTION,
          {
            defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.RESET_MODAL.DESCRIPTION,
          },
        )}
        confirmLabel={translateSettings(
          ORGANIZATION_LIST_PAGE_CONSTANTS.I18N.RESET_MODAL.CONFIRM_LABEL,
          {
            defaultValue: ORGANIZATION_LIST_PAGE_CONSTANTS.RESET_MODAL.CONFIRM_LABEL,
          },
        )}
        confirmVariant="primary"
        iconBg="bg-primary/10 dark:bg-primary/20"
        iconColor="text-primary"
        topStripColor="bg-primary"
      />
    </div>
  );
}

export default OrganizationListPage;
