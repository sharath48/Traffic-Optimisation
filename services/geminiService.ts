
import { GoogleGenAI, Type } from "@google/genai";
import { Junction, IntersectionData, AIInsight } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getOptimizationStrategy(junctions: Junction[]) {
  try {
    const prompt = `
      Strategic Analysis for Cyber Towers Intersection, Hyderabad (HITEC City):
      Current Lane States:
      ${junctions.map(j => `${j.name} Approach: ${j.vehicleCount} vehicles, Status: ${j.signalState}`).join('\n')}
      
      GOAL: ZERO CONGESTION across all 4 sides of the intersection.
      
      Tasks:
      1. Reference the 4-way structure (North, South, East, West).
      2. Identify current bottlenecks (e.g., Kondapur Approach).
      3. Recommend dynamic signal durations to prioritize clearance of heavy vehicles (Buses, Trucks).
      4. Use Google Maps grounding to consider current local incidents in Cyberabad.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: 17.4501, 
              longitude: 78.3808
            }
          }
        }
      },
    });

    const text = response.text || "Optimizing Hyderabad signal grid for maximum throughput...";
    const citations = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return {
      text,
      citations
    };
  } catch (error) {
    console.error("AI Middleware Error:", error);
    return { text: "AI Middleware temporarily offline. Using local RL optimization policies.", citations: [] };
  }
}

export async function getTrafficAnalysis(intersections: IntersectionData[]): Promise<AIInsight[]> {
  try {
    const prompt = `Deep tactical analysis of Hyderabad HITEC City grid: ${JSON.stringify(intersections, null, 2)}`;
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              impact: { type: Type.STRING },
              description: { type: Type.STRING },
              actionTaken: { type: Type.STRING }
            },
            required: ["title", "impact", "description", "actionTaken"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) {
    return [];
  }
}

export async function generateProjectDocumentation(): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate a technical report for the Nexus-4 Smart City project centered on Hyderabad's HITEC City. Focus on the integration of YOLOv8 vision sensors at Cyber Towers and the PPO-based RL controller used to achieve a 0% congestion baseline.",
    });
    return response.text || "No content.";
  } catch (error) {
    return "Error generating documentation.";
  }
}
