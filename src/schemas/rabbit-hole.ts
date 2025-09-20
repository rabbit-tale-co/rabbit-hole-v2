import { z } from "zod";

export const createRabbitHoleSchema = z.object({
	name: z.string().min(1).max(100),
	description: z.string().max(500).optional(),
	url: z.string().regex(/^[a-z0-9-]+$/).min(1),
	isPublic: z.boolean().default(true),
	rules: z.array(z.string()).optional(),
	accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export const updateRabbitHoleSchema = z.object({
	name: z.string().min(1).max(100).optional(),
	description: z.string().max(500).optional(),
	url: z.string().regex(/^[a-z0-9-]+$/).min(1).optional(),
	isPublic: z.boolean().optional(),
	rules: z.array(z.string()).optional(),
	accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export const joinRabbitHoleSchema = z.object({
	feedId: z.uuid(),
});

export const leaveRabbitHoleSchema = z.object({
	feedId: z.uuid(),
});

export const sanitizeUrlSchema = z.object({
	name: z.string().min(1).max(100),
}).transform((data) => {
	// Auto-sanitize name to generate valid URL
	const sanitized = data.name
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '') // Remove invalid characters
		.replace(/\s+/g, '-') // Replace spaces with hyphens
		.replace(/-+/g, '-') // Replace multiple hyphens with single
		.replace(/^-|-$/g, ''); // Remove leading/trailing hyphens

	return {
		name: data.name,
		url: sanitized || 'untitled'
	};
});

export const urlValidationSchema = z.object({
	url: z.string().regex(/^[a-z0-9-]+$/, 'URL must contain only lowercase letters, numbers, and hyphens'),
});

export const urlUniquenessSchema = z.object({
	url: z.string().regex(/^[a-z0-9-]+$/),
	excludeId: z.string().uuid().optional(),
});

export type CreateRabbitHoleData = z.infer<typeof createRabbitHoleSchema>;
export type UpdateRabbitHoleData = z.infer<typeof updateRabbitHoleSchema>;
export type JoinRabbitHoleData = z.infer<typeof joinRabbitHoleSchema>;
export type LeaveRabbitHoleData = z.infer<typeof leaveRabbitHoleSchema>;
export type SanitizeUrlData = z.infer<typeof sanitizeUrlSchema>;
export type UrlValidationData = z.infer<typeof urlValidationSchema>;
export type UrlUniquenessData = z.infer<typeof urlUniquenessSchema>;
