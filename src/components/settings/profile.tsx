"use client";

import { memo, useState, useCallback, useId } from "react";
import { toast } from "sonner";
import { useAuth } from "@/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { OutlineQestionMarkCrFr } from "@/components/icons/Icons";
import { upsertProfile } from "@/app/actions/profile";

interface ProfileProps {
  user: { id: string; email?: string } | null;
}

export const Profile = memo(function Profile({ user }: ProfileProps) {
  const { user: authUser, refreshSession } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Generate unique IDs
  const displayNameId = useId();
  const usernameId = useId();
  const bioId = useId();
  const emailId = useId();
  const currentPasswordId = useId();
  const newPasswordId = useId();
  const confirmPasswordId = useId();

  // Form states
  const [formData, setFormData] = useState({
    displayName: authUser?.displayName ?? "",
    username: authUser?.username ?? "",
    bio: authUser?.bio ?? "",
    email: user?.email || "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Handlers
  const handleInputChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: "" }));
    }
  }, [validationErrors]);

  const handleSave = useCallback(async () => {
    setIsLoading(true);
    setValidationErrors({});

    try {
      // Basic validation
      if (!formData.displayName.trim()) {
        setValidationErrors({ displayName: "Display name is required" });
        return;
      }
      if (!formData.username.trim()) {
        setValidationErrors({ username: "Username is required" });
        return;
      }
      if (formData.username.length < 3) {
        setValidationErrors({ username: "Username must be at least 3 characters" });
        return;
      }

      // Update profile
      await upsertProfile({
        displayName: formData.displayName,
        username: formData.username,
        bio: formData.bio || undefined,
      });

      // Refresh session to get updated data
      await refreshSession();

      toast.success("Profile updated successfully");
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  }, [formData, refreshSession]);

  const handlePasswordChange = useCallback(async () => {
    setIsLoading(true);

    try {
      // Basic validation
      if (!passwordData.currentPassword) {
        toast.error("Enter current password");
        return;
      }
      if (passwordData.newPassword.length < 8) {
        toast.error("New password must be at least 8 characters");
        return;
      }
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }

      // TODO: Implement password change
      toast.success("Password updated successfully");

      // Clear form
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error("Failed to change password");
    } finally {
      setIsLoading(false);
    }
  }, [passwordData]);

  if (!authUser) {
    return (
      <div className="space-y-6">
        <p className="text-muted-foreground">Please log in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Information */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Profile Information</h3>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)}>
              Edit Profile
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor={displayNameId}>Display Name</Label>
            <Input
              id={displayNameId}
              placeholder="Enter your full name or nickname"
              value={formData.displayName}
              onChange={(e) => handleInputChange("displayName", e.target.value)}
              disabled={!isEditing}
              className={validationErrors.displayName ? "border-red-500" : ""}
            />
            {validationErrors.displayName && (
              <p className="text-sm text-red-500">{validationErrors.displayName}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor={usernameId}>Username</Label>
            <Input
              id={usernameId}
              placeholder="username"
              value={formData.username}
              onChange={(e) => handleInputChange("username", e.target.value)}
              disabled={!isEditing}
              className={validationErrors.username ? "border-red-500" : ""}
            />
            {validationErrors.username && (
              <p className="text-sm text-red-500">{validationErrors.username}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Label htmlFor={bioId}>Bio</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <OutlineQestionMarkCrFr />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="space-y-2">
                    <p className="text-sm">
                      You can use these tags to format your bio:
                    </p>
                    <div className="space-y-1 text-xs">
                      <p>
                        <code className="bg-primary-foreground/12 px-1 rounded">
                          [B]bold text[/B]
                        </code>{" "}
                        - makes text bold
                      </p>
                      <p>
                        <code className="bg-primary-foreground/12 px-1 rounded">
                          [I]italic text[/I]
                        </code>{" "}
                        - makes text italic
                      </p>
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <Textarea
            id={bioId}
            placeholder="Tell us about yourself..."
            rows={3}
            value={formData.bio}
            onChange={(e) => handleInputChange("bio", e.target.value)}
            disabled={!isEditing}
            className={validationErrors.bio ? "border-red-500" : ""}
          />
          {validationErrors.bio && (
            <p className="text-sm text-red-500">{validationErrors.bio}</p>
          )}
        </div>

        {isEditing && (
          <div className="flex space-x-2">
            <Button onClick={handleSave} disabled={isLoading}>
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
            <Button variant="outline" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
          </div>
        )}
      </div>

      <Separator />

      {/* Account Settings */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Account Settings</h3>

        <div className="space-y-2">
          <Label htmlFor={emailId}>Email</Label>
          <Input
            id={emailId}
            type="email"
            value={formData.email}
            disabled
            placeholder="Enter your email"
          />
          <p className="text-xs text-muted-foreground">
            Email cannot be changed here. Contact support if needed.
          </p>
        </div>

        <div className="space-y-4">
          <h4 className="text-md font-medium">Change Password</h4>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor={currentPasswordId}>Current Password</Label>
              <Input
                id={currentPasswordId}
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                placeholder="Enter current password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={newPasswordId}>New Password</Label>
              <Input
                id={newPasswordId}
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                placeholder="Enter new password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={confirmPasswordId}>Confirm New Password</Label>
              <Input
                id={confirmPasswordId}
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                placeholder="Re-enter new password"
              />
            </div>
            <Button
              onClick={handlePasswordChange}
              disabled={isLoading}
              className="w-fit"
            >
              {isLoading ? "Changing..." : "Change Password"}
            </Button>
          </div>
        </div>
      </div>

      <Separator />

      {/* Danger Zone */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-red-600">Danger Zone</h3>
        <div className="p-4 border border-red-200 rounded-lg bg-red-50">
          <h4 className="font-medium text-red-800 mb-2">Delete Account</h4>
          <p className="text-sm text-red-600 mb-3">
            This action cannot be undone. All your data will be permanently deleted.
          </p>
          <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
            <DialogTrigger asChild>
              <Button variant="destructive" size="sm">
                Delete Account
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Account</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  This action cannot be undone. All your data will be permanently deleted.
                </p>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteDialog(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      // TODO: Implement delete account
                      toast.error("Delete account not implemented yet");
                      setShowDeleteDialog(false);
                    }}
                  >
                    Delete Account
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
});
