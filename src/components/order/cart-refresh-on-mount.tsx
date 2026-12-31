"use client";

import { useEffect } from "react";
import { notifyCartUpdated } from "@/lib/orders";

export function CartRefreshOnMount() {
  useEffect(() => {
    notifyCartUpdated();
  }, []);

  return null;
}
