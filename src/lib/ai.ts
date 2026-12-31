
import { GoogleGenAI } from "@google/genai";
import Groq from "groq-sdk";

const gemini = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function generateAIResponse(
  messages: ChatMessage[],
  systemPrompt: string
) {
  if (gemini) {
    try {
      const response = await gemini.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                text:
                  systemPrompt +
                  "\n\nConversation:\n" +
                  messages
                    .map((message) => `${message.role}: ${message.content}`)
                    .join("\n"),
              },
            ],
          },
        ],
      });

      if (response.text) {
        return {
          content: response.text,
          provider: "gemini",
        };
      }
    } catch (error) {
      console.error("Gemini error:", error);
    }
  }

  if (groq) {
    const response = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      ],
      temperature: 0.5,
      max_tokens: 1500,
    });

    return {
      content:
        response.choices[0]?.message?.content ||
        "I couldn't generate a response.",
      provider: "groq",
    };
  }

  throw new Error("No AI provider is configured.");
}
