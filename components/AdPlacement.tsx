import React from 'react';

// --- AdMob Configuration Placeholders ---
// Replace with your actual AdMob IDs
const ADMOB_APP_ID = "ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy";
const BANNER_AD_UNIT_ID = "ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy";
const INTERSTITIAL_AD_UNIT_ID = "ca-app-pub-xxxxxxxxxxxxxxxx/zzzzzzzzzz";

export const BannerAd: React.FC = () => (
    <div className="w-full mt-8 mb-4 p-4 bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-center transition-colors">
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Banner Ad</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">AdMob Unit ID: {BANNER_AD_UNIT_ID}</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            (This is a placeholder. In a native WebView, you would display a real ad here.)
        </p>
    </div>
);

interface InterstitialAdProps {
    onClose: () => void;
}

export const InterstitialAd: React.FC<InterstitialAdProps> = ({ onClose }) => (
    <div 
        className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 animate-fade-in"
        aria-modal="true"
        role="dialog"
    >
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl p-6 w-11/12 max-w-md text-center transition-colors">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Interstitial Ad</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">AdMob Unit ID: {INTERSTITIAL_AD_UNIT_ID}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300 my-4">
                This is a placeholder for a full-screen ad that would appear periodically.
            </p>
            <button
                onClick={onClose}
                className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-emerald-700 transition-colors"
                aria-label="Close Ad"
            >
                Close Ad
            </button>
        </div>
    </div>
);