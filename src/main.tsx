import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { installMockFetch } from './services/mockBackend'

installMockFetch();

createRoot(document.getElementById("root")!).render(<App />);
