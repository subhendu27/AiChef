import React from 'react';
import ThemeSelector from './ThemeSelector';
import type { Theme } from '../App';

interface HeaderProps {
    theme: Theme;
    setTheme: (theme: Theme) => void;
}

const Header: React.FC<HeaderProps> = ({ theme, setTheme }) => (
    <header className="text-center py-6 md:py-8">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-800 dark:text-slate-200 transition-colors">
            AI Recipe<span className="text-emerald-500">Chef</span>
        </h1>
        <p className="mt-2 text-md text-slate-600 dark:text-slate-400 transition-colors">
            Turn your pantry treasures into culinary masterpieces!
        </p>
        <ThemeSelector theme={theme} setTheme={setTheme} />
    </header>
);

export default Header;