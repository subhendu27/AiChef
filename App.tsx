import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import LoadingSpinner from './components/LoadingSpinner';
import RecipeDisplay from './components/RecipeDisplay';
import { generateRecipe } from './services/geminiService';
import type { Recipe } from './types';
import { BannerAd, InterstitialAd } from './components/AdPlacement';

// --- Native WebView Bridge ---
// These declarations allow TypeScript to recognize the JavaScript interfaces
// that will be injected by the native Android/iOS wrapper application.
declare global {
    interface Window {
        // Android WebView JavaScript interface
        Android?: {
            showInterstitialAd: () => void;
        };
        // iOS WKWebView message handler
        webkit?: {
            messageHandlers?: {
                showInterstitialAd?: {
                    postMessage: (message: any) => void;
                };
            };
        };
        // The native app will call this function when the ad is closed.
        interstitialAdClosed?: () => void;
    }
}


const INTERSTITIAL_AD_INTERVAL = 60000; // 1 minute
export type Theme = 'light' | 'dark' | 'system';

const App: React.FC = () => {
    const [ingredients, setIngredients] = useState<string>('');
    const [preferences, setPreferences] = useState<string>('');
    const [recipe, setRecipe] = useState<Recipe | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [showInterstitial, setShowInterstitial] = useState<boolean>(false);
    const [theme, setTheme] = useState<Theme>(() => {
        return (localStorage.getItem('theme') as Theme) || 'system';
    });

     useEffect(() => {
        const root = window.document.documentElement;
        const isDark =
            theme === 'dark' ||
            (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
        
        root.classList.toggle('dark', isDark);
        localStorage.setItem('theme', theme);

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = () => {
            if (theme === 'system') {
                root.classList.toggle('dark', mediaQuery.matches);
            }
        };

        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, [theme]);

    useEffect(() => {
        // Expose a function to the global scope for the native app to call
        // when the AdMob interstitial ad is closed by the user.
        window.interstitialAdClosed = () => {
            console.log("Interstitial ad closed event received from native wrapper.");
            setShowInterstitial(false);
        };

        // Handle loading recipe from URL hash
        const handleHashChange = () => {
            try {
                if (window.location.hash.startsWith('#recipe=')) {
                    const encodedRecipe = window.location.hash.substring(8); // remove #recipe=
                    const decodedJson = atob(encodedRecipe);
                    const sharedRecipe: Recipe = JSON.parse(decodedJson);
                    setRecipe(sharedRecipe);
                    // Clean the URL
                    window.history.replaceState(null, "", window.location.pathname + window.location.search);
                }
            } catch (err) {
                console.error("Failed to load recipe from URL hash", err);
                setError("The shared recipe link is invalid or corrupted.");
            }
        };

        handleHashChange(); // Check on initial load

        // Set up interstitial ad timer
        const timer = setInterval(() => {
            triggerInterstitialAd();
        }, INTERSTITIAL_AD_INTERVAL);

        return () => {
            clearInterval(timer);
            delete window.interstitialAdClosed; // Clean up on component unmount
        }
    }, []);

    const triggerInterstitialAd = () => {
        // This function provides a bridge to the native mobile app (Android/iOS)
        // to display a real AdMob interstitial ad. It checks for a JavaScript
        // interface that the native code should inject into the WebView.
        if (window.Android && typeof window.Android.showInterstitialAd === 'function') {
            console.log("Calling native Android interface to show ad.");
            window.Android.showInterstitialAd();
        } else if (window.webkit?.messageHandlers?.showInterstitialAd) {
            console.log("Calling native iOS interface to show ad.");
            window.webkit.messageHandlers.showInterstitialAd.postMessage({});
        } else {
            // Fallback for browsers or if the native interface is not available.
            // This shows a placeholder component.
            console.log("Native ad interface not found. Showing placeholder ad.");
            setShowInterstitial(true);
        }
    };

    const handleGenerateRecipe = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!ingredients.trim()) {
            setError('Please enter at least one ingredient.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setRecipe(null);

        try {
            const generatedRecipe = await generateRecipe(ingredients, preferences);
            // Add a unique ID to the recipe for tracking
            const recipeWithId: Recipe = {
                ...generatedRecipe,
                id: `recipe-${Date.now()}`
            };
            setRecipe(recipeWithId);
            // Attempt to show an ad after a recipe is successfully generated.
            triggerInterstitialAd();
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unknown error occurred.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen">
            {showInterstitial && <InterstitialAd onClose={() => setShowInterstitial(false)} />}
            <main className="container mx-auto px-4 py-8 max-w-4xl">
                <Header theme={theme} setTheme={setTheme} />

                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 md:p-8 transition-colors">
                    <form onSubmit={handleGenerateRecipe}>
                        <div className="grid grid-cols-1 gap-6">
                            <div>
                                <label htmlFor="ingredients" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                    What ingredients do you have?
                                </label>
                                <textarea
                                    id="ingredients"
                                    name="ingredients"
                                    rows={4}
                                    className="block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-200 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-3 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors"
                                    placeholder="e.g., chicken breast, cherry tomatoes, garlic, olive oil, basil"
                                    value={ingredients}
                                    onChange={(e) => setIngredients(e.target.value)}
                                ></textarea>
                                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Separate ingredients with commas for best results.</p>
                            </div>
                            <div>
                                <label htmlFor="preferences" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                    Any dietary preferences or notes? (Optional)
                                </label>
                                <input
                                    type="text"
                                    name="preferences"
                                    id="preferences"
                                    className="block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-200 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-3 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors"
                                    placeholder="e.g., vegetarian, gluten-free, quick 30-minute meal"
                                    value={preferences}
                                    onChange={(e) => setPreferences(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="mt-6 text-center">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="inline-flex items-center justify-center rounded-lg border border-transparent bg-emerald-600 px-8 py-3 text-base font-medium text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
                            >
                                {isLoading ? 'Generating...' : 'Generate Recipe'}
                            </button>
                        </div>
                    </form>
                </div>

                {error && (
                     <div className="mt-8 bg-red-100 border border-red-400 text-red-700 dark:bg-red-900/50 dark:border-red-700 dark:text-red-300 px-4 py-3 rounded-lg relative transition-colors" role="alert">
                        <div className="pr-8">
                           <strong className="font-bold">Oh no! </strong>
                           <span className="block sm:inline">{error}</span>
                        </div>
                         <button
                            onClick={() => setError(null)}
                            className="absolute top-0 bottom-0 right-0 px-4 py-3"
                            aria-label="Dismiss"
                        >
                            <svg className="fill-current h-6 w-6 text-red-500 dark:text-red-400" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><title>Close</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z"/></svg>
                        </button>
                    </div>
                )}
                
                {isLoading && <LoadingSpinner />}

                {recipe && <RecipeDisplay recipe={recipe} />}

                <BannerAd />
            </main>
            <footer className="text-center py-4 text-sm text-slate-500 dark:text-slate-400 transition-colors">
                Powered by Gemini API
            </footer>
        </div>
    );
};

export default App;
