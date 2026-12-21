import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeDropdown } from '@/components/common/ThemeDropdown';
import { useThemeStore } from '@/store/useThemeStore';

describe('ThemeDropdown Component', () => {
  beforeEach(() => {
    useThemeStore.setState({
      theme: 'system',
      resolvedTheme: 'light',
    });
  });

  it('should render trigger button with theme selector label', () => {
    render(<ThemeDropdown />);

    const triggerBtn = screen.getByRole('button', { name: /theme selector/i });
    expect(triggerBtn).toBeInTheDocument();
  });

  it('should open dropdown menu when trigger is clicked and allow theme selection', () => {
    render(<ThemeDropdown />);

    const triggerBtn = screen.getByRole('button', { name: /theme selector/i });
    fireEvent.click(triggerBtn);

    expect(screen.getByRole('menu')).toBeInTheDocument();

    const darkOption = screen.getByRole('menuitem', { name: /dark/i });
    fireEvent.click(darkOption);

    expect(useThemeStore.getState().theme).toBe('dark');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('should close menu when escape key is pressed', () => {
    render(<ThemeDropdown />);

    const triggerBtn = screen.getByRole('button', { name: /theme selector/i });
    fireEvent.click(triggerBtn);
    expect(screen.getByRole('menu')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
