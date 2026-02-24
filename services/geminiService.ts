
import { GoogleGenAI } from "@google/genai";
import { Material } from "../types";

export const analyzeStock = async (materials: Material[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const model = "gemini-3-flash-preview";

  const prompt = `
    As an expert inventory analyst, review the following stock data and provide a brief (max 150 words), actionable summary.
    Identify any critical low stock levels (raw < 10), imbalances in production pipeline, and specific recommendations.
    
    Data:
    ${JSON.stringify(materials, null, 2)}
    
    Format the response as clear markdown bullet points.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text || "No analysis available.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Error generating stock analysis. Please check your network or API configuration.";
  }
};
