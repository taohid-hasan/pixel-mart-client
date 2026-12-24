"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface HoverLiftProps {
  children: ReactNode;
  className?: string;
  lift?: number;
}

export function HoverLift({ children, className, lift = 3 }: HoverLiftProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={cn("h-full", className)}
      whileHover={shouldReduceMotion ? undefined : { y: -lift }}
      transition={{ type: "spring", stiffness: 360, damping: 28, mass: 0.6 }}
    >
      {children}
    </motion.div>
  );
}
