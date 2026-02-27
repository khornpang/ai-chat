"use client";

import { useState, useRef, useCallback } from "react";
import { API_URL } from "@/lib/constants";
import type { StreamEvent } from "@/types";

export function useChatStream() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const abortControllerRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (
      conversationId: string,
      content: string,
      model: string,
      files?: File[],
    ) => {
      setIsStreaming(true);
      setStreamingContent("");
      abortControllerRef.current = new AbortController();

      let accumulated = "";

      try {
        const formData = new FormData();
        formData.append("content", content);
        formData.append("model", model);
        if (files) {
          files.forEach((file) => formData.append("files", file));
        }

        const response = await fetch(
          `${API_URL}/api/chat/${conversationId}/stream`,
          {
            method: "POST",
            body: formData,
            signal: abortControllerRef.current.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`Stream error: ${response.status}`);
        }

        const reader = response.body!.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const event: StreamEvent = JSON.parse(line.slice(6));
                if (event.type === "token" && event.content) {
                  accumulated += event.content;
                  setStreamingContent(accumulated);
                } else if (event.type === "error") {
                  throw new Error(event.message || "Stream error");
                }
              } catch (e) {
                if (e instanceof SyntaxError) continue;
                throw e;
              }
            }
          }
        }
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          // User stopped generation
        } else {
          throw error;
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }

      return accumulated;
    },
    [],
  );

  const stopStreaming = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsStreaming(false);
  }, []);

  return { sendMessage, stopStreaming, isStreaming, streamingContent };
}
