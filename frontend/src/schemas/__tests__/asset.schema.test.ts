import { describe, it, expect } from 'vitest';
import { assetSchema } from '@/schemas/asset.schema';

describe('asset.schema - assetSchema', () => {
  it('should validate valid asset form data', () => {
    const validData = {
      assetId: 'A1010',
      name: 'ThinkPad X1 Carbon',
      model: 'Gen 11',
      category: 'Laptop',
      status: 'Available',
      location: 'Headquarters',
      serialNumber: 'TP-12345',
      purchaseDate: '2024-01-15',
      purchaseCost: 1499,
      notes: 'New deployment',
      specifications: {
        Processor: 'Intel Core i7',
        RAM: '32GB',
      },
    };

    const result = assetSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail validation when required fields are missing', () => {
    const invalidData = {
      assetId: '',
      name: '',
      serialNumber: '',
      purchaseDate: '',
      status: '',
      location: '',
    };

    const result = assetSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const issuePaths = result.error.issues.map((i) => i.path[0]);
      expect(issuePaths).toContain('assetId');
      expect(issuePaths).toContain('name');
      expect(issuePaths).toContain('serialNumber');
      expect(issuePaths).toContain('status');
      expect(issuePaths).toContain('location');
    }
  });

  it('should return appropriate error messages when status or location is empty', () => {
    const dataWithEmptyStatusAndLocation = {
      assetId: 'A1010',
      name: 'ThinkPad X1 Carbon',
      category: 'Laptop',
      status: '',
      location: '',
      serialNumber: 'TP-12345',
      purchaseDate: '2024-01-15',
    };

    const result = assetSchema.safeParse(dataWithEmptyStatusAndLocation);
    expect(result.success).toBe(false);
    if (!result.success) {
      const statusIssue = result.error.issues.find((i) => i.path[0] === 'status');
      const locationIssue = result.error.issues.find((i) => i.path[0] === 'location');
      expect(statusIssue?.message).toBe('Status is required');
      expect(locationIssue?.message).toBe('Location is required');
    }
  });

  it('should return error message when status has an invalid non-empty value', () => {
    const dataWithInvalidStatus = {
      assetId: 'A1010',
      name: 'ThinkPad X1 Carbon',
      category: 'Laptop',
      status: 'InvalidStatus',
      location: 'Headquarters',
      serialNumber: 'TP-12345',
      purchaseDate: '2024-01-15',
    };

    const result = assetSchema.safeParse(dataWithInvalidStatus);
    expect(result.success).toBe(false);
    if (!result.success) {
      const statusIssue = result.error.issues.find((i) => i.path[0] === 'status');
      expect(statusIssue?.message).toBe('Please select a valid status');
    }
  });

  it('should validate technical specifications record', () => {
    const dataWithSpecs = {
      assetId: 'A1020',
      name: 'Dell Monitor',
      category: 'Monitor',
      status: 'Available',
      location: 'Headquarters',
      serialNumber: 'DM-9999',
      purchaseDate: '2024-02-01',
      specifications: {
        Resolution: '4K UHD',
        Panel: 'IPS',
        RefreshRate: '144Hz',
      },
    };

    const result = assetSchema.safeParse(dataWithSpecs);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.specifications?.Resolution).toBe('4K UHD');
    }
  });

  it('should validate purchaseCost when provided as valid positive number or zero', () => {
    const baseData = {
      assetId: 'A1030',
      name: 'MacBook Air',
      category: 'Laptop',
      status: 'Available',
      location: 'Headquarters',
      serialNumber: 'MBA-1234',
      purchaseDate: '2024-03-01',
    };

    // Valid positive cost
    const res1 = assetSchema.safeParse({ ...baseData, purchaseCost: 1299 });
    expect(res1.success).toBe(true);

    // Valid zero cost (e.g. gifted/free asset)
    const res2 = assetSchema.safeParse({ ...baseData, purchaseCost: 0 });
    expect(res2.success).toBe(true);

    // Valid empty cost (optional)
    const res3 = assetSchema.safeParse({ ...baseData, purchaseCost: undefined });
    expect(res3.success).toBe(true);

    // Negative cost should fail
    const res4 = assetSchema.safeParse({ ...baseData, purchaseCost: -50 });
    expect(res4.success).toBe(false);
    if (!res4.success) {
      expect(res4.error.issues[0].message).toBe('Purchase cost must be a positive number or zero');
    }

    // Invalid string that cannot convert to number should fail
    const res5 = assetSchema.safeParse({ ...baseData, purchaseCost: 'invalid-number' });
    expect(res5.success).toBe(false);
    if (!res5.success) {
      expect(res5.error.issues[0].message).toBe('Purchase cost must be a valid number');
    }
  });

  describe('warrantyExpiry validation', () => {
    const baseData = {
      assetId: 'A1040',
      name: 'Dell Server',
      category: 'Server',
      status: 'Available',
      location: 'Headquarters',
      serialNumber: 'SRV-001',
      purchaseDate: '2024-05-10',
    };

    it('should succeed when warrantyExpiry is after purchaseDate', () => {
      const result = assetSchema.safeParse({
        ...baseData,
        warrantyExpiry: '2027-05-10',
      });
      expect(result.success).toBe(true);
    });

    it('should succeed when warrantyExpiry is the same as purchaseDate', () => {
      const result = assetSchema.safeParse({
        ...baseData,
        warrantyExpiry: '2024-05-10',
      });
      expect(result.success).toBe(true);
    });

    it('should succeed when warrantyExpiry is omitted or empty', () => {
      const res1 = assetSchema.safeParse({
        ...baseData,
        warrantyExpiry: undefined,
      });
      expect(res1.success).toBe(true);

      const res2 = assetSchema.safeParse({
        ...baseData,
        warrantyExpiry: '',
      });
      expect(res2.success).toBe(true);
    });

    it('should fail when warrantyExpiry is earlier than purchaseDate', () => {
      const result = assetSchema.safeParse({
        ...baseData,
        warrantyExpiry: '2024-05-09',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Warranty date cannot be earlier than purchase date',
        );
        expect(result.error.issues[0].path).toContain('warrantyExpiry');
      }
    });
  });
});
