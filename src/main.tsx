import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AccountProvider } from './account/AccountContext';
import { AccountDialog } from './account/AccountDialog';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AccountProvider>
      <App />
      <AccountDialog />
    </AccountProvider>
  </StrictMode>,
);
