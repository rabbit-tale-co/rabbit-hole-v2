"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/providers/AuthProvider";
import { followUser, unfollowUser } from "@/app/actions/follow";
import { useUserStats, useFollowStatus } from "./useUser";
import { toast } from "sonner";

interface UseFollowResult {
  loading: boolean;
  isFollowing: boolean;
  followers: number;
  following: number;
  canFollow: boolean;
  toggleFollow: () => void;
  loaded: boolean;
}

interface BatchStats {
  isFollowing: boolean;
  followers: number;
  following: number;
}

export function useFollow(
  targetUserId: string,
  batchStats?: BatchStats
): UseFollowResult {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();

  // Use batch stats if provided, otherwise fetch from API
  const { data: followStatus, isLoading: followStatusLoading } = useFollowStatus(targetUserId);
  const { data: userStats, isLoading: statsLoading } = useUserStats(
    batchStats ? "" : targetUserId
  );

  const canFollow = currentUser?.userId !== targetUserId;

  // Use batch stats if available, otherwise use fetched data
  const isFollowing = batchStats?.isFollowing ?? followStatus?.data?.isFollowing ?? false;
  const followers = batchStats?.followers ?? userStats?.data?.followers ?? 0;
  const following = batchStats?.following ?? userStats?.data?.following ?? 0;
  const loaded = batchStats ? true : (!followStatusLoading && !statsLoading);

  // Follow mutation
  const followMutation = useMutation({
    mutationFn: followUser,
    onSuccess: () => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ["follow-status", targetUserId] });
      queryClient.invalidateQueries({ queryKey: ["user-stats", targetUserId] });
      toast.success("Successfully followed user!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to follow user");
    },
  });

  // Unfollow mutation
  const unfollowMutation = useMutation({
    mutationFn: unfollowUser,
    onSuccess: () => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ["follow-status", targetUserId] });
      queryClient.invalidateQueries({ queryKey: ["user-stats", targetUserId] });
      toast.success("Successfully unfollowed user!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to unfollow user");
    },
  });

  const toggleFollow = () => {
    if (!canFollow || !currentUser?.userId) {
      toast.error("You cannot follow yourself or you are not logged in.");
      return;
    }

    if (followStatus?.data?.isFollowing) {
      unfollowMutation.mutate({ userId: targetUserId });
    } else {
      followMutation.mutate({ userId: targetUserId });
    }
  };

  return {
    loading: followMutation.isPending || unfollowMutation.isPending,
    isFollowing,
    followers,
    following,
    canFollow: followStatus?.data?.canFollow || canFollow,
    toggleFollow,
    loaded,
  };
}
