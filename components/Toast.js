"use client";

import React from "react";
import { useShop } from "./ShopProvider";
import { CheckIcon } from "./Icons";

export default function Toast() {
  const { toast } = useShop();
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <CheckIcon size={18} />
      {toast.message}
    </div>
  );
}
