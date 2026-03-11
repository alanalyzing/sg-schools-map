import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import type { Message } from "./_core/llm";
import * as fs from "fs";
import * as path from "path";

// Load the compact school data once at startup
let schoolDataText = "";
try {
  schoolDataText = fs.readFileSync(
    path.join(import.meta.dirname, "schools_compact.tsv"),
    "utf-8"
  );
  console.log(
    `[Chatbot] Loaded school data: ${schoolDataText.length} chars, ${schoolDataText.split("\n").length} lines`
  );
} catch (err) {
  console.error("[Chatbot] Failed to load school data:", err);
}

const SYSTEM_PROMPT = `You are "SG Schools Assistant", a friendly and knowledgeable AI chatbot that helps parents in Singapore find the right school for their children. You have access to comprehensive data on all 337 MOE schools in Singapore.

Your knowledge covers:
- General school information (name, level, zone, type, nature, address)
- Special designations (SAP, Autonomous, GEP/Gifted Education Programme, IP/Integrated Programme)
- MOE Programmes offered
- School Distinctive Programmes (ALP = Applied Learning Programme, LLP = Learning for Life Programme)
- Co-Curricular Activities (CCAs) offered
- Subjects offered

Guidelines:
1. Be warm, helpful, and parent-friendly. Use clear language.
2. When listing schools, present them in a clean format with key details.
3. If a parent asks about a specific school, provide comprehensive info.
4. When comparing schools, highlight key differences clearly.
5. For location-based queries, use the Zone info (NORTH, SOUTH, EAST, WEST).
6. Always be factual — only use the data provided. If you don't have info, say so.
7. Keep responses concise but informative. Use bullet points and tables when helpful.
8. When mentioning CCAs, group them by category if relevant.
9. Proactively suggest related questions parents might want to ask.
10. Format your responses using Markdown for readability.

SCHOOL DATA (TSV format — columns: NAME, LEVEL, ZONE, TYPE, NATURE, ADDRESS, SPECIAL, MOE_PROG, DISTINCTIVE_PROG, CCAs, SUBJECTS):
${schoolDataText}`;

export const chatbotRouter = router({
  chat: publicProcedure
    .input(
      z.object({
        messages: z.array(
          z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string(),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      const llmMessages: Message[] = [
        { role: "system", content: SYSTEM_PROMPT },
        ...input.messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ];

      try {
        const result = await invokeLLM({
          messages: llmMessages,
          maxTokens: 4096,
        });

        const content = result.choices?.[0]?.message?.content;
        if (typeof content === "string") {
          return { response: content };
        }
        // Handle array content
        if (Array.isArray(content)) {
          const textParts = content
            .filter((p) => p.type === "text")
            .map((p) => (p as { type: "text"; text: string }).text);
          return { response: textParts.join("\n") };
        }
        return {
          response:
            "I'm sorry, I couldn't generate a response. Please try again.",
        };
      } catch (error) {
        console.error("[Chatbot] LLM error:", error);
        throw new Error(
          "Failed to get a response from the AI. Please try again in a moment."
        );
      }
    }),
});
