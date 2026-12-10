import { Header } from "@/widgets/header";
import { ProfileForm } from "@/features/update-profile";
import styles from "./ProfilePage.module.scss";

export function ProfilePage() {
  return (
    <div className={styles.page}>
      <Header isAuthenticated />
      <main className={styles.content}>
        <h1>Профиль</h1>
        <ProfileForm />
      </main>
    </div>
  );
}
