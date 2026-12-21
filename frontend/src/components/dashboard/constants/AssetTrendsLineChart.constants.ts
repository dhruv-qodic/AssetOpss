/**
 * @description: Constants, configuration values, and text strings for AssetTrendsLineChart component
 */
export const ASSET_TRENDS_LINE_CHART_TEXT = {
  TITLE: 'Fleet Growth & Allocation Trend',
  getTimeframeText: (timeRange: string) => `Timeframe: ${timeRange}`,
  BADGE: 'Line Chart',
  TOTAL_FLEET: 'Total Fleet',
  ASSIGNED: 'Assigned',
} as const;
