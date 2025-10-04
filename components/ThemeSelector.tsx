import React from 'react';
import type { Theme } from '../App';

interface ThemeSelectorProps {
    theme: Theme;
    setTheme: (theme: Theme) => void;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ theme, setTheme }) => {
    const options: { value: Theme; label: string }[] = [
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
        { value: 'system', label: 'System' },
    ];

    const getButtonClass = (value: Theme) => {
        const baseClass = "px-3 py-1 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 transition-all";
        const activeClass = "bg-emerald-500 text-white shadow";
        const inactiveClass = "text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700";
        return `${baseClass} ${theme === value ? activeClass : inactiveClass}`;
    };

    return (
        <div className="mt-6 flex justify-center">
            <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg shadow-inner space-x-1">
                {options.map((option) => (
                    <button
                        key={option.value}
                        onClick={() => setTheme(option.value)}
                        className={getButtonClass(option.value)}
                        aria-pressed={theme === option.value}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ThemeSelector;
