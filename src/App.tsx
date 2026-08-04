import { BrowserRouter } from 'react-router-dom';
import { Router } from './app/Router';
import { AiChefProvider } from './features/ai/AiChefContext';
import { AuthProvider } from './features/auth/AuthContext';
import './i18n';

export default function App() {
  return (
    <AuthProvider>
      <AiChefProvider>
        <BrowserRouter>
          <Router />
        </BrowserRouter>
      </AiChefProvider>
    </AuthProvider>
  );
}
