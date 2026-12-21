import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormField } from '@/components/common/FormField';
import { FormSelectField } from '@/components/common/FormSelectField';
import { FormTextareaField } from '@/components/common/FormTextareaField';

const testSchema = z.object({
  fullName: z.string().trim().min(1, { message: 'Full name is required' }),
  email: z
    .string()
    .trim()
    .min(1, { message: 'Email is required' })
    .pipe(z.email({ message: 'Invalid email address' })),
  age: z
    .number({ error: 'Age must be a valid number' })
    .min(18, { message: 'Age must be at least 18' })
    .max(100, { message: 'Age must be less than 100' })
    .optional(),
  department: z.string().min(1, { message: 'Department is required' }),
  bio: z.string().max(200, { message: 'Bio is too long' }).optional(),
});

type TestFormData = z.infer<typeof testSchema>;

function TestFormComponent({
  onSubmit = vi.fn(),
  serverError,
  defaultValues,
  disabled = false,
  readOnly = false,
}: {
  onSubmit?: (data: TestFormData) => void;
  serverError?: string;
  defaultValues?: Partial<TestFormData>;
  disabled?: boolean;
  readOnly?: boolean;
}) {
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<TestFormData>({
    resolver: zodResolver(testSchema),
    defaultValues: {
      fullName: '',
      email: '',
      age: undefined,
      department: '',
      bio: '',
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate>
      <FormField
        id="name-input"
        name="fullName"
        control={control}
        label="Full Name"
        placeholder="Jane Doe"
        required
        disabled={disabled}
        readOnly={readOnly}
        helperText="Enter your legal full name."
      />

      <FormField
        id="email-input"
        name="email"
        control={control}
        type="email"
        label="Email Address"
        placeholder="jane@example.com"
        required
        disabled={disabled}
        error={serverError}
      />

      <FormField
        id="age-input"
        name="age"
        control={control}
        type="number"
        label="Age"
        placeholder="25"
        disabled={disabled}
        helperText="Must be 18 or older."
      />

      <FormSelectField
        id="department-select"
        name="department"
        control={control}
        label="Department"
        placeholder="Select a department"
        required
        disabled={disabled}
        options={[
          { label: 'Engineering', value: 'Engineering' },
          { label: 'Operations', value: 'Operations' },
          { label: 'Human Resources', value: 'HR' },
        ]}
      />

      <FormTextareaField
        id="bio-textarea"
        name="bio"
        control={control}
        label="Bio"
        placeholder="Tell us about yourself..."
        rows={3}
        disabled={disabled}
        readOnly={readOnly}
      />

      <button type="submit" disabled={isSubmitting}>
        Submit
      </button>
    </form>
  );
}

describe('Standardized FormField Components', () => {
  it('renders field label, placeholder, required indicator, and helper text', () => {
    render(<TestFormComponent />);

    // Label & Required Asterisk
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('Enter your legal full name.')).toBeInTheDocument();

    // Check accessibility link between label and input
    const nameInput = screen.getByPlaceholderText('Jane Doe');
    expect(nameInput).toHaveAttribute('id', 'name-input');
    expect(nameInput).toHaveAttribute('aria-required', 'true');
    expect(nameInput).toHaveAttribute(
      'aria-describedby',
      expect.stringContaining('name-input-helper'),
    );
  });

  it('validates required fields on empty submit and displays accessible error messages', async () => {
    render(<TestFormComponent />);

    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      const nameError = screen.getByText('Full name is required');
      expect(nameError).toBeInTheDocument();
      expect(nameError).toHaveAttribute('role', 'alert');

      const emailError = screen.getByText('Email is required');
      expect(emailError).toBeInTheDocument();
      expect(emailError).toHaveAttribute('role', 'alert');

      const deptError = screen.getByText('Department is required');
      expect(deptError).toBeInTheDocument();
    });

    const nameInput = screen.getByPlaceholderText('Jane Doe');
    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    expect(nameInput).toHaveAttribute(
      'aria-describedby',
      expect.stringContaining('name-input-error'),
    );
  });

  it('validates invalid email format and clears error when corrected', async () => {
    render(<TestFormComponent />);

    const emailInput = screen.getByPlaceholderText('jane@example.com');
    fireEvent.change(emailInput, { target: { value: 'not-an-email' } });
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      expect(screen.getByText('Invalid email address')).toBeInTheDocument();
    });

    // Correct the email input
    fireEvent.change(emailInput, { target: { value: 'valid.user@company.com' } });
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      expect(screen.queryByText('Invalid email address')).not.toBeInTheDocument();
    });
  });

  it('handles numeric inputs correctly (number conversion, empty values, validation errors)', async () => {
    render(<TestFormComponent />);

    const ageInput = screen.getByPlaceholderText('25');

    // Invalid: under 18
    fireEvent.change(ageInput, { target: { value: '16' } });
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      expect(screen.getByText('Age must be at least 18')).toBeInTheDocument();
    });

    // Valid: 25
    fireEvent.change(ageInput, { target: { value: '25' } });
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      expect(screen.queryByText('Age must be at least 18')).not.toBeInTheDocument();
    });

    // Clear input: empty value should be treated as undefined (optional) without NaN error
    fireEvent.change(ageInput, { target: { value: '' } });
    expect(ageInput).toHaveValue(null);
  });

  it('submits valid form data successfully with converted numbers and strings', async () => {
    const handleSubmit = vi.fn();
    render(<TestFormComponent onSubmit={handleSubmit} />);

    fireEvent.change(screen.getByPlaceholderText('Jane Doe'), {
      target: { value: 'John Smith' },
    });
    fireEvent.change(screen.getByPlaceholderText('jane@example.com'), {
      target: { value: 'john.smith@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('25'), {
      target: { value: '30' },
    });

    // Select department
    const selectTrigger = screen.getByRole('combobox');
    fireEvent.click(selectTrigger);
    const engineeringOption = await screen.findByRole('option', { name: 'Engineering' });
    fireEvent.click(engineeringOption);

    // Enter bio
    fireEvent.change(screen.getByPlaceholderText('Tell us about yourself...'), {
      target: { value: 'Lead systems architect' },
    });

    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledTimes(1);
      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          fullName: 'John Smith',
          email: 'john.smith@example.com',
          age: 30,
          department: 'Engineering',
          bio: 'Lead systems architect',
        }),
        expect.anything(),
      );
    });
  });

  it('displays explicit server-side error overrides independently', () => {
    render(<TestFormComponent serverError="This email is already in use by another account." />);

    expect(
      screen.getByText('This email is already in use by another account.'),
    ).toBeInTheDocument();
  });

  it('respects disabled state across input, select, and textarea', () => {
    render(<TestFormComponent disabled />);

    expect(screen.getByPlaceholderText('Jane Doe')).toBeDisabled();
    expect(screen.getByPlaceholderText('jane@example.com')).toBeDisabled();
    expect(screen.getByPlaceholderText('25')).toBeDisabled();
    expect(screen.getByRole('combobox')).toBeDisabled();
    expect(screen.getByPlaceholderText('Tell us about yourself...')).toBeDisabled();
  });

  it('respects readOnly state across text inputs and textarea', () => {
    render(<TestFormComponent readOnly defaultValues={{ fullName: 'Read Only User' }} />);

    expect(screen.getByPlaceholderText('Jane Doe')).toHaveAttribute('readonly');
    expect(screen.getByPlaceholderText('Tell us about yourself...')).toHaveAttribute('readonly');
  });

  it('handles FormSelectField interaction and error clearing', async () => {
    render(<TestFormComponent />);

    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      expect(screen.getByText('Department is required')).toBeInTheDocument();
    });

    // Select department option
    const selectTrigger = screen.getByRole('combobox');
    fireEvent.click(selectTrigger);
    const hrOption = await screen.findByRole('option', { name: 'Human Resources' });
    fireEvent.click(hrOption);

    await waitFor(() => {
      expect(screen.queryByText('Department is required')).not.toBeInTheDocument();
    });
  });
});
