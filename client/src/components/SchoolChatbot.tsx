import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  Sparkles,
  User,
  GraduationCap,
  ChevronDown,
} from "lucide-react";
import { Streamdown } from "streamdown";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const SAMPLE_QUESTIONS = [
  "Which primary schools in the East zone offer the Gifted Education Programme (GEP)?",
  "What CCAs does Raffles Institution offer?",
  "Compare Hwa Chong Institution and Raffles Institution",
  "Which secondary schools have robotics as a CCA?",
  "List all SAP schools in Singapore",
  "What are the top schools with Integrated Programme (IP)?",
  "Which schools near Tampines offer swimming as a CCA?",
  "What subjects does Anglo-Chinese School (Independent) offer?",
];

export function SchoolChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const chatMutation = trpc.chatbot.chat.useMutation({
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.response },
      ]);
      setIsTyping(false);
    },
    onError: (error) => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm sorry, I encountered an error. Please try again in a moment.",
        },
      ]);
      setIsTyping(false);
      console.error("[Chatbot] Error:", error);
    },
  });

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const sendMessage = (content: string) => {
    if (!content.trim() || isTyping) return;

    const userMessage: ChatMessage = { role: "user", content: content.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsTyping(true);

    chatMutation.mutate({ messages: newMessages });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-24 right-5 z-50 flex items-center gap-2 rounded-full shadow-lg transition-all duration-300 hover:scale-105 active:scale-95 ${
          isOpen
            ? "bg-slate-700 text-white px-4 py-3"
            : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-3.5"
        }`}
        style={{ boxShadow: "0 4px 20px rgba(99, 102, 241, 0.4)" }}
      >
        {isOpen ? (
          <>
            <ChevronDown size={18} />
            <span className="text-sm font-medium">Close</span>
          </>
        ) : (
          <>
            <MessageCircle size={20} />
            <span className="text-sm font-medium">Ask about schools</span>
          </>
        )}
      </button>

      {/* Chat Panel */}
      <div
        className={`fixed bottom-24 right-5 z-40 transition-all duration-300 ease-out ${
          isOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
        style={{ width: "420px", height: "560px", maxHeight: "70vh" }}
      >
        <div className="flex flex-col h-full rounded-2xl overflow-hidden shadow-2xl border border-slate-200/50 bg-white">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <GraduationCap size={20} className="text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-white font-semibold text-sm">
                SG Schools Assistant
              </h3>
              <p className="text-white/70 text-xs">
                Ask me anything about Singapore schools
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/70 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.length === 0 ? (
              <div className="flex flex-col h-full">
                {/* Welcome */}
                <div className="text-center py-4">
                  <div className="w-14 h-14 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-3">
                    <Sparkles size={24} className="text-indigo-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-800">
                    Welcome, Parents!
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-[280px] mx-auto">
                    I can help you find the perfect school. Ask me about CCAs,
                    programmes, locations, and more.
                  </p>
                </div>

                {/* Sample Questions */}
                <div className="mt-2">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium mb-2 px-1">
                    Try asking
                  </p>
                  <div className="space-y-1.5">
                    {SAMPLE_QUESTIONS.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(q)}
                        disabled={isTyping}
                        className="w-full text-left px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed leading-relaxed"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-2.5 ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role === "assistant" && (
                      <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <GraduationCap size={14} className="text-indigo-600" />
                      </div>
                    )}
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
                        msg.role === "user"
                          ? "bg-indigo-600 text-white"
                          : "bg-white border border-slate-200 text-slate-800"
                      }`}
                    >
                      {msg.role === "assistant" ? (
                        <div className="prose prose-sm max-w-none text-slate-800 [&_p]:text-xs [&_p]:leading-relaxed [&_li]:text-xs [&_h1]:text-sm [&_h2]:text-sm [&_h3]:text-xs [&_h3]:font-semibold [&_table]:text-xs [&_th]:px-2 [&_th]:py-1 [&_td]:px-2 [&_td]:py-1 [&_strong]:text-slate-900 [&_code]:text-xs [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:rounded">
                          <Streamdown>{msg.content}</Streamdown>
                        </div>
                      ) : (
                        <p className="text-xs leading-relaxed">{msg.content}</p>
                      )}
                    </div>
                    {msg.role === "user" && (
                      <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <User size={14} className="text-slate-600" />
                      </div>
                    )}
                  </div>
                ))}

                {/* Typing indicator */}
                {isTyping && (
                  <div className="flex gap-2.5 justify-start">
                    <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                      <GraduationCap size={14} className="text-indigo-600" />
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3">
                      <div className="flex gap-1.5">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"
                          style={{ animationDelay: "150ms" }}
                        />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"
                          style={{ animationDelay: "300ms" }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Input Area */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-slate-200 bg-white flex gap-2 items-end"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about schools, CCAs, programmes..."
              rows={1}
              className="flex-1 resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all max-h-20 bg-slate-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="flex-shrink-0 w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              {isTyping ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={14} />
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
