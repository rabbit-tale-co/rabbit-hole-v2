"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface InviteKeyInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
}

export function InviteKeyInput({ value, onChange, error }: InviteKeyInputProps) {
  const id = useId();

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Invite Key</Label>
      <Input
        id={id}
        type="text"
        value={value}
        onChange={onChange}
        placeholder="Enter your invite key"
        className={error ? "border-red-500" : ""}
      />
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
      <p className="text-xs text-gray-500">
        Artist accounts require an invite key to register.
      </p>
    </div>
  );
}
