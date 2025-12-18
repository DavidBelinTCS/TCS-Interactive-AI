
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getParticleInspiration = async (template: string, intensity: number) => {
  try {
    const brandName = template === 'TCS' ? 'Tata Consultancy Services' : template;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user is interacting with a 3D particle system representing ${brandName}. Their movement intensity is ${intensity.toFixed(2)}. Provide a short, one-sentence poetic observation about this interaction, potentially referencing the brand's essence of connection or technology.`,
      config: {
        temperature: 0.7,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The particles dance in the void, reflecting your intent.";
  }
};
