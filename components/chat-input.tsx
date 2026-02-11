"use client";

import React from "react";
import { useState, useRef, useCallback, type KeyboardEvent } from "react";
import { Paperclip, Send, X, FileText, ImageIcon, Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useVoiceQuery } from "@/hooks/use-voice-query";

interface UploadedFile {
  file: File;
  preview?: string;
  id: string;
}

interface ChatInputProps {
  onSend: (text: string, files: UploadedFile[]) => void;
  isLoading: boolean;
}

export function ChatInput({ onSend, isLoading }: ChatInputProps) {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Voice query hook: when speech is finalized, auto-send it to the AI
  const handleVoiceResult = useCallback(
    (text: string) => {
      onSend(text, []);
    },
    [onSend]
  );

  const {
    isRecording,
    partialText,
    startRecording,
    stopRecording,
    isSupported: voiceSupported,
    error: voiceError,
  } = useVoiceQuery(handleVoiceResult);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = Array.from(e.target.files || []);
      const newFiles: UploadedFile[] = selectedFiles.map((file) => ({
        file,
        preview: file.type.startsWith("image/")
          ? URL.createObjectURL(file)
          : undefined,
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      }));
      setFiles((prev) => [...prev, ...newFiles]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    []
  );

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const toRemove = prev.find((f) => f.id === id);
      if (toRemove?.preview) {
        URL.revokeObjectURL(toRemove.preview);
      }
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const handleSend = useCallback(() => {
    if ((!input.trim() && files.length === 0) || isLoading) return;
    onSend(input.trim(), files);
    setInput("");
    setFiles([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [input, files, isLoading, onSend]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleTextareaChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInput(e.target.value);
      const textarea = e.target;
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    },
    []
  );

  const handleMicClick = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  // Show recording overlay when mic is active
  if (isRecording) {
    return (
      <div className="border-t border-border bg-card px-3 py-3 rounded-b-lg">
        <div className="flex flex-col items-center gap-3 py-2">
          {/* Pulsing animation */}
          <div className="relative flex items-center justify-center">
            <span className="absolute inline-flex h-12 w-12 rounded-full bg-destructive/20 animate-ping" />
            <span className="absolute inline-flex h-10 w-10 rounded-full bg-destructive/30 animate-pulse" />
            <Button
              type="button"
              size="icon"
              onClick={handleMicClick}
              className="relative w-10 h-10 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 z-10"
              aria-label="Stop recording"
            >
              <Square className="w-4 h-4" />
            </Button>
          </div>

          {/* Live transcription preview */}
          <div className="w-full min-h-[32px] max-h-[60px] overflow-y-auto">
            {partialText ? (
              <p className="text-sm text-card-foreground text-center leading-relaxed px-2">
                {partialText}
                <span className="inline-block w-0.5 h-3.5 bg-primary ml-0.5 animate-pulse align-middle" />
              </p>
            ) : (
              <p className="text-sm text-muted-foreground text-center animate-pulse">
                Listening... speak now
              </p>
            )}
          </div>

          {voiceError && (
            <p className="text-xs text-destructive text-center">{voiceError}</p>
          )}

          <p className="text-xs text-muted-foreground">
            Auto-sends after you stop speaking
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-border bg-card px-3 py-3 rounded-b-lg">
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {files.map((f) => (
            <div
              key={f.id}
              className="relative group flex items-center gap-1.5 bg-secondary rounded-lg px-2 py-1.5 text-xs text-secondary-foreground"
            >
              {f.preview ? (
                <img
                  src={f.preview || "/placeholder.svg"}
                  alt={f.file.name}
                  className="w-8 h-8 rounded object-cover"
                />
              ) : f.file.type.startsWith("image/") ? (
                <ImageIcon className="w-3.5 h-3.5 text-muted-foreground" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-muted-foreground" />
              )}
              <span className="max-w-[80px] truncate">{f.file.name}</span>
              <button
                type="button"
                onClick={() => removeFile(f.id)}
                className="ml-0.5 p-0.5 rounded-full hover:bg-muted-foreground/20 transition-colors"
                aria-label={`Remove ${f.file.name}`}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {voiceError && (
        <p className="text-xs text-destructive mb-2 px-1">{voiceError}</p>
      )}

      <div className="flex items-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="w-8 h-8 flex-shrink-0 text-muted-foreground hover:text-card-foreground"
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          aria-label="Attach file"
        >
          <Paperclip className="w-4 h-4" />
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.txt,.csv,.json,.md,.doc,.docx,.xls,.xlsx"
          className="hidden"
          onChange={handleFileSelect}
        />

        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleTextareaChange}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything..."
          rows={1}
          disabled={isLoading}
          className={cn(
            "flex-1 resize-none bg-secondary text-secondary-foreground placeholder:text-muted-foreground",
            "rounded-xl px-3 py-2 text-sm leading-relaxed",
            "focus:outline-none focus:ring-2 focus:ring-ring/50",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            "max-h-[120px]"
          )}
        />

        {/* Voice input button - always rendered to avoid hydration mismatch */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="w-8 h-8 flex-shrink-0 text-muted-foreground hover:text-primary"
          onClick={handleMicClick}
          disabled={isLoading || !voiceSupported}
          aria-label="Voice input"
        >
          <Mic className="w-4 h-4" />
        </Button>

        <Button
          type="button"
          size="icon"
          className={cn(
            "w-8 h-8 flex-shrink-0 rounded-xl transition-all",
            input.trim() || files.length > 0
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "bg-secondary text-muted-foreground"
          )}
          onClick={handleSend}
          disabled={isLoading || (!input.trim() && files.length === 0)}
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
