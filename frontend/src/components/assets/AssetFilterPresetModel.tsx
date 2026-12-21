import { useTranslation } from 'react-i18next';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  ASSET_FILTER_PRESET_TITLES,
  ASSET_FILTER_PRESET_LABELS,
  ASSET_FILTER_PRESET_PLACEHOLDERS,
  ASSET_FILTER_PRESET_BUTTONS,
} from '@/components/assets/constants/AssetFilterPresetModel.constants';

/**
 * Props for AssetFilterPresetModal component
 * @property {boolean} isSavePresetOpen - Boolean indicating if modal is open
 * @property {(name: string) => void} setPresetName - State setter for preset name input
 * @property {(open: boolean) => void} setIsSavePresetOpen - State setter for modal visibility
 * @property {string} presetName - Current preset name input value
 * @property {() => void} handleSavePreset - Callback to execute saving the preset
 */
export interface AssetFilterPresetModalProps {
  isSavePresetOpen: boolean;
  setPresetName: (name: string) => void;
  setIsSavePresetOpen: (open: boolean) => void;
  presetName: string;
  handleSavePreset: () => void;
}

/**
 * @description: Modal dialog to input a name and save the current filter combination as a preset.
 * @param {AssetFilterPresetModalProps} props - Component properties containing open state, name input state, and save callback
 * @returns {JSX.Element} Dialog component for saving filter presets.
 */
function AssetFilterPresetModal({
  isSavePresetOpen,
  setPresetName,
  setIsSavePresetOpen,
  presetName,
  handleSavePreset,
}: AssetFilterPresetModalProps) {
  const { t: translateAssets } = useTranslation('asset');
  return (
    <>
      {/** Save Preset Dialog */}
      <Dialog open={isSavePresetOpen} onOpenChange={setIsSavePresetOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex item-center justify-start gap-2">
              <Save className="size-5 text-blue-700 dark:text-blue-300 mt-1" />
              <DialogTitle className="text-slate-700 dark:text-slate-300">
                {translateAssets('filters.savePresetTitle', {
                  defaultValue: ASSET_FILTER_PRESET_TITLES.MODAL_TITLE,
                })}
              </DialogTitle>
            </div>

            <DialogDescription>{ASSET_FILTER_PRESET_TITLES.MODAL_DESCRIPTION}</DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <label
              htmlFor="preset-name"
              className="text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {ASSET_FILTER_PRESET_LABELS.PRESET_NAME}
            </label>

            <Input
              id="preset-name"
              value={presetName}
              className="mt-2 rounded-md"
              onChange={(event) => setPresetName(event.target.value)}
              placeholder={ASSET_FILTER_PRESET_PLACEHOLDERS.PRESET_NAME}
              maxLength={100}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && presetName.trim()) {
                  handleSavePreset();
                }
              }}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPresetName('');
                setIsSavePresetOpen(false);
              }}
            >
              {translateAssets('deleteModal.cancelButton', {
                defaultValue: ASSET_FILTER_PRESET_BUTTONS.CANCEL,
              })}
            </Button>

            <Button type="button" onClick={handleSavePreset} disabled={!presetName.trim()}>
              {translateAssets('filters.savePreset', {
                defaultValue: ASSET_FILTER_PRESET_BUTTONS.SAVE_PRESET,
              })}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default AssetFilterPresetModal;
