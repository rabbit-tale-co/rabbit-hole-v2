"use client";

import { Button } from "@/components/ui/button";
import { logout } from "@/app/actions/auth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface LogoutButtonProps {
  className?: string;
}

export function LogoutButton({ className }: LogoutButtonProps) {
  const router = useRouter();

  const handleLogout = async () => {
    const logoutPromise = logout();

    toast.promise(logoutPromise, {
      loading: "Signing you out...",
      success: () => {
        router.refresh();
        return "You've been signed out successfully.";
      },
      error: (error) => {
        return error.message || "Failed to sign out. Please try again.";
      },
    });
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleLogout}
      className={className}
    >
      Logout
    </Button>
  );
}
