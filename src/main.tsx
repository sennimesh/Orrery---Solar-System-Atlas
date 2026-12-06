import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Mount once; the existing Three.js scene manages its own lifecycle.
createRoot(document.getElementById('root')!).render(<App />);
