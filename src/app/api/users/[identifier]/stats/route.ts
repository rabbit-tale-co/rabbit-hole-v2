import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ identifier: string }> }
) {
  try {
    const { identifier } = await params;
    const supabase = await createClient();

    // First, get the user to find their user_id
    const { data: user, error: userError } = await supabase
      .from("users")
      .select("user_id")
      .or(`username.eq.${identifier},user_id.eq.${identifier}`)
      .single();

    if (userError || !user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const userId = user.user_id;

    // Get posts count
    const { count: postsCount } = await supabase
      .from("posts")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    // Get followers count
    const { count: followersCount } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("target_user_id", userId);

    // Get following count
    const { count: followingCount } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("follower_user_id", userId);

    return NextResponse.json({
      success: true,
      data: {
        posts: postsCount || 0,
        followers: followersCount || 0,
        following: followingCount || 0,
      },
    });
  } catch (error) {
    console.error("Get user stats error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch user stats" }, { status: 500 });
  }
}
