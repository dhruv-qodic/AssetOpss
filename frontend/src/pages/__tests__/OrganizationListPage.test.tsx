import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import i18n from '@/i18n';
import OrganizationListPage from '@/pages/OrganizationListPage';
import { describe, it, expect, beforeEach } from 'vitest';
import { useCategoryStore } from '@/store/useCategoryStore';
import { useDepartmentStore } from '@/store/useDepartmentStore';
import { useLocationStore } from '@/store/useLocationStore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_DEPARTMENTS,
  DEFAULT_LOCATIONS,
} from '@/constant/organization.constants';

const renderComponent = () =>
  render(
    <MemoryRouter initialEntries={['/settings/organization']}>
      <OrganizationListPage />
    </MemoryRouter>,
  );

describe('OrganizationListPage Component', () => {
  beforeEach(() => {
    useCategoryStore.setState({ categories: DEFAULT_CATEGORIES });
    useDepartmentStore.setState({ departments: DEFAULT_DEPARTMENTS });
    useLocationStore.setState({ locations: DEFAULT_LOCATIONS });
  });

  it('should render breadcrumb navigation, title, and reset button', () => {
    renderComponent();

    // Breadcrumbs & Title
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getAllByText('Organization Lists').length).toBeGreaterThanOrEqual(2);

    // Header Title and Subtitle
    expect(
      screen.getByRole('heading', { level: 1, name: 'Organization Lists' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Manage the values used across assets, employees, and reports.'),
    ).toBeInTheDocument();

    // Reset button
    expect(screen.getByRole('button', { name: /Reset to defaults/i })).toBeInTheDocument();
  });

  it('should display the live info banner', () => {
    renderComponent();

    expect(
      screen.getByText(
        'Organization values will update across all dropdowns and filters immediately.',
      ),
    ).toBeInTheDocument();
  });

  it('should render all three organization cards with correct default items', () => {
    renderComponent();

    // Cards
    expect(screen.getByRole('heading', { level: 2, name: 'Asset Categories' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Office Locations' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Departments' })).toBeInTheDocument();

    // Categories
    expect(screen.getByText('Laptop')).toBeInTheDocument();
    expect(screen.getByText('Desktop')).toBeInTheDocument();
    expect(screen.getByText('Printer')).toBeInTheDocument();
    expect(screen.getByText('New')).toBeInTheDocument();

    // Locations
    expect(screen.getByText('Ahmedabad HQ')).toBeInTheDocument();
    expect(screen.getByText('Pune Office')).toBeInTheDocument();

    // Departments
    expect(screen.getByText('IT')).toBeInTheDocument();
    expect(screen.getByText('Finance')).toBeInTheDocument();
  });

  it('should filter items when typing into category search input', () => {
    renderComponent();

    const searchInput = screen.getByPlaceholderText('Search categories...');
    fireEvent.change(searchInput, { target: { value: 'Laptop' } });

    expect(screen.getByText('Laptop')).toBeInTheDocument();
    expect(screen.queryByText('Monitor')).not.toBeInTheDocument();
    expect(screen.queryByText('Desktop')).not.toBeInTheDocument();
  });

  it('should open Add Category modal with validation and purpose description', () => {
    renderComponent();

    const addBtn = screen.getByRole('button', { name: 'Add Category' });
    fireEvent.click(addBtn);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Add Category' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g. Category')).toBeInTheDocument();
    expect(screen.getByTestId('org-item-modal-purpose')).toHaveTextContent(
      'Categories help classify and track equipment types throughout active inventory',
    );
  });

  it('should dynamically add a new category and persist it in the store', async () => {
    renderComponent();

    const addBtn = screen.getByRole('button', { name: 'Add Category' });
    fireEvent.click(addBtn);

    const input = screen.getByPlaceholderText('e.g. Category');
    fireEvent.change(input, { target: { value: 'Server Rack' } });

    const modal = screen.getByRole('dialog');
    const submitBtn = within(modal).getByRole('button', { name: 'Add Category' });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('Server Rack')).toBeInTheDocument();
    });

    const storeCategories = useCategoryStore.getState().categories;
    expect(storeCategories.some((c) => c.name === 'Server Rack')).toBe(true);
  });

  it('should open Edit Category modal and update the category name', async () => {
    renderComponent();

    const editLaptopBtn = screen.getByRole('button', { name: 'Edit Laptop' });
    fireEvent.click(editLaptopBtn);

    expect(screen.getByText('Edit Category')).toBeInTheDocument();
    expect(screen.getByTestId('org-item-modal-purpose')).toHaveTextContent(
      'Renaming this category will immediately update all associated assets',
    );

    const input = screen.getByDisplayValue('Laptop');
    fireEvent.change(input, { target: { value: 'Workstation Laptop' } });

    const saveBtn = screen.getByRole('button', { name: 'Save Changes' });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText('Workstation Laptop')).toBeInTheDocument();
      expect(screen.queryByText('Laptop')).not.toBeInTheDocument();
    });
  });

  it('should open Delete confirmation modal and delete category when confirmed', async () => {
    renderComponent();

    const deleteLaptopBtn = screen.getByRole('button', { name: 'Delete Laptop' });
    fireEvent.click(deleteLaptopBtn);

    expect(screen.getByText('Delete Laptop?')).toBeInTheDocument();

    const confirmBtn = screen.getByRole('button', { name: 'Delete' });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(screen.queryByText('Laptop')).not.toBeInTheDocument();
    });

    const storeCategories = useCategoryStore.getState().categories;
    expect(storeCategories.some((c) => c.name === 'Laptop')).toBe(false);
  });

  it('should restore default categories when Reset to defaults is confirmed', async () => {
    // First modify store
    useCategoryStore.setState({
      categories: [{ id: 'custom-1', name: 'Custom Category' }],
    });

    renderComponent();
    expect(screen.getByText('Custom Category')).toBeInTheDocument();

    const resetBtn = screen.getByRole('button', { name: /Reset to defaults/i });
    fireEvent.click(resetBtn);

    expect(screen.getByText('Reset to defaults?')).toBeInTheDocument();

    const confirmBtn = screen.getByRole('button', { name: 'Reset Defaults' });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(screen.getByText('Laptop')).toBeInTheDocument();
      expect(screen.getByText('Desktop')).toBeInTheDocument();
      expect(screen.queryByText('Custom Category')).not.toBeInTheDocument();
    });

    const storeCategories = useCategoryStore.getState().categories;
    expect(storeCategories).toEqual(DEFAULT_CATEGORIES);
  });

  it('should dynamically add a new department and persist it in the department store', async () => {
    renderComponent();

    const addDeptBtn = screen.getByRole('button', { name: 'Add Department' });
    fireEvent.click(addDeptBtn);

    const input = screen.getByPlaceholderText('e.g. Department');
    fireEvent.change(input, { target: { value: 'Product Design' } });

    const modal = screen.getByRole('dialog');
    const submitBtn = within(modal).getByRole('button', { name: 'Add Department' });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('Product Design')).toBeInTheDocument();
    });

    const storeDepts = useDepartmentStore.getState().departments;
    expect(storeDepts.some((d) => d.name === 'Product Design')).toBe(true);
  });

  it('should open Edit Department modal and update the department name', async () => {
    renderComponent();

    const editItBtn = screen.getByRole('button', { name: 'Edit IT' });
    fireEvent.click(editItBtn);

    expect(screen.getByText('Edit Department')).toBeInTheDocument();
    expect(screen.getByTestId('org-item-modal-purpose')).toHaveTextContent(
      'Renaming this department will immediately update all associated employees',
    );

    const input = screen.getByDisplayValue('IT');
    fireEvent.change(input, { target: { value: 'Information Technology' } });

    const saveBtn = screen.getByRole('button', { name: 'Save Changes' });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText('Information Technology')).toBeInTheDocument();
      expect(screen.queryByText('IT')).not.toBeInTheDocument();
    });

    const storeDepts = useDepartmentStore.getState().departments;
    expect(storeDepts.some((d) => d.name === 'Information Technology')).toBe(true);
  });

  it('should delete department when confirmed in modal', async () => {
    renderComponent();

    const deleteItBtn = screen.getByRole('button', { name: 'Delete IT' });
    fireEvent.click(deleteItBtn);

    expect(screen.getByText('Delete IT?')).toBeInTheDocument();

    const confirmBtn = screen.getByRole('button', { name: 'Delete' });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(screen.queryByText('IT')).not.toBeInTheDocument();
    });

    const storeDepts = useDepartmentStore.getState().departments;
    expect(storeDepts.some((d) => d.name === 'IT')).toBe(false);
  });

  it('should reset departments to defaults when reset to defaults is confirmed', async () => {
    useDepartmentStore.setState({
      departments: [{ id: 'custom-dept', name: 'Custom Department' }],
    });

    renderComponent();
    expect(screen.getByText('Custom Department')).toBeInTheDocument();

    const resetBtn = screen.getByRole('button', { name: /Reset to defaults/i });
    fireEvent.click(resetBtn);

    const confirmBtn = screen.getByRole('button', { name: 'Reset Defaults' });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(screen.getByText('IT')).toBeInTheDocument();
      expect(screen.getByText('Finance')).toBeInTheDocument();
      expect(screen.queryByText('Custom Department')).not.toBeInTheDocument();
    });

    expect(useDepartmentStore.getState().departments).toEqual(DEFAULT_DEPARTMENTS);
  });

  it('should dynamically add a new location and persist it in the location store', async () => {
    renderComponent();

    const addLocBtn = screen.getByRole('button', { name: 'Add Location' });
    fireEvent.click(addLocBtn);

    const input = screen.getByPlaceholderText('e.g. Location');
    fireEvent.change(input, { target: { value: 'Hyderabad Hub' } });

    const modal = screen.getByRole('dialog');
    const submitBtn = within(modal).getByRole('button', { name: 'Add Location' });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('Hyderabad Hub')).toBeInTheDocument();
    });

    const storeLocs = useLocationStore.getState().locations;
    expect(storeLocs.some((l) => l.name === 'Hyderabad Hub')).toBe(true);
  });

  it('should open Edit Location modal and update the location name', async () => {
    renderComponent();

    const editHqBtn = screen.getByRole('button', { name: 'Edit Ahmedabad HQ' });
    fireEvent.click(editHqBtn);

    expect(screen.getByText('Edit Location')).toBeInTheDocument();
    expect(screen.getByTestId('org-item-modal-purpose')).toHaveTextContent(
      'Renaming this location will immediately update all associated assets, employee rosters, and filter menus',
    );

    const input = screen.getByDisplayValue('Ahmedabad HQ');
    fireEvent.change(input, { target: { value: 'Gujarat HQ' } });

    const saveBtn = screen.getByRole('button', { name: 'Save Changes' });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText('Gujarat HQ')).toBeInTheDocument();
      expect(screen.queryByText('Ahmedabad HQ')).not.toBeInTheDocument();
    });

    const storeLocs = useLocationStore.getState().locations;
    expect(storeLocs.some((l) => l.name === 'Gujarat HQ')).toBe(true);
  });

  it('should delete location when confirmed in modal', async () => {
    renderComponent();

    const deleteHqBtn = screen.getByRole('button', { name: 'Delete Ahmedabad HQ' });
    fireEvent.click(deleteHqBtn);

    expect(screen.getByText('Delete Ahmedabad HQ?')).toBeInTheDocument();

    const confirmBtn = screen.getByRole('button', { name: 'Delete' });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(screen.queryByText('Ahmedabad HQ')).not.toBeInTheDocument();
    });

    const storeLocs = useLocationStore.getState().locations;
    expect(storeLocs.some((l) => l.name === 'Ahmedabad HQ')).toBe(false);
  });

  it('should reset locations to defaults when reset to defaults is confirmed', async () => {
    useLocationStore.setState({
      locations: [{ id: 'custom-loc', name: 'Custom Hub' }],
    });

    renderComponent();
    expect(screen.getByText('Custom Hub')).toBeInTheDocument();

    const resetBtn = screen.getByRole('button', { name: /Reset to defaults/i });
    fireEvent.click(resetBtn);

    const confirmBtn = screen.getByRole('button', { name: 'Reset Defaults' });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(screen.getByText('Ahmedabad HQ')).toBeInTheDocument();
      expect(screen.getByText('Pune Office')).toBeInTheDocument();
      expect(screen.queryByText('Custom Hub')).not.toBeInTheDocument();
    });

    expect(useLocationStore.getState().locations).toEqual(DEFAULT_LOCATIONS);
  });

  it('should structure page and card list containers for full-height layout and independent internal scrolling', () => {
    // Add multiple items to test rendering inside scroll container
    useLocationStore.setState({
      locations: Array.from({ length: 25 }, (_, idx) => ({
        id: `loc-bulk-${idx}`,
        name: `Location Branch ${idx + 1}`,
      })),
    });

    renderComponent();

    // Verify root page container provides flex-1, lg:h-full, lg:min-h-0, and overflow control
    const pageContainer = screen.getByTestId('organization-list-page');
    expect(pageContainer).toHaveClass('lg:h-full', 'lg:min-h-0', 'flex', 'flex-col');
    expect(pageContainer.className).toContain('overflow-');

    // Verify cards have lg:h-full and lg:min-h-0 so stacked mobile cards are not squished
    const categoryCard = screen.getByTestId('org-card-asset-categories');
    const locationCard = screen.getByTestId('org-card-office-locations');
    const departmentCard = screen.getByTestId('org-card-departments');

    expect(categoryCard).toHaveClass('lg:h-full', 'lg:min-h-0', 'flex', 'flex-col');
    expect(locationCard).toHaveClass('lg:h-full', 'lg:min-h-0', 'flex', 'flex-col');
    expect(departmentCard).toHaveClass('lg:h-full', 'lg:min-h-0', 'flex', 'flex-col');

    // Verify each card contains an independently scrollable list element with overflow-y-auto, lg:flex-1, and lg:min-h-0
    const categoryList = screen.getByTestId('org-list-asset-categories');
    const locationList = screen.getByTestId('org-list-office-locations');
    const departmentList = screen.getByTestId('org-list-departments');

    expect(categoryList).toHaveClass('overflow-y-auto', 'lg:flex-1', 'lg:min-h-0');
    expect(locationList).toHaveClass('overflow-y-auto', 'lg:flex-1', 'lg:min-h-0');
    expect(departmentList).toHaveClass('overflow-y-auto', 'lg:flex-1', 'lg:min-h-0');

    // Verify all 25 items are rendered inside the scrollable location list container
    expect(locationList.querySelectorAll('[data-testid^="org-item-"]').length).toBe(25);
  });

  it('should render localized strings when language is switched to Gujarati and Hindi', async () => {
    await i18n.changeLanguage('gu');
    const { rerender } = renderComponent();

    expect(screen.getByRole('heading', { level: 1, name: 'સંસ્થા સૂચિઓ' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ડિફૉલ્ટ પર રીસેટ કરો/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'સંપત્તિ શ્રેણીઓ' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'ઓફિસ સ્થાનો' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'વિભાગો' })).toBeInTheDocument();
    expect(screen.getByText('નવું')).toBeInTheDocument();

    await i18n.changeLanguage('hi');
    rerender(
      <MemoryRouter initialEntries={['/settings/organization']}>
        <OrganizationListPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'संगठन सूचियाँ' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /डिफ़ॉल्ट पर रीसेट करें/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'संपत्ति श्रेणियाँ' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'कार्यालय स्थान' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'विभाग' })).toBeInTheDocument();
    expect(screen.getByText('नया')).toBeInTheDocument();
  });
});
