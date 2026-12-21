import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField, FormSelectField, FormTextareaField } from '@/components/common/FormField';
import { toast } from 'sonner';
import { useAssetStore } from '@/store/useAssetStore';
import { useCategoryStore } from '@/store/useCategoryStore';
import { useLocationStore } from '@/store/useLocationStore';
import { ASSET_STATUSES } from '@/constant/asset.constants';
import { validateSessionForAction } from '@/utils/session';
import { calculateDefaultWarrantyDate } from '@/utils/date';
import {
  ASSET_I18N_NAMESPACE,
  ASSET_MODAL_MESSAGES,
  ASSET_MODAL_TITLES,
  ASSET_MODAL_LABELS,
  ASSET_MODAL_PLACEHOLDERS,
  ASSET_MODAL_BUTTONS,
  ASSET_MODAL_STRINGS,
  SPEC_PRESETS,
  ASSET_MODAL_CONFIG,
  PRESET_CATEGORIES,
  ASSET_SESSION_ACTIONS,
  ASSET_MODAL_TRANSLATION_KEYS,
  generateNextAssetId,
  generateRandomSerialNumber,
} from '@/components/assets/constants/AddAssetModel.constants';
import { assetSchema, type AssetFormData } from '@/schemas/asset.schema';
import type { AssetStatus } from '@/types/asset';
import {
  Briefcase,
  Hash,
  Box,
  Cpu,
  Barcode,
  Tag,
  Activity,
  MapPin,
  Calendar,
  FileText,
  Plus,
  Trash2,
  Sliders,
  DollarSign,
  ShieldCheck,
} from 'lucide-react';

/**
 * Specification row key-value pair
 * @property {string} key - Specification attribute name
 * @property {string} value - Specification attribute value
 */
export interface SpecRow {
  key: string;
  value: string;
}

/**
 * @description: Dialog modal for creating a new hardware asset or editing an existing one.
 * @returns {JSX.Element} Add or edit asset modal dialog JSX.
 */
export const AddAssetModal: React.FC = () => {
  const { t: translateAsset } = useTranslation(ASSET_I18N_NAMESPACE);
  const isAddModalOpen = useAssetStore((state) => state.isAddModalOpen);
  const isEditModalOpen = useAssetStore((state) => state.isEditModalOpen);
  const selectedAsset = useAssetStore((state) => state.selectedAsset);
  const closeModals = useAssetStore((state) => state.closeModals);
  const createAsset = useAssetStore((state) => state.createAsset);
  const updateAssetAsync = useAssetStore((state) => state.updateAssetAsync);
  const assets = useAssetStore((state) => state.assets);

  const isOpen = isAddModalOpen || isEditModalOpen;
  const isEditing = isEditModalOpen && selectedAsset !== null;

  const nextAssetId = generateNextAssetId(
    assets.length,
    assets.map((asset) => asset.assetId),
  );

  // Dynamic Technical Specifications rows
  const [specRows, setSpecRows] = useState<SpecRow[]>([]);
  const previousPurchaseDateRef = useRef<string | null>(null);

  const initialPurchaseDate = new Date().toISOString().split('T')[0];
  const initialWarranty = calculateDefaultWarrantyDate(initialPurchaseDate);

  const {
    handleSubmit,
    reset,
    setValue,
    control,
    watch,
    formState: { isSubmitting },
  } = useForm<AssetFormData>({
    resolver: zodResolver(assetSchema),
    defaultValues: {
      assetId: nextAssetId,
      name: '',
      model: '',
      category: '',
      status: '',
      location: '',
      serialNumber: '',
      purchaseDate: initialPurchaseDate,
      purchaseCost: undefined,
      warrantyExpiry: initialWarranty,
      notes: '',
    },
  });

  const selectedCategory = watch('category');
  const watchPurchaseDate = watch('purchaseDate');

  useEffect(() => {
    if (isEditing) {
      setValue('assetId', selectedAsset.assetId);
      setValue('name', selectedAsset.name);
      setValue('model', selectedAsset.model || '');
      setValue('category', selectedAsset.category);
      setValue('status', selectedAsset.status);
      setValue('location', selectedAsset.location);
      setValue('serialNumber', selectedAsset.serialNumber);
      setValue('purchaseDate', selectedAsset.purchaseDate);
      setValue('purchaseCost', selectedAsset.purchaseCost);
      setValue(
        'warrantyExpiry',
        selectedAsset.warrantyExpiry || calculateDefaultWarrantyDate(selectedAsset.purchaseDate),
      );
      setValue('notes', selectedAsset.notes || '');

      previousPurchaseDateRef.current = selectedAsset.purchaseDate;

      // Load existing specs into rows
      if (selectedAsset.specifications) {
        const rows = Object.entries(selectedAsset.specifications).map(([key, value]) => ({
          key,
          value,
        }));
        setSpecRows(rows);
      } else {
        setSpecRows([]);
      }
    } else if (isAddModalOpen) {
      const today = new Date().toISOString().split('T')[0];
      const defaultWarranty = calculateDefaultWarrantyDate(today);
      reset({
        assetId: nextAssetId,
        name: '',
        model: '',
        category: '',
        status: '',
        location: '',
        serialNumber: generateRandomSerialNumber(),
        purchaseDate: today,
        purchaseCost: undefined,
        warrantyExpiry: defaultWarranty,
        notes: '',
      });
      previousPurchaseDateRef.current = today;
      setSpecRows([]);
    }
  }, [isEditing, selectedAsset, isAddModalOpen, nextAssetId, setValue, reset]);

  // Automatically recalculate warranty date (+3 years) whenever purchaseDate changes
  useEffect(() => {
    if (!isOpen) return;

    if (previousPurchaseDateRef.current === null) {
      previousPurchaseDateRef.current = watchPurchaseDate;
      return;
    }

    if (watchPurchaseDate && watchPurchaseDate !== previousPurchaseDateRef.current) {
      previousPurchaseDateRef.current = watchPurchaseDate;
      const newWarranty = calculateDefaultWarrantyDate(watchPurchaseDate);
      if (newWarranty) {
        setValue('warrantyExpiry', newWarranty, { shouldValidate: true, shouldDirty: true });
      }
    }
  }, [watchPurchaseDate, isOpen, setValue]);

  /**
   * @description: Add a new specification row to the form
   * @param {string} [defaultKey=''] - Default key for the specification
   * @param {string} [defaultValue=''] - Default value for the specification
   * @returns {void}
   */
  const handleAddSpecRow = (defaultKey = '', defaultValue = '') => {
    setSpecRows((previousRows) => [...previousRows, { key: defaultKey, value: defaultValue }]);
  };

  /**
   * @description: Remove a specification row from the form
   * @param {number} index - Index of the specification row to remove
   * @returns {void}
   */
  const handleRemoveSpecRow = (index: number) => {
    setSpecRows((previousRows) => previousRows.filter((_, rowIndex) => rowIndex !== index));
  };

  /**
   * @description: Handle specification change in the form
   * @param {number} index - Index of the specification row
   * @param {'key' | 'value'} field - Field to update
   * @param {string} text - New value for the specification
   * @returns {void}
   */
  const handleSpecChange = (index: number, field: 'key' | 'value', text: string) => {
    setSpecRows((previousRows) => {
      const updated = [...previousRows];
      updated[index][field] = text;
      return updated;
    });
  };

  /**
   * @description: Submit the form data to create or update an asset
   * @param {AssetFormData} formData - Form data to submit
   * @returns {void}
   */
  const onSubmit = async (formData: AssetFormData) => {
    // Build clean specifications record from rows
    const specsRecord: Record<string, string> = {};
    specRows.forEach((row) => {
      const trimmedKey = row.key.trim();
      const trimmedValue = row.value.trim();
      if (trimmedKey && trimmedValue) {
        specsRecord[trimmedKey] = trimmedValue;
      }
    });

    const payload = {
      ...formData,
      category: formData.category,
      status: formData.status as AssetStatus,
      specifications: Object.keys(specsRecord).length > 0 ? specsRecord : undefined,
    };

    if (
      !validateSessionForAction(
        isEditing ? ASSET_SESSION_ACTIONS.UPDATE_ASSET : ASSET_SESSION_ACTIONS.CREATE_ASSET,
      )
    ) {
      return;
    }

    try {
      if (isEditing) {
        const updated = await updateAssetAsync(selectedAsset.id, payload);
        if (!updated) {
          toast.error('Failed to update asset.');
          return;
        }
        toast.success(ASSET_MODAL_MESSAGES.UPDATED_SUCCESS);
        closeModals();
      } else {
        await createAsset(payload);
        toast.success(ASSET_MODAL_MESSAGES.CREATED_SUCCESS);
        closeModals();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save asset.');
    }
  };

  const categories = useCategoryStore((state) => state.categories);

  const categoryOptions = React.useMemo(() => {
    const options = categories.map((category) => ({
      label: translateAsset(`${ASSET_MODAL_TRANSLATION_KEYS.CATEGORY_PREFIX}${category.name}`, {
        defaultValue: category.name,
      }),
      value: category.name,
    }));
    if (
      isEditing &&
      selectedAsset.category &&
      !options.some((option) => option.value === selectedAsset.category)
    ) {
      options.push({
        label: selectedAsset.category,
        value: selectedAsset.category,
      });
    }
    return options;
  }, [categories, isEditing, selectedAsset, translateAsset]);

  const statusOptions = React.useMemo(() => {
    return ASSET_STATUSES.filter((status) => status !== ASSET_MODAL_CONFIG.EXCLUDED_STATUS).map(
      (status) => ({
        label: translateAsset(`${ASSET_MODAL_TRANSLATION_KEYS.STATUS_PREFIX}${status}`, {
          defaultValue: status,
        }),
        value: status,
      }),
    );
  }, [translateAsset]);

  const storeLocations = useLocationStore((state) => state.locations);

  const locationOptions = React.useMemo(() => {
    const options = storeLocations.map((location) => ({
      label: translateAsset(`${ASSET_MODAL_TRANSLATION_KEYS.LOCATION_PREFIX}${location.name}`, {
        defaultValue: location.name,
      }),
      value: location.name,
    }));
    if (
      isEditing &&
      selectedAsset.location &&
      !options.some((option) => option.value === selectedAsset.location)
    ) {
      options.push({
        label: selectedAsset.location,
        value: selectedAsset.location,
      });
    }
    return options;
  }, [storeLocations, isEditing, selectedAsset, translateAsset]);

  return (
    <Dialog open={isOpen} onOpenChange={closeModals}>
      <DialogContent onClose={closeModals} className="max-w-xl max-h-[92vh] overflow-y-auto">
        {/* Header matching Photo */}
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-primary border border-indigo-100 dark:border-indigo-900/50 shadow-2xs">
              <Briefcase className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white">
                {isEditing
                  ? translateAsset(ASSET_MODAL_TRANSLATION_KEYS.EDIT_TITLE, {
                      defaultValue: ASSET_MODAL_TITLES.EDIT_ASSET,
                    })
                  : translateAsset(ASSET_MODAL_TRANSLATION_KEYS.CREATE_TITLE, {
                      defaultValue: ASSET_MODAL_TITLES.ADD_ASSET,
                    })}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isEditing
                  ? translateAsset(ASSET_MODAL_TRANSLATION_KEYS.EDIT_SUBTITLE, {
                      id: selectedAsset.assetId,
                      defaultValue: ASSET_MODAL_TITLES.getEditDescription(selectedAsset.assetId),
                    })
                  : translateAsset(ASSET_MODAL_TRANSLATION_KEYS.CREATE_SUBTITLE, {
                      defaultValue: ASSET_MODAL_TITLES.ADD_DESCRIPTION,
                    })}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          noValidate
          onSubmit={(event) => {
            void handleSubmit(onSubmit)(event);
          }}
          className="space-y-4 pt-1"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            {/* Asset ID */}
            <FormField
              name="assetId"
              control={control}
              label={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.ASSET_ID_LABEL, {
                defaultValue: ASSET_MODAL_LABELS.ASSET_ID,
              })}
              labelIcon={<Hash className="size-3.5 text-slate-400" />}
              placeholder={ASSET_MODAL_PLACEHOLDERS.ASSET_ID}
              required
            />

            {/* Name */}
            <FormField
              name="name"
              control={control}
              label={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.NAME_LABEL, {
                defaultValue: ASSET_MODAL_LABELS.ASSET_NAME,
              })}
              labelIcon={<Box className="size-3.5 text-slate-400" />}
              placeholder={ASSET_MODAL_PLACEHOLDERS.NAME}
              required
            />

            {/* Model / Subtitle */}
            <FormField
              name="model"
              control={control}
              label={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.MODEL_SPECIFICATION, {
                defaultValue: ASSET_MODAL_LABELS.MODEL_SPECIFICATION,
              })}
              labelIcon={<Cpu className="size-3.5 text-slate-400" />}
              placeholder={ASSET_MODAL_PLACEHOLDERS.MODEL}
            />

            {/* Serial Number */}
            <FormField
              name="serialNumber"
              control={control}
              label={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.SERIAL_NUMBER_LABEL, {
                defaultValue: ASSET_MODAL_LABELS.SERIAL_NUMBER,
              })}
              labelIcon={<Barcode className="size-3.5 text-slate-400" />}
              placeholder={ASSET_MODAL_PLACEHOLDERS.SERIAL_NUMBER}
              inputClassName="font-mono"
              required
            />

            {/* Category - Custom Select */}
            <FormSelectField
              name="category"
              control={control}
              label={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.CATEGORY_LABEL, {
                defaultValue: ASSET_MODAL_LABELS.CATEGORY,
              })}
              labelIcon={<Tag className="size-3.5 text-slate-400" />}
              options={categoryOptions}
              placeholder={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.CATEGORY_PLACEHOLDER, {
                defaultValue: ASSET_MODAL_PLACEHOLDERS.CATEGORY,
              })}
              required
            />

            {/* Status - Custom Select */}
            <FormSelectField
              name="status"
              control={control}
              label={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.STATUS_LABEL, {
                defaultValue: ASSET_MODAL_LABELS.STATUS,
              })}
              labelIcon={<Activity className="size-3.5 text-slate-400" />}
              options={statusOptions}
              placeholder={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.STATUS_PLACEHOLDER, {
                defaultValue: ASSET_MODAL_PLACEHOLDERS.STATUS,
              })}
              required
            />

            {/* Location - Custom Select */}
            <FormSelectField
              name="location"
              control={control}
              label={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.LOCATION_LABEL, {
                defaultValue: ASSET_MODAL_LABELS.LOCATION,
              })}
              labelIcon={<MapPin className="size-3.5 text-slate-400" />}
              options={locationOptions}
              placeholder={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.LOCATION_PLACEHOLDER, {
                defaultValue: ASSET_MODAL_PLACEHOLDERS.LOCATION,
              })}
              required
            />

            {/* Purchase Cost */}
            <FormField
              name="purchaseCost"
              type="number"
              control={control}
              label={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.PURCHASE_COST_LABEL, {
                defaultValue: ASSET_MODAL_LABELS.PURCHASE_COST,
              })}
              labelIcon={<DollarSign className="size-3.5 text-slate-400" />}
              placeholder={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.PURCHASE_COST_PLACEHOLDER, {
                defaultValue: ASSET_MODAL_PLACEHOLDERS.PURCHASE_COST,
              })}
              min={ASSET_MODAL_CONFIG.COST_MIN}
              step={ASSET_MODAL_CONFIG.COST_STEP}
            />

            {/* Purchase Date */}
            <FormField
              name="purchaseDate"
              type="date"
              control={control}
              label={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.PURCHASE_DATE_LABEL, {
                defaultValue: ASSET_MODAL_LABELS.PURCHASE_DATE,
              })}
              labelIcon={<Calendar className="size-3.5 text-slate-400" />}
              required
            />

            {/* Warranty Expiry */}
            <FormField
              name="warrantyExpiry"
              type="date"
              control={control}
              label={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.WARRANTY_EXPIRY_LABEL, {
                defaultValue: ASSET_MODAL_LABELS.WARRANTY_EXPIRY,
              })}
              labelIcon={<ShieldCheck className="size-3.5 text-slate-400" />}
              min={watchPurchaseDate || undefined}
            />
          </div>

          {/* Technical Specifications Section */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-2.5 text-left">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Sliders className="size-3.5 text-primary" />
                <span>
                  {translateAsset(ASSET_MODAL_TRANSLATION_KEYS.TECHNICAL_SPECS, {
                    defaultValue: ASSET_MODAL_LABELS.TECHNICAL_SPECS,
                  })}
                </span>
              </label>
              <button
                type="button"
                onClick={() => handleAddSpecRow('', '')}
                className="text-[11px] font-semibold text-primary hover:text-primary/80 flex items-center gap-1 hover:underline cursor-pointer"
              >
                <Plus className="size-3" />
                <span>
                  {translateAsset(ASSET_MODAL_TRANSLATION_KEYS.ADD_SPEC_FIELD, {
                    defaultValue: ASSET_MODAL_BUTTONS.ADD_SPEC_FIELD,
                  })}
                </span>
              </button>
            </div>

            {/* Dynamic Key-Value list */}
            {specRows.length > 0 ? (
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {specRows.map((row, index) => (
                  <div key={`spec-row-${index}`} className="flex items-center gap-2">
                    <Input
                      placeholder={ASSET_MODAL_PLACEHOLDERS.SPEC_PROPERTY}
                      value={row.key}
                      onChange={(event) => handleSpecChange(index, 'key', event.target.value)}
                      className="h-8.5 text-xs flex-1 rounded-md bg-white dark:bg-slate-900 font-medium"
                    />
                    <Input
                      placeholder={ASSET_MODAL_PLACEHOLDERS.SPEC_VALUE}
                      value={row.value}
                      onChange={(event) => handleSpecChange(index, 'value', event.target.value)}
                      className="h-8.5 text-xs flex-1 rounded-md bg-white dark:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveSpecRow(index)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md transition-colors cursor-pointer"
                      title={ASSET_MODAL_STRINGS.REMOVE_FIELD}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-between py-2 px-2.5 text-xs text-slate-400 bg-white/60 dark:bg-slate-900/60 rounded-lg border border-dashed border-slate-200 dark:border-slate-800">
                <span className="text-[11.5px] italic">
                  {translateAsset(ASSET_MODAL_TRANSLATION_KEYS.NO_SPECS_ADDED, {
                    defaultValue: ASSET_MODAL_STRINGS.NO_SPECS_ADDED,
                  })}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      selectedCategory === PRESET_CATEGORIES.LAPTOP ||
                      selectedCategory === PRESET_CATEGORIES.DESKTOP
                    ) {
                      setSpecRows([...SPEC_PRESETS.COMPUTERS]);
                    } else if (selectedCategory === PRESET_CATEGORIES.MONITOR) {
                      setSpecRows([...SPEC_PRESETS.MONITORS]);
                    } else {
                      handleAddSpecRow(ASSET_MODAL_STRINGS.DEFAULT_PROPERTY, '');
                    }
                  }}
                  className="text-[11px] text-primary hover:underline font-medium cursor-pointer"
                >
                  {translateAsset(ASSET_MODAL_TRANSLATION_KEYS.LOAD_PRESETS, {
                    defaultValue: ASSET_MODAL_BUTTONS.LOAD_PRESETS,
                  })}
                </button>
              </div>
            )}
          </div>

          {/* Notes */}
          <FormTextareaField
            name="notes"
            control={control}
            rows={ASSET_MODAL_CONFIG.NOTES_ROWS}
            label={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.NOTES_LABEL, {
              defaultValue: ASSET_MODAL_LABELS.NOTES_REMARKS,
            })}
            labelIcon={<FileText className="size-3.5 text-slate-400" />}
            placeholder={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.NOTES_PLACEHOLDER, {
              defaultValue: ASSET_MODAL_PLACEHOLDERS.NOTES,
            })}
            helperText={translateAsset(ASSET_MODAL_TRANSLATION_KEYS.NOTES_HELPER, {
              defaultValue: ASSET_MODAL_STRINGS.NOTES_HELPER,
            })}
          />

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={closeModals}
              className="h-9 text-xs rounded-md cursor-pointer"
            >
              {translateAsset(ASSET_MODAL_TRANSLATION_KEYS.CANCEL_BUTTON, {
                defaultValue: ASSET_MODAL_BUTTONS.CANCEL,
              })}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-9 bg-primary hover:bg-primary text-white text-xs font-medium px-5 rounded-md shadow-xs cursor-pointer"
            >
              {isEditing
                ? translateAsset(ASSET_MODAL_TRANSLATION_KEYS.SAVE_CHANGES_BUTTON, {
                    defaultValue: ASSET_MODAL_BUTTONS.SAVE_CHANGES,
                  })
                : translateAsset(ASSET_MODAL_TRANSLATION_KEYS.CREATE_ASSET_BUTTON, {
                    defaultValue: ASSET_MODAL_BUTTONS.CREATE_ASSET,
                  })}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddAssetModal;
