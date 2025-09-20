"use client";

import { useState } from "react";
import { forgotPasswordSchema, type ForgotPasswordData } from "@/schemas/auth";
import { FormField } from "./FormField";
import { FormButton } from "./FormButton";
import { Button } from "@/components/ui/button";
import { useFormValidation } from "@/hooks/useFormValidation";
import { forgotPassword } from "@/app/actions/auth";
import { toast } from "sonner";

interface ForgotFormProps {
  onModeChange: (mode: "login") => void;
  onSuccess: () => void;
}

export function ForgotForm({ onModeChange, onSuccess: _onSuccess }: ForgotFormProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    formData,
    errors,
    isLoading,
    handleInputChange,
    handleSubmit,
  } = useFormValidation({
    schema: forgotPasswordSchema,
    initialData: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordData) => {
    const forgotPasswordPromise = forgotPassword(data);

    toast.promise(forgotPasswordPromise, {
      loading: "Sending reset email...",
      success: (result) => {
        if (result.success) {
          setIsSubmitted(true);
          return "Password reset email sent! Check your inbox.";
        }
        throw new Error(result.error || "Password reset failed");
      },
      error: (error) => {
        return error.message || "Failed to send reset email. Please try again.";
      },
    });
  };

  if (isSubmitted) {
    return (
      <div className="space-y-4 text-center">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Check your email</h3>
          <p className="text-sm text-gray-600">
            We've sent a password reset link to {formData.email}
          </p>
        </div>

        <Button
          onClick={() => onModeChange("login")}
          variant="outline"
          className="w-full"
        >
          Back to Sign In
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(onSubmit); }} className="space-y-4">
      <FormField
        type="email"
        label="Email"
        value={formData.email}
        onChange={handleInputChange("email")}
        placeholder="Enter your email"
        error={errors.email}
        required
      />

      <FormButton
        isLoading={isLoading}
        loadingText="Sending..."
        className="w-full"
      >
        Send Reset Link
      </FormButton>

      <div className="text-center">
        <button
          type="button"
          onClick={() => onModeChange("login")}
          className="text-sm text-blue-600 hover:underline"
        >
          Back to Sign In
        </button>
      </div>
    </form>
  );
}
