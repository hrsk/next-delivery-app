import Image from "next/image";
import Link from "next/link";
import { SignInForm } from "@/features/sign-in";
import styles from "./AuthPage.module.scss";

export function AuthPage() {
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <Link className={styles.logo} href="/" aria-label="Delivery — главная">
          <Image
            src="/images/delivery-logo.png"
            alt=""
            width={24}
            height={24}
          />
          <span>Delivery</span>
        </Link>
        <SignInForm />
      </div>
    </main>
  );
}
