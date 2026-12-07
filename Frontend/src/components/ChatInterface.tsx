import { useState, useEffect, useRef } from 'react';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { ChatBubble, TypingIndicator } from './ChatBubble';
import { QuickChips } from './QuickChips';
import { AgentMessage, generateId } from '@/services/mockAgent';
import { Send, Bot, Plus, History } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import api from "@/config/api";

interface ChatInterfaceProps {
  onChartUpdate: (action: any) => void;
}

const API = "http://127.0.0.1:8001";

const STORAGE_HISTORY = 'agent_shoper_chat_history';
const STORAGE_CHART_ID = 'chart_id';
const STORAGE_CHART_NAME = 'chart_name';
const STORAGE_CATEGORY = 'chart_category';

export function ChatInterface({ onChartUpdate }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [chartId, setChartId] = useState<string | null>(null);
  const [chartName, setChartName] = useState<string | null>(null);
  const [chartCategory, setChartCategory] = useState<string | null>(null);

  const [quickChips, setQuickChips] = useState<string[]>([
    'Show sales last 7 days',
    'Revenue by category',
    'Compare Sneakers and Loafers',
    'Forecast next 7 days',
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const storedHistory = localStorage.getItem(STORAGE_HISTORY);

    const id = localStorage.getItem(STORAGE_CHART_ID);
    const name = localStorage.getItem(STORAGE_CHART_NAME);
    const category = localStorage.getItem(STORAGE_CATEGORY);

    setChartId(id);
    setChartName(name);
    setChartCategory(category);

    if (storedHistory) {
      try {
        setMessages(JSON.parse(storedHistory));
      } catch {
        localStorage.removeItem(STORAGE_HISTORY);
      }
    } else {
      const welcome: AgentMessage = {
        id: generateId(),
        role: 'agent',
        content:
          "Hi! I'm Agent Shoper, your intelligent shopping and analytics assistant. What would you like to explore?",
        timestamp: new Date().toISOString(),
      };
      setMessages([welcome]);
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(STORAGE_HISTORY, JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);


  const handleNewChart = () => {
    localStorage.removeItem(STORAGE_HISTORY);
    localStorage.removeItem(STORAGE_CHART_ID);
    localStorage.removeItem(STORAGE_CHART_NAME);
    localStorage.removeItem(STORAGE_CATEGORY);

    setChartId(null);
    setChartName(null);
    setChartCategory(null);
    setMessages([]);

    toast.success("🆕 New chart session started");
  };

  // 📂 Load previous chart
  const handleLoadPrevious = async () => {
    const id = localStorage.getItem(STORAGE_CHART_ID);

    if (!id) {
      toast.error("No previous chart found");
      return;
    }

    try {
      const res = await api.get(`/messages/${id}`);

      const mappedMessages = res.data.map((m: any) => ({
        id: generateId(),
        role: m.role,
        content: m.message,
        timestamp: m.timestamp
      }));

      setMessages(mappedMessages);
      toast.success("Previous chart restored");
    } catch (err) {
      console.error(err);
      toast.error("Failed to load chart");
    }
  };

  const handleSend = async (text?: string) => {
  const messageText = text || input.trim();
  if (!messageText || isTyping) return;

  // show user message immediately
  setMessages((prev) => [
    ...prev,
    {
      id: generateId(),
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString(),
    },
  ]);

  setInput('');
  setIsTyping(true);

  try {
    const user = JSON.parse(localStorage.getItem("logged_user") || "{}");

    // ------ NEW CHART FLOW ------
    if (!chartId) {
      const res = await api.post(`/chat/entry`, {
        user_id: user.id,
        query: messageText,
      });

      console.log("API RESPONSE:", res.data);

      const newChart   = res.data.data;
      const newId      = newChart._id;
      const newName    = res.data.chart_name;
      const newCategory= res.data.chart_category;

      localStorage.setItem(STORAGE_CHART_ID, newId);
      localStorage.setItem(STORAGE_CHART_NAME, newName);
      localStorage.setItem(STORAGE_CATEGORY, newCategory);

      setChartId(newId);
      setChartName(newName);
      setChartCategory(newCategory);

      // ✅ Backend sends entire timeline
      setMessages(
        newChart.history.map((m: any) => ({
          id: generateId(),
          role: m.role,
          content: m.message,
          timestamp: m.timestamp,
        }))
      );

      toast.success("Chart started");
      return;
    }

    // ------ EXISTING CHART FLOW ------
    const agentRes = await api.post(`/messages/`, {
      chart_id: chartId,
      role: "user",
      message: messageText,
    });

    console.log("API RESPONSE:", agentRes.data);

    setMessages(
      agentRes.data.map((m: any) => ({
        id: generateId(),
        role: m.role,
        content: m.message,
        timestamp: m.timestamp,
      }))
    );

  } catch (err) {
    console.error(err);
    toast.error("Message failed to send");
  } finally {
    setIsTyping(false);
    inputRef.current?.focus();
  }
};


  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card className="h-full flex flex-col shadow-medium">

      {/* ✅ Chart Header */}
      {chartId && (
        <div className="bg-zinc-800 text-white px-4 py-2 flex justify-between items-center border-b">

          <div>
            <p className="text-xs opacity-70">
              Category:
              <span className="ml-1 capitalize font-semibold">
                {chartCategory || "general"}
              </span>
            </p>
            <h3 className="text-sm font-semibold tracking-wide">
              {chartName}
            </h3>
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <Button size="sm" onClick={handleNewChart} variant="secondary">
              <Plus className="w-4 h-4 mr-1" />
              New Chart
            </Button>

            <Button size="sm" onClick={handleLoadPrevious} variant="outline">
              <History className="w-4 h-4 mr-1" />
              Previous
            </Button>
          </div>

        </div>
      )}

      {/* Agent Header */}
      <div className="p-4 border-b flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
          <Bot className="w-6 h-6 text-primary-foreground" />
        </div>
        <div>
          <h3 className="font-semibold">Agent Shoper</h3>
          <p className="text-xs text-muted-foreground">Online • Ready to help</p>
        </div>
      </div>

      {/* Chips */}
      <div className="p-4 border-b">
        <QuickChips chips={quickChips} onChipClick={handleSend} />
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-1">
          {messages.map((m) => (
            <ChatBubble key={m.id} message={m} />
          ))}
          {isTyping && <TypingIndicator />}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ask about sales, products, or analytics..."
            className="flex-1"
            disabled={isTyping}
          />
          <Button onClick={() => handleSend()} disabled={!input.trim() || isTyping} size="icon">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
