import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/Button";
import styles from "./Header.module.scss";

type HeaderProps = {
  isAuthenticated?: boolean;
};

export function Header({ isAuthenticated = false }: HeaderProps) {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo} aria-label="Delivery — главная">
        <Image src="/images/delivery-logo.png" alt="" width={24} height={24} />
        <span>Delivery</span>
      </Link>

      <div className={styles.actions}>
        {isAuthenticated && (
          <div className={styles.navigation}>
            <Button
              variant="secondary"
              size="small"
              as="link"
              href="/history"
              className={styles.iconButton}
              aria-label="История отправлений"
            >
              <Image
                src="/icons/header/history.svg"
                alt=""
                width={20}
                height={20}
              />
            </Button>
            <Button
              variant="secondary"
              size="small"
              as="link"
              href="/profile"
              className={styles.iconButton}
              aria-label="Профиль"
            >
              <Image
                src="/icons/header/user.svg"
                alt=""
                width={20}
                height={20}
              />
            </Button>
          </div>
        )}
        {isAuthenticated ? (
          <Button
            size="regular"
            className={styles.logout}
            aria-label="Выйти"
            rightIcon={
              <Image
                src="/icons/header/log-out.svg"
                alt=""
                width={16}
                height={16}
              />
            }
          >
            <span>Выйти</span>
          </Button>
        ) : (
          <Button as="link" href="/auth" size="regular">
            Войти
          </Button>
        )}
      </div>
    </header>
  );
}
