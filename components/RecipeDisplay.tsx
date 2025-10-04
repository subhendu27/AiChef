import React, { useState, useEffect } from 'react';
import type { Recipe } from '../types';
import StarRating from './StarRating';
import { getSavedRecipes, saveRecipes } from '../services/recipeService';

interface RecipeDisplayProps {
    recipe: Recipe;
}

const RecipeDisplay: React.FC<RecipeDisplayProps> = ({ recipe }) => {
    const [rating, setRating] = useState(0);
    const [notification, setNotification] = useState<string | null>(null);

    useEffect(() => {
        const savedRecipes = getSavedRecipes();
        const savedRecipe = savedRecipes.find(r => r.id === recipe.id);
        setRating(savedRecipe?.rating || 0);
    }, [recipe.id]);

    const showNotification = (message: string) => {
        setNotification(message);
        setTimeout(() => setNotification(null), 2500);
    };

    const handleSaveRating = (newRating: number) => {
        setRating(newRating);
        const recipes = getSavedRecipes();
        const updatedRecipe = { ...recipe, rating: newRating };
        
        const existingIndex = recipes.findIndex(r => r.id === recipe.id);
        if (existingIndex > -1) {
            recipes[existingIndex] = updatedRecipe;
        } else {
            recipes.push(updatedRecipe);
        }
        
        saveRecipes(recipes);
        showNotification('Rating saved!');
    };
    
    const handleCopy = () => {
        const recipeText = `
Recipe: ${recipe.recipeName}
Description: ${recipe.description}
Servings: ${recipe.servings} | Prep Time: ${recipe.prepTime} | Cook Time: ${recipe.cookTime}

--- INGREDIENTS ---
${recipe.ingredients.join('\n')}

--- INSTRUCTIONS ---
${recipe.instructions.map((step, i) => `${i + 1}. ${step}`).join('\n')}
        `.trim();

        navigator.clipboard.writeText(recipeText)
            .then(() => showNotification('Recipe copied!'))
            .catch(err => console.error('Failed to copy text: ', err));
    };

    const handleShare = async () => {
        const recipeJson = JSON.stringify(recipe);
        const encodedRecipe = btoa(recipeJson);
        const shareUrl = `${window.location.origin}${window.location.pathname}#recipe=${encodedRecipe}`;

        const shareData = {
            title: `AI Recipe: ${recipe.recipeName}`,
            text: `Check out this recipe for ${recipe.recipeName} I generated!`,
            url: shareUrl,
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                console.error('Error sharing:', err);
            }
        } else {
            // Fallback for browsers that don't support Web Share API
            navigator.clipboard.writeText(shareUrl)
                .then(() => showNotification('Share link copied!'))
                .catch(err => console.error('Failed to copy share link: ', err));
        }
    };


    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 md:p-8 mt-8 animate-fade-in relative transition-colors">
            {notification && (
                <div className="absolute top-4 right-4 bg-emerald-500 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-md animate-fade-in z-10">
                    {notification}
                </div>
            )}
            
            <div className="flex flex-col sm:flex-row justify-between sm:items-start mb-4">
                <div className="max-w-xl">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-slate-200 mb-2 transition-colors">{recipe.recipeName}</h2>
                    <p className="text-slate-600 dark:text-slate-400 mb-4 sm:mb-2 italic transition-colors">{recipe.description}</p>
                </div>
                <div className="flex-shrink-0 mt-2 sm:mt-0 sm:ml-4">
                     <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1 text-left sm:text-right transition-colors">Rate this recipe</p>
                    <StarRating rating={rating} onRate={handleSaveRating} />
                </div>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8 text-center border-t border-b border-slate-200 dark:border-slate-700 py-4 transition-colors">
                <div className="flex flex-col items-center justify-center p-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400 transition-colors">Servings</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300 transition-colors">{recipe.servings}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400 transition-colors">Prep time</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300 transition-colors">{recipe.prepTime}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400 transition-colors">Cook time</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300 transition-colors">{recipe.cookTime}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400 transition-colors">Total time</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300 transition-colors">{recipe.totalTime}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                    <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4 border-b-2 border-emerald-400 dark:border-emerald-500 pb-2 transition-colors">Ingredients</h3>
                    <ul className="space-y-2 list-disc list-inside text-slate-700 dark:text-slate-300 transition-colors">
                        {recipe.ingredients.map((ingredient, index) => (
                            <li key={index}>{ingredient}</li>
                        ))}
                    </ul>
                </div>
                <div className="md:col-span-2">
                    <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4 border-b-2 border-emerald-400 dark:border-emerald-500 pb-2 transition-colors">Instructions</h3>
                    <ol className="space-y-4 text-slate-700 dark:text-slate-300 transition-colors">
                        {recipe.instructions.map((instruction, index) => (
                            <li key={index} className="flex">
                                <span className="mr-3 flex-shrink-0 bg-emerald-500 text-white rounded-full h-6 w-6 text-sm flex items-center justify-center font-bold">{index + 1}</span>
                                <span className="flex-1">{instruction}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-end gap-4 transition-colors">
                 <button
                    onClick={handleShare}
                    className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-emerald-600 bg-emerald-600 px-6 py-2 text-base font-medium text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors"
                >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12s-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" /></svg>
                    Share Recipe
                </button>
                <button
                    onClick={handleCopy}
                    className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700/50 px-6 py-2 text-base font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    Copy Recipe
                </button>
            </div>
        </div>
    );
};

export default RecipeDisplay;