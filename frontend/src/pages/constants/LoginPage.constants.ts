/**
 * @description: Constants, configuration values, and text strings for LoginPage page
 */
import { AUTH_BRANDING, AUTH_FEATURES, AUTH_LIVE_STATUS } from '@/constant/auth.constants';

export const LOGIN_PAGE_CONSTANTS = {
  FEATURES: AUTH_FEATURES,
  BRANDING: AUTH_BRANDING,
  LIVE_STATUS: AUTH_LIVE_STATUS,

  I18N_KEYS: {
    AUTH: 'auth',
    TOAST_INVALID_CREDENTIALS: 'toast.invalidCredentials',
    TOAST_LOGIN_SUCCESS: 'toast.loginSuccess',
    TITLE: 'login.title',
    SUBTITLE: 'login.subtitle',
    EMAIL_LABEL: 'login.emailLabel',
    EMAIL_PLACEHOLDER: 'login.emailPlaceholder',
    PASSWORD_LABEL: 'login.passwordLabel',
    PASSWORD_PLACEHOLDER: 'login.passwordPlaceholder',
    SHOW_PASSWORD_ARIA: 'login.showPasswordAria',
    HIDE_PASSWORD_ARIA: 'login.hidePasswordAria',
    REMEMBER_ME: 'login.rememberMe',
    FORGOT_PASSWORD: 'login.forgotPassword',
    SUBMIT_BUTTON: 'login.submitButton',
    SUBMITTING_BUTTON: 'login.submittingButton',
    NO_ACCOUNT: 'login.noAccount',
    CREATE_ONE: 'login.createOne',
  },

  FORM_FIELDS: {
    EMAIL: 'email',
    PASSWORD: 'password',
    REMEMBER_ME: 'rememberMe',
  },

  TOAST: {
    INVALID_CREDENTIALS: 'Invalid email or password. Please try again.',
    LOGIN_SUCCESS: 'Signed in successfully!',
  },

  ERRORS: {
    SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  },

  FORM: {
    TITLE: 'Welcome Back',
    SUBTITLE: 'Sign in to access your AssetOps workspace',
    EMAIL_LABEL: 'Email Address',
    EMAIL_PLACEHOLDER: 'Enter your email address',
    PASSWORD_LABEL: 'Password',
    PASSWORD_PLACEHOLDER: 'Enter your password',
    HIDE_PASSWORD_ARIA: 'Hide password',
    SHOW_PASSWORD_ARIA: 'Show password',
    REMEMBER_ME: 'Remember me',
    FORGOT_PASSWORD: 'Forgot password?',
    SUBMIT_BUTTON: 'Sign In',
    SUBMITTING_BUTTON: 'Authenticating...',
  },

  NAVIGATION: {
    REGISTER_PROMPT: "Don't have an account?",
    REGISTER_LINK: 'Create one',
    REGISTER_PATH: '/register',
    EMPLOYEE_PORTAL_PROMPT: 'Looking for Employee Self-Service?',
    EMPLOYEE_LOGIN_LINK: 'Employee Login',
    EMPLOYEE_LOGIN_PATH: '/employee/login',
    DEFAULT_REDIRECT_PATH: '/',
    EMPLOYEE_DASHBOARD_PATH: '/employee/dashboard',
    EMPLOYEE_ROUTE_PREFIX: '/employee',
    EMPLOYEE_ROLE: 'EMPLOYEE',
  },
} as const;
