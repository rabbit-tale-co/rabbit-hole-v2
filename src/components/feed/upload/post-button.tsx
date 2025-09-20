"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CreatePostDialog } from "./create-post";

interface PostButtonProps {
  className?: string;
}

export default function PostButton({ className }: PostButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className={className}
      >
        <Plus />
        New Post
      </Button>

      <CreatePostDialog
        open={isOpen}
        onOpenChange={setIsOpen}
      />
    </>
  );
}
