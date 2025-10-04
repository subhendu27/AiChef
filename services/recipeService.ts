import type { Recipe } from '../types';

const RECIPES_STORAGE_KEY = 'ai-chef-saved-recipes';

export const getSavedRecipes = (): Recipe[] => {
    try {
        const savedRecipesJson = localStorage.getItem(RECIPES_STORAGE_KEY);
        if (savedRecipesJson) {
            return JSON.parse(savedRecipesJson);
        }
    } catch (error) {
        console.error("Failed to parse saved recipes from localStorage:", error);
    }
    return [];
};

export const saveRecipes = (recipes: Recipe[]): void => {
    try {
        localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(recipes));
    } catch (error) {
        console.error("Failed to save recipes to localStorage:", error);
    }
};
