import { OpenAI } from 'openai';
import { NextResponse } from 'next/server';
const baseURL = "https://api.aimlapi.com/v1";
const systemPrompt = "You are a code documentation expert. Generate comprehensive documentation for the provided code.";

// const api = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
//   baseURL,
//   defaultHeaders: {

//   }
// });
// console.log('OpenAI API Key:', process.env.OPENAI_API_KEY);

export async function POST(request: Request) {
  const { OpenAI } = require("openai");

// const baseURL = "https://api.aimlapi.com/v1";
// const apiKey = "<YOUR_AIMLAPI_KEY>";
const systemPrompt = "You are a travel agent. Be descriptive and helpful";
const userPrompt = "Tell me about San Francisco";

const api = new OpenAI({
  apiKey:process.env.OPENAI_API_KEY,
  baseURL,
});

const main = async () => {
  const completion = await api.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: userPrompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 256,
  });

  const response = completion.choices[0].message.content;

  console.log("User:", userPrompt);
  console.log("AI:", response);
};

main();
  // try {
  //   const { code } = await request.json();

  //   if (!process.env.OPENAI_API_KEY) {
  //     return NextResponse.json(
  //       { error: 'OpenAI API key not configured' },
  //       { status: 500 }
  //     );
  //   }

  //   const completion = await api.chat.completions.create({
  //     model: "gpt-4o",
  //     messages: [
  //       {
  //         role: "system",
  //         content: systemPrompt,
  //       },
  //       {
  //         role: "user",
  //         content: code,
  //       },
  //     ],
  //     temperature: 0.7,
  //     max_tokens: 256,
  //   });

  //   return NextResponse.json({
  //     documentation: completion.choices[0].message.content
  //   });

  // } catch (error: any) {
  //   // if (error.code === 'insufficient_quota') {
  //   //   return NextResponse.json(
  //   //     { error: 'OpenAI API quota exceeded. Please check your billing details.' },
  //   //     { status: 429 }
  //   //   );
  //   // }
  //   console.error('Error generating documentation:', error);
  //   return NextResponse.json(
  //     { error: error.message },
  //     { status: 500 }
  //   );
  // }
}
