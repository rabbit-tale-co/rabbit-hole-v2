"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { generateAccentColor, getAccentColorValue } from "@/lib/accent-colors";
import {
  profileUpdateSchema,
  passwordChangeSchema,
  emailUpdateSchema,
  deleteAccountSchema,
  type ProfileUpdateData,
  type PasswordChangeData,
  type EmailUpdateData,
  type DeleteAccountData
} from "@/schemas";

export async function upsertProfile(data: ProfileUpdateData) {
  try {
    // Validate input
    const validatedData = profileUpdateSchema.parse(data);

    // Get Supabase client
    const supabase = await createClient();

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: "User not authenticated" };
    }

    // TODO: Implement actual profile update logic with Supabase
    console.log("Profile update data:", validatedData);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Revalidate relevant paths
    revalidatePath("/settings");
    revalidatePath("/user/[username]", "page");

    return { success: true };
  } catch (error) {
    console.error("Profile update error:", error);
    return { success: false, error: "Failed to update profile" };
  }
}

export async function updateAvatar(file: File) {
  try {
    // TODO: Implement actual avatar upload logic with external server
    console.log("Avatar upload:", file.name);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Return mock URL
    const mockUrl = `https://example.com/avatars/${Date.now()}.jpg`;

    // Revalidate relevant paths
    revalidatePath("/settings");
    revalidatePath("/user/[username]", "page");

    return { success: true, url: mockUrl };
  } catch (error) {
    console.error("Avatar update error:", error);
    return { success: false, error: "Failed to update avatar" };
  }
}

export async function updateCover(file: File) {
  try {
    // TODO: Implement actual cover upload logic with external server
    console.log("Cover upload:", file.name);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Return mock URL
    const mockUrl = `https://example.com/covers/${Date.now()}.jpg`;

    // Revalidate relevant paths
    revalidatePath("/settings");
    revalidatePath("/user/[username]", "page");

    return { success: true, url: mockUrl };
  } catch (error) {
    console.error("Cover update error:", error);
    return { success: false, error: "Failed to update cover" };
  }
}

export async function changePassword(data: PasswordChangeData) {
  try {
    // Validate input
    const validatedData = passwordChangeSchema.parse(data);

    // Get Supabase client
    const supabase = await createClient();

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: "User not authenticated" };
    }

    // TODO: Implement actual password change logic with Supabase
    console.log("Password change data:", validatedData);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    return { success: true };
  } catch (error) {
    console.error("Password change error:", error);
    return { success: false, error: "Failed to change password" };
  }
}

export async function updateEmail(data: EmailUpdateData) {
  try {
    // Validate input
    const validatedData = emailUpdateSchema.parse(data);

    // Get Supabase client
    const supabase = await createClient();

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: "User not authenticated" };
    }

    // TODO: Implement actual email update logic with Supabase
    console.log("Email update data:", validatedData);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    return { success: true };
  } catch (error) {
    console.error("Email update error:", error);
    return { success: false, error: "Failed to update email" };
  }
}

export async function createUserProfile(userId: string, userMetadata: Record<string, unknown>) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] SERVER: createUserProfile called for user: ${userId}`);

  try {
    // Get Supabase client
    const supabase = await createClient();

    // Verify user is authenticated
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error(`[${timestamp}] SERVER: User not authenticated:`, userError);
      return { success: false, error: "User not authenticated" };
    }

    if (user.id !== userId) {
      console.error(`[${timestamp}] SERVER: User ID mismatch:`, { provided: userId, actual: user.id });
      return { success: false, error: "User ID mismatch" };
    }

    console.log(`[${timestamp}] SERVER: Creating profile for user: ${userId}, email: ${user.email}, metadata:`, userMetadata);

    // Generate accent color for the user
    const accentColorName = generateAccentColor(userId);
    const accentColorHex = getAccentColorValue(accentColorName, 500);
    console.log(`[${timestamp}] SERVER: Generated accent color: ${accentColorName} (${accentColorHex})`);

    // Create user profile (idempotent - UPSERT)
    const profileData = {
      user_id: userId,
      display_name: userMetadata.display_name || "",
      username: userMetadata.username || null,
      account_type: userMetadata.account_type || "client",
      role: "member",
      accent_color: accentColorHex,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log(`[${timestamp}] SERVER: Upserting profile data:`, profileData);

    // First, let's check if the table exists and what the current user can see
    console.log(`[${timestamp}] SERVER: Checking table access...`);
    const { error: tableError } = await supabase
      .from("users")
      .select("user_id")
      .limit(1);

    if (tableError) {
      console.error(`[${timestamp}] SERVER: Table access error:`, {
        error: tableError,
        message: tableError.message,
        details: tableError.details,
        hint: tableError.hint,
        code: tableError.code
      });
      return {
        success: false,
        error: `Table access error: ${tableError.message || tableError.details || JSON.stringify(tableError)}`
      };
    }

    console.log(`[${timestamp}] SERVER: Table access successful, attempting upsert...`);

    const { data: profileDataResult, error: profileError } = await supabase
      .from("users")
      .upsert(profileData, {
        onConflict: 'user_id'
      });

    if (profileError) {
      console.error(`[${timestamp}] SERVER: Profile creation error:`, {
        error: profileError,
        message: profileError.message,
        details: profileError.details,
        hint: profileError.hint,
        code: profileError.code
      });
      return {
        success: false,
        error: `Failed to create user profile: ${profileError.message || profileError.details || JSON.stringify(profileError)}`
      };
    }

    console.log(`[${timestamp}] SERVER: Profile upsert result:`, profileDataResult);

    console.log(`[${timestamp}] SERVER: Profile created/updated successfully for user: ${userId}`);

    // Handle invite key if provided
    if (userMetadata.invite_key && userMetadata.account_type === "artist") {
      console.log(`[${timestamp}] SERVER: Processing invite key for artist account`);
      const { error: inviteError } = await supabase
        .from("invite_keys")
        .update({
          used_by: userId,
          used_at: new Date().toISOString(),
          is_active: false,
        })
        .eq("key", userMetadata.invite_key)
        .eq("is_active", true);

      if (inviteError) {
        console.error(`[${timestamp}] SERVER: Invite key update error:`, inviteError);
      } else {
        console.log(`[${timestamp}] SERVER: Invite key updated successfully for user: ${userId}`);
      }
    }

    // Revalidate paths
    revalidatePath("/");

    console.log(`[${timestamp}] SERVER: createUserProfile completed successfully for user: ${userId}`);
    return { success: true };
  } catch (error) {
    console.error(`[${timestamp}] SERVER: Create user profile error:`, error);
    return { success: false, error: `Failed to create user profile: ${error instanceof Error ? error.message : 'Unknown error'}` };
  }
}

export async function deleteAccount(data: DeleteAccountData) {
  try {
    // Validate input
    const validatedData = deleteAccountSchema.parse(data);

    // Get Supabase client
    const supabase = await createClient();

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: "User not authenticated" };
    }

    // TODO: Implement actual account deletion logic with Supabase
    console.log("Account deletion data:", validatedData);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Revalidate relevant paths
    revalidatePath("/");
    revalidatePath("/settings");

    return { success: true };
  } catch (error) {
    console.error("Account deletion error:", error);
    return { success: false, error: "Failed to delete account" };
  }
}
