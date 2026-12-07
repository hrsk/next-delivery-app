import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import styles from "../page.module.scss";

export const metadata: Metadata = {
  title: "Профиль — Delivery",
};

export default function ProfilePage() {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.content}>
        <h1>Профиль</h1>
        <p>Здесь будут доступны ваши личные данные.</p>
      </main>
    </div>
  );
}
