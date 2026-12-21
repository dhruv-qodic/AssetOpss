export const EMPLOYEE_PROFILE_SUMMARY_CONSTANTS = {
  DEFAULTS: {
    NAME: 'John Doe',
    DESIGNATION: 'Senior Systems Engineer',
    DEPARTMENT: 'IT',
    EMPLOYEE_ID: 'E001',
    EMAIL: 'john@company.com',
    LOCATION: 'Headquarters',
    STATUS: 'active',
  },
  LABELS: {
    STATUS_SUFFIX: 'Employee',
    ID_PREFIX: 'ID:',
    ASSIGNED_HARDWARE: 'Assigned Hardware',
    DEVICE_SINGULAR: 'Device',
    DEVICE_PLURAL: 'Devices',
    CUSTODY_ACTIVE: 'Custody Active',
  },
  STATUS_TITLE: (status: string): string => `Status: ${status}`,
  AVATAR_ARIA: (name: string): string => `${name} avatar`,
} as const;
