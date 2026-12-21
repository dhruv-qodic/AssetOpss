/**
 * @description: Application bootstrap entry point mounting React root with BrowserRouter and StrictMode
 */
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import '@/i18n';
import './index.css';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import { queryClient } from '@/lib/queryClient';

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>,
  );
}
