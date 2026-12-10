import type { Metadata } from "next";
import { ProfilePage } from "@/views/profile";

export const metadata: Metadata = {
  title: "Профиль — Delivery",
};

export default function ProfileRoute() {
  return <ProfilePage />;
}
