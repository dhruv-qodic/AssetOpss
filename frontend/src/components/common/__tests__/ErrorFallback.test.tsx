import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorFallback, WidgetErrorFallback } from '@/components/common/ErrorFallback';

describe('ErrorFallback Components', () => {
  const resetErrorBoundaryMock = vi.fn();
  const mockError = new Error('Database connection failed');

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page-level ErrorFallback with error message and reset button', () => {
    render(
      <ErrorFallback
        error={mockError}
        resetErrorBoundary={resetErrorBoundaryMock}
        title="Custom Error Title"
      />,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Custom Error Title')).toBeInTheDocument();
    expect(screen.getByText('Database connection failed')).toBeInTheDocument();

    const tryAgainBtn = screen.getByRole('button', { name: /try again/i });
    fireEvent.click(tryAgainBtn);
    expect(resetErrorBoundaryMock).toHaveBeenCalledTimes(1);
  });

  it('should render WidgetErrorFallback with widget title and reload button', () => {
    render(
      <WidgetErrorFallback
        error={mockError}
        resetErrorBoundary={resetErrorBoundaryMock}
        widgetTitle="Analytics Chart"
      />,
    );

    expect(screen.getByTestId('widget-error-boundary')).toBeInTheDocument();
    expect(screen.getByText('Failed to load Analytics Chart')).toBeInTheDocument();
    expect(screen.getByText('Database connection failed')).toBeInTheDocument();

    const reloadBtn = screen.getByTestId('widget-reload-button');
    fireEvent.click(reloadBtn);
    expect(resetErrorBoundaryMock).toHaveBeenCalledTimes(1);
  });

  it('should render Go to Dashboard button when showDashboardButton is true', () => {
    const onGoToDashboardMock = vi.fn();
    render(
      <ErrorFallback
        error={mockError}
        resetErrorBoundary={resetErrorBoundaryMock}
        showDashboardButton={true}
        onGoToDashboard={onGoToDashboardMock}
      />,
    );

    const dashboardBtn = screen.getByRole('button', { name: /back to dashboard/i });
    expect(dashboardBtn).toBeInTheDocument();
    fireEvent.click(dashboardBtn);
    expect(onGoToDashboardMock).toHaveBeenCalledTimes(1);
  });
});
