"use client";

import { memo } from "react";
import Image from "next/image";
import { Heart, MessageCircle, Repeat2, Bookmark, Share } from "lucide-react";
import type { PostWithAuthor } from "@/types/post";

interface PostCardProps {
  post: PostWithAuthor;
  onLike: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onRepost: (postId: string) => void;
  className?: string;
}

export const PostCard = memo(function PostCard({
  post,
  onLike,
  onBookmark,
  onRepost,
  className: _className,
}: PostCardProps) {
  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "now";
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    return date.toLocaleDateString();
  };

  return (
    <article className="bg-card border border-border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-lg"
          style={{ backgroundColor: post.author.accentColor || "#6366f1" }}
        >
          {post.author.avatarUrl ? (
            <Image
              src={post.author.avatarUrl}
              alt={post.author.displayName}
              width={48}
              height={48}
              className="rounded-full"
            />
          ) : (
            post.author.displayName.charAt(0).toUpperCase()
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground truncate">
              {post.author.displayName}
            </h3>
            <span className="text-muted-foreground text-sm">
              @{post.author.username}
            </span>
            <span className="text-muted-foreground text-sm">·</span>
            <time className="text-muted-foreground text-sm">
              {formatDate(post.createdAt)}
            </time>
          </div>
        </div>
      </div>

      {/* Content */}
      {post.text && (
        <div className="mb-4">
          <p className="text-foreground whitespace-pre-wrap">{post.text}</p>
        </div>
      )}

      {/* Images */}
      {post.images.length > 0 && (
        <div className="mb-4">
          {post.images.length === 1 ? (
            <div className="relative rounded-lg overflow-hidden">
              <Image
                src={post.images[0]}
                alt="Post image"
                width={400}
                height={600}
                className="w-full h-auto object-cover"
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 rounded-lg overflow-hidden">
              {post.images.slice(0, 4).map((image, index) => (
                <div key={`image-${post.id}-${index}`} className="relative aspect-square">
                  <Image
                    src={image}
                    alt={`Post image ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <button
          type="button"
          onClick={() => onLike(post.id)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${post.isLiked
            ? "text-red-500 bg-red-50 dark:bg-red-950"
            : "text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
            }`}
        >
          <Heart className={`w-5 h-5 ${post.isLiked ? "fill-current" : ""}`} />
          <span className="text-sm font-medium">{post.likeCount}</span>
        </button>

        <button type="button" className="flex items-center gap-2 px-3 py-2 rounded-lg text-muted-foreground hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors">
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm font-medium">{post.commentCount}</span>
        </button>

        <button
          type="button"
          onClick={() => onRepost(post.id)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${post.isReposted
            ? "text-green-500 bg-green-50 dark:bg-green-950"
            : "text-muted-foreground hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-950"
            }`}
        >
          <Repeat2 className={`w-5 h-5 ${post.isReposted ? "fill-current" : ""}`} />
          <span className="text-sm font-medium">{post.repostCount}</span>
        </button>

        <button
          type="button"
          onClick={() => onBookmark(post.id)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${post.isBookmarked
            ? "text-yellow-500 bg-yellow-50 dark:bg-yellow-950"
            : "text-muted-foreground hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-950"
            }`}
        >
          <Bookmark className={`w-5 h-5 ${post.isBookmarked ? "fill-current" : ""}`} />
          <span className="text-sm font-medium">{post.bookmarkCount}</span>
        </button>

        <button type="button" className="flex items-center gap-2 px-3 py-2 rounded-lg text-muted-foreground hover:text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-950 transition-colors">
          <Share className="w-5 h-5" />
        </button>
      </div>
    </article>
  );
});
