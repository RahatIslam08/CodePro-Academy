import React, { useState, useEffect, useRef } from "react";
import { Send, User, Bot, ArrowLeft, Loader2, Terminal } from "lucide-react";
import { Link } from "react-router-dom";

const API_KEY = "YOUR_API_KEY_HERE"; // direct use
const API_URL = "https://openrouter.ai/api/v1/chat/completions";

export default function AIChatPage() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I am your Code Optimization Assistant. Paste your code and I’ll generate clean, modern alternatives.",
    },
  ]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const streamAIResponse = async (updatedMessages) => {
    setIsLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "deepseek/deepseek-r1:free",
          stream: true,
          messages: [
            {
              role: "system",
              content: `
              You are a senior software engineer.
              - Provide optimized alternatives ONLY.
              - If user asks non-code questions, refuse.
              - Always use Markdown code blocks.
              `,
            },
            ...updatedMessages,
          ],
        }),
      });

      if (!response.body) throw new Error("No stream found");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiText = "";

      // Create the placeholder assistant message
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        const lines = chunk
          .split("\n")
          .map((line) => line.replace("data: ", "").trim())
          .filter((line) => line !== "");

        for (const line of lines) {
          if (line === "[DONE]") break;

          try {
            const json = JSON.parse(line);
            const delta = json.choices?.[0]?.delta?.content || "";

            aiText += delta;

            // Update last assistant message in real-time
            setMessages((prev) => {
              const newMessages = [...prev];
              newMessages[newMessages.length - 1].content = aiText;
              return newMessages;
            });
          } catch (_) {}
        }
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ Error while streaming response.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");

    await streamAIResponse(updatedMessages);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col">
      {/* Header */}
      <header className="bg-gray-800 p-4 border-b border-gray-700 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2 text-gray-400 hover:text-white bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Editor
            </Link>
            <Terminal className="text-green-400 w-6 h-6 ml-3" />
            <h1 className="text-xl font-bold text-white">
              DeepSeek <span className="text-green-400">Live Chat</span>
            </h1>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-4 ${
                msg.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  msg.role === "user" ? "bg-blue-600" : "bg-green-600"
                }`}
              >
                {msg.role === "user" ? <User /> : <Bot />}
              </div>

              <div
                className={`p-4 rounded-2xl max-w-[85%] whitespace-pre-wrap font-mono text-sm ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-tr-none"
                    : "bg-gray-800 border border-gray-700 text-gray-200 rounded-tl-none"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-4 items-center text-gray-400">
              <Loader2 className="animate-spin w-5 h-5" />
              Streaming response...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input */}
      <div className="p-4 bg-gray-800 border-t border-gray-700">
        <div className="max-w-3xl mx-auto relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            className="w-full bg-gray-900 border border-gray-600 rounded-xl py-4 px-4 pr-12 text-gray-100 resize-none min-h-[60px]"
            placeholder="Paste your code here..."
          />
          <button
            onClick={handleSend}
            className="absolute right-3 bottom-3 p-2 bg-green-600 hover:bg-green-700 rounded-lg"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
