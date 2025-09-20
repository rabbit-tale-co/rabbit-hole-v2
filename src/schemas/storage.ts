import { z } from "zod";

// File upload schemas
export const fileUploadSchema = z.object({
  file: z.instanceof(File),
  type: z.enum(['image', 'video']),
  maxSize: z.number().default(10 * 1024 * 1024), // 10MB
  allowedTypes: z.array(z.string()).default(['image/jpeg', 'image/png', 'video/mp4']),
  isPremium: z.boolean().optional().default(false),
});

export const imageUploadSchema = z.object({
  file: z.instanceof(File),
  maxSize: z.number().optional().default(10 * 1024 * 1024), // 10MB
  isPremium: z.boolean().optional().default(false),
});

export const videoUploadSchema = z.object({
  file: z.instanceof(File),
  maxSize: z.number().optional().default(100 * 1024 * 1024), // 100MB
  isPremium: z.boolean().optional().default(false),
});

// Premium validation schemas
export const premiumFileUploadSchema = z.object({
  file: z.instanceof(File),
  type: z.enum(['image', 'video']),
  maxSize: z.number().optional().default(50 * 1024 * 1024), // 50MB for premium
  allowedTypes: z.array(z.string()).optional().default([
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ]),
  isPremium: z.literal(true),
});

export const premiumImageUploadSchema = z.object({
  file: z.instanceof(File),
  maxSize: z.number().optional().default(50 * 1024 * 1024), // 50MB for premium
  isPremium: z.literal(true),
});

export const premiumVideoUploadSchema = z.object({
  file: z.instanceof(File),
  maxSize: z.number().optional().default(500 * 1024 * 1024), // 500MB for premium
  isPremium: z.literal(true),
});

// Types
export type FileUploadData = z.infer<typeof fileUploadSchema>;
export type ImageUploadData = z.infer<typeof imageUploadSchema>;
export type VideoUploadData = z.infer<typeof videoUploadSchema>;
export type PremiumFileUploadData = z.infer<typeof premiumFileUploadSchema>;
export type PremiumImageUploadData = z.infer<typeof premiumImageUploadSchema>;
export type PremiumVideoUploadData = z.infer<typeof premiumVideoUploadSchema>;
