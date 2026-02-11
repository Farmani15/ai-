"use client";

import { Bot } from "lucide-react";

export function TypingIndicator() {
  return (
    <div className="flex gap-3 px-4 py-3">
      <div className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-secondary text-secondary-foreground mt-0.5">
        <Bot className="w-3.5 h-3.5" />
      </div>
      <div className="flex items-center gap-1 bg-secondary rounded-2xl rounded-bl-md px-4 py-3">
        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:0ms]" />
        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:150ms]" />
        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:300ms]" />
      </div>
    </div>
  );
}
