import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ReportsFilterBar } from '@/components/reports/ReportsFilterBar';

describe('ReportsFilterBar Component', () => {
  const setReportTypeMock = vi.fn();
  const setTimeRangeMock = vi.fn();
  const setDepartmentMock = vi.fn();
  const onGenerateReportMock = vi.fn();

  it('should render filter labels and Generate Report action button', () => {
    render(
      <ReportsFilterBar
        reportType="Asset Overview"
        setReportType={setReportTypeMock}
        timeRange="Last 30 Days"
        setTimeRange={setTimeRangeMock}
        department="All"
        setDepartment={setDepartmentMock}
        onGenerateReport={onGenerateReportMock}
      />,
    );

    expect(screen.getByText('Report Type')).toBeInTheDocument();
    expect(screen.getByText('Time Range')).toBeInTheDocument();
    expect(screen.getByText('Department')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /generate report/i })).toBeInTheDocument();
  });

  it('should trigger onGenerateReport when Generate Report button is clicked', () => {
    render(
      <ReportsFilterBar
        reportType="Asset Overview"
        setReportType={setReportTypeMock}
        timeRange="Last 30 Days"
        setTimeRange={setTimeRangeMock}
        department="All"
        setDepartment={setDepartmentMock}
        onGenerateReport={onGenerateReportMock}
      />,
    );

    const generateBtn = screen.getByRole('button', { name: /generate report/i });
    fireEvent.click(generateBtn);
    expect(onGenerateReportMock).toHaveBeenCalledTimes(1);
  });
});
