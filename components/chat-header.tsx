"use client";

import {
  Bot,
  Minus,
  Maximize2,
  Minimize2,
  X,
  Mic,
  MessageSquare,
  Radio,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ViewMode = "chat" | "meeting";

interface ChatHeaderProps {
  isMinimized: boolean;
  isExpanded: boolean;
  viewMode: ViewMode;
  isListening: boolean;
  onToggleMinimize: () => void;
  onToggleExpand: () => void;
  onClear: () => void;
  onViewModeChange: (mode: ViewMode) => void;
}

export function ChatHeader({
  isMinimized,
  isExpanded,
  viewMode,
  isListening,
  onToggleMinimize,
  onToggleExpand,
  onClear,
  onViewModeChange,
}: ChatHeaderProps) {
  return (
    <div className="flex flex-col border-b border-border bg-card rounded-t-lg">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
            <Bot className="w-4 h-4 text-primary-foreground" />
            {isListening && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-destructive border-2 border-card animate-pulse" />
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold text-card-foreground">
              AI Assistant
            </h2>
            <p className="text-xs text-muted-foreground">
              {isListening ? "Listening to meeting..." : "Always ready to help"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="w-7 h-7 text-muted-foreground hover:text-card-foreground"
            onClick={onToggleMinimize}
            aria-label={isMinimized ? "Expand chat" : "Minimize chat"}
          >
            <Minus className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-7 h-7 text-muted-foreground hover:text-card-foreground"
            onClick={onToggleExpand}
            aria-label={isExpanded ? "Restore size" : "Maximize"}
          >
            {isExpanded ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-7 h-7 text-muted-foreground hover:text-destructive"
            onClick={onClear}
            aria-label="Clear chat"
          >
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Tab bar */}
      {!isMinimized && (
        <div className="flex items-center gap-1 px-3 pb-2">
          <button
            type="button"
            onClick={() => onViewModeChange("chat")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
              viewMode === "chat"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
            )}
          >
            <MessageSquare className="w-3 h-3" />
            Chat
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("meeting")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
              viewMode === "meeting"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
            )}
          >
            {isListening ? (
              <Radio className="w-3 h-3 animate-pulse" />
            ) : (
              <Mic className="w-3 h-3" />
            )}
            Meeting
            {isListening && (
              <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
