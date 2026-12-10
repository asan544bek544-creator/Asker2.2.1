import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Block browser pull-to-refresh / swipe navigation, which crashes the game
// when wrapped as an APK. Scrolling inside lists (.scrollable) still works.
document.addEventListener(
  'touchmove',
  (e) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('.scrollable')) return;
    e.preventDefault();
  },
  { passive: false },
);
document.addEventListener('pullDownRefresh', (e) => e.preventDefault());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
