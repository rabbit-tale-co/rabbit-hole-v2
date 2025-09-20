"use client";

import { memo } from "react";
import { UserChipHoverCard } from "../user/user/ProfileCard";
import { Views } from "./PostViews";
import { DateTooltip } from "./DateTooltip";

interface HeaderProps {
  user: {
    user_id: string;
    username: string;
    displayName: string;
    avatarUrl?: string | null;
    accentColor?: string | null;
    isPremium: boolean;
  };
  dateLabel: string;
  fullDateString: string;
  stats?: {
    views_total: number;
    unique_viewers: number;
    last_view_at: string | null;
  };
  animateGate?: boolean;
}

export const Header = memo(function Header({
  user,
  dateLabel,
  fullDateString,
  stats,
  animateGate = false
}: HeaderProps) {
  return (
    <div className="absolute top-2 left-2 sm:top-3 sm:left-3 right-2 sm:right-3 z-30 text-white pointer-events-auto">
      <div className="flex items-start justify-between gap-2 min-w-0 w-full overflow-hidden">
        {/* User Card - with flexible width and truncation */}
        <div className="flex-shrink min-w-0 max-w-[calc(100%-120px)]">
          <div className="truncate">
            <UserChipHoverCard
              user={user}
              size="sm"
              insideLink
            />
          </div>
        </div>

        {/* Date and Views - right aligned, fixed width */}
        <div className="flex flex-col items-end gap-1 flex-shrink-0 w-auto">
          {/* Date */}
          <DateTooltip
            dateLabel={dateLabel}
            fullDateString={fullDateString}
          />

          {/* Views */}
          {stats && (
            <Views
              stats={stats}
              animateGate={animateGate}
            />
          )}
        </div>
      </div>
    </div>
  );
});
