import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header/Header";
import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: "404 — Страница не найдена",
};

export default function NotFound() {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.content}>
        <h1>404 — Страница не найдена</h1>
        <p>Проверьте адрес или вернитесь на главную страницу.</p>
        <Link href="/">На главную</Link>
      </main>
    </div>
  );
}
