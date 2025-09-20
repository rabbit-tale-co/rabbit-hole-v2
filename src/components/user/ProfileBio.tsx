"use client";

import { memo, useId } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { OutlineQestionMarkCrFr } from "@/components/icons/Icons";

interface ProfileBioProps {
  bio?: string;
  isEditing?: boolean;
  onBioChange?: (bio: string) => void;
  onEdit?: () => void;
  onSave?: () => void;
  onCancel?: () => void;
  isLoading?: boolean;
  maxLength?: number;
  className?: string;
}

export const ProfileBio = memo(function ProfileBio({
  bio = "",
  isEditing = false,
  onBioChange,
  onEdit,
  onSave,
  onCancel,
  isLoading = false,
  maxLength = 500,
  className = "",
}: ProfileBioProps) {
  const remainingChars = maxLength - (bio?.length || 0);
  const bioId = useId();

  if (isEditing) {
    return (
      <div className={`space-y-2 ${className}`}>
        <div className="flex items-center space-x-2">
          <Label htmlFor="bio">Bio</Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <OutlineQestionMarkCrFr />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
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
                    <p>
                      <code className="bg-primary-foreground/12 px-1 rounded">
                        [U]underlined text[/U]
                      </code>{" "}
                      - underlines text
                    </p>
                    <p>
                      <code className="bg-primary-foreground/12 px-1 rounded">
                        [SPOT]highlighted text[/SPOT]
                      </code>{" "}
                      - highlights text with darker color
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
          value={bio || ""}
          onChange={(e) => onBioChange?.(e.target.value)}
          maxLength={maxLength}
          className="resize-none"
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {remainingChars} characters remaining
          </p>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={onSave}
              disabled={isLoading || (bio?.length || 0) === 0}
            >
              {isLoading ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`text-center ${className}`}>
      {bio ? (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {bio}
          </p>
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              className="text-xs"
            >
              Edit bio
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            No bio yet
          </p>
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              className="text-xs"
            >
              Add bio
            </Button>
          )}
        </div>
      )}
    </div>
  );
});
