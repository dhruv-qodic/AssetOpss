import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DatePicker } from '../date-picker';
import { useThemeStore } from '@/store/useThemeStore';

describe('DatePicker Component', () => {
  beforeEach(() => {
    useThemeStore.setState({
      theme: 'light',
      themeColor: 'blue',
      dateFormat: 'YYYY-MM-DD',
    });
  });

  it('should render date picker input with initial value and placeholder', () => {
    render(
      <DatePicker id="test-date" name="testDate" value="2026-11-04" placeholder="YYYY-MM-DD" />,
    );

    const input = screen.getByPlaceholderText('YYYY-MM-DD');
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue('2026-11-04');
    expect(input).toHaveAttribute('name', 'testDate');
    expect(input).toHaveAttribute('id', 'test-date');
  });

  it('should open calendar popover when clicking the calendar icon button', () => {
    render(<DatePicker value="2026-11-04" />);

    const triggerBtn = screen.getByRole('button', { name: /change date|choose date/i });
    fireEvent.click(triggerBtn);

    // Calendar should be visible with month dropdown
    expect(screen.getByLabelText(/choose the month/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/choose the year/i)).toBeInTheDocument();
  });

  it('should open calendar popover when clicking the date input field directly', () => {
    render(<DatePicker placeholder="YYYY-MM-DD" value="2026-11-04" />);

    const input = screen.getByPlaceholderText('YYYY-MM-DD');
    fireEvent.click(input);

    // Calendar should open directly
    expect(screen.getByLabelText(/choose the month/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/choose the year/i)).toBeInTheDocument();
  });

  it('should support side prop to open above or below the input field', () => {
    const { rerender } = render(<DatePicker value="2026-11-04" side="top" />);

    const triggerBtn = screen.getByRole('button', { name: /change date|choose date/i });
    fireEvent.click(triggerBtn);

    expect(screen.getByLabelText(/choose the month/i)).toBeInTheDocument();

    rerender(<DatePicker value="2026-11-04" side="bottom" />);
    expect(screen.getByLabelText(/choose the month/i)).toBeInTheDocument();
  });

  it('should allow user to easily switch month and year in the popover', () => {
    render(<DatePicker value="2026-11-04" fromYear={2020} toYear={2030} />);

    // Open popover
    fireEvent.click(screen.getByRole('button', { name: /change date|choose date/i }));

    const monthSelect = screen.getByLabelText(/choose the month/i);
    const yearSelect = screen.getByLabelText(/choose the year/i);

    expect(monthSelect).toHaveValue('10'); // November (0-indexed)
    expect(yearSelect).toHaveValue('2026');

    // Switch month to December (11)
    fireEvent.change(monthSelect, { target: { value: '11' } });
    expect(monthSelect).toHaveValue('11');

    // Switch year to 2028
    fireEvent.change(yearSelect, { target: { value: '2028' } });
    expect(yearSelect).toHaveValue('2028');
  });

  it('should update value and invoke onChange when selecting a day in the calendar', () => {
    const handleChange = vi.fn();
    render(<DatePicker value="2026-11-04" onChange={handleChange} />);

    // Open popover
    fireEvent.click(screen.getByRole('button', { name: /change date|choose date/i }));

    // Click 18th
    const dayBtn = screen.getByRole('button', { name: /18th/i });
    fireEvent.click(dayBtn);

    expect(handleChange).toHaveBeenCalledWith('2026-11-18', expect.anything());
  });

  it('should support manual typing into the input field', () => {
    const handleChange = vi.fn();
    render(<DatePicker placeholder="YYYY-MM-DD" onChange={handleChange} />);

    const input = screen.getByPlaceholderText('YYYY-MM-DD');
    fireEvent.change(input, { target: { value: '2025-08-20' } });

    expect(handleChange).toHaveBeenCalledWith('2025-08-20', expect.anything());
    expect(input).toHaveValue('2025-08-20');
  });

  it('should select today when clicking the Today button in shortcuts', () => {
    const handleChange = vi.fn();
    render(<DatePicker value="2024-01-01" onChange={handleChange} showShortcuts={true} />);

    // Open popover
    fireEvent.click(screen.getByRole('button', { name: /change date|choose date/i }));

    const todayBtn = screen.getByRole('button', { name: /today/i });
    expect(todayBtn).toBeInTheDocument();

    fireEvent.click(todayBtn);
    expect(handleChange).toHaveBeenCalled();

    const todayIso = new Date().toISOString().split('T')[0];
    expect(handleChange.mock.calls[0][0]).toBe(todayIso);
  });

  it('should clear value when clicking the Clear button', () => {
    const handleChange = vi.fn();
    render(
      <DatePicker
        value="2026-11-04"
        onChange={handleChange}
        showShortcuts={true}
        clearable={true}
      />,
    );

    // Open popover
    fireEvent.click(screen.getByRole('button', { name: /change date|choose date/i }));

    const clearBtn = screen.getByRole('button', { name: /clear/i });
    expect(clearBtn).toBeInTheDocument();

    fireEvent.click(clearBtn);
    expect(handleChange).toHaveBeenCalledWith('', expect.anything());
  });

  it('should enforce min and max constraints', () => {
    render(
      <DatePicker value="2026-11-15" min="2026-11-10" max="2026-11-20" placeholder="YYYY-MM-DD" />,
    );

    const input = screen.getByPlaceholderText('YYYY-MM-DD');
    expect(input).toHaveAttribute('min', '2026-11-10');
    expect(input).toHaveAttribute('max', '2026-11-20');

    // Open popover to verify calendar disabled states
    fireEvent.click(screen.getByRole('button', { name: /change date|choose date/i }));

    // Day November 5th is before min (2026-11-10) -> disabled
    expect(screen.getByRole('button', { name: /November 5th/i })).toBeDisabled();

    // Day November 15th is between min and max -> enabled
    expect(screen.getByRole('button', { name: /November 15th/i })).not.toBeDisabled();

    // Day November 25th is after max (2026-11-20) -> disabled
    expect(screen.getByRole('button', { name: /November 25th/i })).toBeDisabled();
  });

  it('should support disabled state', () => {
    render(<DatePicker disabled value="2026-11-04" placeholder="YYYY-MM-DD" />);

    const input = screen.getByPlaceholderText('YYYY-MM-DD');
    expect(input).toBeDisabled();

    const triggerBtn = screen.getByRole('button', { name: /change date|choose date/i });
    expect(triggerBtn).toBeDisabled();
  });

  it('should adapt to theme color changes', () => {
    useThemeStore.setState({ themeColor: 'purple', theme: 'dark' });

    const { rerender } = render(<DatePicker value="2026-11-04" />);
    expect(screen.getByRole('button', { name: /change date|choose date/i })).toBeInTheDocument();

    useThemeStore.setState({ themeColor: 'green', theme: 'light' });
    rerender(<DatePicker value="2026-11-04" />);
    expect(screen.getByRole('button', { name: /change date|choose date/i })).toBeInTheDocument();
  });
});
