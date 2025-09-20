"use client";

import { toast } from "sonner";
import { uploadFile, uploadImage, uploadVideo, uploadPremiumFile, uploadPremiumImage, uploadPremiumVideo, finalizeAvatar, finalizeCover } from "@/app/actions/storage";
import { useCallback } from "react";

export interface UploadResp {
  success: boolean;
  url?: string;
  path?: string;
  error?: string;
}

export type MediaType = "image" | "video" | "file";
export type UploadType = "post" | "profile" | "cover" | "avatar" | "general";

interface UseMediaOptions {
  userId?: string | null;
  onSuccess?: (url: string) => Promise<void> | void;
  onError?: (error: string) => void;
  isPremium?: boolean;
}

export function useMedia(options: UseMediaOptions = {}) {
  const { userId, onSuccess, onError, isPremium = false } = options;

  // Helper function to upload with JWT token (placeholder for now)
  const uploadWithAuth = useCallback(async (
    endpoint: string,
    formData: FormData,
    onProgress?: (pct: number) => void,
  ): Promise<UploadResp> => {
    // TODO: Implement actual upload with auth
    throw new Error("Upload with auth not implemented yet");
  }, []);

  // Universal upload function
  const uploadFileFunction = useCallback(async (
    file: File,
    type: MediaType,
    uploadType: UploadType = "general",
    onProgress?: (pct: number) => void,
  ): Promise<string | null> => {
    if (!userId) {
      onError?.("User ID is required");
      return null;
    }

    const toastId = toast.loading(`Uploading ${type}... 0%`);

    try {
      let result: UploadResp;

      if (isPremium) {
        // Use premium upload functions
        switch (type) {
          case "image":
            result = await uploadPremiumImage({
              file,
              isPremium: true,
              maxSize: 10 * 1024 * 1024 // 10MB
            });
            break;
          case "video":
            result = await uploadPremiumVideo({
              file,
              isPremium: true,
              maxSize: 100 * 1024 * 1024 // 100MB
            });
            break;
          default:
            result = await uploadPremiumFile({
              file,
              type: type as "image" | "video",
              isPremium: true,
              maxSize: 10 * 1024 * 1024, // 10MB
              allowedTypes: ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/webm"]
            });
        }
      } else {
        // Use regular upload functions
        switch (type) {
          case "image":
            result = await uploadImage({
              file,
              isPremium: false,
              maxSize: 5 * 1024 * 1024 // 5MB
            });
            break;
          case "video":
            result = await uploadVideo({
              file,
              isPremium: false,
              maxSize: 50 * 1024 * 1024 // 50MB
            });
            break;
          default:
            result = await uploadFile({
              file,
              type: type as "image" | "video",
              isPremium: false,
              maxSize: 5 * 1024 * 1024, // 5MB
              allowedTypes: ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/webm"]
            });
        }
      }

      if (!result.success || !result.url) {
        throw new Error(result.error || "Upload failed");
      }

      // Finalize profile media if needed
      if (uploadType === "avatar" && userId) {
        const finalizeResult = await finalizeAvatar(userId, result.url);
        if (!finalizeResult.success) {
          throw new Error(finalizeResult.error || "Failed to finalize avatar");
        }
      } else if (uploadType === "cover" && userId) {
        const finalizeResult = await finalizeCover(userId, result.url);
        if (!finalizeResult.success) {
          throw new Error(finalizeResult.error || "Failed to finalize cover");
        }
      }

      toast.success(`${type} uploaded successfully`, { id: toastId });
      await onSuccess?.(result.url);
      return result.url;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Upload failed";
      toast.error(errorMessage, { id: toastId });
      onError?.(errorMessage);
      return null;
    }
  }, [userId, isPremium, onSuccess, onError]);

  // Upload via file picker
  const uploadViaPicker = useCallback((
    type: MediaType,
    uploadType: UploadType = "general",
    accept?: string,
  ) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept || (type === "image" ? "image/*" : type === "video" ? "video/*" : "*/*");

    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;

      await uploadFileFunction(file, type, uploadType);
    };

    input.click();
  }, [uploadFileFunction]);

  // Upload from File object
  const uploadFromFile = useCallback(async (
    file: File,
    type: MediaType,
    uploadType: UploadType = "general",
  ) => {
    return await uploadFileFunction(file, type, uploadType);
  }, [uploadFileFunction]);

  // Upload from Blob (e.g., cropped images)
  const uploadFromBlob = useCallback(async (
    blob: Blob,
    type: MediaType,
    uploadType: UploadType = "general",
    filename?: string,
  ) => {
    const extension = blob.type.includes("webp") ? "webp" :
                     blob.type.includes("png") ? "png" :
                     blob.type.includes("jpg") || blob.type.includes("jpeg") ? "jpg" : "file";

    const file = new File([blob], filename || `upload.${extension}`, {
      type: blob.type || "application/octet-stream",
    });

    return await uploadFileFunction(file, type, uploadType);
  }, [uploadFileFunction]);

  // Batch upload multiple files
  const uploadMultiple = useCallback(async (
    files: File[],
    type: MediaType,
    uploadType: UploadType = "general",
  ): Promise<string[]> => {
    const results: string[] = [];

    for (const file of files) {
      const url = await uploadFileFunction(file, type, uploadType);
      if (url) {
        results.push(url);
      }
    }

    return results;
  }, [uploadFileFunction]);

  return {
    uploadFile: uploadFileFunction,
    uploadViaPicker,
    uploadFromFile,
    uploadFromBlob,
    uploadMultiple,
    uploadWithAuth, // Expose for custom implementations
  };
}
