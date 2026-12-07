import { AgentMessage } from "@/services/mockAgent";
import { Bot } from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

interface ChatBubbleProps {
  message: AgentMessage;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const isAgent = message.role === "agent";

  const timestamp = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className={`flex gap-3 mb-4 ${!isAgent ? "flex-row-reverse" : ""}`}>
      
      {/* Avatar (agent only) */}
      {isAgent && (
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
          <Bot className="w-5 h-5 text-primary-foreground" />
        </div>
      )}

      <div className={`flex flex-col ${!isAgent ? "items-end" : "items-start"} max-w-[80%]`}>
        
        {/* Message bubble */}
        <div
          className={`rounded-2xl px-4 py-3 prose prose-sm dark:prose-invert
            ${
              isAgent
                ? "bg-agent-bg border border-agent-border text-foreground"
                : "bg-primary text-primary-foreground"
            }`
          }
        >
          {/* ✅ Markdown Rendering */}
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
          >
            {message.content}
          </ReactMarkdown>
        </div>

        {/* Timestamp */}
        <span className="text-xs text-muted-foreground mt-1 px-2">
          {timestamp}
        </span>
      </div>
    </div>
  );
}

/* =============================
   Typing animation bubble
============================= */

export function TypingIndicator() {
  return (
    <div className="flex gap-3 mb-4">
      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
        <Bot className="w-5 h-5 text-primary-foreground" />
      </div>

      <div className="bg-agent-bg border border-agent-border rounded-2xl px-4 py-3">
        <div className="flex gap-1">
          <div
            className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce"
            style={{ animationDelay: "0ms" }}
          />
          <div
            className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce"
            style={{ animationDelay: "150ms" }}
          />
          <div
            className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce"
            style={{ animationDelay: "300ms" }}
          />
        </div>
      </div>
    </div>
  );
}
