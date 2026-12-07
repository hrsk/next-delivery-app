import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import styles from "../page.module.scss";

export const metadata: Metadata = {
  title: "История отправлений — Delivery",
};

export default function HistoryPage() {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.content}>
        <h1>История отправлений</h1>
        <p>Здесь будет отображаться история ваших отправлений.</p>
      </main>
    </div>
  );
}
