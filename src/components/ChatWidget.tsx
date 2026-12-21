"use client";

import { X, Bot, Send, Loader2, GripVertical } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/brand/Logo";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface Position {
  x: number;
  y: number;
}

const WELCOME: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I'm the Travelify Chatbot. I answer quick questions and help you use the app. For detailed guides, try Tips. To build a full itinerary, use the Planner.",
};

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Drag state. `position` is the top-left corner of the panel in viewport
  // pixels. `null` means "use the default bottom-right placement".
  const [position, setPosition] = useState<Position | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Offset between the pointer and the panel's top-left at drag start.
  const dragOffset = useRef<Position>({ x: 0, y: 0 });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  // Keep the panel inside the viewport when the window is resized.
  const clampToViewport = useCallback((pos: Position): Position => {
    const el = panelRef.current;
    const width = el?.offsetWidth ?? 384;
    const height = el?.offsetHeight ?? 512;
    const maxX = window.innerWidth - width;
    const maxY = window.innerHeight - height;
    return {
      x: Math.min(Math.max(0, pos.x), Math.max(0, maxX)),
      y: Math.min(Math.max(0, pos.y), Math.max(0, maxY)),
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onResize = () =>
      setPosition((prev) => (prev ? clampToViewport(prev) : prev));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isOpen, clampToViewport]);

  // --- Dragging ---------------------------------------------------------
  const onDragMove = useCallback(
    (e: PointerEvent) => {
      setPosition(
        clampToViewport({
          x: e.clientX - dragOffset.current.x,
          y: e.clientY - dragOffset.current.y,
        })
      );
    },
    [clampToViewport]
  );

  const onDragEnd = useCallback(() => {
    setIsDragging(false);
    window.removeEventListener("pointermove", onDragMove);
    window.removeEventListener("pointerup", onDragEnd);
  }, [onDragMove]);

  const onDragStart = (e: React.PointerEvent) => {
    // Only the primary button / touch, and never when grabbing the close button.
    if (e.button !== 0) return;
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragOffset.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setIsDragging(true);
    window.addEventListener("pointermove", onDragMove);
    window.addEventListener("pointerup", onDragEnd);
  };

  useEffect(() => {
    // Safety cleanup if the component unmounts mid-drag.
    return () => {
      window.removeEventListener("pointermove", onDragMove);
      window.removeEventListener("pointerup", onDragEnd);
    };
  }, [onDragMove, onDragEnd]);

  const openChat = () => {
    setPosition(null); // reopen in the default corner
    setIsOpen(true);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputMessage.trim();
    if (!text || isLoading) return;

    const history = messages.filter((m) => m !== WELCOME);
    const userMessage: ChatMessage = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.response },
      ]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I ran into a problem. Please try again in a moment.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // When a custom position is set, switch from the bottom-right anchor to
  // absolute top-left positioning.
  const panelStyle: React.CSSProperties = position
    ? { left: position.x, top: position.y, right: "auto", bottom: "auto" }
    : {};

  return (
    <>
      {isOpen ? (
        <div
          ref={panelRef}
          style={panelStyle}
          className={`fixed bottom-4 right-4 z-50 flex h-[32rem] w-80 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:w-96 ${
            isDragging ? "select-none" : ""
          }`}
        >
          {/* Header (drag handle) */}
          <div
            onPointerDown={onDragStart}
            className={`flex items-center justify-between brand-gradient px-4 py-3 text-white ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            <div className="flex items-center gap-2">
              <GripVertical className="h-4 w-4 text-white/70" />
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                <Logo size={22} />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold">Travelify Chatbot</p>
                <p className="text-[11px] text-white/80">AI travel helper</p>
              </div>
            </div>
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-1 transition-colors hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-muted/30 p-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <span
                  className={`inline-block max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${
                    msg.role === "user"
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm bg-card text-card-foreground shadow-sm ring-1 ring-border"
                  }`}
                >
                  {msg.content}
                </span>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <span className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-card px-3 py-2 text-sm text-muted-foreground shadow-sm ring-1 ring-border">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking…
                </span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 border-t border-border bg-card px-3 pt-3">
              {["How do I plan a trip?", "Where are my saved trips?", "A quick tip for Penang?"].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setInputMessage(q)}
                  className="rounded-full border px-3 py-1 text-xs hover:bg-accent"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={sendMessage}
            className="flex items-center gap-2 border-t border-border bg-card p-3"
          >
            <Input
              type="text"
              placeholder="Ask about your trip…"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={isLoading}
              className="flex-grow"
            />
            <Button
              type="submit"
              size="icon"
              disabled={isLoading || !inputMessage.trim()}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      ) : (
        <Button
          onClick={openChat}
          aria-label="Chat with Travelify Chatbot"
          className="group fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full px-4 py-6 shadow-lg brand-gradient text-white hover:opacity-95 sm:px-5"
        >
          <Bot className="h-5 w-5 transition-transform group-hover:scale-110" />
          <span className="hidden sm:inline">Chat with Travelify Chatbot</span>
        </Button>
      )}
    </>
  );
};

export default ChatWidget;
