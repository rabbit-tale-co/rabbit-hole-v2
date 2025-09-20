"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  type LoginData,
  type RegisterData,
  type ForgotPasswordData
} from "@/schemas";
import { createUserProfile } from "@/app/actions/profile";

export async function login(data: LoginData) {
  try {
    const validatedData = loginSchema.parse(data);
    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email: validatedData.email,
      password: validatedData.password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    // Revalidate paths
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Login error:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Login failed" };
  }
}

export async function register(data: RegisterData) {
  try {
    const validatedData = registerSchema.parse(data);
    const supabase = await createClient();

    // Sign up the user without email confirmation
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: validatedData.email,
      password: validatedData.password,
      options: {
        data: {
          display_name: validatedData.displayName,
          username: validatedData.username,
          account_type: validatedData.accountType,
          invite_key: validatedData.inviteKey,
        }
      }
    });

    if (authError) {
      return { success: false, error: authError.message };
    }

    if (!authData.user) {
      return { success: false, error: "Failed to create user" };
    }

    // Debug: Log the auth data to understand what's happening
    console.log("Auth data:", {
      hasSession: !!authData.session,
      emailConfirmedAt: authData.user.email_confirmed_at,
      emailConfirmedAtType: typeof authData.user.email_confirmed_at,
      userId: authData.user.id
    });

    // Create user profile immediately after registration
    console.log("Creating user profile immediately after registration");
    const profileResult = await createUserProfile(authData.user.id, {
      display_name: validatedData.displayName,
      username: validatedData.username,
      account_type: validatedData.accountType,
      invite_key: validatedData.inviteKey,
    });

    if (!profileResult.success) {
      console.error("Failed to create user profile:", profileResult.error);
      return { success: false, error: "Account created but profile creation failed" };
    }

    // Revalidate paths
    revalidatePath("/");
    return {
      success: true,
      requiresEmailConfirmation: false,
      message: "Account created successfully! Welcome to Rabbit Hole!"
    };
  } catch (error) {
    console.error("Registration error:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Registration failed" };
  }
}


export async function forgotPassword(data: ForgotPasswordData) {
  try {
    const validatedData = forgotPasswordSchema.parse(data);
    const supabase = await createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(validatedData.email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password`,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error("Password reset error:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Password reset failed" };
  }
}

export async function logout() {
  try {
    const supabase = await createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      return { success: false, error: error.message };
    }

    // Revalidate paths
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Logout error:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Logout failed" };
  }
}

export async function handleEmailConfirmation() {
  try {
    const supabase = await createClient();

    // Get the current session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) {
      return { success: false, error: sessionError.message };
    }

    if (!session?.user) {
      return { success: false, error: "No authenticated user found" };
    }

    // Check if user profile already exists
    const { data: existingUser } = await supabase
      .from("users")
      .select("user_id")
      .eq("user_id", session.user.id)
      .single();

    if (existingUser) {
      return { success: true, message: "Account already confirmed" };
    }

    // Get user metadata from auth
    const userMetadata = session.user.user_metadata;

    // Create user profile
    const { error: profileError } = await supabase
      .from("users")
      .insert({
        user_id: session.user.id,
        display_name: userMetadata.display_name,
        username: userMetadata.username,
        account_type: userMetadata.account_type,
        role: "member",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

    if (profileError) {
      console.error("Profile creation error:", profileError);
      return { success: false, error: "Failed to create user profile" };
    }

    // Handle invite key if provided
    if (userMetadata.invite_key && userMetadata.account_type === "artist") {
      const { error: inviteError } = await supabase
        .from("invite_keys")
        .update({
          used_by: session.user.id,
          used_at: new Date().toISOString(),
          is_active: false,
        })
        .eq("key", userMetadata.invite_key)
        .eq("is_active", true);

      if (inviteError) {
        console.error("Invite key update error:", inviteError);
      }
    }

    // Revalidate paths
    revalidatePath("/");
    return { success: true, message: "Account confirmed successfully!" };

  } catch (error) {
    console.error("Email confirmation error:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Email confirmation failed" };
  }
}
