"use client";

import { useState, useCallback } from "react";
import { z } from "zod";

interface UseFormValidationProps<T> {
  schema: z.ZodSchema<T>;
  initialData: T;
}

export function useFormValidation<T>({ schema, initialData }: UseFormValidationProps<T>) {
  const [formData, setFormData] = useState<T>(initialData);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = useCallback((field: keyof T) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  }, [errors]);

  const validate = useCallback(() => {
    try {
      const validatedData = schema.parse(formData);
      setErrors({});
      return { success: true, data: validatedData };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Partial<Record<keyof T, string>> = {};
        error.issues.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as keyof T] = err.message;
          }
        });
        setErrors(fieldErrors);
        return { success: false, errors: fieldErrors };
      }
      return { success: false, errors: {} };
    }
  }, [formData, schema]);

  const handleSubmit = useCallback(async (
    onSubmit: (data: T) => Promise<void>
  ) => {
    setIsLoading(true);
    setErrors({});

    try {
      const validation = validate();
      if (!validation.success) {
        return;
      }

      if (validation.data) {
        await onSubmit(validation.data);
      }
    } catch (error) {
      console.error("Form submission error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [validate]);

  const reset = useCallback(() => {
    setFormData(initialData);
    setErrors({});
    setIsLoading(false);
  }, [initialData]);

  return {
    formData,
    errors,
    isLoading,
    handleInputChange,
    validate,
    handleSubmit,
    reset,
    setFormData,
    setErrors,
    setIsLoading,
  };
}
