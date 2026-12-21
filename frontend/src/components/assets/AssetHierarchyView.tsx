import React, { useMemo, useState, useEffect, useRef, useCallback, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  FolderTree,
  ChevronRight,
  ChevronDown,
  Layers,
  Hash,
  BadgeDollarSign,
  QrCode,
  Edit2,
  ExternalLink,
  Maximize2,
  Minimize2,
  Package,
  PackageSearch,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { formatDate, getWarrantyStatus, toValidDate } from '@/utils/date';
import { useAssetStore } from '@/store/useAssetStore';
import { AssetStatusBadge } from '@/components/assets/AssetStatusBadge';
import { AssetDeviceIcon } from '@/components/assets/AssetDeviceIcon';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import LoadingState from '@/components/common/LoadingState';
import ErrorState from '@/components/common/ErrorState';
import EmptyState from '@/components/common/EmptyState';
import type { Asset } from '@/types/asset';
import { useCurrency } from '@/hooks/useCurrency';
import {
  ASSET_HIERARCHY_MESSAGES,
  ASSET_HIERARCHY_TITLES,
  ASSET_HIERARCHY_PLACEHOLDERS,
  ASSET_HIERARCHY_BUTTONS,
  ASSET_HIERARCHY_LABELS,
} from '@/components/assets/constants/AssetHierarchyView.constants';
import { ASSET_TABLE_MESSAGES } from '@/components/assets/constants/AssetTable.constants';

/**
 * Props for AssetHierarchyView component
 * @property {Asset[]} assets - Array of hardware asset records to display in the tree hierarchy
 * @property {boolean} [isLoading] - Whether initial loading state is active
 * @property {boolean} [isPending] - Whether a background transition or search action is pending
 * @property {string | null} [error] - Error message string if data fetching failed
 * @property {() => void} [onRetry] - Callback to retry fetching assets
 * @property {() => void} [onClearFilters] - Callback to clear active filters when empty
 * @property {() => void} [onAddAsset] - Callback to open create asset modal
 */
export interface AssetHierarchyViewProps {
  assets: Asset[];
  isLoading?: boolean;
  isPending?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onClearFilters?: () => void;
  onAddAsset?: () => void;
}

export interface TreeEmployeeNode {
  key: string;
  name: string;
  email?: string;
  avatar?: string;
  department: string;
  isUnassigned: boolean;
  assets: Asset[];
  totalValue: number;
}

export interface TreeDepartmentNode {
  key: string;
  name: string;
  employees: TreeEmployeeNode[];
  totalAssets: number;
  totalValue: number;
}

export interface TreeLocationNode {
  key: string;
  name: string;
  departments: TreeDepartmentNode[];
  totalAssets: number;
  totalValue: number;
  totalEmployees: number;
}

export type FlatTreeNode =
  | {
      type: 'location';
      key: string;
      data: TreeLocationNode;
      isExpanded: boolean;
      depth: 0;
    }
  | {
      type: 'department';
      key: string;
      data: TreeDepartmentNode;
      locationKey: string;
      isExpanded: boolean;
      depth: 1;
    }
  | {
      type: 'employee';
      key: string;
      data: TreeEmployeeNode;
      locationKey: string;
      deptKey: string;
      isExpanded: boolean;
      depth: 2;
    }
  | {
      type: 'asset';
      key: string;
      data: Asset;
      locationKey: string;
      deptKey: string;
      empKey: string;
      depth: 3;
    };

/**
 * @description: Displays hardware inventory in an interactive location -> department -> employee tree view.
 * @param {AssetHierarchyViewProps} props - Component properties containing assets list and error/loading states.
 * @returns {JSX.Element} Tree hierarchy view component JSX.
 */
export const AssetHierarchyView: React.FC<AssetHierarchyViewProps> = ({
  assets,
  isLoading = false,
  isPending = false,
  error = null,
  onRetry,
  onClearFilters,
  onAddAsset,
}) => {
  const { t: translateAssets } = useTranslation('asset');
  const navigate = useNavigate();
  const parentRef = useRef<HTMLDivElement>(null);
  const openQrModal = useAssetStore((state) => state.openQrModal);
  const openEditModal = useAssetStore((state) => state.openEditModal);
  const { format } = useCurrency();
  const [isTreePending, startTransition] = useTransition();

  // Search filter query within tree
  const [localSearch, setLocalSearch] = useState('');

  const isEffectivePending = isPending || isTreePending;

  /**
   * @description: Build hierarchical tree structure from assets
   * @returns {{ treeData: TreeLocationNode[], allNodeKeys: string[], stats: object, initialExpandedKeys: string[] }} Tree hierarchy metadata
   */
  const { treeData, allNodeKeys, stats, initialExpandedKeys } = useMemo(() => {
    const locationMap = new Map<string, Map<string, Map<string, TreeEmployeeNode>>>();
    const allKeys: string[] = [];
    const defaultExpanded: string[] = [];

    const query = localSearch.trim().toLowerCase();
    const filteredAssets = query
      ? assets.filter(
          (asset) =>
            asset.name.toLowerCase().includes(query) ||
            asset.assetId.toLowerCase().includes(query) ||
            asset.category.toLowerCase().includes(query) ||
            asset.location.toLowerCase().includes(query) ||
            asset.serialNumber.toLowerCase().includes(query) ||
            asset.warrantyExpiry?.toLowerCase().includes(query) ||
            asset.assignedTo?.name.toLowerCase().includes(query) ||
            asset.assignedTo?.department?.toLowerCase().includes(query),
        )
      : assets;

    for (const asset of filteredAssets) {
      const loc = asset.location || 'Headquarters';
      const isAssigned = !!asset.assignedTo;
      const dept =
        asset.assignedTo?.department || (isAssigned ? 'General' : 'Unassigned Inventory');
      const empName =
        asset.assignedTo?.name ||
        (asset.status === 'Maintenance' ? 'Under Maintenance' : 'Available Stock');
      const empKey = `emp_${loc}_${dept}_${empName}`;

      if (!locationMap.has(loc)) {
        locationMap.set(loc, new Map());
      }
      const deptMap = locationMap.get(loc);

      if (!deptMap) {
        return {
          treeData: [],
          allNodeKeys: [],
          initialExpandedKeys: [],
          stats: {
            locationsCount: 0,
            departmentsCount: 0,
            employeesCount: 0,
            assetsCount: 0,
          },
        };
      }

      if (!deptMap.has(dept)) {
        deptMap.set(dept, new Map());
      }
      const empMap = deptMap.get(dept);

      if (!empMap) {
        return {
          treeData: [],
          allNodeKeys: [],
          initialExpandedKeys: [],
          stats: {
            locationsCount: 0,
            departmentsCount: 0,
            employeesCount: 0,
            assetsCount: 0,
          },
        };
      }

      if (!empMap.has(empName)) {
        empMap.set(empName, {
          key: empKey,
          name: empName,
          email: asset.assignedTo?.email,
          avatar: asset.assignedTo?.avatar,
          department: dept,
          isUnassigned: !isAssigned,
          assets: [],
          totalValue: 0,
        });
      }

      const empNode = empMap.get(empName);

      if (empNode) {
        empNode.assets.push(asset);
        empNode.totalValue += asset.purchaseCost || 0;
      }
    }

    const locations: TreeLocationNode[] = [];
    let grandTotalDepartments = 0;
    let grandTotalEmployees = 0;

    for (const [locName, deptMap] of locationMap.entries()) {
      const locKey = `loc_${locName}`;
      allKeys.push(locKey);
      defaultExpanded.push(locKey);

      const departments: TreeDepartmentNode[] = [];
      let locTotalAssets = 0;
      let locTotalValue = 0;
      let locTotalEmployees = 0;

      for (const [deptName, empMap] of deptMap.entries()) {
        const deptKey = `dept_${locName}_${deptName}`;
        allKeys.push(deptKey);
        defaultExpanded.push(deptKey);
        grandTotalDepartments++;

        const employees: TreeEmployeeNode[] = [];
        let deptTotalAssets = 0;
        let deptTotalValue = 0;

        for (const empNode of empMap.values()) {
          allKeys.push(empNode.key);
          defaultExpanded.push(empNode.key);
          if (!empNode.isUnassigned) {
            locTotalEmployees++;
            grandTotalEmployees++;
          }
          deptTotalAssets += empNode.assets.length;
          deptTotalValue += empNode.totalValue;
          employees.push(empNode);
        }

        // Sort employees alphabetically, keeping unassigned at bottom
        employees.sort((a, b) => {
          if (a.isUnassigned && !b.isUnassigned) return 1;
          if (!a.isUnassigned && b.isUnassigned) return -1;
          return a.name.localeCompare(b.name);
        });

        locTotalAssets += deptTotalAssets;
        locTotalValue += deptTotalValue;

        departments.push({
          key: deptKey,
          name: deptName,
          employees,
          totalAssets: deptTotalAssets,
          totalValue: deptTotalValue,
        });
      }

      // Sort departments alphabetically
      departments.sort((a, b) => a.name.localeCompare(b.name));

      locations.push({
        key: locKey,
        name: locName,
        departments,
        totalAssets: locTotalAssets,
        totalValue: locTotalValue,
        totalEmployees: locTotalEmployees,
      });
    }

    // Sort locations alphabetically
    locations.sort((a, b) => a.name.localeCompare(b.name));

    return {
      treeData: locations,
      allNodeKeys: allKeys,
      initialExpandedKeys: defaultExpanded,
      stats: {
        locationsCount: locations.length,
        departmentsCount: grandTotalDepartments,
        employeesCount: grandTotalEmployees,
        assetsCount: filteredAssets.length,
      },
    };
  }, [assets, localSearch]);

  /**
   * @description: Initial expansion state initialized on mount without triggering an extra delayed render cascade.
   */
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    () => new Set(initialExpandedKeys),
  );
  const hasInitializedRef = useRef(false);

  /**
   * @description: Sync initial expansion if assets load asynchronously after initial mount.
   * @returns {void}
   */
  useEffect(() => {
    if (initialExpandedKeys.length > 0 && !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      setExpandedNodes(new Set(initialExpandedKeys));
    }
  }, [initialExpandedKeys]);

  /**
   * @description: Auto-expand all matching branches when searching.
   * @returns {void}
   */
  useEffect(() => {
    if (localSearch.trim()) {
      setExpandedNodes(new Set(allNodeKeys));
    }
  }, [localSearch, allNodeKeys]);

  /**
   * @description: Toggle node expansion
   * @param {string} nodeKey - Key of the node to toggle
   * @returns {void}
   */
  const toggleNode = useCallback((nodeKey: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeKey)) {
        next.delete(nodeKey);
      } else {
        next.add(nodeKey);
      }
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    startTransition(() => {
      setExpandedNodes(new Set(allNodeKeys));
    });
  }, [allNodeKeys]);

  const collapseAll = useCallback(() => {
    startTransition(() => {
      setExpandedNodes(new Set());
    });
  }, []);

  /**
   * @description: Handle asset click event to navigate to asset details page.
   * @param {Asset} asset - Asset object.
   * @returns {void}
   */
  const handleAssetClick = useCallback(
    (asset: Asset) => {
      void navigate(`/assets/${asset.assetId}`);
    },
    [navigate],
  );

  /**
   * @description: Renders formatted warranty expiry metadata with indicator icon for hierarchy asset leaf
   * @param {Asset} asset - The hardware asset record
   * @returns {JSX.Element} Formatted warranty expiry indicator
   */
  const renderHierarchyWarranty = (asset: Asset) => {
    const rawDate = asset.warrantyExpiry?.trim();
    if (!rawDate) {
      return <span className="text-slate-400 font-normal">—</span>;
    }

    const validDate = toValidDate(rawDate);
    if (!validDate) {
      return (
        <span className="text-slate-700 dark:text-slate-300 font-medium">
          {formatDate(rawDate, '—')}
        </span>
      );
    }

    const formattedDate = formatDate(validDate, '—');
    const status = getWarrantyStatus(validDate);

    if (status === 'expiring-soon') {
      return (
        <span
          data-testid={`hierarchy-warranty-upcoming-${asset.id}`}
          className="flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400 whitespace-nowrap"
        >
          <AlertTriangle className="size-3 text-amber-500 shrink-0" />
          <span>{formattedDate}</span>
        </span>
      );
    }

    if (status === 'expired') {
      return (
        <span
          data-testid={`hierarchy-warranty-expired-${asset.id}`}
          className="flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400 whitespace-nowrap"
        >
          <AlertCircle className="size-3 text-rose-500 shrink-0" />
          <span>{formattedDate}</span>
        </span>
      );
    }

    return (
      <span className="text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
        {formattedDate}
      </span>
    );
  };

  /**
   * @description: Flatten only the visible/expanded tree nodes for virtualization.
   * @returns {FlatTreeNode[]} Array of flat tree nodes.
   */
  const flatNodes = useMemo<FlatTreeNode[]>(() => {
    const list: FlatTreeNode[] = [];

    for (const loc of treeData) {
      const isLocExpanded = expandedNodes.has(loc.key);
      list.push({
        type: 'location',
        key: loc.key,
        data: loc,
        isExpanded: isLocExpanded,
        depth: 0,
      });

      if (isLocExpanded) {
        for (const dept of loc.departments) {
          const isDeptExpanded = expandedNodes.has(dept.key);
          list.push({
            type: 'department',
            key: dept.key,
            data: dept,
            locationKey: loc.key,
            isExpanded: isDeptExpanded,
            depth: 1,
          });

          if (isDeptExpanded) {
            for (const emp of dept.employees) {
              const isEmpExpanded = expandedNodes.has(emp.key);
              list.push({
                type: 'employee',
                key: emp.key,
                data: emp,
                locationKey: loc.key,
                deptKey: dept.key,
                isExpanded: isEmpExpanded,
                depth: 2,
              });

              if (isEmpExpanded) {
                for (const asset of emp.assets) {
                  list.push({
                    type: 'asset',
                    key: `asset_${asset.id}`,
                    data: asset,
                    locationKey: loc.key,
                    deptKey: dept.key,
                    empKey: emp.key,
                    depth: 3,
                  });
                }
              }
            }
          }
        }
      }
    }

    return list;
  }, [treeData, expandedNodes]);

  /**
   * @description: Virtualizer instance to render only visible tree nodes.
   * @returns {Virtualizer<HTMLDivElement, Element>} Virtualizer instance for rows.
   */
  const rowVirtualizer = useVirtualizer({
    count: flatNodes.length,
    getScrollElement: () => parentRef.current,
    estimateSize: (index) => {
      const node = flatNodes[index];
      switch (node.type) {
        case 'location':
          return 76;
        case 'department':
          return 56;
        case 'employee':
          return 58;
        case 'asset':
          return 68;
      }
    },
    getItemKey: (index) => flatNodes[index]?.key ?? index,
    overscan: 10,
    initialRect: { width: 1000, height: 750 },
  });

  // 1. Loading State
  if (isLoading) {
    return (
      <LoadingState
        icon={Package}
        title={ASSET_HIERARCHY_MESSAGES.LOADING_TITLE}
        description={ASSET_HIERARCHY_MESSAGES.LOADING_DESCRIPTION}
      />
    );
  }

  // 2. Error State
  if (error) {
    return (
      <ErrorState title={ASSET_HIERARCHY_MESSAGES.ERROR_TITLE} message={error} onRetry={onRetry} />
    );
  }

  // 3. Empty State
  if (assets.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title={ASSET_HIERARCHY_MESSAGES.EMPTY_TITLE}
        description={ASSET_HIERARCHY_MESSAGES.EMPTY_DESCRIPTION}
        secondaryActionLabel={onClearFilters ? ASSET_TABLE_MESSAGES.CLEAR_FILTERS : undefined}
        onSecondaryAction={onClearFilters}
        actionLabel={onAddAsset ? ASSET_TABLE_MESSAGES.ADD_ASSET : undefined}
        onAction={onAddAsset}
      />
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 select-none text-left">
      {/* 1. Tree View Sub-Header & Controls Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 px-5 py-3 bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-950/70 text-primary dark:text-blue-400">
            <FolderTree className="size-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {translateAssets('hierarchy.treeTitle', {
                  defaultValue: ASSET_HIERARCHY_TITLES.TREE_TITLE,
                })}
              </span>
              <Badge
                variant="outline"
                className="text-[10px] font-medium bg-white dark:bg-slate-800"
              >
                {stats.locationsCount}{' '}
                {translateAssets('hierarchy.offices', {
                  defaultValue: ASSET_HIERARCHY_LABELS.OFFICES,
                })}{' '}
                • {stats.departmentsCount}{' '}
                {translateAssets('hierarchy.departments', {
                  defaultValue: ASSET_HIERARCHY_LABELS.DEPARTMENTS,
                })}{' '}
                • {stats.assetsCount}{' '}
                {translateAssets('hierarchy.assets', {
                  defaultValue: ASSET_HIERARCHY_LABELS.ASSETS,
                })}
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {translateAssets('hierarchy.treeSubtitle', {
                defaultValue: ASSET_HIERARCHY_TITLES.TREE_SUBTITLE,
              })}
            </p>
          </div>
        </div>

        {/* Tree Interactive Controls */}
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          {/* Quick Filter Search inside tree */}
          <div className="relative">
            <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={localSearch}
              onChange={(event) => {
                const val = event.target.value;
                startTransition(() => {
                  setLocalSearch(val);
                });
              }}
              placeholder={translateAssets('hierarchy.searchTree', {
                defaultValue: ASSET_HIERARCHY_PLACEHOLDERS.SEARCH_TREE,
              })}
              className="h-8 pl-8 pr-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/30 w-36 sm:w-44 transition-all"
            />
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={expandAll}
            className="h-8 px-2.5 text-xs text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-1"
            title="Expand All Nodes"
          >
            <Maximize2 className="size-3" />
            <span>
              {translateAssets('hierarchy.expandAll', {
                defaultValue: ASSET_HIERARCHY_BUTTONS.EXPAND_ALL,
              })}
            </span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={collapseAll}
            className="h-8 px-2.5 text-xs text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-1"
            title="Collapse All Nodes"
          >
            <Minimize2 className="size-3" />
            <span>
              {translateAssets('hierarchy.collapseAll', {
                defaultValue: ASSET_HIERARCHY_BUTTONS.COLLAPSE_ALL,
              })}
            </span>
          </Button>
        </div>
      </div>

      {/* 2. Hierarchical Virtualized Tree Container */}
      <div
        ref={parentRef}
        className={cn(
          'p-4 sm:p-6 overflow-y-auto max-h-[750px] relative scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700 transition-opacity duration-150',
          isEffectivePending && 'opacity-65',
        )}
      >
        {flatNodes.length === 0 ? (
          <div className="p-8 text-center text-slate-400 space-y-2">
            <PackageSearch className="size-8 mx-auto text-slate-400" />
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {ASSET_HIERARCHY_MESSAGES.NO_MATCHING_TITLE}
            </p>
            {localSearch && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLocalSearch('')}
                className="text-xs h-7"
              >
                {ASSET_HIERARCHY_MESSAGES.CLEAR_SEARCH}
              </Button>
            )}
          </div>
        ) : (
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const node = flatNodes[virtualRow.index];

              return (
                <div
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={rowVirtualizer.measureElement}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                  className="pb-2.5"
                >
                  {/* Level 0: Location / Office Node */}
                  {node.type === 'location' && (
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden transition-all">
                      <button
                        type="button"
                        onClick={() => toggleNode(node.key)}
                        className="w-full flex items-center justify-between p-3.5 sm:p-4 bg-slate-50/90 dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
                        aria-expanded={node.isExpanded}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-1 text-slate-400 dark:text-slate-500">
                            {node.isExpanded ? (
                              <ChevronDown className="size-4.5 text-primary dark:text-blue-400" />
                            ) : (
                              <ChevronRight className="size-4.5" />
                            )}
                          </div>

                          <div className="p-2 rounded-xl bg-blue-50 text-primary dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/60">
                            <Building2 className="size-5" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100">
                                {translateAssets(`locations.${node.data.name}`, {
                                  defaultValue: node.data.name,
                                })}
                              </span>
                              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-primary dark:text-blue-300">
                                {translateAssets('hierarchy.officeLocation', {
                                  defaultValue: ASSET_HIERARCHY_LABELS.OFFICE_LOCATION_TAG,
                                })}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {node.data.departments.length}{' '}
                              {translateAssets('hierarchy.departments', {
                                defaultValue: ASSET_HIERARCHY_LABELS.DEPARTMENTS,
                              })}{' '}
                              • {node.data.totalEmployees}{' '}
                              {translateAssets('hierarchy.activeAssignees', {
                                defaultValue: ASSET_HIERARCHY_LABELS.ACTIVE_ASSIGNEES,
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right hidden sm:block">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                              {node.data.totalAssets}{' '}
                              {translateAssets('hierarchy.assets', {
                                defaultValue: ASSET_HIERARCHY_LABELS.ASSETS,
                              })}
                            </span>
                            <span className="text-[11px] text-slate-400 font-medium">
                              {format(node.data.totalValue)}{' '}
                              {translateAssets('hierarchy.value', {
                                defaultValue: ASSET_HIERARCHY_LABELS.VALUE,
                              })}
                            </span>
                          </div>
                          <Badge variant="secondary" className="font-mono text-xs font-bold">
                            {node.data.totalAssets}
                          </Badge>
                        </div>
                      </button>
                    </div>
                  )}

                  {/* Level 1: Department Node */}
                  {node.type === 'department' && (
                    <div className="pl-3 sm:pl-6">
                      <div className="rounded-xl border border-slate-200/70 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-800/30 overflow-hidden shadow-2xs">
                        <button
                          type="button"
                          onClick={() => toggleNode(node.key)}
                          className="w-full flex items-center justify-between p-3 hover:bg-slate-100/60 dark:hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
                          aria-expanded={node.isExpanded}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="p-0.5 text-slate-400">
                              {node.isExpanded ? (
                                <ChevronDown className="size-4 text-indigo-600 dark:text-indigo-400" />
                              ) : (
                                <ChevronRight className="size-4" />
                              )}
                            </div>

                            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-900/60">
                              <Layers className="size-4" />
                            </div>

                            <div>
                              <span className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                                {node.data.name}
                              </span>
                              <span className="text-[11px] text-slate-400 ml-2">
                                ({node.data.employees.length}{' '}
                                {node.data.employees.length === 1
                                  ? translateAssets('hierarchy.memberSingular', {
                                      defaultValue: ASSET_HIERARCHY_LABELS.MEMBER_SINGULAR,
                                    })
                                  : translateAssets('hierarchy.membersPlural', {
                                      defaultValue: ASSET_HIERARCHY_LABELS.MEMBERS_PLURAL,
                                    })}
                                )
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[11px] font-medium text-slate-500 hidden sm:inline">
                              {format(node.data.totalValue)}
                            </span>
                            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                              {node.data.totalAssets}{' '}
                              {node.data.totalAssets === 1
                                ? translateAssets('hierarchy.assetSingular', {
                                    defaultValue: ASSET_HIERARCHY_LABELS.ASSET_SINGULAR,
                                  })
                                : translateAssets('hierarchy.assetsPlural', {
                                    defaultValue: ASSET_HIERARCHY_LABELS.ASSETS_PLURAL,
                                  })}
                            </span>
                          </div>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Level 2: Employee / Assignee Node */}
                  {node.type === 'employee' && (
                    <div className="pl-6 sm:pl-12">
                      <div className="rounded-xl border border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
                        <button
                          type="button"
                          onClick={() => toggleNode(node.key)}
                          className="w-full flex items-center justify-between p-2.5 sm:p-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer text-left"
                          aria-expanded={node.isExpanded}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="p-0.5 text-slate-400">
                              {node.isExpanded ? (
                                <ChevronDown className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <ChevronRight className="size-3.5" />
                              )}
                            </div>

                            {node.data.isUnassigned ? (
                              <div className="size-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center">
                                <Package className="size-3.5" />
                              </div>
                            ) : node.data.avatar ? (
                              <img
                                src={node.data.avatar}
                                alt={node.data.name}
                                className="size-7 rounded-full bg-slate-100 object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                              />
                            ) : (
                              <div className="size-7 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center">
                                {node.data.name.charAt(0)}
                              </div>
                            )}

                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
                                  {node.data.name}
                                </span>
                                {node.data.isUnassigned ? (
                                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium">
                                    {translateAssets('hierarchy.inventory', {
                                      defaultValue: ASSET_HIERARCHY_LABELS.INVENTORY_TAG,
                                    })}
                                  </span>
                                ) : (
                                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-medium">
                                    {translateAssets('hierarchy.assignee', {
                                      defaultValue: ASSET_HIERARCHY_LABELS.ASSIGNEE_TAG,
                                    })}
                                  </span>
                                )}
                              </div>
                              {node.data.email && (
                                <p className="text-[10.5px] text-slate-400 truncate">
                                  {node.data.email}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                              {node.data.assets.length}{' '}
                              {node.data.assets.length === 1
                                ? translateAssets('hierarchy.assetSingular', {
                                    defaultValue: ASSET_HIERARCHY_LABELS.ASSET_SINGULAR,
                                  })
                                : translateAssets('hierarchy.assetsPlural', {
                                    defaultValue: ASSET_HIERARCHY_LABELS.ASSETS_PLURAL,
                                  })}
                            </span>
                          </div>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Level 3: Leaf Node (Hardware Asset) */}
                  {node.type === 'asset' && (
                    <div className="pl-9 sm:pl-16">
                      <div className="rounded-xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900/90 overflow-hidden shadow-2xs">
                        <div className="p-2.5 sm:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-colors group">
                          {/* Asset Info & Identity */}
                          <div
                            onClick={() => handleAssetClick(node.data)}
                            className="flex items-start sm:items-center gap-3 cursor-pointer min-w-0 flex-1"
                            role="button"
                            tabIndex={0}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter' || event.key === ' ') {
                                handleAssetClick(node.data);
                              }
                            }}
                          >
                            <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-2xs shrink-0 group-hover:border-primary/40 transition-colors">
                              <AssetDeviceIcon
                                category={node.data.category}
                                name={node.data.name}
                                className="size-7"
                              />
                            </div>

                            <div className="space-y-0.5 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono font-bold text-xs text-primary dark:text-blue-400">
                                  {node.data.assetId}
                                </span>
                                <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 hover:underline">
                                  {node.data.name}
                                </span>
                                {node.data.model && (
                                  <span className="text-[10px] text-slate-400">
                                    • {node.data.model}
                                  </span>
                                )}
                                <AssetStatusBadge status={node.data.status} />
                              </div>

                              <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                                <span className="flex items-center gap-1">
                                  <Layers className="size-3 text-slate-400" />
                                  <span>
                                    {translateAssets(`categories.${node.data.category}`, {
                                      defaultValue: node.data.category,
                                    })}
                                  </span>
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1 font-mono">
                                  <Hash className="size-3 text-slate-400" />
                                  <span>{node.data.serialNumber}</span>
                                </span>
                                {node.data.purchaseCost !== undefined && (
                                  <>
                                    <span>•</span>
                                    <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                                      <BadgeDollarSign className="size-3 text-slate-400" />
                                      <span>{format(node.data.purchaseCost)}</span>
                                    </span>
                                  </>
                                )}
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                  <ShieldCheck className="size-3 text-slate-400 shrink-0" />
                                  <span className="text-slate-400">
                                    {translateAssets('columns.warrantyExpiry', {
                                      defaultValue: 'Warranty',
                                    })}
                                    :
                                  </span>
                                  {renderHierarchyWarranty(node.data)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openQrModal(node.data)}
                              className="h-7 px-2 text-xs border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1 cursor-pointer"
                              title="View QR Code"
                            >
                              <QrCode className="size-3 text-primary" />
                              <span className="hidden md:inline">
                                {translateAssets('hierarchy.qr', {
                                  defaultValue: ASSET_HIERARCHY_BUTTONS.QR,
                                })}
                              </span>
                            </Button>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openEditModal(node.data)}
                              className="h-7 px-2 text-xs border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1 cursor-pointer"
                              title="Edit Asset"
                            >
                              <Edit2 className="size-3" />
                              <span className="hidden md:inline">
                                {translateAssets('hierarchy.edit', {
                                  defaultValue: ASSET_HIERARCHY_BUTTONS.EDIT,
                                })}
                              </span>
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handleAssetClick(node.data)}
                              className="h-7 px-2.5 text-xs bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-1 cursor-pointer shadow-2xs"
                              title="Open Asset Detail Page"
                            >
                              <span>
                                {translateAssets('hierarchy.details', {
                                  defaultValue: ASSET_HIERARCHY_BUTTONS.DETAILS,
                                })}
                              </span>
                              <ExternalLink className="size-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetHierarchyView;
