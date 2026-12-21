export const EMPLOYEE_DASHBOARD_PAGE_CONSTANTS = {
  HERO: {
    BADGE: 'Employee Portal',
    FALLBACK_NAME: 'Colleague',
    GREETING: (firstName: string): string => `Welcome back, ${firstName} 👋`,
    DEPARTMENT_SUFFIX: (department: string): string => `• ${department} Department`,
    DESCRIPTION:
      'Track your assigned workstation equipment, request new accessories, report maintenance tickets, and reach out to the IT helpdesk.',
    SUBMIT_BUTTON: 'Submit Request',
  },
} as const;
