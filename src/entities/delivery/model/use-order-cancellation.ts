"use client";

import { useMutation } from "@tanstack/react-query";
import { cancelOrderRequest } from "../api/order-cancellation";

export function useOrderCancellation() {
  return useMutation({
    mutationFn: cancelOrderRequest,
    networkMode: "always",
    retry: false,
  });
}
