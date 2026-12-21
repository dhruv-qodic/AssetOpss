import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EmployeeRequestTable } from '@/components/employee/EmployeeRequestTable';
import type { EmployeeAssetRequest } from '@/types/employeePortal';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

const mockRequests: EmployeeAssetRequest[] = [
  {
    id: 'req_1',
    requestId: 'REQ-1001',
    employeeId: 'emp_001',
    employeeName: 'John Doe',
    employeeEmail: 'john@company.com',
    department: 'Engineering',
    type: 'NEW_HARDWARE',
    title: 'Secondary 27" Display',
    description: 'Need a second monitor for dual screen workflow.',
    priority: 'HIGH',
    status: 'PENDING',
    createdAt: '2024-03-01T10:00:00Z',
    updatedAt: '2024-03-01T10:00:00Z',
    workflowMode: 'NEW_ASSET',
  },
  {
    id: 'req_2',
    requestId: 'REQ-1002',
    employeeId: 'emp_001',
    employeeName: 'John Doe',
    employeeEmail: 'john@company.com',
    department: 'Engineering',
    type: 'MAINTENANCE',
    title: 'Flickering Screen and Trackpad Glitch',
    description: 'Internal display intermittently flickers.',
    priority: 'CRITICAL',
    status: 'REVIEWED',
    isReviewed: true,
    createdAt: '2024-03-02T11:00:00Z',
    updatedAt: '2024-03-02T11:00:00Z',
    workflowMode: 'REPORT_ISSUE',
    assetName: 'MacBook Pro 16',
  },
];

describe('EmployeeRequestTable Redesign', () => {
  it('standardizes and aligns table header titles with whitespace-nowrap so longer titles stay on a single row without wrapping', () => {
    render(<EmployeeRequestTable requests={mockRequests} onViewDetails={vi.fn()} />);

    const headers = screen.getAllByRole('columnheader');
    expect(headers).toHaveLength(8);

    // Verify all 8 column headers are present
    expect(screen.getByRole('columnheader', { name: /REQUEST ID/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /TYPE/i })).toBeInTheDocument();
    expect(
      screen.getByRole('columnheader', { name: /SUBJECT & DESCRIPTION/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /PRIORITY/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /LIFECYCLE PROGRESS/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /STATUS/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /CREATED DATE/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /ACTIONS/i })).toBeInTheDocument();

    // Verify each header has whitespace-nowrap applied so longer titles stay on a single row
    headers.forEach((header) => {
      expect(header.className).toContain('whitespace-nowrap');
    });

    // Verify ACTIONS column header is right-aligned
    const actionsHeader = screen.getByRole('columnheader', { name: /ACTIONS/i });
    expect(actionsHeader.className).toContain('text-right');
  });

  it('applies the custom theme scrollbar styling class (theme-scrollbar) to the table container', () => {
    const { container } = render(
      <EmployeeRequestTable requests={mockRequests} onViewDetails={vi.fn()} />,
    );

    const scrollContainer = container.querySelector('.theme-scrollbar');
    expect(scrollContainer).toBeInTheDocument();
    expect(scrollContainer?.className).toContain('overflow-x-auto');
  });

  it('renders icon-only action buttons in the Actions column and does not render text buttons', () => {
    const handleViewDetails = vi.fn();
    const handleDeleteRequest = vi.fn();

    render(
      <EmployeeRequestTable
        requests={mockRequests}
        onViewDetails={handleViewDetails}
        onDeleteRequest={handleDeleteRequest}
      />,
    );

    // Verify text button "View Details" text node is NOT rendered as visible button text
    // (Only icon-only button with aria-label/tooltip)
    const viewButtons = screen.getAllByRole('button', { name: /View Details/i });
    expect(viewButtons).toHaveLength(2);

    // Action buttons must have icon size classes
    viewButtons.forEach((btn) => {
      expect(btn.className).toContain('size-8');
      expect(btn.querySelector('svg')).toBeInTheDocument();
      // Should not contain visible text elements inside the button itself
      expect(btn.textContent).toBe('');
    });

    // Delete buttons
    const deleteButtons = screen.getAllByRole('button', { name: /Delete/i });
    expect(deleteButtons).toHaveLength(2);
    deleteButtons.forEach((btn) => {
      expect(btn.className).toContain('size-8');
      expect(btn.querySelector('svg')).toBeInTheDocument();
    });

    // Clicking the view button triggers callback
    fireEvent.click(viewButtons[0]);
    expect(handleViewDetails).toHaveBeenCalledWith(mockRequests[0]);

    // Clicking the delete button triggers callback
    fireEvent.click(deleteButtons[1]);
    expect(handleDeleteRequest).toHaveBeenCalledWith(mockRequests[1]);
  });

  it('supports interactive column header sorting when onSort callback is provided', () => {
    const handleSort = vi.fn();

    render(
      <EmployeeRequestTable
        requests={mockRequests}
        onViewDetails={vi.fn()}
        sortField="createdAt"
        sortDirection="desc"
        onSort={handleSort}
      />,
    );

    const requestIdHeaderBtn = screen.getByRole('button', { name: /^REQUEST ID$/i });
    fireEvent.click(requestIdHeaderBtn);
    expect(handleSort).toHaveBeenCalledWith('requestId');

    const priorityHeaderBtn = screen.getByRole('button', { name: /^PRIORITY$/i });
    fireEvent.click(priorityHeaderBtn);
    expect(handleSort).toHaveBeenCalledWith('priority');
  });

  it('copies the request ID to the clipboard when clicking the copy button', () => {
    const writeTextSpy = vi.fn().mockImplementation(() => Promise.resolve());
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextSpy,
      },
    });

    render(<EmployeeRequestTable requests={mockRequests} onViewDetails={vi.fn()} />);

    const copyBtn = screen.getByRole('button', { name: /Copy Request ID REQ-1001/i });
    fireEvent.click(copyBtn);

    expect(writeTextSpy).toHaveBeenCalledWith('REQ-1001');
  });
});
