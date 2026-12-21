import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { SettingsTabSkeleton } from '@/components/settings/SettingsTabSkeleton';

describe('SettingsTabSkeleton Component', () => {
  it('should render pulse animation skeleton container', () => {
    const { container } = render(<SettingsTabSkeleton />);

    const skeletonRoot = container.firstChild as HTMLElement;
    expect(skeletonRoot).toBeInTheDocument();
    expect(skeletonRoot).toHaveClass('animate-pulse');
  });
});
