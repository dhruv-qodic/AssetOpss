import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AssetVisualizer } from '@/components/assets/AssetVisualizer';
import { MOCK_ASSETS } from '@/mocks/seed/assets';
import { useAssetStore } from '@/store/useAssetStore';

vi.mock('@tanstack/react-virtual', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-virtual')>();
  return {
    ...actual,
    useVirtualizer: ({ count }: { count: number }) => ({
      getTotalSize: () => count * 56,
      getVirtualItems: () =>
        Array.from({ length: Math.min(count, 15) }, (_, index) => ({
          index,
          start: index * 56,
          size: 56,
          key: index,
        })),
    }),
  };
});

describe('AssetVisualizer Row Selection', () => {
  beforeEach(() => {
    useAssetStore.setState({ selectedAssetIds: [] });
  });

  it('should highlight row when clicked and update selection state', async () => {
    const user = userEvent.setup();
    render(<AssetVisualizer assets={MOCK_ASSETS} />);

    // Find row for A1001
    const firstRowText = screen.getByText('A1001');
    const firstRow = firstRowText.closest('[data-selected]') as HTMLElement;
    expect(firstRow).toBeInTheDocument();
    expect(firstRow).toHaveAttribute('data-selected', 'false');

    // Click the row
    await user.click(firstRowText);

    // Row should now be selected and highlighted
    expect(firstRow).toHaveAttribute('data-selected', 'true');
    expect(firstRow).toHaveAttribute('aria-selected', 'true');
    expect(firstRow.className).toContain('border-l-blue-600');
    expect(screen.getByText('1 row selected')).toBeInTheDocument();
  });

  it('should deselect a row when clicked a second time', async () => {
    const user = userEvent.setup();
    render(<AssetVisualizer assets={MOCK_ASSETS} />);

    const firstRowText = screen.getByText('A1001');
    const firstRow = firstRowText.closest('[data-selected]') as HTMLElement;

    // Click once to select
    await user.click(firstRowText);
    expect(firstRow).toHaveAttribute('data-selected', 'true');

    // Click again to deselect
    await user.click(firstRowText);
    expect(firstRow).toHaveAttribute('data-selected', 'false');
    expect(screen.queryByText('1 row selected')).not.toBeInTheDocument();
  });

  it('should select new row and deselect old row when a different row is clicked', async () => {
    const user = userEvent.setup();
    render(<AssetVisualizer assets={MOCK_ASSETS} />);

    const firstRowText = screen.getByText('A1001');
    const secondRowText = screen.getByText('A1002');
    const firstRow = firstRowText.closest('[data-selected]') as HTMLElement;
    const secondRow = secondRowText.closest('[data-selected]') as HTMLElement;

    // Select first row
    await user.click(firstRowText);
    expect(firstRow).toHaveAttribute('data-selected', 'true');
    expect(secondRow).toHaveAttribute('data-selected', 'false');

    // Click second row
    await user.click(secondRowText);
    expect(firstRow).toHaveAttribute('data-selected', 'false');
    expect(secondRow).toHaveAttribute('data-selected', 'true');
  });

  it('should render warranty expiry header and status indicators', () => {
    const today = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    const testAssets = [
      {
        ...MOCK_ASSETS[0],
        id: 'vis_test_1',
        assetId: 'VIS-01',
        warrantyExpiry: toIso(
          new Date(today.getFullYear(), today.getMonth(), today.getDate() + 10),
        ),
      },
      {
        ...MOCK_ASSETS[1],
        id: 'vis_test_2',
        assetId: 'VIS-02',
        warrantyExpiry: toIso(
          new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10),
        ),
      },
      {
        ...MOCK_ASSETS[2],
        id: 'vis_test_3',
        assetId: 'VIS-03',
        warrantyExpiry: toIso(new Date(today.getFullYear() + 2, today.getMonth(), today.getDate())),
      },
    ];

    render(<AssetVisualizer assets={testAssets} />);

    // Header check
    expect(screen.getByText(/Warranty/i)).toBeInTheDocument();

    // Upcoming indicator check
    expect(screen.getByTestId('visualizer-warranty-upcoming-vis_test_1')).toBeInTheDocument();

    // Expired indicator check
    expect(screen.getByTestId('visualizer-warranty-expired-vis_test_2')).toBeInTheDocument();
  });

  it('should allow selecting multiple rows via checkboxes and update store selectedAssetIds', async () => {
    const user = userEvent.setup();
    render(<AssetVisualizer assets={MOCK_ASSETS} />);

    const firstCheckbox = screen.getByTestId(`visualizer-checkbox-${MOCK_ASSETS[0].id}`);
    const secondCheckbox = screen.getByTestId(`visualizer-checkbox-${MOCK_ASSETS[1].id}`);

    // Check first asset
    await user.click(firstCheckbox);
    expect(useAssetStore.getState().selectedAssetIds).toContain(MOCK_ASSETS[0].id);

    // Check second asset
    await user.click(secondCheckbox);
    expect(useAssetStore.getState().selectedAssetIds).toContain(MOCK_ASSETS[0].id);
    expect(useAssetStore.getState().selectedAssetIds).toContain(MOCK_ASSETS[1].id);

    // Header banner shows count
    expect(screen.getByText('2 rows selected')).toBeInTheDocument();

    // Deselect first asset
    await user.click(firstCheckbox);
    expect(useAssetStore.getState().selectedAssetIds).not.toContain(MOCK_ASSETS[0].id);
    expect(useAssetStore.getState().selectedAssetIds).toContain(MOCK_ASSETS[1].id);
  });

  it('should toggle all rows when clicking header checkbox', async () => {
    const user = userEvent.setup();
    render(<AssetVisualizer assets={MOCK_ASSETS.slice(0, 3)} />);

    const headerCheckbox = screen.getByTestId('visualizer-header-checkbox');

    // Click header checkbox to select all
    await user.click(headerCheckbox);
    expect(useAssetStore.getState().selectedAssetIds.length).toBe(3);

    // Click again to deselect all
    await user.click(headerCheckbox);
    expect(useAssetStore.getState().selectedAssetIds.length).toBe(0);
  });
});
