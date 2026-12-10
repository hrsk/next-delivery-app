import type { Metadata } from "next";
import { AuthPage } from "@/views/auth";

export const metadata: Metadata = { title: "Авторизация — Delivery" };

export default function AuthRoute() {
  return <AuthPage />;
}
