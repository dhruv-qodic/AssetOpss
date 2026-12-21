import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { WarrantySummaryCards } from '@/components/assets/WarrantySummaryCards';
import { useAssetStore } from '@/store/useAssetStore';
import type { Asset } from '@/types/asset';

const pad = (n: number) => String(n).padStart(2, '0');
const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

describe('WarrantySummaryCards Component', () => {
  const now = new Date();
  const todayIso = toIso(now);
  const yesterdayIso = toIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const expired10DaysAgoIso = toIso(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - 10),
  );
  const tomorrowIso = toIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const in30DaysIso = toIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 30));
  const in31DaysIso = toIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 31));
  const in60DaysIso = toIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 60));

  const baseAsset = (id: string, warrantyExpiry?: string): Asset => ({
    id,
    assetId: `A${id}`,
    name: `Asset ${id}`,
    category: 'Laptop',
    status: 'Available',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    serialNumber: `SN-${id}`,
    warrantyExpiry,
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
  });

  beforeEach(() => {
    useAssetStore.setState({ assets: [] });
  });

  it('should render both summary cards with titles and subtitles', () => {
    render(<WarrantySummaryCards assets={[]} />);

    expect(screen.getByTestId('warranty-ending-soon-card')).toBeInTheDocument();
    expect(screen.getByText('Warranty Ending Soon')).toBeInTheDocument();
    expect(screen.getByText('Within next 30 days')).toBeInTheDocument();

    expect(screen.getByTestId('warranty-expired-card')).toBeInTheDocument();
    expect(screen.getByText('Warranty Expired')).toBeInTheDocument();
    expect(screen.getByText('Warranty date has passed')).toBeInTheDocument();
  });

  it('should count warranties expiring today and within 30 days correctly', () => {
    const assets: Asset[] = [
      baseAsset('1', todayIso), // today (0 days) -> expiring soon
      baseAsset('2', tomorrowIso), // tomorrow (1 day) -> expiring soon
      baseAsset('3', in30DaysIso), // in 30 days (last day of window) -> expiring soon
    ];

    render(<WarrantySummaryCards assets={assets} />);

    expect(screen.getByTestId('warranty-ending-soon-count')).toHaveTextContent('3');
    expect(screen.getByTestId('warranty-expired-count')).toHaveTextContent('0');
  });

  it('should count warranties before today as expired', () => {
    const assets: Asset[] = [
      baseAsset('1', yesterdayIso), // yesterday (-1 day) -> expired
      baseAsset('2', expired10DaysAgoIso), // 10 days ago (-10 days) -> expired
    ];

    render(<WarrantySummaryCards assets={assets} />);

    expect(screen.getByTestId('warranty-ending-soon-count')).toHaveTextContent('0');
    expect(screen.getByTestId('warranty-expired-count')).toHaveTextContent('2');
  });

  it('should exclude warranties beyond 30 days from upcoming count', () => {
    const assets: Asset[] = [
      baseAsset('1', in31DaysIso), // 31 days -> active (not upcoming)
      baseAsset('2', in60DaysIso), // 60 days -> active (not upcoming)
    ];

    render(<WarrantySummaryCards assets={assets} />);

    expect(screen.getByTestId('warranty-ending-soon-count')).toHaveTextContent('0');
    expect(screen.getByTestId('warranty-expired-count')).toHaveTextContent('0');
  });

  it('should exclude missing, blank, and invalid warranty dates from both counts', () => {
    const assets: Asset[] = [
      baseAsset('1', undefined),
      baseAsset('2', ''),
      baseAsset('3', '   '),
      baseAsset('4', 'not-a-valid-date'),
      baseAsset('5', 'Valid (Until Apr 2027)'),
    ];

    render(<WarrantySummaryCards assets={assets} />);

    expect(screen.getByTestId('warranty-ending-soon-count')).toHaveTextContent('0');
    expect(screen.getByTestId('warranty-expired-count')).toHaveTextContent('0');
  });

  it('should dynamically update counts when underlying asset store data changes', () => {
    act(() => {
      useAssetStore.setState({
        assets: [baseAsset('1', todayIso)],
      });
    });

    const { rerender } = render(<WarrantySummaryCards />);

    expect(screen.getByTestId('warranty-ending-soon-count')).toHaveTextContent('1');
    expect(screen.getByTestId('warranty-expired-count')).toHaveTextContent('0');

    // Add an expired asset to the store
    act(() => {
      useAssetStore.setState({
        assets: [baseAsset('1', todayIso), baseAsset('2', yesterdayIso)],
      });
    });

    rerender(<WarrantySummaryCards />);

    expect(screen.getByTestId('warranty-ending-soon-count')).toHaveTextContent('1');
    expect(screen.getByTestId('warranty-expired-count')).toHaveTextContent('1');
  });

  it('should call onViewEndingSoon when clicking Ending Soon card or button', () => {
    const onViewEndingSoon = vi.fn();
    render(<WarrantySummaryCards assets={[]} onViewEndingSoon={onViewEndingSoon} />);

    // Click card
    const card = screen.getByTestId('warranty-ending-soon-card');
    card.click();
    expect(onViewEndingSoon).toHaveBeenCalledTimes(1);

    // Click button
    const button = screen.getByTestId('warranty-ending-soon-button');
    button.click();
    expect(onViewEndingSoon).toHaveBeenCalledTimes(2);
  });

  it('should call onViewExpired when clicking Expired card or button', () => {
    const onViewExpired = vi.fn();
    render(<WarrantySummaryCards assets={[]} onViewExpired={onViewExpired} />);

    // Click card
    const card = screen.getByTestId('warranty-expired-card');
    card.click();
    expect(onViewExpired).toHaveBeenCalledTimes(1);

    // Click button
    const button = screen.getByTestId('warranty-expired-button');
    button.click();
    expect(onViewExpired).toHaveBeenCalledTimes(2);
  });

  it('should visually highlight active card when activeFilter is set', () => {
    const { rerender } = render(<WarrantySummaryCards assets={[]} activeFilter="30-days" />);

    const endingSoonCard = screen.getByTestId('warranty-ending-soon-card');
    expect(endingSoonCard.className).toContain('ring-2 ring-amber-500');

    rerender(<WarrantySummaryCards assets={[]} activeFilter="expired" />);

    const expiredCard = screen.getByTestId('warranty-expired-card');
    expect(expiredCard.className).toContain('ring-2 ring-rose-500');
  });
});
