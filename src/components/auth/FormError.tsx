"use client";

interface FormErrorProps {
  error?: string;
}

export function FormError({ error }: FormErrorProps) {
  if (!error) return null;

  return (
    <p className="text-sm text-red-500">{error}</p>
  );
}
