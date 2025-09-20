"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  profileUpdateSchema,
  passwordChangeSchema,
  emailUpdateSchema,
  type ProfileUpdateData,
  type PasswordChangeData,
  type EmailUpdateData
} from "@/schemas/user";
import { upsertProfile } from "@/app/actions/profile";

interface UseProfileOptions {
  userId?: string;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export function useProfile({ userId, onSuccess, onError }: UseProfileOptions = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const supabase = createClient();

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const updateProfile = useCallback(async (data: ProfileUpdateData) => {
    if (!userId) {
      onError?.("User ID is required");
      return { success: false, error: "User ID is required" };
    }

    setIsLoading(true);
    clearErrors();

    try {
      // Validate data
      const validatedData = profileUpdateSchema.parse(data);

      // Update profile via server action
      const result = await upsertProfile(validatedData);

      if (result.success) {
        onSuccess?.();
        toast.success("Profile updated successfully");
        return { success: true };
      }

      const error = result.error || "Failed to update profile";
      onError?.(error);
      toast.error(error);
      return { success: false, error };
    } catch (error) {
      if (error instanceof Error && 'issues' in error) {
        // Zod validation error
        const validationErrors: Record<string, string> = {};
        (error as { issues: Array<{ path: string[]; message: string }> }).issues.forEach((issue) => {
          if (issue.path[0]) {
            validationErrors[issue.path[0] as string] = issue.message;
          }
        });
        setErrors(validationErrors);
        return { success: false, error: "Validation failed", errors: validationErrors };
      }

      const errorMessage = error instanceof Error ? error.message : "Failed to update profile";
      onError?.(errorMessage);
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [userId, onSuccess, onError, clearErrors]);

  const changePassword = useCallback(async (data: PasswordChangeData) => {
    setIsLoading(true);
    clearErrors();

    try {
      // Validate data
      const validatedData = passwordChangeSchema.parse(data);

      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user || !user.email) {
        throw new Error("User not authenticated");
      }

      // Verify current password
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: validatedData.currentPassword,
      });

      if (verifyError) {
        throw new Error("Current password is incorrect");
      }

      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: validatedData.newPassword,
      });

      if (updateError) {
        throw new Error(updateError.message);
      }

      // Refresh session
      await supabase.auth.refreshSession();

      onSuccess?.();
      toast.success("Password updated successfully");
      return { success: true };
    } catch (error) {
      if (error instanceof Error && 'issues' in error) {
        // Zod validation error
        const validationErrors: Record<string, string> = {};
        (error as { issues: Array<{ path: string[]; message: string }> }).issues.forEach((issue) => {
          if (issue.path[0]) {
            validationErrors[issue.path[0] as string] = issue.message;
          }
        });
        setErrors(validationErrors);
        return { success: false, error: "Validation failed", errors: validationErrors };
      }

      const errorMessage = error instanceof Error ? error.message : "Failed to change password";
      onError?.(errorMessage);
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [supabase, onSuccess, onError, clearErrors]);

  const updateEmail = useCallback(async (data: EmailUpdateData) => {
    setIsLoading(true);
    clearErrors();

    try {
      // Validate data
      const validatedData = emailUpdateSchema.parse(data);

      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error("User not authenticated");
      }

      // Check if email is different
      if (validatedData.email === user.email) {
        toast.message("Email unchanged");
        return { success: true };
      }

      // Update email
      const { error: updateError } = await supabase.auth.updateUser({
        email: validatedData.email,
      });

      if (updateError) {
        throw new Error(updateError.message);
      }

      // Refresh session
      await supabase.auth.refreshSession();

      onSuccess?.();
      toast.success("Verification sent to new email");
      return { success: true };
    } catch (error) {
      if (error instanceof Error && 'issues' in error) {
        // Zod validation error
        const validationErrors: Record<string, string> = {};
        (error as { issues: Array<{ path: string[]; message: string }> }).issues.forEach((issue) => {
          if (issue.path[0]) {
            validationErrors[issue.path[0] as string] = issue.message;
          }
        });
        setErrors(validationErrors);
        return { success: false, error: "Validation failed", errors: validationErrors };
      }

      const errorMessage = error instanceof Error ? error.message : "Failed to update email";
      onError?.(errorMessage);
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [supabase, onSuccess, onError, clearErrors]);

  return {
    updateProfile,
    changePassword,
    updateEmail,
    isLoading,
    errors,
    clearErrors,
  };
}
