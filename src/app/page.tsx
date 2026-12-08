import { Header } from "@/widgets/header";
import styles from "./page.module.scss";

export default function Home() {
  return (
    <div className={styles.page}>
      <Header />
    </div>
  );
}
