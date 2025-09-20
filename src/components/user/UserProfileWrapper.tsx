"use client";

import { UserProfile } from "./Profile";
import { useUser, useUserStats, useCurrentUser } from "@/hooks/useUser";
import { useAuth } from "@/providers/AuthProvider";

interface UserProfileWrapperProps {
  username: string;
  initialUser?: {
    user_id: string;
    username: string;
    display_name: string;
    bio?: string | null;
    avatar_url?: string | null;
    cover_url?: string | null;
    accent_color?: string | null;
    banned_until?: string | null;
    is_premium?: boolean | null;
  };
  initialStats?: {
    posts: number;
    followers: number;
    following: number;
  };
  initialCurrentUser?: {
    user_id: string;
    username: string;
    display_name: string;
    bio?: string | null;
    avatar_url?: string | null;
    cover_url?: string | null;
    accent_color?: string | null;
    banned_until?: string | null;
    is_premium?: boolean | null;
  } | null;
}

export function UserProfileWrapper({
  username,
  initialUser,
  initialStats
}: UserProfileWrapperProps) {
  const { user: authUser } = useAuth();

  // Check if this is the current user's own profile
  const isOwnProfile = authUser?.username === username;

  // Only fetch user data if it's not the current user's profile
  const { data: userResult, isLoading: userLoading } = useUser(
    isOwnProfile ? "" : username
  );

  // Use auth user data for own profile, otherwise use fetched data
  const user = isOwnProfile ? {
    user_id: authUser?.userId || "",
    username: authUser?.username || "",
    display_name: authUser?.displayName || "",
    bio: authUser?.bio || null,
    avatar_url: authUser?.avatarUrl || null,
    cover_url: authUser?.coverUrl || null,
    accent_color: authUser?.accentColor || null,
    banned_until: null,
    is_premium: authUser?.isPremium || false,
  } : (userResult?.data || initialUser);

  // Only fetch stats if we have a valid user ID
  const { data: statsResult, isLoading: statsLoading } = useUserStats(
    user?.user_id || ""
  );

  // Only fetch current user if it's not the current user's profile
  const { isLoading: currentUserLoading } = useCurrentUser();

  const stats = statsResult?.data || initialStats || { posts: 0, followers: 0, following: 0 };

  const isLoading = userLoading || statsLoading || currentUserLoading;

  if (!user) {
    return <div>User not found</div>;
  }

  return (
    <UserProfile
      profile={user}
      stats={stats}
      isOwnProfile={isOwnProfile}
      isLoading={isLoading}
    />
  );
}
