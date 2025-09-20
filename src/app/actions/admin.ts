"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const createInviteKeySchema = z.object({
  accountType: z.literal("artist"),
  quantity: z.number().min(1).max(10),
  createdBy: z.uuid(),
});

const deleteInviteKeySchema = z.object({
  keyId: z.uuid(),
});

export async function createInviteKey(data: {
  accountType: "artist";
  quantity: number;
  createdBy: string;
}) {
  try {
    const validatedData = createInviteKeySchema.parse(data);
    const supabase = await createClient();

    // Check if user has permission to create invite keys (admin/owner only)
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: "Unauthorized" };
    }

    const { data: userProfile } = await supabase
      .from("users")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!userProfile || !["admin", "owner"].includes(userProfile.role)) {
      return { success: false, error: "Insufficient permissions" };
    }

    // Generate invite keys
    const inviteKeys = [];
    for (let i = 0; i < validatedData.quantity; i++) {
      const key = generateInviteKey();
      inviteKeys.push({
        key,
        account_type: validatedData.accountType,
        created_by: validatedData.createdBy,
        is_active: true,
        created_at: new Date().toISOString(),
      });
    }

    // Insert invite keys
    const { error } = await supabase
      .from("invite_keys")
      .insert(inviteKeys);

    if (error) {
      console.error("Invite key creation error:", error);
      return { success: false, error: "Failed to create invite keys" };
    }

    revalidatePath("/admin");
    return { success: true, data: inviteKeys };
  } catch (error) {
    console.error("Create invite key error:", error);
    if (error instanceof z.ZodError) {
      return { success: false, error: "Invalid data provided" };
    }
    return { success: false, error: "Failed to create invite keys" };
  }
}

export async function getInviteKeys() {
  try {
    const supabase = await createClient();

    // Check if user has permission to view invite keys
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: "Unauthorized" };
    }

    const { data: userProfile } = await supabase
      .from("users")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!userProfile || !["admin", "owner"].includes(userProfile.role)) {
      return { success: false, error: "Insufficient permissions" };
    }

    const { data: inviteKeys, error } = await supabase
      .from("invite_keys")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Get invite keys error:", error);
      return { success: false, error: "Failed to fetch invite keys" };
    }

    return { success: true, data: inviteKeys };
  } catch (error) {
    console.error("Get invite keys error:", error);
    return { success: false, error: "Failed to fetch invite keys" };
  }
}

export async function deleteInviteKey(keyId: string) {
  try {
    const validatedData = deleteInviteKeySchema.parse({ keyId });
    const supabase = await createClient();

    // Check if user has permission to delete invite keys
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: "Unauthorized" };
    }

    const { data: userProfile } = await supabase
      .from("users")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!userProfile || !["admin", "owner"].includes(userProfile.role)) {
      return { success: false, error: "Insufficient permissions" };
    }

    // Check if key exists and is active
    const { data: existingKey } = await supabase
      .from("invite_keys")
      .select("is_active")
      .eq("id", validatedData.keyId)
      .single();

    if (!existingKey) {
      return { success: false, error: "Invite key not found" };
    }

    if (!existingKey.is_active) {
      return { success: false, error: "Cannot delete used invite key" };
    }

    // Delete the invite key
    const { error } = await supabase
      .from("invite_keys")
      .delete()
      .eq("id", validatedData.keyId);

    if (error) {
      console.error("Delete invite key error:", error);
      return { success: false, error: "Failed to delete invite key" };
    }

    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Delete invite key error:", error);
    if (error instanceof z.ZodError) {
      return { success: false, error: "Invalid key ID" };
    }
    return { success: false, error: "Failed to delete invite key" };
  }
}

// Helper function to generate a secure invite key
function generateInviteKey(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "HOLE-";

  // Generate 12-character key with hyphens every 4 characters after "HOLE-"
  for (let i = 0; i < 12; i++) {
    if (i === 4 || i === 8) result += "-";
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
}
