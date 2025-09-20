"use client";

import { memo } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import {
  OutlineUser,
  OutlineCrown,
  OutlineShield
} from "@/components/icons/Icons";

interface ProfileCardProps {
  user: {
    userId: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    coverUrl?: string;
    accentColor?: string;
    isPremium: boolean;
    role: "guest" | "member" | "admin" | "owner";
    bio?: string;
  };
  stats?: {
    followersCount: number;
    followingCount: number;
    postsCount: number;
  };
  isFollowing?: boolean;
  onFollow?: () => void;
  onUnfollow?: () => void;
  className?: string;
}

export const ProfileCard = memo(function ProfileCard({
  user,
  stats,
  isFollowing = false,
  onFollow,
  onUnfollow,
  className = "",
}: ProfileCardProps) {
  const accentHex = user.accentColor || null;

  const handleFollowClick = () => {
    if (isFollowing) {
      onUnfollow?.();
    } else {
      onFollow?.();
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Cover Image */}
      <div
        className="relative w-full h-48 rounded-t-2xl overflow-hidden"
        style={{
          backgroundColor: accentHex || "#3b82f6",
        }}
      >
        {user.coverUrl ? (
          /\.webm(\?|#|$)/i.test(user.coverUrl) ? (
            <video
              key={user.coverUrl}
              src={user.coverUrl}
              className="w-full h-full object-cover"
              muted
              playsInline
              autoPlay
              loop
            />
          ) : (
            <Image
              key={user.coverUrl}
              src={user.coverUrl}
              alt="Cover"
              className="w-full h-full object-cover"
              width={600}
              height={192}
              unoptimized={user.coverUrl.toLowerCase().endsWith(".gif")}
            />
          )
        ) : (
          <div
            className="flex flex-col items-center justify-center h-full space-y-3"
            style={{
              color: accentHex ? "#1e293b" : "#1e293b",
            }}
          >
            <OutlineUser size={42} />
            <div className="text-center">
              <p className="text-sm font-semibold">Cover Image</p>
            </div>
          </div>
        )}
      </div>

      {/* Avatar */}
      <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
        <div className="relative">
          <div className="size-28 rounded-full overflow-hidden bg-white ring-4 ring-white dark:ring-black shadow-lg">
            {user.avatarUrl ? (
              /\.webm(\?|#|$)/i.test(user.avatarUrl) ? (
                <video
                  key={user.avatarUrl}
                  src={user.avatarUrl}
                  className="w-full h-full object-cover"
                  muted
                  playsInline
                  autoPlay
                  loop
                />
              ) : (
                <Image
                  key={user.avatarUrl}
                  src={user.avatarUrl}
                  alt={user.displayName}
                  className="w-full h-full object-cover"
                  width={112}
                  height={112}
                  unoptimized={user.avatarUrl.toLowerCase().endsWith(".gif")}
                />
              )
            ) : (
              <div
                className="w-full h-full overflow-hidden flex items-center justify-center text-2xl font-bold"
                style={{
                  backgroundColor: accentHex ? "#e2e8f0" : "#e2e8f0",
                }}
              >
                <OutlineUser size={48} />
              </div>
            )}
          </div>

          {/* Premium Badge */}
          {user.isPremium && (
            <div className="absolute -top-1 -right-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      className="size-8 rounded-full p-0 flex items-center justify-center bg-gradient-to-r from-yellow-400 to-yellow-600 text-white border-2 border-white shadow-lg"
                    >
                      <OutlineCrown size={16} />
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Golden Carrot Member</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )}

          {/* Role Badge */}
          {user.role !== "member" && (
            <div className="absolute -bottom-1 -left-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      variant={user.role === "admin" || user.role === "owner" ? "destructive" : "secondary"}
                      className="size-6 rounded-full p-0 flex items-center justify-center text-xs"
                    >
                      <OutlineShield size={12} />
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="capitalize">{user.role}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="pt-20 pb-6 px-6">
        {/* User Info */}
        <div className="text-center mb-4">
          <h2 className="text-xl font-bold text-foreground mb-1">
            {user.displayName}
          </h2>
          <p className="text-muted-foreground text-sm">
            @{user.username}
          </p>
        </div>

        {/* Bio */}
        {user.bio && (
          <div className="text-center mb-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              {user.bio}
            </p>
          </div>
        )}

        {/* Stats */}
        {stats && (
          <div className="flex justify-center space-x-6 mb-4">
            <div className="text-center">
              <p className="text-lg font-semibold text-foreground">
                {stats.followersCount.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">Followers</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-foreground">
                {stats.followingCount.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">Following</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-foreground">
                {stats.postsCount.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">Posts</p>
            </div>
          </div>
        )}

        {/* Follow Button */}
        {(onFollow || onUnfollow) && (
          <div className="flex justify-center">
            <Button
              onClick={handleFollowClick}
              variant={isFollowing ? "outline" : "default"}
              size="sm"
              className="min-w-24"
            >
              {isFollowing ? "Unfollow" : "Follow"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
});
