import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { QRCodeCanvas } from 'qrcode.react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AssetStatusBadge } from '@/components/assets/AssetStatusBadge';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { usePermission } from '@/hooks/usePermission';
import { validateSessionForAction } from '@/utils/session';
import {
  getAssetReferenceUrl,
  generateAssetQrPayload,
  copyToClipboard,
  downloadCanvasAsPng,
} from '@/utils/qrCode';
import {
  QrCode,
  Download,
  Copy,
  Check,
  RefreshCw,
  Hash,
  Tag,
  ExternalLink,
  CornerDownLeft,
  UserPlus,
} from 'lucide-react';
import type { Asset } from '@/types/asset';
import { ASSET_MODAL_LABELS } from '@/components/assets/constants/AddAssetModel.constants';
import {
  ASSET_QR_TITLES,
  ASSET_QR_LABELS,
  ASSET_QR_BUTTONS,
  ASSET_QR_MESSAGES,
  ASSET_QR_PERMISSIONS,
  ASSET_QR_SESSION_ACTIONS,
  ASSET_QR_ARIA,
  ASSET_QR_STATUSES,
  ASSET_QR_TRANSLATION_KEYS,
  ASSET_QR_ELEMENT_IDS,
  ASSET_QR_PATHS,
  ASSET_QR_FORMATS,
  type QrFormat,
} from '@/components/assets/constants/AssetQrModal.constants';

/**
 * Props for AssetQrModal component
 * @property {Asset | null} [asset] - Asset record to display QR code for
 * @property {boolean} [open] - Whether the QR modal dialog is visible
 * @property {() => void} [onClose] - Callback invoked when closing the modal
 */
export interface AssetQrModalProps {
  asset?: Asset | null;
  open?: boolean;
  onClose?: () => void;
}

/**
 * @description: Displays a styled card rendering a QR code for an asset with copy, download, and refresh actions
 * @param {{ asset: Asset; onClose: () => void }} props - Card properties containing asset and onClose callback
 * @returns {JSX.Element} QR Code card component JSX
 */
export const AssetQrModalCard: React.FC<{
  asset: Asset;
  onClose: () => void;
}> = ({ asset: initialAsset, onClose }) => {
  const { t: translateAssets } = useTranslation(ASSET_QR_TRANSLATION_KEYS.ASSET);
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [qrFormat, setQrFormat] = useState<QrFormat>(ASSET_QR_FORMATS.URL);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Hook into live store asset to ensure real-time reactive updates
  const storeAsset = useAssetStore((state) =>
    state.assets.find(
      (asset) => asset.id === initialAsset.id || asset.assetId === initialAsset.assetId,
    ),
  );
  const asset = storeAsset || initialAsset;

  const { hasPermission, userRole } = usePermission();
  const canAllocate = Boolean(userRole && hasPermission(ASSET_QR_PERMISSIONS.ALLOCATE_ASSET));

  const deallocateAsset = useAssetStore((state) => state.deallocateAsset);
  const openAllocateModal = useAssetStore((state) => state.openAllocateModal);

  const referenceUrl = getAssetReferenceUrl(asset, undefined, true);
  const qrPayload = generateAssetQrPayload(asset, qrFormat, undefined, true);

  /**
   * @description: Checks in (deallocates) the asset back into inventory
   */
  const handleCheckIn = () => {
    if (!validateSessionForAction(ASSET_QR_SESSION_ACTIONS.DEALLOCATE_ASSET)) {
      return;
    }
    const assetName = asset.name;
    const assignedEmpId = asset.assignedTo?.id;
    if (assignedEmpId) {
      useEmployeeStore.getState().unassignAssetFromEmployee(assignedEmpId, asset.id);
    }
    const success = deallocateAsset(asset.id);
    if (success) {
      toast.success(
        translateAssets(ASSET_QR_TRANSLATION_KEYS.TOAST_CHECKED_IN, {
          assetName,
          defaultValue: ASSET_QR_MESSAGES.CHECK_IN_SUCCESS(assetName),
        }),
      );
    } else {
      toast.error(ASSET_QR_MESSAGES.CHECK_IN_ERROR);
    }
  };

  /**
   * @description: Opens the standard allocation flow to assign the asset to an employee
   */
  const handleCheckOut = () => {
    onClose();
    openAllocateModal(asset);
  };

  /**
   * @description: Copies the asset's direct URL to the clipboard
   * @returns {Promise<void>}
   */
  const handleCopyLink = async () => {
    const success = await copyToClipboard(referenceUrl);
    if (success) {
      setCopied(true);
      toast.success(ASSET_QR_MESSAGES.COPIED_SUCCESS);
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error(ASSET_QR_MESSAGES.COPIED_ERROR);
    }
  };

  /**
   * @description: Downloads the rendered QR code canvas as a PNG image file
   * @returns {void}
   */
  const handleDownloadQr = () => {
    const canvas =
      canvasRef.current ||
      (document.getElementById(
        ASSET_QR_ELEMENT_IDS.CANVAS_ID(asset.assetId),
      ) as HTMLCanvasElement | null);
    if (!canvas) {
      toast.error(ASSET_QR_MESSAGES.CANVAS_ERROR);
      return;
    }

    const success = downloadCanvasAsPng(
      canvas,
      ASSET_QR_ELEMENT_IDS.DOWNLOAD_FILE_NAME(asset.assetId),
    );
    if (success) {
      toast.success(ASSET_QR_MESSAGES.DOWNLOAD_SUCCESS(asset.assetId));
    } else {
      toast.error(ASSET_QR_MESSAGES.DOWNLOAD_ERROR);
    }
  };

  /**
   * @description: Simulates refreshing and regenerating the QR code display.
   * @returns {void}
   */
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.info(ASSET_QR_MESSAGES.REFRESHED_INFO);
    }, 350);
  };

  /**
   * @description: Closes modal and navigates directly to the asset's detail page.
   * @returns {void}
   */
  const handleNavigateToDetail = () => {
    onClose();
    void navigate(ASSET_QR_PATHS.DETAIL_PAGE(asset.assetId));
  };

  return (
    <div className="relative w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 transition-all animate-in zoom-in-95 duration-200">
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        aria-label="Close QR modal"
      >
        {/* <X className="size-4.5" /> */}
        {/* <span className="sr-only">Close</span> */}
      </button>

      <DialogHeader>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/60 text-primary">
            <QrCode className="size-6" />
          </div>
          <div className="text-left">
            <DialogTitle className="text-base sm:text-lg font-bold">
              {translateAssets(ASSET_QR_TRANSLATION_KEYS.TITLE, {
                defaultValue: ASSET_QR_TITLES.MODAL_TITLE,
              })}
            </DialogTitle>
            <DialogDescription className="flex items-center gap-2 mt-0.5">
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                {asset.assetId}
              </span>
              <span>•</span>
              <span className="truncate max-w-[140px]">{asset.name}</span>
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <div className="space-y-4 py-1 text-left text-xs sm:text-sm">
        {/* QR Code Container */}
        <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60">
          <div className="relative p-3 bg-white dark:bg-white rounded-xl shadow-xs border border-slate-200/60 flex items-center justify-center">
            <QRCodeCanvas
              id={ASSET_QR_ELEMENT_IDS.CANVAS_ID(asset.assetId)}
              ref={canvasRef}
              value={qrPayload}
              size={170}
              level="H"
              marginSize={1}
              className={`transition-opacity duration-200 ${isRefreshing ? 'opacity-40' : 'opacity-100'}`}
            />
            {isRefreshing && (
              <div className="absolute inset-0 flex items-center justify-center">
                <RefreshCw className="size-6 text-primary animate-spin" />
              </div>
            )}
          </div>

          {/* Asset summary badge underneath QR */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 font-mono font-bold px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs">
              <Hash className="size-3 text-slate-500" />
              {asset.assetId}
            </span>
            <AssetStatusBadge status={asset.status} />
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-400 mt-1.5 text-center">
            {ASSET_QR_TITLES.SCAN_HINT}
          </p>
        </div>

        {/* Asset Identity Details */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-0.5">
            <div className="flex items-center gap-1 text-slate-400 text-[10.5px]">
              <Tag className="size-3" />
              <span>
                {translateAssets(ASSET_QR_TRANSLATION_KEYS.CATEGORY, {
                  defaultValue: ASSET_MODAL_LABELS.CATEGORY,
                })}
              </span>
            </div>
            <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
              {translateAssets(`${ASSET_QR_TRANSLATION_KEYS.CATEGORY_PREFIX}${asset.category}`, {
                defaultValue: asset.category,
              })}
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-0.5">
            <div className="flex items-center gap-1 text-slate-400 text-[10.5px]">
              <Hash className="size-3" />
              <span>
                {translateAssets(ASSET_QR_TRANSLATION_KEYS.SERIAL_NUMBER, {
                  defaultValue: ASSET_QR_LABELS.SERIAL,
                })}
              </span>
            </div>
            <p className="font-mono font-semibold text-slate-800 dark:text-slate-200 truncate">
              {asset.serialNumber}
            </p>
          </div>
        </div>

        {/* Reference URL / Payload Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-0.5">
            <span className="font-medium">{ASSET_QR_LABELS.DIRECT_URL}</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setQrFormat(
                    qrFormat === ASSET_QR_FORMATS.URL
                      ? ASSET_QR_FORMATS.JSON
                      : ASSET_QR_FORMATS.URL,
                  )
                }
                className="text-[10px] text-primary hover:underline font-medium cursor-pointer"
                title="Toggle payload encoding format"
              >
                {ASSET_QR_LABELS.FORMAT_PREFIX} {qrFormat.toUpperCase()}
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={handleRefresh}
                className="text-[10px] text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 inline-flex items-center gap-0.5 cursor-pointer"
                title="Refresh QR Code"
              >
                <RefreshCw className="size-2.5" />
                {ASSET_QR_LABELS.REFRESH}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 p-1.5 pl-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 text-xs">
            <span className="font-mono text-slate-600 dark:text-slate-400 text-[11px] truncate flex-1 select-all">
              {referenceUrl}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void handleCopyLink();
              }}
              className="h-7 px-2 text-xs flex items-center gap-1 shrink-0 bg-white dark:bg-slate-800"
            >
              {copied ? (
                <>
                  <Check className="size-3 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    {ASSET_QR_LABELS.COPIED}
                  </span>
                </>
              ) : (
                <>
                  <Copy className="size-3" />
                  <span>
                    {translateAssets(ASSET_QR_TRANSLATION_KEYS.COPY_PAYLOAD, {
                      defaultValue: ASSET_QR_LABELS.COPY,
                    })}
                  </span>
                </>
              )}
            </Button>
          </div>

          {/* Quick link to open detail page */}
          <button
            type="button"
            onClick={handleNavigateToDetail}
            className="w-full text-center text-[11.5px] text-primary hover:underline font-medium pt-1 inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>
              {translateAssets(ASSET_QR_TRANSLATION_KEYS.VIEW_DETAILS, {
                defaultValue: ASSET_QR_LABELS.OPEN_DETAIL_PAGE,
              })}
            </span>
            <ExternalLink className="size-3" />
          </button>
        </div>
      </div>

      {/* Operational Actions (Check in / Check out / Status Info) */}
      {canAllocate && (
        <div className="pt-2">
          {asset.status === ASSET_QR_STATUSES.ALLOCATED && (
            <Button
              type="button"
              onClick={handleCheckIn}
              aria-label={ASSET_QR_ARIA.CHECK_IN}
              className="w-full h-9 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <CornerDownLeft className="size-3.5" />
              <span>{ASSET_QR_BUTTONS.CHECK_IN}</span>
            </Button>
          )}

          {asset.status === ASSET_QR_STATUSES.AVAILABLE && (
            <Button
              type="button"
              onClick={handleCheckOut}
              aria-label={ASSET_QR_ARIA.CHECK_OUT}
              className="w-full h-9 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <UserPlus className="size-3.5" />
              <span>{ASSET_QR_BUTTONS.CHECK_OUT}</span>
            </Button>
          )}

          {(asset.status === ASSET_QR_STATUSES.MAINTENANCE ||
            asset.status === ASSET_QR_STATUSES.RETIRED ||
            asset.status === ASSET_QR_STATUSES.LOST) && (
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-amber-800 dark:text-amber-200 text-xs text-center font-medium">
              {ASSET_QR_MESSAGES.NOT_AVAILABLE_TO_MOVE(asset.status)}
            </div>
          )}
        </div>
      )}

      {!canAllocate &&
        (asset.status === ASSET_QR_STATUSES.MAINTENANCE ||
          asset.status === ASSET_QR_STATUSES.RETIRED ||
          asset.status === ASSET_QR_STATUSES.LOST) && (
          <div className="pt-2">
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs text-center font-medium">
              {ASSET_QR_MESSAGES.NOT_AVAILABLE_TO_MOVE(asset.status)}
            </div>
          </div>
        )}

      {/* Action Buttons */}
      <DialogFooter className="mt-3 flex flex-col sm:flex-row gap-2">
        <Button
          type="button"
          onClick={handleDownloadQr}
          variant="outline"
          className="w-full h-9 text-xs border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
        >
          <Download className="size-3.5" />
          <span>
            {translateAssets(ASSET_QR_TRANSLATION_KEYS.DOWNLOAD_BUTTON, {
              defaultValue: ASSET_QR_BUTTONS.DOWNLOAD_QR,
            })}
          </span>
        </Button>
      </DialogFooter>
    </div>
  );
};

/**
 * @description: Dialog wrapper that renders the asset QR code card in a modal overlay
 * @param {AssetQrModalProps} props - Component properties containing asset, open, and onClose
 * @returns {JSX.Element | null} Dialog component with QR code content or null if closed
 */
export const AssetQrModal: React.FC<AssetQrModalProps> = ({
  asset: propAsset,
  open: propOpen,
  onClose: propOnClose,
}) => {
  const storeIsQrOpen = useAssetStore((state) => state.isQrModalOpen);
  const selectedAsset = useAssetStore((state) => state.selectedAsset);
  const closeQrModal = useAssetStore((state) => state.closeQrModal);

  const isOpen = propOpen !== undefined ? propOpen : storeIsQrOpen;
  const currentAsset = propAsset || selectedAsset;
  const handleClose = propOnClose || closeQrModal;

  if (!isOpen || !currentAsset) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent
        onClose={handleClose}
        className="max-w-sm p-0 border-none bg-transparent shadow-none"
      >
        <AssetQrModalCard asset={currentAsset} onClose={handleClose} />
      </DialogContent>
    </Dialog>
  );
};

export default AssetQrModal;
