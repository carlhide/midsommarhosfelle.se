import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { AuthProvider } from './context/AuthContext'

console.log('main.tsx: Starting app...');

try {
  const rootElement = document.getElementById('root');
  console.log('main.tsx: Root element:', rootElement);
  
  if (!rootElement) {
    console.error('main.tsx: Root element not found!');
  } else {
    console.log('main.tsx: Rendering app...');
    document.title = 'MidsommarHosFelle';
    
    createRoot(rootElement).render(
      <StrictMode>
        <AuthProvider>
          <App />
        </AuthProvider>
      </StrictMode>
    );
    console.log('main.tsx: App rendered!');
  }
} catch (error) {
  console.error('main.tsx: Error rendering app:', error);
}
