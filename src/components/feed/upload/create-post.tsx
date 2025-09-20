"use client";

import { useState, useRef, useId } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { X, Upload } from "lucide-react";
import { createPostSchema, type CreatePostData } from "@/schemas/post";
import { useFormValidation } from "@/hooks/useFormValidation";
import Image from "next/image";

interface CreatePostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreatePostDialog({ open, onOpenChange }: CreatePostDialogProps) {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textId = useId();

  const {
    formData,
    errors,
    isLoading,
    handleInputChange,
    handleSubmit,
    reset,
    setFormData,
  } = useFormValidation({
    schema: createPostSchema,
    initialData: {
      text: "",
      images: [],
      isPublic: true,
    },
  });

  const onSubmit = async (data: CreatePostData) => {
    // TODO: Implement actual post creation logic
    console.log("Create post data:", data);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Reset form and close dialog
    reset();
    onOpenChange(false);
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);
    const imageFiles = fileArray.filter(file => file.type.startsWith('image/'));

    if (imageFiles.length === 0) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, "Please select valid image files"],
      }));
      return;
    }

    // TODO: Implement actual file upload logic
    const imageUrls = imageFiles.map(file => URL.createObjectURL(file));

    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...imageUrls],
    }));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Post</DialogTitle>
        </DialogHeader>

        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(onSubmit); }} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={textId}>What's on your mind?</Label>
            <Textarea
              id={textId}
              value={formData.text}
              onChange={handleInputChange("text")}
              placeholder="Share your thoughts..."
              className={`min-h-[100px] ${errors.text ? "border-red-500" : ""}`}
            />
            {errors.text && (
              <p className="text-sm text-red-500">{errors.text}</p>
            )}
            <div className="text-right text-sm text-gray-500">
              {formData.text.length}/2000
            </div>
          </div>

          {/* Image Upload Area */}
          <div className="space-y-2">
            <Label>Images (optional)</Label>
            <button
              type="button"
              className={`w-full border-2 border-dashed rounded-lg p-6 text-center transition-colors ${dragActive
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300 hover:border-gray-400"
                }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={openFileDialog}
            >
              <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-600 mb-2">
                Drag and drop images here, or{" "}
                <button
                  type="button"
                  onClick={openFileDialog}
                  className="text-blue-600 hover:underline"
                >
                  browse
                </button>
              </p>
              <p className="text-xs text-gray-500">
                PNG, JPG, GIF up to 10MB each
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handleFileSelect(e.target.files)}
                className="hidden"
              />
            </button>
            {errors.images && (
              <p className="text-sm text-red-500">{errors.images}</p>
            )}
          </div>

          {/* Image Preview */}
          {formData.images.length > 0 && (
            <div className="space-y-2">
              <Label>Selected Images</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {formData.images.map((image, index) => (
                  <div key={`image-${index}-${image}`} className="relative group">
                    <Image
                      src={image}
                      alt={`Preview ${index + 1}`}
                      width={100}
                      height={96}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !formData.text.trim()}
            >
              {isLoading ? "Creating..." : "Create Post"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog >
  );
}
