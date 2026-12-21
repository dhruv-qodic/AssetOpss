/**
 * @description: Constants, labels, view mode texts, and tooltips for AssetToolbar component
 */

/**
 * Labels for AssetToolbar
 */
export const ASSET_TOOLBAR_LABELS = {
  ASSET_RECORDS: 'Asset Records',
  ASSET_SINGULAR: 'asset',
  ASSETS_PLURAL: 'assets',
  FILTERING: 'Filtering...',
  COLUMNS: 'Columns',
  VIEW_TABLE: 'Table',
  VIEW_VISUALIZER: 'Visualizer',
  VIEW_HIERARCHY: 'Hierarchy',
} as const;

/**
 * Tooltip descriptions for AssetToolbar controls
 */
export const ASSET_TOOLBAR_TOOLTIPS = {
  CONFIGURE_COLUMNS: 'Configure Column Visibility',
  STANDARD_TABLE_VIEW: 'Standard Table View',
  VIRTUALIZED_GRID: 'Virtualized Grid Visualizer',
  HIERARCHY_TREE: 'Office & Department Hierarchy Tree',
} as const;

/**
 * Supported view mode keys for AssetToolbar
 */
export const ASSET_TOOLBAR_MODES = {
  TABLE: 'table',
  VIRTUALIZED: 'virtualized',
  TREE: 'tree',
} as const;
