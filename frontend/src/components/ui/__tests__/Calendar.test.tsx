import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Calendar } from '../calendar';

describe('Calendar Component (react-day-picker)', () => {
  it('should render calendar with month and year dropdown navigation', () => {
    render(
      <Calendar
        mode="single"
        captionLayout="dropdown"
        month={new Date(2026, 10, 1)} // Nov 2026
        fromYear={2020}
        toYear={2030}
      />,
    );

    // Verify Month dropdown is present with "November" selected
    const monthSelect = screen.getByLabelText(/choose the month/i);
    expect(monthSelect).toBeInTheDocument();
    expect(monthSelect).toHaveValue('10'); // 0-indexed: Nov is 10

    // Verify Year dropdown is present with "2026" selected
    const yearSelect = screen.getByLabelText(/choose the year/i);
    expect(yearSelect).toBeInTheDocument();
    expect(yearSelect).toHaveValue('2026');

    // Verify navigation buttons
    expect(screen.getByLabelText(/previous month/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/next month/i)).toBeInTheDocument();
  });

  it('should allow user to easily switch month via dropdown', () => {
    const onMonthChange = vi.fn<(date: Date) => void>();
    render(
      <Calendar
        mode="single"
        captionLayout="dropdown"
        month={new Date(2026, 10, 1)}
        onMonthChange={onMonthChange}
        fromYear={2020}
        toYear={2030}
      />,
    );

    const monthSelect = screen.getByLabelText(/choose the month/i);
    // Switch to March (index 2)
    fireEvent.change(monthSelect, { target: { value: '2' } });

    expect(onMonthChange).toHaveBeenCalled();
    const [calledDate] = onMonthChange.mock.calls[0];
    expect(calledDate.getMonth()).toBe(2);
  });

  it('should allow user to easily switch year via dropdown', () => {
    const onMonthChange = vi.fn<(date: Date) => void>();
    render(
      <Calendar
        mode="single"
        captionLayout="dropdown"
        month={new Date(2026, 10, 1)}
        onMonthChange={onMonthChange}
        fromYear={2020}
        toYear={2030}
      />,
    );

    const yearSelect = screen.getByLabelText(/choose the year/i);
    // Switch to 2028
    fireEvent.change(yearSelect, { target: { value: '2028' } });

    expect(onMonthChange).toHaveBeenCalled();
    const [calledDate] = onMonthChange.mock.calls[0];
    expect(calledDate.getFullYear()).toBe(2028);
  });

  it('should allow selecting a date when clicking a day button', () => {
    const onSelect = vi.fn<(date: Date | undefined) => void>();
    render(
      <Calendar
        mode="single"
        selected={new Date(2026, 10, 4)}
        onSelect={onSelect}
        month={new Date(2026, 10, 1)}
      />,
    );

    // Find day button for 15th
    const dayButton = screen.getByRole('button', { name: /15th/i });
    expect(dayButton).toBeInTheDocument();

    fireEvent.click(dayButton);
    expect(onSelect).toHaveBeenCalled();
    const [selectedDate] = onSelect.mock.calls[0];
    expect(selectedDate?.getDate()).toBe(15);
    expect(selectedDate?.getMonth()).toBe(10);
  });

  it('should disable dates before min date when disabled matcher is passed', () => {
    const minDate = new Date(2026, 10, 10);
    render(<Calendar mode="single" month={new Date(2026, 10, 1)} disabled={{ before: minDate }} />);

    // 5th should be disabled
    const day5 = screen.getByRole('button', { name: /November 5th/i });
    expect(day5).toBeDisabled();

    // 15th should be enabled
    const day15 = screen.getByRole('button', { name: /November 15th/i });
    expect(day15).not.toBeDisabled();
  });

  it('should render with dynamic theme primary accent classes', () => {
    const { container } = render(
      <Calendar mode="single" selected={new Date(2026, 10, 4)} month={new Date(2026, 10, 1)} />,
    );

    // Selected cell should have rdp-selected class and aria-selected="true"
    const selectedCell = container.querySelector('.rdp-selected');
    expect(selectedCell).toBeInTheDocument();
    expect(selectedCell).toHaveAttribute('aria-selected', 'true');
  });
});
