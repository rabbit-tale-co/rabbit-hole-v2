"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import {
  registerSchema,
  type RegisterData,
  type AccountType,
} from "@/schemas/auth";
import { FormField } from "./FormField";
import { FormButton } from "./FormButton";
import { InviteKeyInput } from "./InviteKeyInput";
import { AccountTypeSelector } from "./AccountTypeSelector";
import { useFormValidation } from "@/hooks/useFormValidation";
import { Button } from "../ui/button";
import { register } from "@/app/actions/auth";
import { toast } from "sonner";
import { useAuth } from "@/providers/AuthProvider";

interface RegisterFormProps {
  onModeChange: (mode: "login") => void;
  onSuccess: () => void;
}

type Step = 0 | 1;

export function RegisterForm({
  onModeChange,
  onSuccess,
}: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<Step>(0);
  const { refreshSession } = useAuth();

  const emailRef = useRef<HTMLInputElement | null>(null);
  const displayNameRef = useRef<HTMLInputElement | null>(null);
  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);

  const {
    formData,
    errors,
    isLoading,
    handleInputChange,
    handleSubmit,
    setFormData,
  } = useFormValidation({
    schema: registerSchema,
    initialData: {
      email: "",
      password: "",
      displayName: "",
      username: "",
      accountType: "client" as AccountType,
      inviteKey: "",
    },
  });

  const step0Schema = useMemo(
    () =>
      z.object({
        accountType: registerSchema.shape.accountType,
        email: registerSchema.shape.email,
      }),
    []
  );
  const step1Schema = useMemo(
    () =>
      z.object({
        displayName: registerSchema.shape.displayName,
        username: registerSchema.shape.username,
        password: registerSchema.shape.password,
        // inviteKey only when artist — zod refine downstream
        inviteKey: registerSchema.shape.inviteKey.optional(),
      }),
    []
  );

  const isStep0Valid =
    step0Schema.safeParse({
      accountType: formData.accountType,
      email: formData.email,
    }).success;

  // inviteKey required tylko jeśli artist
  const isStep1Valid = useMemo(() => {
    const base = step1Schema.safeParse({
      displayName: formData.displayName,
      username: formData.username,
      password: formData.password,
      inviteKey: formData.inviteKey,
    }).success;

    if (formData.accountType !== "artist") return base; // ignore invite
    return (
      base &&
      !!formData.inviteKey &&
      formData.inviteKey.trim().length > 0 &&
      !errors.inviteKey
    );
  }, [formData.displayName, formData.username, formData.password, formData.inviteKey, formData.accountType, errors.inviteKey, step1Schema]);

  const resetToStage0 = useCallback(() => {
    setStep(0);
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
      subscriptionRef.current = null;
    }
  }, []);


  useEffect(() => {
    if (step === 0) emailRef.current?.focus();
    if (step === 1) displayNameRef.current?.focus();
  }, [step]);

  const handleAccountTypeChange = (accountType: AccountType) => {
    setFormData((prev) => ({
      ...prev,
      accountType,
      inviteKey: accountType === "client" ? "" : prev.inviteKey,
    }));
  };

  const submit = async (data: RegisterData) => {
    try {
      const result = await register(data);

      if (result.success) {
        // Close modal and show success toast
        onSuccess();
        toast.success(result.message || "Account created successfully! Welcome to Rabbit Hole!");
        // Refresh session to update AuthProvider
        await refreshSession();
      } else {
        toast.error(result.error || "Registration failed");
      }
    } catch {
      toast.error("Failed to create account. Please try again.");
    }
  };

  const goNext = () => {
    if (step === 0 && isStep0Valid) setStep(1);
  };

  const goBack = () => {
    setStep((s) => (s === 0 ? 0 : ((s - 1) as Step)));
  };

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 0) {
      if (isStep0Valid) return setStep(1);
      return;
    }
    if (step === 1) {
      if (isStep1Valid) {
        // final submit
        return handleSubmit(submit);
      }
      return;
    }
  };


  return (
    <form onSubmit={onFormSubmit} className="space-y-3 px-1">
      {/* STEP 0 — Account (type + email) */}
      {(step === 0) && (
        <div className="space-y-2">
          <AccountTypeSelector
            value={formData.accountType}
            onChange={handleAccountTypeChange}
          />
          <FormField
            ref={emailRef}
            type="email"
            label="Email"
            aria-label="Email"
            value={formData.email}
            onChange={handleInputChange("email")}
            placeholder="email@domain.com"
            error={errors.email}
            required
          />

          <div className="flex gap-2">
            <Button
              type="button"
              onClick={goNext}
              disabled={!isStep0Valid || isLoading}
              className="w-full"
              size={'lg'}
            >
              Continue
            </Button>
          </div>
        </div>
      )}

      {/* STEP 1 — Profile + Security (displayName + username + password + invite) */}
      {(step === 1) && (
        <div className="space-y-2">
          <FormField
            ref={displayNameRef}
            type="text"
            label="Display Name"
            aria-label="Display Name"
            value={formData.displayName}
            onChange={handleInputChange("displayName")}
            placeholder="Your display name"
            error={errors.displayName}
            required
          />

          <FormField
            type="text"
            label="Username"
            aria-label="Username"
            value={formData.username}
            onChange={handleInputChange("username")}
            placeholder="username"
            error={errors.username}
            required
          />

          <FormField
            type="password"
            label="Password"
            aria-label="Password"
            value={formData.password}
            onChange={handleInputChange("password")}
            placeholder="Create a strong password"
            error={errors.password}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((s) => !s)}
            required
          />

          {formData.accountType === "artist" && (
            <InviteKeyInput
              value={formData.inviteKey || ""}
              onChange={handleInputChange("inviteKey")}
              error={errors.inviteKey}
            />
          )}

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size={'lg'}
              onClick={goBack}
            >
              ← Back
            </Button>
            <FormButton
              isLoading={isLoading}
              loadingText="Creating Account..."
              className="flex-1"
            >
              Create Account
            </FormButton>
          </div>
        </div>
      )}

      <div className="text-center">
        <div className="text-sm text-gray-600">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => { resetToStage0(); onModeChange("login"); }}
            className="text-blue-600 hover:underline"
          >
            Sign in
          </button>
        </div>
      </div>

    </form>
  );
}
