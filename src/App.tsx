import { BrowserRouter } from 'react-router-dom';
import { Router } from './app/Router';
import './i18n';

export default function App() {
  return (
    <BrowserRouter>
      <Router />
    </BrowserRouter>
  );
}
