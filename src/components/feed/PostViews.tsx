"use client";

import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import { OutlineEye, OutlineUser } from "@/components/icons/Icons";
import NumberFlow, { continuous, type Format } from "@number-flow/react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Stable format object to prevent re-renders
const format: Format = {
  notation: 'compact',
  compactDisplay: 'short',
  roundingMode: 'trunc'
};

interface PostStatsProps {
  stats?: {
    views_total: number;
    unique_viewers: number;
    last_view_at: string | null;
  };
  className?: string;
  animateGate?: boolean;
}

export const Views = memo(function Views({
  stats,
  className = "",
  animateGate: _animateGate = false
}: PostStatsProps) {

  // If no stats provided, show 0 values
  if (!stats) {
    return (
      <Badge className="bg-black/50">
        <div className={`flex items-center gap-1.5 text-xs text-white/90 ${className}`}>
          <div className="flex items-center gap-1">
            <OutlineEye />
            <span>0</span>
          </div>
          <div className="flex items-center gap-1">
            <OutlineUser />
            <span>0</span>
          </div>
        </div>
      </Badge>
    );
  }

  return (
    <Badge className="bg-black/50">
      <div className={`flex items-center gap-1.5 text-xs text-white/90 ${className}`}>
        {/* Total Views */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-1 cursor-pointer">
              <OutlineEye size={12} />
              <NumberFlow
                willChange
                plugins={[continuous]}
                value={stats.views_total || 0}
                locales="en-US"
                format={format}
              />
            </div>
          </TooltipTrigger>
          <TooltipContent side="bottom" align="center">
            Total views: {stats.views_total?.toLocaleString() || '0'}
          </TooltipContent>
        </Tooltip>

        {/* Unique Viewers */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-1 cursor-pointer">
              <OutlineUser size={12} />
              <NumberFlow
                willChange
                plugins={[continuous]}
                value={stats.unique_viewers || 0}
                locales="en-US"
                format={format}
              />
            </div>
          </TooltipTrigger>
          <TooltipContent side="bottom" align="center">
            Unique viewers: {stats.unique_viewers?.toLocaleString() || '0'}
          </TooltipContent>
        </Tooltip>
      </div>
    </Badge>
  );
});
