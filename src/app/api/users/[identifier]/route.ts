import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ identifier: string }> }
) {
  try {
    const { identifier } = await params;
    const supabase = await createClient();

    console.log("Looking for user with identifier:", identifier);

    // Try to find user by username first
    const { data: userByUsername, error: usernameError } = await supabase
      .from("users")
      .select("*")
      .eq("username", identifier)
      .single();

    if (userByUsername && !usernameError) {
      console.log("Found user by username:", userByUsername.username);
      return NextResponse.json({ success: true, data: userByUsername });
    }

    // If not found by username, try by user_id
    const { data: userById, error: idError } = await supabase
      .from("users")
      .select("*")
      .eq("user_id", identifier)
      .single();

    if (userById && !idError) {
      console.log("Found user by ID:", userById.username);
      return NextResponse.json({ success: true, data: userById });
    }

    console.log("User not found. Username error:", usernameError, "ID error:", idError);
    return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch user" }, { status: 500 });
  }
}
