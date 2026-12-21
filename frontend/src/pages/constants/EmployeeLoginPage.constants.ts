/**
 * @description: Constants, configuration values, and text strings for EmployeeLoginPage page
 */
import { AUTH_BRANDING, AUTH_FEATURES, AUTH_LIVE_STATUS } from '@/constant/auth.constants';
import { DEFAULT_EMPLOYEE_PASSWORD } from '@/utils/employeeStorage';

export const EMPLOYEE_LOGIN_PAGE_CONSTANTS = {
  FEATURES: AUTH_FEATURES,
  BRANDING: AUTH_BRANDING,
  LIVE_STATUS: AUTH_LIVE_STATUS,
  DEFAULT_PASSWORD: DEFAULT_EMPLOYEE_PASSWORD,

  I18N_KEYS: {
    TOAST_LOGIN_SUCCESS: 'toast.loginSuccess',
    TITLE: 'employeeLogin.title',
    SUBTITLE: 'employeeLogin.subtitle',
    PORTAL_BADGE: 'employeeLogin.portalBadge',
    EMAIL_LABEL: 'employeeLogin.emailLabel',
    EMAIL_PLACEHOLDER: 'employeeLogin.emailPlaceholder',
    PASSWORD_LABEL: 'employeeLogin.passwordLabel',
    PASSWORD_PLACEHOLDER: 'employeeLogin.passwordPlaceholder',
    PASSWORD_HINT: 'employeeLogin.passwordHint',
    SUBMIT_BUTTON: 'employeeLogin.submitButton',
    SUBMITTING_BUTTON: 'employeeLogin.submittingButton',
    LOCAL_STORAGE_TITLE: 'employeeLogin.localStorageTitle',
    STAFF_LOGIN_PROMPT: 'employeeLogin.staffLoginPrompt',
    STAFF_LOGIN_LINK: 'employeeLogin.staffLoginLink',
  },

  FORM_FIELDS: {
    EMAIL: 'email',
    PASSWORD: 'password',
    REMEMBER_ME: 'rememberMe',
  },

  HEADER: {
    PORTAL_BADGE: 'Employee Self-Service Portal',
    TITLE: 'Employee Login',
    SUBTITLE: 'Sign in to view your assigned assets, requests, and profile',
  },

  FORM: {
    EMAIL_LABEL: 'Work Email or Employee ID',
    EMAIL_PLACEHOLDER: 'e.g. john@company.com or E001',
    PASSWORD_LABEL: 'Password',
    PASSWORD_PLACEHOLDER: 'Enter your password (Default: Password)',
    PASSWORD_HINT: `Default password for all employees is "${DEFAULT_EMPLOYEE_PASSWORD}"`,
    HIDE_PASSWORD_ARIA: 'Hide password',
    SHOW_PASSWORD_ARIA: 'Show password',
    REMEMBER_ME: 'Remember me',
    SUBMIT_BUTTON: 'Sign In to Employee Portal',
    SUBMITTING_BUTTON: 'Verifying Employee Record...',
  },

  ERRORS: {
    NOT_FOUND:
      'No employee account found in system. Please verify your details or contact your administrator.',
    WRONG_PASSWORD: `Incorrect password. The default login password for employees is "${DEFAULT_EMPLOYEE_PASSWORD}".`,
    SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  },

  TOAST: {
    LOGIN_SUCCESS: 'Signed in successfully! Welcome to your employee dashboard.',
    LOGIN_FAILED: 'Authentication failed. Please check your credentials.',
  },

  LOCALSTORAGE_SECTION: {
    TITLE: 'Available Employees in System',
    SUBTITLE: 'Loaded from localStorage. Click any employee to 1-click test sign-in.',
    EMPTY_MESSAGE:
      'No employees found in localStorage. Please add employees via Admin or Manager portal.',
    DEFAULT_PASSWORD_TAG: `Common default password: ${DEFAULT_EMPLOYEE_PASSWORD}`,
    REGISTERED_COUNT_SUFFIX: 'registered',
    QUICK_LOGIN_TOOLTIP: (name: string) => `Click to 1-click login as ${name}`,
  },

  NAVIGATION: {
    STAFF_LOGIN_PROMPT: 'Are you an Admin or Manager?',
    STAFF_LOGIN_LINK: 'Staff / Management Login',
    STAFF_LOGIN_PATH: '/login',
    SUPPORT_PROMPT: 'Need assistance?',
    SUPPORT_LINK: 'Contact IT Support',
    DEFAULT_REDIRECT_PATH: '/employee/dashboard',
    EMPLOYEE_ROUTE_PREFIX: '/employee',
  },
} as const;
