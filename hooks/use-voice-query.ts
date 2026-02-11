"use client";

import { useState, useRef, useCallback, useEffect } from "react";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface UseVoiceQueryReturn {
  isRecording: boolean;
  partialText: string;
  startRecording: () => void;
  stopRecording: () => void;
  isSupported: boolean;
  error: string | null;
}

export function useVoiceQuery(
  onResult: (finalText: string) => void
): UseVoiceQueryReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [partialText, setPartialText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  const onResultRef = useRef(onResult);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finalTextRef = useRef("");

  // Keep the callback ref fresh without re-creating recognition
  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  // Check browser support after mount to avoid hydration mismatch
  useEffect(() => {
    setIsSupported(
      "SpeechRecognition" in window || "webkitSpeechRecognition" in window
    );
  }, []);

  const cleanup = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsRecording(false);
    setPartialText("");
  }, []);

  const finishRecording = useCallback(() => {
    const text = finalTextRef.current.trim();
    cleanup();
    if (text) {
      onResultRef.current(text);
    }
    finalTextRef.current = "";
  }, [cleanup]);

  const startRecording = useCallback(() => {
    if (!isSupported) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }
    setError(null);
    finalTextRef.current = "";
    setPartialText("");

    const SpeechRecognitionAPI =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: any) => {
      let finalAccumulated = "";
      let interimText = "";

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;
        if (result.isFinal) {
          finalAccumulated += text + " ";
        } else {
          interimText += text;
        }
      }

      if (finalAccumulated) {
        finalTextRef.current = finalAccumulated.trim();
      }

      setPartialText(finalAccumulated + interimText);

      // Reset silence timer on every result - auto-finish after 2s of silence
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
      silenceTimerRef.current = setTimeout(() => {
        finishRecording();
      }, 2000);
    };

    recognition.onerror = (event: any) => {
      if (event.error === "no-speech") {
        // No speech detected, just stop cleanly
        cleanup();
        return;
      }
      if (event.error === "aborted") return;
      setError(`Voice error: ${event.error}`);
      cleanup();
    };

    recognition.onend = () => {
      // If we still have the ref, it ended unexpectedly - deliver what we have
      if (recognitionRef.current) {
        finishRecording();
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch {
      setError("Failed to start voice input.");
    }
  }, [isSupported, cleanup, finishRecording]);

  const stopRecording = useCallback(() => {
    finishRecording();
  }, [finishRecording]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return {
    isRecording,
    partialText,
    startRecording,
    stopRecording,
    isSupported,
    error,
  };
}
