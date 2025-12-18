
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getParticleInspiration = async (template: string, intensity: number) => {
  try {
    const brandName = template === 'TCS' ? 'Tata Consultancy Services' : template;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user is interacting with a 3D particle system representing ${brandName}. Their movement intensity is ${intensity.toFixed(2)}. Provide a short, one-sentence professional observation about this interaction. Focus on themes of global connection, technological innovation, and digital transformation. Avoid overly abstract or "gentle" descriptions. Ensure the response is impactful and aligns with a global technology leader's brand.`,
      config: {
        temperature: 0.5, // Lower temperature for more consistent, professional results
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Tata Consultancy Services: Building greater futures through innovation and collective knowledge.";
  }
};
