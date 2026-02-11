"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { cn } from "@/lib/utils";
import { ChatHeader } from "./chat-header";
import { ChatMessage } from "./chat-message";
import { ChatInput } from "./chat-input";
import { ChatWelcome } from "./chat-welcome";
import { TypingIndicator } from "./typing-indicator";
import { MeetingPanel } from "./meeting-panel";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";

interface UploadedFile {
  file: File;
  preview?: string;
  id: string;
}

type ViewMode = "chat" | "meeting";

export function ChatWidget() {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("chat");
  const [meetingTranscriptRef] = useState<{ current: string }>({
    current: "",
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    isListening,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
    error: speechError,
  } = useSpeechRecognition();

  meetingTranscriptRef.current = transcript;

  const transportRef = useRef(
    new DefaultChatTransport({
      api: "/api/chat",
      prepareSendMessagesRequest: ({ id, messages }) => ({
        body: {
          id,
          messages,
          meetingTranscript: meetingTranscriptRef.current.trim() || undefined,
        },
      }),
    })
  );

  const { messages, sendMessage, status, setMessages } = useChat({
    transport: transportRef.current,
  });

  const isLoading = status === "streaming" || status === "submitted";

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = useCallback(
    async (text: string, files: UploadedFile[]) => {
      const experimental_attachments: {
        name: string;
        contentType: string;
        url: string;
      }[] = [];

      for (const f of files) {
        const reader = new FileReader();
        const dataUrl = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(f.file);
        });
        experimental_attachments.push({
          name: f.file.name,
          contentType: f.file.type,
          url: dataUrl,
        });
      }

      if (viewMode === "meeting") {
        setViewMode("chat");
      }

      try {
        if (experimental_attachments.length > 0) {
          await sendMessage({
            text: text || "Please analyze the attached file(s).",
            experimental_attachments,
          });
        } else {
          await sendMessage({ text });
        }
      } catch (err) {
        console.error("sendMessage error:", err);
      }
    },
    [sendMessage, viewMode]
  );

  const handleSuggestionClick = useCallback(
    (text: string) => {
      sendMessage({ text });
    },
    [sendMessage]
  );

  const handleClear = useCallback(() => {
    setMessages([]);
  }, [setMessages]);

  const handleViewModeChange = useCallback((mode: ViewMode) => {
    setViewMode(mode);
  }, []);

  return (
    <div
      className={cn(
        "flex flex-col bg-card border border-border shadow-2xl transition-all duration-300 ease-in-out overflow-hidden",
        isExpanded
          ? "w-full h-full rounded-none"
          : "w-full max-w-[420px] rounded-lg mx-auto",
        isMinimized
          ? "h-auto"
          : isExpanded
            ? "h-full"
            : "h-[600px] max-h-[90vh]"
      )}
    >
      <ChatHeader
        isMinimized={isMinimized}
        isExpanded={isExpanded}
        viewMode={viewMode}
        isListening={isListening}
        onToggleMinimize={() => setIsMinimized((prev) => !prev)}
        onToggleExpand={() => {
          setIsExpanded((prev) => !prev);
          setIsMinimized(false);
        }}
        onClear={handleClear}
        onViewModeChange={handleViewModeChange}
      />

      {!isMinimized && (
        <>
          {viewMode === "meeting" ? (
            <MeetingPanel
              isListening={isListening}
              transcript={transcript}
              interimTranscript={interimTranscript}
              isSupported={isSupported}
              error={speechError}
              onStart={startListening}
              onStop={stopListening}
              onReset={resetTranscript}
            />
          ) : (
            <>
              <div className="flex-1 overflow-y-auto min-h-0">
                {messages.length === 0 ? (
                  <ChatWelcome
                    onSuggestionClick={handleSuggestionClick}
                    hasTranscript={!!transcript.trim()}
                  />
                ) : (
                  <div className="py-2">
                    {messages.map((message) => (
                      <ChatMessage key={message.id} message={message} />
                    ))}
                    {status === "submitted" && <TypingIndicator />}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {transcript.trim() && (
                <div className="flex items-center gap-2 px-3 py-1.5 border-t border-border bg-primary/5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                  <span className="text-xs text-primary truncate">
                    Meeting transcript active (
                    {transcript.split(/\s+/).filter(Boolean).length} words)
                  </span>
                </div>
              )}

              <ChatInput onSend={handleSend} isLoading={isLoading} />
            </>
          )}
        </>
      )}
    </div>
  );
}
