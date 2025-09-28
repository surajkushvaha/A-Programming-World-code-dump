"use client";
import MainLayout from "@/components/layouts/MainLayout";
import Image from "next/image";
import { useState } from 'react';
import SyntaxHighlighter from 'react-syntax-highlighter';

interface CodeInputProps {
  onCodeSubmit: (code: string) => void;
}

export default function Home() {
  const [code, setCode] = useState('');
  const onCodeSubmit = async (code: string) => {
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'An error occurred');
      }

      const data = await response.json();
      // Handle successful response
      console.log(data.documentation);
      
    } catch (error: Error | any) {
      console.error('Error:', error);
      // Add UI feedback for the error
      // con(error.message);
    }
  }
  return (
    <MainLayout>
      <div className="w-full relative">
      <SyntaxHighlighter language="typescript" customStyle={{
          minWidth: '600px',
          minHeight: '400px',
      }}>
        {code}
      </SyntaxHighlighter>
      <textarea
        className="w-full h-full absolute top-0 border rounded"
        style={
          {
            overflow: 'auto',
            padding: '0.5em',
            background: 'transparent',
            color: 'transparent',
            caretColor: 'black',
            border: 'none',
            fontSize: '1em',
            fontFamily: 'var(--default-mono-font-family, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace)',
            minWidth: '600px',
            minHeight: '400px',
            resize: 'none',
          }
        }
        onChange={(e) => setCode(e.target.value)}
        placeholder="Paste your code here..."
      />
    </div>
      <button 
        onClick={() => onCodeSubmit(code)}
        className="px-4 py-2 bg-blue-500 text-white rounded"
      >
        Generate Documentation
      </button>
    </MainLayout>
  );
}
