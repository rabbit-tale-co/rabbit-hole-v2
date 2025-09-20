"use client";

import { useState } from "react";
import { loginSchema, type LoginData } from "@/schemas/auth";
import { FormField } from "./FormField";
import { FormButton } from "./FormButton";
import { useFormValidation } from "@/hooks/useFormValidation";
import { Button } from "../ui/button";
import { login } from "@/app/actions/auth";
import { toast } from "sonner";

interface LoginFormProps {
  onModeChange: (mode: "register" | "forgot") => void;
  onSuccess: () => void;
  onForgot?: () => void;
}

export function LoginForm({ onModeChange, onSuccess, onForgot }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);

  const {
    formData,
    errors,
    isLoading,
    handleInputChange,
    handleSubmit,
  } = useFormValidation({
    schema: loginSchema,
    initialData: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginData) => {
    const loginPromise = login(data);

    toast.promise(loginPromise, {
      loading: "Signing you in...",
      success: (result) => {
        if (result.success) {
          onSuccess();
          return "Welcome back! You've successfully signed in.";
        }
        throw new Error(result.error || "Login failed");
      },
      error: (error) => {
        return error.message || "Please check your credentials and try again.";
      },
    });
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(onSubmit); }} className="space-y-4 px-1">
      <FormField
        type="email"
        label="Email"
        value={formData.email}
        onChange={handleInputChange("email")}
        placeholder="Enter your email"
        error={errors.email}
        required
      />

      <FormField
        type="password"
        label="Password"
        value={formData.password}
        onChange={handleInputChange("password")}
        placeholder="Enter your password"
        error={errors.password}
        showPassword={showPassword}
        onTogglePassword={() => setShowPassword(!showPassword)}
        required
      />

      <FormButton
        isLoading={isLoading}
        loadingText="Signing In..."
        className="w-full"
      >
        Sign In
      </FormButton>

      <div className="text-center space-y-2">
        <Button
          onClick={() => onForgot?.()}
          variant={"link"}
          size="sm"
          className="text-sm text-blue-600 hover:underline"
        >
          Forgot your password?
        </Button>

        <div className="text-sm text-gray-600">
          Don't have an account?{" "}
          <Button
            onClick={() => onModeChange("register")}
            variant={"link"}
            size="sm"
            className="text-blue-600 hover:underline"
          >
            Sign up
          </Button>
        </div>
      </div>
    </form>
  );
}
