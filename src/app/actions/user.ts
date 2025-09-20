import { createClient } from "@/lib/supabase/server";

export async function getUserByUsername(username: string) {
  try {
    const supabase = await createClient();

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("username", username)
      .single();

    if (error || !user) {
      return { success: false, error: "User not found" };
    }

    return { success: true, data: user };
  } catch (error) {
    console.error("Get user by username error:", error);
    return { success: false, error: "Failed to fetch user" };
  }
}

export async function getUserStats(userId: string) {
  try {
    const supabase = await createClient();

    // Get posts count
    const { count: postsCount } = await supabase
      .from("posts")
      .select("*", { count: "exact", head: true })
      .eq("author_id", userId);

    // Get followers count
    const { count: followersCount } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("following_id", userId);

    // Get following count
    const { count: followingCount } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("follower_id", userId);

    return {
      success: true,
      data: {
        posts: postsCount || 0,
        followers: followersCount || 0,
        following: followingCount || 0,
      }
    };
  } catch (error) {
    console.error("Get user stats error:", error);
    return { success: false, error: "Failed to fetch user stats" };
  }
}

export async function getCurrentUser() {
  try {
    const supabase = await createClient();

    // Get current user from auth
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: "Not authenticated" };
    }

    // Get user profile from users table
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (profileError || !profile) {
      return { success: false, error: "User profile not found" };
    }

    return { success: true, data: profile };
  } catch (error) {
    console.error("Get current user error:", error);
    return { success: false, error: "Failed to fetch current user" };
  }
}

export async function checkFollowStatus(targetUserId: string) {
  try {
    const supabase = await createClient();

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: "Not authenticated" };
    }

    // Check if current user follows target user
    const { data: followData } = await supabase
      .from("follows")
      .select("follower_id")
      .eq("follower_id", user.id)
      .eq("following_id", targetUserId)
      .single();

    return {
      success: true,
      data: {
        isFollowing: !!followData,
        canFollow: user.id !== targetUserId,
      }
    };
  } catch (error) {
    console.error("Check follow status error:", error);
    return { success: false, error: "Failed to check follow status" };
  }
}
