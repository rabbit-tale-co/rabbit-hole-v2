import { z } from "zod";

// Post creation schema
export const createPostSchema = z.object({
  text: z.string().min(1, "Post text is required").max(2000, "Post text must be less than 2000 characters"),
  images: z.array(z.string()).max(10, "Maximum 10 images allowed"),
  rabbitHoleId: z.uuid().optional(),
  isPublic: z.boolean().default(true),
});

// Post update schema
export const updatePostSchema = z.object({
  text: z.string().min(1, "Post text is required").max(2000, "Post text must be less than 2000 characters"),
  isPublic: z.boolean().optional(),
});

// Post interaction schemas
export const likePostSchema = z.object({
  postId: z.string().uuid(),
});

export const bookmarkPostSchema = z.object({
  postId: z.string().uuid(),
});

export const repostPostSchema = z.object({
  postId: z.string().uuid(),
});

export const commentPostSchema = z.object({
  postId: z.string().uuid(),
  text: z.string().min(1, "Comment text is required").max(1000, "Comment text must be less than 1000 characters"),
});

// Types
export type CreatePostData = z.infer<typeof createPostSchema>;
export type UpdatePostData = z.infer<typeof updatePostSchema>;
export type LikePostData = z.infer<typeof likePostSchema>;
export type BookmarkPostData = z.infer<typeof bookmarkPostSchema>;
export type RepostPostData = z.infer<typeof repostPostSchema>;
export type CommentPostData = z.infer<typeof commentPostSchema>;
