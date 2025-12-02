import { GoogleGenAI, Schema, Type } from "@google/genai";
import { DiagnosisResponse, HealthStatus } from "../types";

const diagnosisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    isPlant: {
      type: Type.BOOLEAN,
      description: "Whether the image contains a plant or crop.",
    },
    healthStatus: {
      type: Type.STRING,
      enum: [HealthStatus.HEALTHY, HealthStatus.DISEASED, HealthStatus.UNKNOWN],
      description: "The overall health status of the plant.",
    },
    diseaseName: {
      type: Type.STRING,
      description: "The common name of the disease, pest, or deficiency. If healthy, state 'None'.",
    },
    confidence: {
      type: Type.NUMBER,
      description: "Confidence score between 0 and 1.",
    },
    description: {
      type: Type.STRING,
      description: "A brief explanation of the visual symptoms observed.",
    },
    chemicalTreatments: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of recommended chemical pesticides, fungicides, or herbicides.",
    },
    organicTreatments: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of organic or natural remedies.",
    },
    preventionMeasures: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Steps to prevent future occurrences.",
    },
    fertilizerRecommendation: {
      type: Type.STRING,
      description: "Advice on nutrients or fertilizers based on the plant's condition.",
    },
    irrigationAdvice: {
      type: Type.STRING,
      description: "Watering recommendations to improve resilience.",
    },
  },
  required: [
    "isPlant",
    "healthStatus",
    "diseaseName",
    "description",
    "chemicalTreatments",
    "organicTreatments",
    "preventionMeasures",
    "fertilizerRecommendation",
    "irrigationAdvice",
  ],
};

export const analyzePlantImage = async (base64Image: string): Promise<DiagnosisResponse> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Remove header if present (e.g., "data:image/jpeg;base64,")
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
          {
            text: `You are an expert agricultural agronomist AI named 'ADK Agent'. 
            Analyze this image of a plant/crop. 
            Identify any diseases, pests, or nutrient deficiencies.
            Provide specific, actionable treatment advice including chemical and organic options.
            Output must be strict JSON following the schema provided.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: diagnosisSchema,
        temperature: 0.2, // Low temperature for factual accuracy
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as DiagnosisResponse;
    } else {
      throw new Error("No response text from Gemini.");
    }
  } catch (error) {
    console.error("Diagnosis Error:", error);
    // Fallback error response
    return {
      isPlant: false,
      healthStatus: HealthStatus.UNKNOWN,
      diseaseName: "Error",
      confidence: 0,
      description: "Failed to analyze image. Please try again.",
      chemicalTreatments: [],
      organicTreatments: [],
      preventionMeasures: [],
      fertilizerRecommendation: "",
      irrigationAdvice: ""
    };
  }
};
