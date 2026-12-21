import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import i18n from '@/i18n';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

// Tell React 19 testing environment that act() is supported
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Set default timeout for async findBy* queries to account for dynamic imports
configure({ asyncUtilTimeout: 4000 });

beforeEach(async () => {
  await i18n.changeLanguage('en');
});

// Automatically cleanup DOM after each test case
afterEach(() => {
  cleanup();
});
