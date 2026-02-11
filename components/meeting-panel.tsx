"use client";

import { useRef, useEffect } from "react";
import { Mic, MicOff, Trash2, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MeetingPanelProps {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  isSupported: boolean;
  error: string | null;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
}

export function MeetingPanel({
  isListening,
  transcript,
  interimTranscript,
  isSupported,
  error,
  onStart,
  onStop,
  onReset,
}: MeetingPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript, interimTranscript]);

  if (!isSupported) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 py-8 text-center">
        <MicOff className="w-10 h-10 text-muted-foreground mb-3" />
        <p className="text-sm font-medium text-card-foreground mb-1">
          Not Supported
        </p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Speech recognition is not available in this browser. Please use Chrome
          or Edge.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Controls bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
        <div className="flex items-center gap-2">
          {isListening && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-destructive">
              <Radio className="w-3 h-3 animate-pulse" />
              LIVE
            </span>
          )}
          {!isListening && transcript && (
            <span className="text-xs text-muted-foreground">
              {transcript.split(/\s+/).filter(Boolean).length} words captured
            </span>
          )}
          {!isListening && !transcript && (
            <span className="text-xs text-muted-foreground">
              Ready to listen
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {transcript && (
            <Button
              variant="ghost"
              size="icon"
              className="w-7 h-7 text-muted-foreground hover:text-destructive"
              onClick={onReset}
              aria-label="Clear transcript"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Transcript area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto min-h-0 px-4 py-3">
        {!transcript && !interimTranscript && !isListening && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div
              className={cn(
                "w-16 h-16 rounded-full flex items-center justify-center mb-4",
                "bg-primary/10"
              )}
            >
              <Mic className="w-7 h-7 text-primary" />
            </div>
            <p className="text-sm font-medium text-card-foreground mb-1">
              Meeting Listener
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-[240px]">
              Tap the button below to start listening. Your meeting audio will be
              transcribed in real-time.
            </p>
          </div>
        )}

        {(transcript || interimTranscript) && (
          <div className="text-sm leading-relaxed text-secondary-foreground">
            {transcript && (
              <span className="text-card-foreground">{transcript}</span>
            )}
            {interimTranscript && (
              <span className="text-muted-foreground italic">
                {interimTranscript}
              </span>
            )}
          </div>
        )}

        {isListening && !transcript && !interimTranscript && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="relative mb-4">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
                <Mic className="w-7 h-7 text-destructive" />
              </div>
              <div className="absolute inset-0 w-16 h-16 rounded-full border-2 border-destructive/30 animate-ping" />
            </div>
            <p className="text-sm font-medium text-card-foreground mb-1">
              Listening...
            </p>
            <p className="text-xs text-muted-foreground">
              Speak or play your meeting audio
            </p>
          </div>
        )}
      </div>

      {/* Error display */}
      {error && (
        <div className="px-4 py-2 text-xs text-destructive bg-destructive/10 border-t border-destructive/20">
          {error}
        </div>
      )}

      {/* Big mic button */}
      <div className="flex items-center justify-center px-4 py-3 border-t border-border">
        <Button
          onClick={isListening ? onStop : onStart}
          className={cn(
            "w-full rounded-xl h-10 font-medium text-sm gap-2 transition-all",
            isListening
              ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          )}
        >
          {isListening ? (
            <>
              <MicOff className="w-4 h-4" />
              Stop Listening
            </>
          ) : (
            <>
              <Mic className="w-4 h-4" />
              {transcript ? "Resume Listening" : "Start Listening"}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
