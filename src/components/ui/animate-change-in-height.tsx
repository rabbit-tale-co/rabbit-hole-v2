"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function AnimateChangeInHeight(props: React.ComponentPropsWithRef<typeof motion.div> & { children: React.ReactNode }) {
  const [height, setHeight] = useState<number | 'auto'>('auto')

  return (
    <motion.div
      style={{ height }}
      animate={{ height }}
      transition={{ duration: 0.3 }}
      {...props}
      className={cn(props.className, 'overflow-hidden')}
    >
      <div ref={(ref) => {
        const resizeObserver = new ResizeObserver(([entry]) => {
          const observedHeight = entry.contentRect.height
          setHeight(observedHeight)
        })

        if (ref) {
          resizeObserver.observe(ref)
        }

        return () => {
          resizeObserver.disconnect()
        }
      }}>
        {props.children}
      </div>
    </motion.div>
  )
}

export { AnimateChangeInHeight };
