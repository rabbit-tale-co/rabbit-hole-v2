import { z } from "zod";

// Base schemas
export const emailSchema = z.email("Invalid email address");
export const passwordSchema = z.string().min(8, "Password must be at least 8 characters");
export const displayNameSchema = z.string().min(2, "Display name must be at least 2 characters").max(50, "Display name must be less than 50 characters");
export const usernameSchema = z.string().min(3, "Username must be at least 3 characters").max(30, "Username must be less than 30 characters").regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores");
export const accountTypeSchema = z.enum(["artist", "client"]);
export const inviteKeySchema = z.string().min(1, "Invite key is required");

// Login schema
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// Registration schema with validation
export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  displayName: displayNameSchema,
  username: usernameSchema,
  accountType: accountTypeSchema,
  inviteKey: z.string().optional(),
}).refine((data) => {
  if (data.accountType === "artist" && !data.inviteKey) {
    return false;
  }
  return true;
}, {
  message: "Artist accounts require an invite key",
  path: ["inviteKey"],
});

// Forgot password schema
export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

// Reset password schema
export const resetPasswordSchema = z.object({
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => {
  if (data.password !== data.confirmPassword) {
    return false;
  }
  return true;
}, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Types
export type LoginData = z.infer<typeof loginSchema>;
export type RegisterData = z.infer<typeof registerSchema>;
export type ForgotPasswordData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordData = z.infer<typeof resetPasswordSchema>;
export type AccountType = z.infer<typeof accountTypeSchema>;
