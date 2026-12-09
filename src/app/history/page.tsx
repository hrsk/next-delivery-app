import type { Metadata } from "next";
import { HistoryPage } from "@/views/history";

export const metadata: Metadata = {
  title: "История отправлений — Delivery",
};

export default function HistoryRoute() {
  return <HistoryPage />;
}
