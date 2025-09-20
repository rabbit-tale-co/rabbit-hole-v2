"use client";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useCallback } from "react";
import { SolidCheck } from "../icons/Icons";

interface AccountTypeSelectorProps {
  value: "artist" | "client";
  onChange: (value: "artist" | "client") => void;
}

const OPTIONS: Array<{
  key: "client" | "artist";
  title: string;
  desc: string;
}> = [
    {
      key: "client",
      title: "Client Account",
      desc: "Browse, follow, save, request commissions",
    },
    {
      key: "artist",
      title: "Artist Account",
      desc: "Publish work, sell, run communities",
    },
  ];

export function AccountTypeSelector({ value, onChange }: AccountTypeSelectorProps) {
  const onKey = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const order: Array<"client" | "artist"> = ["client", "artist"];
      const idx = order.indexOf(value);
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        onChange(order[(idx + 1) % order.length]);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        onChange(order[(idx - 1 + order.length) % order.length]);
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        // re-affirm selection (noop) – keeps native radio semantics
        onChange(value);
      }
    },
    [onChange, value]
  );

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Account Type</Label>

      {/* radiogroup container */}
      <div
        role="radiogroup"
        aria-label="Account Type"
        tabIndex={0}
        onKeyDown={onKey}
        className="flex flex-col gap-3"
      >
        {OPTIONS.map((opt) => {
          const selected = value === opt.key;
          return (
            <label
              key={opt.key}
              className={cn(
                "group relative w-full rounded-xl border transition-all text-left cursor-pointer",
                "p-2 sm:p-3",
                "focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500",
                selected
                  ? "border-blue-500 bg-blue-50/60 ring-1 ring-blue-200"
                  : "border-gray-200 hover:border-blue-300 hover:bg-blue-50/40"
              )}
            >
              <input
                type="radio"
                name="accountType"
                value={opt.key}
                checked={selected}
                onChange={() => onChange(opt.key)}
                className="sr-only"
              />
              {/* subtle animated border glow when selected */}
              <span
                className={cn(
                  "pointer-events-none absolute inset-0 rounded-xl transition-opacity",
                  selected ? "opacity-100 shadow-[0_0_0_3px_rgba(59,130,246,0.12)]" : "opacity-0"
                )}
                aria-hidden
              />

              <div className="flex items-start gap-3">
                {/* custom radio mark */}
                <span
                  className={cn(
                    "mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all",
                    selected ? "border-blue-600 bg-blue-600" : "border-gray-300 bg-white"
                  )}
                  aria-hidden
                >
                  {selected && <SolidCheck size={14} className="text-white" />}
                </span>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={cn("font-medium", "text-sm sm:text-[0.95rem]")}>
                      {opt.title}
                    </span>
                    {opt.key === "client" && (
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-medium bg-blue-100 text-blue-700">
                        Default
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-gray-600 leading-relaxed">
                    {opt.desc}
                  </p>
                </div>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
