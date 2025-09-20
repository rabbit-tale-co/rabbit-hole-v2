import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ identifier: string }> }
) {
  try {
    const { identifier } = await params;
    const supabase = await createClient();

    // Get current user from auth
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
    }

    // First, get the target user to find their user_id
    const { data: targetUser, error: targetUserError } = await supabase
      .from("users")
      .select("user_id")
      .or(`username.eq.${identifier},user_id.eq.${identifier}`)
      .single();

    if (targetUserError || !targetUser) {
      return NextResponse.json({ success: false, error: "Target user not found" }, { status: 404 });
    }

    const targetUserId = targetUser.user_id;

    // Check if current user is following target user
    const { data: follow, error: followError } = await supabase
      .from("follows")
      .select("*")
      .eq("follower_user_id", user.id)
      .eq("target_user_id", targetUserId)
      .single();

    return NextResponse.json({
      success: true,
      data: {
        isFollowing: !!follow && !followError,
      },
    });
  } catch (error) {
    console.error("Check follow status error:", error);
    return NextResponse.json({ success: false, error: "Failed to check follow status" }, { status: 500 });
  }
}
