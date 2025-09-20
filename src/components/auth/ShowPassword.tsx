"use client";

import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ShowPasswordProps {
  show: boolean;
  onToggle: () => void;
}

export function ShowPassword({ show, onToggle }: ShowPasswordProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="absolute right-2.5 top-0 h-full px-3 py-2 hover:bg-transparent"
      onClick={onToggle}
    >
      {show ? (
        <EyeOff className="h-4 w-4" />
      ) : (
        <Eye className="h-4 w-4" />
      )}
    </Button>
  );
}
