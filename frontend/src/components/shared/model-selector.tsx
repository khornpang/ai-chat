"use client";

import { useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useModels } from "@/hooks/use-models";
import { DEFAULT_MODEL } from "@/lib/constants";

interface ModelSelectorProps {
  value: string;
  onChange: (model: string) => void;
}

export function ModelSelector({ value, onChange }: ModelSelectorProps) {
  const { models, loading } = useModels();

  // Auto-select when models load: match DEFAULT_MODEL against available models
  // Ollama returns names like "llama3.1:latest", so match by prefix too
  useEffect(() => {
    if (models.length === 0) return;

    const exactMatch = models.find((m) => m.name === value);
    if (exactMatch) return;

    const prefixMatch = models.find((m) => m.name.startsWith(DEFAULT_MODEL));
    if (prefixMatch) {
      onChange(prefixMatch.name);
    } else {
      onChange(models[0].name);
    }
  }, [models, value, onChange]);

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder={loading ? "Loading models..." : "Select model"} />
      </SelectTrigger>
      <SelectContent>
        {models.map((model) => (
          <SelectItem key={model.name} value={model.name}>
            {model.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
