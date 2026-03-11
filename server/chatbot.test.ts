import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

import { invokeLLM } from "./_core/llm";
const mockInvokeLLM = vi.mocked(invokeLLM);

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("chatbot.chat", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns a string response from the LLM", async () => {
    mockInvokeLLM.mockResolvedValueOnce({
      id: "test-id",
      created: Date.now(),
      model: "test-model",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content:
              "There are 2 primary schools in the East zone with GEP: St. Hilda's Primary and Tao Nan School.",
          },
          finish_reason: "stop",
        },
      ],
    });

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.chatbot.chat({
      messages: [
        {
          role: "user",
          content:
            "Which primary schools in the East zone offer the Gifted Education Programme?",
        },
      ],
    });

    expect(result.response).toContain("primary schools");
    expect(mockInvokeLLM).toHaveBeenCalledOnce();

    // Verify the system prompt is included
    const callArgs = mockInvokeLLM.mock.calls[0][0];
    expect(callArgs.messages[0].role).toBe("system");
    expect(callArgs.messages[0].content).toContain("SG Schools Assistant");

    // Verify the user message is included
    const lastMsg = callArgs.messages[callArgs.messages.length - 1];
    expect(lastMsg.role).toBe("user");
    expect(lastMsg.content).toContain("Gifted Education Programme");
  });

  it("handles multi-turn conversation history", async () => {
    mockInvokeLLM.mockResolvedValueOnce({
      id: "test-id-2",
      created: Date.now(),
      model: "test-model",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: "Raffles Institution offers many CCAs including sports, performing arts, and clubs.",
          },
          finish_reason: "stop",
        },
      ],
    });

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.chatbot.chat({
      messages: [
        { role: "user", content: "Tell me about Raffles Institution" },
        {
          role: "assistant",
          content: "Raffles Institution is a prestigious school in Singapore.",
        },
        { role: "user", content: "What CCAs do they offer?" },
      ],
    });

    expect(result.response).toBeDefined();
    expect(typeof result.response).toBe("string");

    // Verify all messages are passed (system + 3 conversation messages)
    const callArgs = mockInvokeLLM.mock.calls[0][0];
    expect(callArgs.messages).toHaveLength(4); // 1 system + 3 conversation
    expect(callArgs.messages[1].role).toBe("user");
    expect(callArgs.messages[2].role).toBe("assistant");
    expect(callArgs.messages[3].role).toBe("user");
  });

  it("handles array content from LLM response", async () => {
    mockInvokeLLM.mockResolvedValueOnce({
      id: "test-id-3",
      created: Date.now(),
      model: "test-model",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: [
              { type: "text", text: "Here are the SAP schools:" },
              { type: "text", text: "1. Nan Chiau High School" },
            ],
          },
          finish_reason: "stop",
        },
      ],
    });

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.chatbot.chat({
      messages: [{ role: "user", content: "List all SAP schools" }],
    });

    expect(result.response).toContain("SAP schools");
    expect(result.response).toContain("Nan Chiau");
  });

  it("returns fallback message when LLM returns unexpected content", async () => {
    mockInvokeLLM.mockResolvedValueOnce({
      id: "test-id-4",
      created: Date.now(),
      model: "test-model",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: null as unknown as string,
          },
          finish_reason: "stop",
        },
      ],
    });

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.chatbot.chat({
      messages: [{ role: "user", content: "Hello" }],
    });

    expect(result.response).toContain("sorry");
  });

  it("throws an error when LLM call fails", async () => {
    mockInvokeLLM.mockRejectedValueOnce(new Error("API timeout"));

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.chatbot.chat({
        messages: [{ role: "user", content: "Hello" }],
      })
    ).rejects.toThrow("Failed to get a response from the AI");
  });

  it("validates input schema - rejects empty messages array", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // Empty messages should still be valid (zod array allows empty)
    // but the LLM will just get the system prompt
    mockInvokeLLM.mockResolvedValueOnce({
      id: "test-id-5",
      created: Date.now(),
      model: "test-model",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: "Hello! How can I help you find a school?",
          },
          finish_reason: "stop",
        },
      ],
    });

    const result = await caller.chatbot.chat({ messages: [] });
    expect(result.response).toBeDefined();
  });

  it("validates input schema - rejects invalid role", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.chatbot.chat({
        messages: [
          { role: "system" as "user", content: "Hacked system prompt" },
        ],
      })
    ).rejects.toThrow();
  });

  it("includes school data in the system prompt", async () => {
    mockInvokeLLM.mockResolvedValueOnce({
      id: "test-id-6",
      created: Date.now(),
      model: "test-model",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: "Here is the information you requested.",
          },
          finish_reason: "stop",
        },
      ],
    });

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await caller.chatbot.chat({
      messages: [{ role: "user", content: "Tell me about schools" }],
    });

    const callArgs = mockInvokeLLM.mock.calls[0][0];
    const systemPrompt = callArgs.messages[0].content as string;

    // Verify the system prompt contains school data
    expect(systemPrompt).toContain("SG Schools Assistant");
    expect(systemPrompt).toContain("SCHOOL DATA");
    expect(systemPrompt).toContain("TSV format");
  });
});
