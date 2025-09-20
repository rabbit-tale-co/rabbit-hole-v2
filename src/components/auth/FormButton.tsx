"use client";

import { Button } from "@/components/ui/button";

interface FormButtonProps {
  isLoading: boolean;
  loadingText: string;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export function FormButton({
  isLoading,
  loadingText,
  children,
  disabled = false,
  className
}: FormButtonProps) {
  return (
    <Button
      type="submit"
      className={className}
      disabled={isLoading || disabled}
      size="lg"
    >
      {isLoading ? loadingText : children}
    </Button>
  );
}
