import { GoogleGenAI } from "@google/genai";
import { mathFunctionDeclarations } from "./declarations/functionDeclarations";
import { calculateSum } from "./functions/mathFunctions";

// Initialize the AI client
const ai = new GoogleGenAI({});

export class AiService {
  private static instance: AiService;
  private constructor() {}

  public static getInstance(): AiService {
    if (!AiService.instance) {
      AiService.instance = new AiService();
    }
    return AiService.instance;
  }

  async generateMathResponse(prompt: string) {
    try {
        console.log("Generating math response for prompt:", prompt);
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        config: {
          systemInstruction: "You are a helpful assistant that can perform calculations",
          maxOutputTokens: 1024,
          tools: [{
            functionDeclarations: mathFunctionDeclarations
          }]
        },
        contents: prompt,
      });

      // Handle the function call from AI
      if (response.candidates?.[0]?.content?.parts?.[0]?.functionCall) {
        const functionCall = response.candidates[0].content.parts[0].functionCall;
        if (functionCall.name === "calculateSum" && functionCall.args) {
          const result = calculateSum(
            Number(functionCall.args['a']),
            Number(functionCall.args['b'])
          );
          return result;
        }
      }

      return null;
    } catch (error) {
      console.error("Error generating math response:", error);
      throw error;
    }
  }
}

export const aiService = AiService.getInstance();
