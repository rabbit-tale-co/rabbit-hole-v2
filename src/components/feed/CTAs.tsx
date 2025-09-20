"use client";
import NumberFlow, { continuous, type Format } from "@number-flow/react";
import type { MouseEvent } from "react";
import { useEffect, useRef, useState, memo, useCallback } from "react";
import {
  OutlineBookmark,
  SolidBookmark,
  OutlineChat,
  SolidChat,
  OutlineHeart,
  OutlineRepeat02,
  SolidRepeat02,
  SolidHeart,
} from "@/components/icons/Icons";
import { Button } from "@/components/ui/button";
import { useSocialAction } from "@/hooks/useSocialAction";
import { cn } from "@/lib/utils";

// Stable format object to prevent re-renders
const format: Format = {
  notation: 'compact',
  compactDisplay: 'short',
  roundingMode: 'trunc'
};

// Memoized LikeButton component
const LikeButton = memo(function LikeButton({
  postId,
  likes,
  isLiked,
  onLike,
  showLikesCount = true,
  shouldAnimate,
}: {
  postId: string;
  likes: number;
  isLiked: boolean;
  onLike: (e: MouseEvent) => void;
  showLikesCount?: boolean;
  shouldAnimate: boolean;
}) {
  const { active: liked, count: likesCount, handleAction: handleLike, updateState } = useSocialAction({
    postId,
    actionType: 'like',
    initialActive: isLiked,
    initialCount: likes,
    onSuccess: () => {
      if (onLike) {
        const fakeEvent = {
          preventDefault: () => { },
          stopPropagation: () => { },
        } as MouseEvent;
        onLike(fakeEvent);
      }
    },
  });

  // Keep local state in sync if props change
  useEffect(() => {
    updateState(isLiked, likes);
  }, [isLiked, likes, updateState]);

  const handleLikeClick = useCallback((e: MouseEvent) => {
    e.stopPropagation();
    handleLike();
  }, [handleLike]);

  return (
    <div className="flex items-center">
      <Button
        variant="ghost"
        size={"icon"}
        className={`hover:bg-white/12 hover:text-white dark:text-white ${liked
          ? "text-[#f4393e] hover:bg-[#f4393e]/12 drop-shadow-[0_1px_10px_#f4393e]"
          : "text-accent drop-shadow-[0_1px_10px_rgba(0,0,0,0.75)]"
          }`}
        onClick={handleLikeClick}
        style={{ transition: "none" }}
      >
        {liked ? (
          <SolidHeart className="text-[#f4393e]" />
        ) : (
          <OutlineHeart />
        )}
      </Button>
      {showLikesCount && (
        <span
          className={cn(
            "text-sm transition-opacity",
            liked
              ? "text-[#f4393e] drop-shadow-[0_1px_1px_rgba(0,0,0,0.75)]"
              : "text-white",
            likesCount === 0
              ? "opacity-0"
              : shouldAnimate
                ? "opacity-100"
                : "opacity-0",
          )}
        >
          <NumberFlow
            willChange
            plugins={[continuous]}
            value={likesCount}
            locales="en-US"
            format={format}
            className="inline-block"
          />
        </span>
      )}
    </div>
  );
});

// Memoized CommentButton component
const CommentButton = memo(function CommentButton({
  comments,
  isCommented = false,
  onComment,
  showCommentsCount = true,
  shouldAnimate,
}: {
  comments: number;
  isCommented?: boolean;
  onComment: (e: MouseEvent) => void;
  showCommentsCount?: boolean;
  shouldAnimate: boolean;
}) {
  const handleCommentClick = useCallback((e: MouseEvent) => {
    e.stopPropagation();
    onComment(e);
  }, [onComment]);

  return (
    <div className="flex items-center">
      <Button
        variant="ghost"
        size={"icon"}
        className={`hover:bg-white/12 hover:text-white ${isCommented ? "text-blue-500 hover:text-blue-500 hover:bg-blue-500/12" : "text-white drop-shadow-[0_0px_2px_rgba(0,0,0,0.75)]"}`}
        onClick={handleCommentClick}
        style={{ transition: "none" }}
      >
        {isCommented ? (
          <SolidChat className="text-blue-500" />
        ) : (
          <OutlineChat />
        )}
      </Button>
      {showCommentsCount && (
        <span
          className={cn(
            "text-sm text-white transition-opacity",
            comments === 0
              ? "opacity-0"
              : shouldAnimate
                ? "opacity-100"
                : "opacity-0",
          )}
        >
          <NumberFlow
            willChange
            plugins={[continuous]}
            value={shouldAnimate ? comments : 0}
            locales="en-US"
            format={format}
            className="inline-block"
          />
        </span>
      )}
    </div>
  );
});

// Memoized RepostButton component
const RepostButton = memo(function RepostButton({
  postId,
  reposts,
  isReposted,
  onRepost,
  showRepostsCount = true,
  shouldAnimate,
}: {
  postId: string;
  reposts: number;
  isReposted: boolean;
  onRepost: (e: MouseEvent) => void;
  showRepostsCount?: boolean;
  shouldAnimate: boolean;
}) {
  const { active: reposted, count: repostsCount, handleAction: handleRepost, updateState } = useSocialAction({
    postId,
    actionType: 'repost',
    initialActive: isReposted,
    initialCount: reposts,
    onSuccess: () => {
      if (onRepost) {
        const fakeEvent = {
          preventDefault: () => { },
          stopPropagation: () => { },
        } as MouseEvent;
        onRepost(fakeEvent);
      }
    },
  });

  // Keep local state in sync if props change
  useEffect(() => {
    updateState(isReposted, reposts);
  }, [isReposted, reposts, updateState]);

  const handleRepostClick = useCallback((e: MouseEvent) => {
    e.stopPropagation();
    handleRepost();
  }, [handleRepost]);

  return (
    <div className="flex items-center">
      <Button
        variant="ghost"
        size={"icon"}
        className={`hover:bg-white/12 hover:text-white ${reposted ? "text-green-500 hover:text-green-500 hover:bg-green-500/12" : "text-white drop-shadow-[0_0px_2px_rgba(0,0,0,0.75)]"}`}
        onClick={handleRepostClick}
      >
        {reposted ? (
          <SolidRepeat02 className="text-green-500" />
        ) : (
          <OutlineRepeat02 />
        )}
      </Button>
      {showRepostsCount && (
        <span
          className={cn(
            "text-sm transition-opacity",
            reposted ? "text-green-500" : "text-white",
            repostsCount === 0
              ? "opacity-0"
              : shouldAnimate
                ? "opacity-100"
                : "opacity-0",
          )}
        >
          <NumberFlow
            willChange
            plugins={[continuous]}
            value={shouldAnimate ? repostsCount : 0}
            locales="en-US"
            format={format}
            className="inline-block"
          />
        </span>
      )}
    </div>
  );
});

// Memoized BookmarkButton component
const BookmarkButton = memo(function BookmarkButton({
  postId,
  bookmarks,
  isBookmarked,
  onBookmark,
  showBookmarksCount = true,
  shouldAnimate,
}: {
  postId: string;
  bookmarks: number;
  isBookmarked: boolean;
  onBookmark: (e: MouseEvent) => void;
  showBookmarksCount?: boolean;
  shouldAnimate: boolean;
}) {
  const { active: bookmarked, count: bookmarksCount, handleAction: handleBookmark, updateState } = useSocialAction({
    postId,
    actionType: 'bookmark',
    initialActive: isBookmarked,
    initialCount: bookmarks,
    onSuccess: () => {
      if (onBookmark) {
        const fakeEvent = {
          preventDefault: () => { },
          stopPropagation: () => { },
        } as MouseEvent;
        onBookmark(fakeEvent);
      }
    },
  });

  // Keep local state in sync if props change
  useEffect(() => {
    updateState(isBookmarked, bookmarks);
  }, [isBookmarked, bookmarks, updateState]);

  const handleBookmarkClick = useCallback((e: MouseEvent) => {
    e.stopPropagation();
    handleBookmark();
  }, [handleBookmark]);

  return (
    <div className="flex items-center">
      <Button
        variant="ghost"
        size={"icon"}
        className={`hover:bg-white/12 hover:text-white ${bookmarked ? "text-yellow-500 hover:text-yellow-500 hover:bg-yellow-500/12" : "text-white drop-shadow-[0_0px_2px_rgba(0,0,0,0.75)]"}`}
        onClick={handleBookmarkClick}
      >
        {bookmarked ? (
          <SolidBookmark className="text-yellow-500" />
        ) : (
          <OutlineBookmark />
        )}
      </Button>
      {showBookmarksCount && (
        <span
          className={cn(
            "text-sm transition-opacity",
            bookmarked ? "text-yellow-500" : "text-white",
            bookmarksCount === 0
              ? "opacity-0"
              : shouldAnimate
                ? "opacity-100"
                : "opacity-0",
          )}
        >
          <NumberFlow
            willChange
            plugins={[continuous]}
            value={shouldAnimate ? bookmarksCount : 0}
            locales="en-US"
            format={format}
            className="inline-block"
          />
        </span>
      )}
    </div>
  );
});

interface CTAsProps {
  postId: string; // required so the component can call the API
  likes: number;
  comments: number;
  reposts: number;
  bookmarks: number;
  isLiked: boolean;
  isCommented?: boolean;
  isReposted: boolean;
  isBookmarked: boolean;
  onLike: (e: MouseEvent) => void;
  onComment: (e: MouseEvent) => void;
  onRepost: (e: MouseEvent) => void;
  onBookmark: (e: MouseEvent) => void;
  showLikesCount?: boolean;
  showCommentsCount?: boolean;
  showRepostsCount?: boolean;
  showBookmarksCount?: boolean;
  animateGate?: boolean; // bramka z Feed
}

export const CTAs = memo(function CTAs({
  postId,
  likes,
  comments,
  reposts,
  bookmarks,
  isLiked,
  isCommented = false,
  isReposted,
  isBookmarked,
  onLike,
  onComment,
  onRepost,
  onBookmark,
  showLikesCount = true,
  showCommentsCount = true,
  showRepostsCount = true,
  showBookmarksCount = true,
  animateGate = false,
}: CTAsProps) {
  // Enable animations only when component is visible in viewport
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!animateGate || hasAnimatedRef.current) return;
    const el = containerRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          hasAnimatedRef.current = true;
          setShouldAnimate(true);
          obs.disconnect();
        }
      },
      {
        threshold: 0.6,
        rootMargin: "0px",
      },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [animateGate]);

  return (
    <div
      ref={containerRef}
      className="flex items-center justify-between text-white pointer-events-auto"
    >
      <div className="flex items-center gap-1.5">
        {/* Like button */}
        <LikeButton
          postId={postId}
          likes={likes}
          isLiked={isLiked}
          onLike={onLike}
          showLikesCount={showLikesCount}
          shouldAnimate={shouldAnimate}
        />

        {/* Comment button */}
        <CommentButton
          comments={comments}
          isCommented={isCommented}
          onComment={onComment}
          showCommentsCount={showCommentsCount}
          shouldAnimate={shouldAnimate}
        />

        {/* Repost button */}
        <RepostButton
          postId={postId}
          reposts={reposts}
          isReposted={isReposted}
          onRepost={onRepost}
          showRepostsCount={showRepostsCount}
          shouldAnimate={shouldAnimate}
        />
      </div>

      {/* Bookmark button */}
      <BookmarkButton
        postId={postId}
        bookmarks={bookmarks}
        isBookmarked={isBookmarked}
        onBookmark={onBookmark}
        showBookmarksCount={showBookmarksCount}
        shouldAnimate={shouldAnimate}
      />
    </div>
  );
});
