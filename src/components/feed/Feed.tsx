"use client";

import { useState, useEffect, useMemo } from "react";
import { Empty } from "./Empty";
import { Loading } from "./Loading";
import { FeedItem } from "./FeedItem";
import { useBento } from "@/hooks/useBento";
import { bucketFromWH, toPixels } from "@/lib/bento";
import { useContainerWidth } from "@/hooks/useContainerWidth";
import type { Tile, PostWithAuthor } from "@/types/post";

type FeedType = "home" | "following" | "explore";
type EmptyStateVariant = "home" | "following" | "explore";

interface FeedProps {
  feedType: FeedType;
  emptyStateVariant: EmptyStateVariant;
}

// Mock data for now - with proper structure for bento grid
const mockPosts: PostWithAuthor[] = [
  {
    id: "1",
    authorId: "user1",
    text: "Just finished this amazing artwork! What do you think?",
    images: [{
      path: "https://picsum.photos/400/600?random=1",
      width: 400,
      height: 600,
      alt: "Beautiful artwork"
    }],
    likeCount: 1223,
    repostCount: 8,
    commentCount: 12,
    bookmarkCount: 5,
    createdAt: new Date(),
    updatedAt: new Date(),
    author: {
      userId: "user1",
      username: "artist1",
      isPremium: true,
      displayName: "Creative Artist With very long name",
      avatarUrl: "https://picsum.photos/100/100?random=1",
      accentColor: "#ff6b6b",
    },
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    stats: {
      views_total: 1250,
      unique_viewers: 89,
      last_view_at: new Date().toISOString(),
    },
  },
  {
    id: "2",
    authorId: "user2",
    text: "Working on a new commission piece. The client wanted something with vibrant colors and abstract shapes.",
    images: [{
      path: "https://picsum.photos/600/400?random=2",
      width: 600,
      height: 400,
      alt: "Commission work"
    }, {
      path: "https://picsum.photos/400/500?random=3",
      width: 400,
      height: 500,
      alt: "Commission work detail"
    }],
    likeCount: 2008,
    repostCount: 3,
    commentCount: 7,
    bookmarkCount: 2,
    createdAt: new Date(Date.now() - 3600000),
    updatedAt: new Date(Date.now() - 3600000),
    author: {
      userId: "user2",
      username: "designer2",
      isPremium: false,
      displayName: "Digital Designer",
      avatarUrl: "https://picsum.photos/100/100?random=2",
      accentColor: "#4ecdc4",
    },
    isLiked: true,
    isBookmarked: false,
    isReposted: false,
  },
  {
    id: "3",
    authorId: "user3",
    text: "Behind the scenes of my latest project. Sometimes the process is just as beautiful as the result!",
    images: [{
      path: "https://picsum.photos/400/700?random=4",
      width: 400,
      height: 700,
      alt: "Behind the scenes"
    }],
    likeCount: 607,
    repostCount: 150,
    commentCount: 230,
    bookmarkCount: 8,
    createdAt: new Date(Date.now() - 7200000),
    updatedAt: new Date(Date.now() - 7200000),
    author: {
      userId: "user3",
      username: "photographer3",
      isPremium: false,
      displayName: "Visual Storyteller",
      avatarUrl: "https://picsum.photos/100/100?random=3",
      accentColor: "#45b7d1",
    },
    isLiked: false,
    isBookmarked: true,
    isReposted: false,
  },
  {
    id: "4",
    authorId: "user4",
    text: "New digital painting in progress. Love how the colors are coming together!",
    images: [{
      path: "https://picsum.photos/600/400?random=5",
      width: 600,
      height: 400,
      alt: "Digital painting"
    }],
    likeCount: 34,
    repostCount: 6,
    commentCount: 9,
    bookmarkCount: 3,
    createdAt: new Date(Date.now() - 10800000),
    updatedAt: new Date(Date.now() - 10800000),
    author: {
      userId: "user4",
      username: "painter4",
      isPremium: false,
      displayName: "Digital Painter",
      avatarUrl: "https://picsum.photos/100/100?random=4",
      accentColor: "#9b59b6",
    },
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    stats: {
      views_total: 1250,
      unique_viewers: 89,
      last_view_at: new Date().toISOString(),
    },
  },
  {
    id: "5",
    authorId: "user5",
    text: "Concept art for a new game project. The atmosphere is everything!",
    images: [{
      path: "https://picsum.photos/500/800?random=6",
      width: 500,
      height: 800,
      alt: "Concept art"
    }],
    likeCount: 89,
    repostCount: 22,
    commentCount: 31,
    bookmarkCount: 12,
    createdAt: new Date(Date.now() - 14400000),
    updatedAt: new Date(Date.now() - 14400000),
    author: {
      userId: "user5",
      username: "concept5",
      isPremium: false,
      displayName: "Concept Artist",
      avatarUrl: "https://picsum.photos/100/100?random=5",
      accentColor: "#e74c3c",
    },
    isLiked: true,
    isBookmarked: true,
    isReposted: false,
  },
  {
    id: "6",
    authorId: "user6",
    text: "Quick sketch during lunch break. Sometimes the best ideas come when you least expect them.",
    images: [{
      path: "https://picsum.photos/300/500?random=7",
      width: 300,
      height: 500,
      alt: "Portrait art"
    }],
    likeCount: 15,
    repostCount: 2,
    commentCount: 4,
    bookmarkCount: 1,
    createdAt: new Date(Date.now() - 18000000),
    updatedAt: new Date(Date.now() - 18000000),
    author: {
      userId: "user6",
      username: "sketcher6",
      isPremium: false,
      displayName: "Quick Sketcher",
      avatarUrl: "https://picsum.photos/100/100?random=6",
      accentColor: "#f39c12",
    },
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    stats: {
      views_total: 1250,
      unique_viewers: 89,
      last_view_at: new Date().toISOString(),
    },
  },
];

// Motion variants and transitions moved to FeedItem component

// PostItem moved to separate FeedItem component

export function Feed({ feedType: _feedType, emptyStateVariant: _emptyStateVariant }: FeedProps) {
  const [posts, _setPosts] = useState(mockPosts);
  const [loading, setLoading] = useState(true);
  const [_hasMore, _setHasMore] = useState(true);
  const [animateGate, setAnimateGate] = useState(false);

  // Container width tracking
  const { containerWidth, rootRef, isTransitioning } = useContainerWidth();

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Convert posts to tiles for bento grid based on actual image dimensions
  const tiles = useMemo<Tile[]>(() => {
    const postsWithImages = posts.filter((p) => p.images?.length > 0);

    return postsWithImages.map((post) => {
      const img = post.images[0];
      const bucket = bucketFromWH(img.width, img.height);

      return {
        id: post.id,
        w: bucket.w,
        h: bucket.h,
        cover: {
          path: img.path,
          width: img.width,
          height: img.height,
          alt: img.alt,
        },
      } satisfies Tile;
    });
  }, [posts]);

  // Use bento grid layout
  const { cols, placed } = useBento(tiles);

  // Animation gate
  useEffect(() => {
    if (!loading && posts.length > 0) {
      const id1 = requestAnimationFrame(() => {
        const id2 = requestAnimationFrame(() => setAnimateGate(true));
        (setAnimateGate as { _id2?: number })._id2 = id2;
      });
      return () => {
        cancelAnimationFrame(id1);
        const id2 = (setAnimateGate as { _id2?: number })._id2;
        if (id2) cancelAnimationFrame(id2);
      };
    }
  }, [loading, posts.length]);

  const handlePostClick = (postId: string) => {
    console.log("Post clicked:", postId);
    // Navigate to post detail page
  };

  if (loading || containerWidth === 0) {
    return (
      <div ref={rootRef} className="w-full max-w-[56rem] mx-auto mt-6">
        <Loading containerWidth={containerWidth || 896} />
      </div>
    );
  }

  if (posts.length === 0) {
    return <Empty variant={_emptyStateVariant} />;
  }

  // Calculate grid dimensions using dynamic container width
  const gap = 12;
  const MAX_W_PX = 56 * 16; // 56rem w px = 896
  const effectiveW = Math.min(containerWidth || 896, MAX_W_PX);
  const cell = cols > 0 ? Math.floor((effectiveW - (cols - 1) * gap) / cols) : 0;

  // Use toPixels function for proper positioning
  const { nodes, containerHeight } = toPixels(placed, cell, gap);

  return (
    <div ref={rootRef} className="w-full max-w-[56rem] mx-auto mt-6">
      <div
        className={`relative transition-opacity duration-300 ease-out ${isTransitioning ? "opacity-70" : "opacity-100"}`}
        style={{ height: containerHeight, minHeight: Math.max(240, cell) }}
      >
        {nodes.map((node) => {
          const post = posts.find(post => post.id === node.tile.id);
          if (!post) return null;

          return (
            <FeedItem
              key={node.key}
              p={node.tile}
              post={post}
              animateGate={animateGate}
              handlePostClick={handlePostClick}
              style={node.style}
            />
          );
        })}
      </div>
    </div>
  );
}
