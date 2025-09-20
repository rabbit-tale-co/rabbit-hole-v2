"use client";

import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { OutlineCalendar } from "../icons/Icons";

interface DateTooltipProps {
  dateLabel: string;
  fullDateString: string;
}

export const DateTooltip = memo(function DateTooltip({
  dateLabel,
  fullDateString
}: DateTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge className="bg-black/50 text-xs text-white pointer-events-auto">
          <OutlineCalendar />
          {dateLabel}
        </Badge>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        align="center"
      >
        {fullDateString}
      </TooltipContent>
    </Tooltip>
  );
});
