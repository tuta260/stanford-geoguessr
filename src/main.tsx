import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AccountProvider } from './account/AccountContext';
import { SignupPrompt } from './account/DormDialog';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AccountProvider>
      <App />
      <SignupPrompt />
    </AccountProvider>
  </StrictMode>,
);
