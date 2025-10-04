import { GoogleGenAI, Type } from "@google/genai";
import type { Recipe } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const recipeSchema = {
    type: Type.OBJECT,
    properties: {
        recipeName: { type: Type.STRING, description: "The name of the recipe." },
        description: { type: Type.STRING, description: "A short, enticing description of the dish." },
        servings: { type: Type.STRING, description: "How many people this recipe serves." },
        prepTime: { type: Type.STRING, description: "Preparation time, e.g., '15 minutes'." },
        cookTime: { type: Type.STRING, description: "Cooking time, e.g., '30 minutes'." },
        totalTime: { type: Type.STRING, description: "Total time to make the dish, e.g., '45 minutes'." },
        ingredients: {
            type: Type.ARRAY,
            description: "A list of all ingredients required for the recipe.",
            items: { type: Type.STRING }
        },
        instructions: {
            type: Type.ARRAY,
            description: "A list of step-by-step instructions for preparing the dish.",
            items: { type: Type.STRING }
        },
    },
    required: ["recipeName", "description", "servings", "prepTime", "cookTime", "totalTime", "ingredients", "instructions"],
};

export const generateRecipe = async (ingredients: string, preferences: string): Promise<Recipe> => {
    const prompt = `You are a world-class chef. Create a delicious and easy-to-follow recipe based on the following ingredients.
    
    Available Ingredients: ${ingredients}
    
    Dietary Preferences/Notes: ${preferences || 'None'}
    
    Generate a single recipe. Make sure the ingredients in the recipe are commonly found or are a subset of the provided ingredients. If a crucial ingredient is missing, you can add it, but keep it minimal. Provide a complete recipe formatted as JSON.`;
    
    if (!navigator.onLine) {
        throw new Error("Network error. Please check your internet connection and try again.");
    }

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: recipeSchema,
                temperature: 0.7,
            },
        });

        const jsonText = response.text.trim();
        const cleanedJsonText = jsonText.replace(/^```json\n?/, '').replace(/\n?```$/, '');
        
        try {
            const recipe: Recipe = JSON.parse(cleanedJsonText);
            return recipe;
        } catch (parseError) {
             console.error("Error parsing recipe JSON:", parseError, "Raw text:", jsonText);
            throw new Error("The model returned a malformed recipe. Please try generating again.");
        }

    } catch (error) {
        console.error("Error generating recipe from Gemini API:", error);
        if (error instanceof Error) {
            // Check for common API key error messages from Google's services
            if (error.message.includes('API key not valid') || error.message.includes('400')) {
                 throw new Error("API configuration error. Please ensure the API key is correct.");
            }
        }
        // Generic model/API failure
        throw new Error("Failed to generate recipe. The model might be unable to create a recipe with the provided ingredients or is currently unavailable. Please try again.");
    }
};