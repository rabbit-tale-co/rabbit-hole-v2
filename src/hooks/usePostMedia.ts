"use client";

import { useMedia, type MediaType } from "./useMedia";
import { useCallback } from "react";

interface UsePostMediaOptions {
  userId?: string | null;
  onSuccess?: (urls: string[]) => Promise<void> | void;
  onError?: (error: string) => void;
  isPremium?: boolean;
}

export function usePostMedia(options: UsePostMediaOptions = {}) {
  const { userId, onSuccess, onError, isPremium = false } = options;

  const { uploadFile: uploadFileBase, uploadViaPicker: uploadViaPickerBase, uploadFromFile: uploadFromFileBase, uploadFromBlob: uploadFromBlobBase, uploadMultiple } = useMedia({
    userId,
    isPremium,
    onSuccess: async (url) => {
      await onSuccess?.([url]);
    },
    onError,
  });

  // Upload images for posts
  const uploadImages = useCallback(async (files: File[]) => {
    const urls = await uploadMultiple(files, "image", "post");
    await onSuccess?.(urls);
    return urls;
  }, [uploadMultiple, onSuccess]);

  // Upload videos for posts
  const uploadVideos = useCallback(async (files: File[]) => {
    const urls = await uploadMultiple(files, "video", "post");
    await onSuccess?.(urls);
    return urls;
  }, [uploadMultiple, onSuccess]);

  // Upload mixed media for posts
  const uploadMixedMedia = useCallback(async (files: File[]) => {
    const imageFiles = files.filter(file => file.type.startsWith("image/"));
    const videoFiles = files.filter(file => file.type.startsWith("video/"));
    const otherFiles = files.filter(file =>
      !file.type.startsWith("image/") && !file.type.startsWith("video/")
    );

    const results: string[] = [];

    if (imageFiles.length > 0) {
      const imageUrls = await uploadMultiple(imageFiles, "image", "post");
      results.push(...imageUrls);
    }

    if (videoFiles.length > 0) {
      const videoUrls = await uploadMultiple(videoFiles, "video", "post");
      results.push(...videoUrls);
    }

    if (otherFiles.length > 0) {
      const fileUrls = await uploadMultiple(otherFiles, "file", "post");
      results.push(...fileUrls);
    }

    await onSuccess?.(results);
    return results;
  }, [uploadMultiple, onSuccess]);

  // Upload via picker for posts
  const uploadViaPicker = useCallback((
    type: MediaType,
    multiple = true,
  ) => {
    uploadViaPickerBase(type, "post", multiple ?
      (type === "image" ? "image/*" : type === "video" ? "video/*" : "*/*") :
      (type === "image" ? "image/*" : type === "video" ? "video/*" : "*/*")
    );
  }, [uploadViaPickerBase]);

  // Upload single file for posts
  const uploadSingleFileForPost = useCallback(async (
    file: File,
    type: MediaType = "file",
  ) => {
    const url = await uploadFileBase(file, type, "post");
    if (url) {
      await onSuccess?.([url]);
    }
    return url;
  }, [uploadFileBase, onSuccess]);

  // Upload from Blob (e.g., canvas exports)
  const uploadFromBlobForPost = useCallback(async (
    blob: Blob,
    type: MediaType = "image",
    filename?: string,
  ) => {
    const url = await uploadFromBlobBase(blob, type, "post", filename);
    if (url) {
      await onSuccess?.([url]);
    }
    return url;
  }, [uploadFromBlobBase, onSuccess]);

  return {
    uploadImages,
    uploadVideos,
    uploadMixedMedia,
    uploadViaPicker,
    uploadSingleFile: uploadSingleFileForPost,
    uploadFromBlob: uploadFromBlobForPost,
  };
}
