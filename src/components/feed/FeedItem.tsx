"use client";

import { memo, useCallback, useMemo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { PostWithAuthor, Tile } from "@/types/post";
import { CTAs } from "./CTAs";
import { Header } from "./Header";


// Motion variants removed - using CSS hover instead

interface FeedItemProps {
  p: Tile;
  post: PostWithAuthor;
  animateGate: boolean;
  handlePostClick: (postId: string) => void;
  style: React.CSSProperties;
}

export const FeedItem = memo(function FeedItem({
  p,
  post,
  animateGate: _animateGate,
  handlePostClick,
  style: nodeStyle,
}: FeedItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const articleRef = useRef<HTMLElement>(null);

  // Memoized date values to prevent re-renders
  const dateLabel = useMemo(() =>
    post?.createdAt
      ? new Date(post.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
      : ""
    , [post?.createdAt]);

  const fullDateString = useMemo(() =>
    post?.createdAt
      ? new Date(post.createdAt).toLocaleString()
      : ""
    , [post?.createdAt]);

  const medias = post?.images || [];
  const first = medias[0];
  const firstUrl = first?.path || "";
  const _isVideo = false; // For now, all are images

  // Hover observer - use useCallback to prevent re-renders
  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;

    article.addEventListener('mouseenter', handleMouseEnter);
    article.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      article.removeEventListener('mouseenter', handleMouseEnter);
      article.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [handleMouseEnter, handleMouseLeave]);

  // Memoized callbacks to prevent unnecessary re-renders
  const handleLike = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    // Handle like
  }, []);

  const handleComment = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    // Handle comment
  }, []);

  const handleRepost = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    // Handle repost
  }, []);

  const handleBookmark = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    // Handle bookmark
  }, []);

  // Memoized motion configs to prevent re-renders (unused for now)
  // const motionConfig = useMemo(() => ({
  //   initial: "rest" as const,
  //   whileHover: "hover" as const,
  //   transition: { duration: 0.3, ease: "easeOut" as const },
  //   layout: false,
  //   layoutId: undefined,
  // }), []);

  // Motion configs removed - using CSS hover instead

  // Memoized article style to prevent re-renders
  const articleStyle = useMemo(() => ({
    ...nodeStyle,
    minWidth: 160,
    minHeight: 160,
    willChange: "transform, opacity",
    transform: "translateZ(0)", // Force hardware acceleration
    backfaceVisibility: "hidden" as const, // Prevent flickering
    opacity: _animateGate ? 1 : 0.5
  }), [nodeStyle, _animateGate]);

  // Memoized user data to prevent UserChipHoverCard re-renders
  const userData = useMemo(() => ({
    user_id: post.author.userId,
    username: post.author.username,
    displayName: post.author.displayName,
    avatarUrl: post.author.avatarUrl,
    accentColor: post.author.accentColor,
    isPremium: post.author.isPremium || false,
  }), [post.author]);

  // Memoized CTAs props to prevent re-renders
  const ctaProps = useMemo(() => ({
    postId: p.id,
    likes: post.likeCount,
    comments: post.commentCount,
    reposts: post.repostCount,
    bookmarks: post.bookmarkCount,
    isLiked: post.isLiked || false,
    isCommented: false, // TODO: Add isCommented to post data
    isReposted: post.isReposted || false,
    isBookmarked: post.isBookmarked || false,
    showBookmarksCount: false,
    onLike: handleLike,
    onComment: handleComment,
    onRepost: handleRepost,
    onBookmark: handleBookmark,
    animateGate: _animateGate,
  }), [p.id, post, handleLike, handleComment, handleRepost, handleBookmark, _animateGate]);


  // Use style props passed from parent Feed component via toPixels

  return (
    <article
      ref={articleRef}
      key={p.id}
      className="group absolute bg-neutral-100 dark:bg-neutral-900 ring-1 ring-ring/30 rounded-3xl overflow-hidden cursor-pointer transition-opacity duration-300 ease-out"
      onClick={() => handlePostClick(p.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePostClick(p.id);
        }
      }}
      aria-label={`View post by ${post.author.displayName}`}
      style={articleStyle}
    >
      {/* Header with User, Date and Views */}
      <Header
        user={userData}
        dateLabel={dateLabel}
        fullDateString={fullDateString}
        stats={post.stats}
        animateGate={_animateGate}
      />

      {/* Media content */}
      {first && (
        <div className="absolute inset-0 pointer-events-none">
          <Image
            src={firstUrl}
            alt="Post image"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority={false}
            loading="lazy"
          />
        </div>
      )}

      {/* Top gradient */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/60 via-black/30 to-transparent" />

      {/* Bottom gradient + actions row */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/60 via-black/30 to-transparent" />
      <div className="absolute flex flex-col gap-2 inset-x-0 bottom-0 p-2 sm:p-3">
        {/* Post preview: bottom-anchored, max 3 lines */}
        {post?.text && (
          <div
            className="w-full transform-gpu [will-change:opacity,transform,filter] transition-all duration-300 ease-out"
            style={{
              opacity: isHovered ? 1 : 0,
              transform: isHovered ? 'translateY(0)' : 'translateY(8px)'
            }}
          >
            {/* 3 lines * 1.25rem line-height = 3.75rem */}
            <div className="min-h-[3.75rem] flex flex-col justify-end">
              <div
                className="[will-change:filter] transition-all duration-300 ease-out"
                style={{
                  filter: isHovered ? 'blur(0px)' : 'blur(8px)'
                }}
              >
                <p
                  className="
                  text-xs text-white leading-[1.25rem]
                  line-clamp-3 text-left
                  [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical]
                "
                >
                  {post.text}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* CTAs */}
        <div className="pointer-events-auto">
          <CTAs {...ctaProps} />
        </div>
      </div>
    </article>
  );
});

FeedItem.displayName = "FeedItem";
