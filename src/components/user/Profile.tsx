"use client";

import React, { useMemo, useState, useCallback, useRef } from "react";
import { SettingsDialog } from "@/components/settings/Dialog";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/user-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useFollow } from "@/hooks/useFollow";
import { generateAccentColor } from "@/lib/accent-colors";
import { getUserAccentStyles, getUserAccentStylesFromHex } from "@/lib/profile";
import { useAuth } from "@/providers/AuthProvider";
import { FollowButton } from "./FollowButton";
import { PremiumBadge } from "./PremiumBadge";
import { ProfileBio } from "./ProfileBio";
import { ProfileCover } from "./ProfileCover";
import { ProfileStats } from "./ProfileStats";
import { ProfileFeedSelector, type ProfileFeedType } from "./ProfileFeedSelector";
import { Feed } from "../feed/Feed";

interface UserProfileData {
  user_id: string;
  username: string;
  display_name: string;
  bio?: string | null;
  avatar_url?: string | null;
  cover_url?: string | null;
  accent_color?: string | null;
  banned_until?: string | null;
  is_premium?: boolean | null;
}

interface UserProfileProps {
  profile: UserProfileData;
  stats: { posts: number; followers: number; following: number };
  isOwnProfile: boolean;
  isLoading?: boolean;
  onEditProfile?: () => void;
}

export function UserProfile({
  profile,
  stats,
  isOwnProfile,
  isLoading = false,
}: UserProfileProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentFeed, setCurrentFeed] = useState<ProfileFeedType>("posts");
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  console.log("[Profile] currentFeed:", currentFeed);

  const handleFeedChange = useCallback((feed: ProfileFeedType) => {
    console.log("[Profile] handleFeedChange called with:", feed);

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    // Debounce the feed change by 150ms
    timeoutRef.current = setTimeout(() => {
      console.log("[Profile] Actually changing feed to:", feed);
      setCurrentFeed(feed);
      timeoutRef.current = null;
    }, 150);
  }, []);

  // Cleanup timeout on unmount
  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  const { user: myProfile } = useAuth();
  const isAdmin = Boolean(
    (myProfile as unknown as { is_admin?: boolean } | null)?.is_admin,
  );

  // Generate accent color only when user doesn't have custom color
  const generatedAccentColor = useMemo(
    () => generateAccentColor(profile.user_id),
    [profile.user_id],
  );

  const {
    loading: followLoading,
    isFollowing,
    canFollow,
    toggleFollow,
  } = useFollow(profile.user_id, {
    isFollowing: false, // We don't have this data, so let useFollow fetch it
    followers: stats.followers,
    following: stats.following,
  });

  // Debug logs
  console.log("[UserProfile] Debug:", {
    isOwnProfile,
    canFollow,
    isFollowing,
    followLoading,
    profileUserId: profile.user_id,
    myProfileUserId: myProfile?.userId,
  });

  // Get color styles for colors
  const { coverBgStyle } = useMemo(() => {
    if (profile.accent_color)
      return getUserAccentStylesFromHex(profile.accent_color);
    return getUserAccentStyles(generatedAccentColor);
  }, [generatedAccentColor, profile.accent_color]);

  const isSuspended = Boolean(
    profile.banned_until && Date.parse(profile.banned_until) > Date.now(),
  );

  return (
    <>
      {/* Cover Image or Pastel Background; for suspended force default (no image) */}
      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-3xl" />
      ) : (
        <ProfileCover
          coverImage={
            !isSuspended || isOwnProfile
              ? profile.cover_url || undefined
              : undefined
          }
          coverBgStyle={coverBgStyle}
        />
      )}

      {/* Profile Picture */}
      <div className="flex justify-center -mt-16 relative z-10">
        {isLoading ? (
          <Skeleton className="size-32 rounded-full ring-3 ring-background" />
        ) : (
          <UserAvatar
            username={profile.username}
            avatarUrl={
              !isSuspended || isOwnProfile
                ? profile.avatar_url || undefined
                : undefined
            }
            size="2xl"
            accentColor={profile.accent_color ? undefined : generatedAccentColor}
            accentHex={profile.accent_color || undefined}
            showBorder={true}
            className="flex items-center justify-center text-2xl font-bold"
          />
        )}

        {/* Avatar Actions - Floating like UserProfile */}
        <div className="absolute bottom-4 right-0 flex items-center gap-2">
          {isLoading ? (
            <Skeleton className="h-10 w-24 rounded-full" />
          ) : (
            <>
              {isOwnProfile && (
                <Button variant="outline" onClick={() => setIsEditDialogOpen(true)}>
                  Edit Profile
                </Button>
              )}
              {!isOwnProfile && (
                <FollowButton
                  isFollowing={isFollowing}
                  loading={followLoading}
                  canFollow={canFollow}
                  onToggle={toggleFollow}
                  size={"default"}
                  showText={true}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Profile Info */}
      <div className="text-center mt-2 px-4 space-y-2">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-8 w-48 mx-auto" />
            <Skeleton className="h-5 w-32 mx-auto" />
            <Skeleton className="h-4 w-64 mx-auto" />
          </div>
        ) : (
          <>
            <div className="relative inline-block">
              <h3 className="text-2xl font-bold text-neutral-950 dark:text-neutral-50 inline-flex items-center gap-2">
                <span>{profile.display_name}</span>
                <PremiumBadge show={Boolean(profile.is_premium)} />
              </h3>
              <p className="text-neutral-600 dark:text-neutral-400">
                @{profile.username}
              </p>
            </div>

            {!isSuspended ? (
              <ProfileBio bio={profile.bio || undefined} />
            ) : (
              !isOwnProfile && (
                <p className="text-sm text-muted-foreground">
                  This account is suspended.
                </p>
              )
            )}
          </>
        )}

        {/* Stats Grid */}
        {!isSuspended && (
          <ProfileStats
            posts={stats.posts}
            following={stats.following}
            followers={stats.followers}
            targetUserId={profile.user_id}
            targetUsername={profile.username}
            isOwnProfile={isOwnProfile}
            showAdminStats={isAdmin}
            isLoading={isLoading || followLoading}
          />
        )}

        {/* Feed Selector */}
        {!isSuspended && (
          <div className="mt-6">
            {isLoading ? (
              <div className="flex gap-2">
                <Skeleton className="h-8 w-20 rounded-full" />
                <Skeleton className="h-8 w-20 rounded-full" />
                <Skeleton className="h-8 w-20 rounded-full" />
              </div>
            ) : (
              <ProfileFeedSelector
                currentFeed={currentFeed}
                onFeedChange={handleFeedChange}
              />
            )}
          </div>
        )}

        {/* Feed Content */}
        {!isSuspended && (
          <div className="mt-6">
            <Feed
              feedType="home"
              emptyStateVariant="home"
            />
            {/* Debug: show current feed */}
            {process.env.NODE_ENV === 'development' && (
              <div className="text-xs text-muted-foreground mt-2">
                Debug: currentFeed = {currentFeed}
              </div>
            )}
          </div>
        )}
      </div>

      {isEditDialogOpen && (
        <SettingsDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          initialSection="profile"
        />
      )}
    </>
  );
}
