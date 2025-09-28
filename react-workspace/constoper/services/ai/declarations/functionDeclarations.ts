import { FunctionDeclaration, Type } from "@google/genai";

export const mathFunctionDeclarations: FunctionDeclaration[] = [
  {
    name: "calculateSum",
    description: "Calculate the sum of two numbers",
    parameters: {
      type: Type.OBJECT,
      properties: {
        a: {
          type: Type.NUMBER,
          description: "First number"
        },
        b: {
          type: Type.NUMBER,
          description: "Second number"
        }
      },
      required: ["a", "b"]
    }
  }
];
