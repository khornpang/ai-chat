"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api-client";
import type { OllamaModel } from "@/types";

export function useModels() {
  const [models, setModels] = useState<OllamaModel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.models
      .list()
      .then(setModels)
      .catch((err) => console.error("Failed to fetch models:", err))
      .finally(() => setLoading(false));
  }, []);

  return { models, loading };
}
