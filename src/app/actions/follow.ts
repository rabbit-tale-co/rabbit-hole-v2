"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  followUserSchema,
  unfollowUserSchema,
  type FollowUserData,
  type UnfollowUserData
} from "@/schemas";

export async function followUser(data: FollowUserData) {
  try {
    const validatedData = followUserSchema.parse(data);
    const supabase = await createClient();

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: "Not authenticated" };
    }

    // Check if already following
    const { data: existingFollow } = await supabase
      .from("follows")
      .select("follower_id")
      .eq("follower_id", user.id)
      .eq("following_id", validatedData.userId)
      .single();

    if (existingFollow) {
      return { success: false, error: "Already following this user" };
    }

    // Create follow relationship
    const { error: followError } = await supabase
      .from("follows")
      .insert({
        follower_id: user.id,
        following_id: validatedData.userId,
      });

    if (followError) {
      console.error("Follow user error:", followError);
      return { success: false, error: "Failed to follow user" };
    }

    // Revalidate paths
    revalidatePath("/");
    revalidatePath("/?feed=following");
    revalidatePath("/user/[username]", "page");

    return { success: true };
  } catch (error) {
    console.error("Follow user error:", error);
    return { success: false, error: "Failed to follow user" };
  }
}

export async function unfollowUser(data: UnfollowUserData) {
  try {
    const validatedData = unfollowUserSchema.parse(data);
    const supabase = await createClient();

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: "Not authenticated" };
    }

    // Remove follow relationship
    const { error: unfollowError } = await supabase
      .from("follows")
      .delete()
      .eq("follower_id", user.id)
      .eq("following_id", validatedData.userId);

    if (unfollowError) {
      console.error("Unfollow user error:", unfollowError);
      return { success: false, error: "Failed to unfollow user" };
    }

    // Revalidate paths
    revalidatePath("/");
    revalidatePath("/?feed=following");
    revalidatePath("/user/[username]", "page");

    return { success: true };
  } catch (error) {
    console.error("Unfollow user error:", error);
    return { success: false, error: "Failed to unfollow user" };
  }
}
