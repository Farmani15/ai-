"use client";

import {
  Bot,
  Code,
  FileSearch,
  Lightbulb,
  MessageSquare,
  Mic,
  ListChecks,
} from "lucide-react";

interface ChatWelcomeProps {
  onSuggestionClick: (text: string) => void;
  hasTranscript: boolean;
}

const defaultSuggestions = [
  { icon: MessageSquare, text: "Explain how AI works", label: "General" },
  { icon: Code, text: "Write a Python function to sort a list", label: "Code" },
  { icon: FileSearch, text: "Help me analyze a document", label: "Files" },
  { icon: Lightbulb, text: "Give me creative project ideas", label: "Ideas" },
];

const meetingSuggestions = [
  {
    icon: ListChecks,
    text: "Summarize the key points from the meeting",
    label: "Summary",
  },
  {
    icon: MessageSquare,
    text: "What action items were discussed?",
    label: "Actions",
  },
  {
    icon: Lightbulb,
    text: "What decisions were made in the meeting?",
    label: "Decisions",
  },
  {
    icon: Mic,
    text: "Who said what during the meeting?",
    label: "Speakers",
  },
];

export function ChatWelcome({
  onSuggestionClick,
  hasTranscript,
}: ChatWelcomeProps) {
  const suggestions = hasTranscript ? meetingSuggestions : defaultSuggestions;

  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-8">
      <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-4">
        <Bot className="w-7 h-7 text-primary" />
      </div>
      <h3 className="text-base font-semibold text-card-foreground mb-1 text-balance text-center">
        {hasTranscript
          ? "Ask about your meeting"
          : "How can I help you today?"}
      </h3>
      <p className="text-xs text-muted-foreground mb-6 text-center leading-relaxed">
        {hasTranscript
          ? "Your meeting transcript is ready. Ask any question about it."
          : "Ask questions, upload files, or start a meeting listener."}
      </p>
      <div className="grid grid-cols-2 gap-2 w-full max-w-[280px]">
        {suggestions.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => onSuggestionClick(s.text)}
            className="flex flex-col items-start gap-1.5 p-3 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors text-left group"
          >
            <s.icon className="w-4 h-4 text-primary" />
            <span className="text-xs text-secondary-foreground leading-snug line-clamp-2">
              {s.text}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
