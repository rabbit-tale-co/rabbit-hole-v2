"use client";

import { useQuery } from "@tanstack/react-query";

export function useUser(username: string) {
  return useQuery({
    queryKey: ["user", username],
    queryFn: async () => {
      const response = await fetch(`/api/users/${username}`);
      if (!response.ok) {
        throw new Error("Failed to fetch user");
      }
      return response.json();
    },
    enabled: !!username && username.length > 0,
  });
}

export function useUserStats(userId: string) {
  return useQuery({
    queryKey: ["user-stats", userId],
    queryFn: async () => {
      const response = await fetch(`/api/users/${userId}/stats`);
      if (!response.ok) {
        throw new Error("Failed to fetch user stats");
      }
      return response.json();
    },
    enabled: !!userId && userId.length > 0,
  });
}

export function useFollowStatus(targetUserId: string) {
  return useQuery({
    queryKey: ["follow-status", targetUserId],
    queryFn: async () => {
      const response = await fetch(`/api/users/${targetUserId}/follow-status`);
      if (!response.ok) {
        throw new Error("Failed to fetch follow status");
      }
      return response.json();
    },
    enabled: !!targetUserId,
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: async () => {
      const response = await fetch("/api/users/current");
      if (!response.ok) {
        throw new Error("Failed to fetch current user");
      }
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}
