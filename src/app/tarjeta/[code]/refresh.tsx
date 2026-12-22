"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Mantiene los sellos al día mientras la tarjeta está a la vista en el mostrador. */
export default function Refresh() {
  const router = useRouter();
  useEffect(() => {
    const update = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = setInterval(update, 8000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [router]);
  return null;
}
