"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Every new page opens at the top (unless the link points at a #section). */
export function ScrollTop() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}
