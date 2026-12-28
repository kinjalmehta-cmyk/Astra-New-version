import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/inter-tight/wght.css';
import '@fontsource-variable/newsreader/wght.css';
import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource/cutive-mono/400.css';
import './styles/main.scss';
import { Hero } from './components/Hero';

createRoot(document.getElementById('root')!).render(<Hero />);
