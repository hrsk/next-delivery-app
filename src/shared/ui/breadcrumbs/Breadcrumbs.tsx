import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import styles from "./Breadcrumbs.module.scss";

type BreadcrumbItem = { label: string; href?: string; current?: boolean };

export function Breadcrumbs({
  items,
  compact = false,
}: {
  items: BreadcrumbItem[];
  compact?: boolean;
}) {
  const iconPath = compact ? "/icons/delivery/recipient" : "/icons/delivery";
  return (
    <nav
      aria-label="Хлебные крошки"
      className={clsx(styles.breadcrumbs, compact && styles.compact)}
    >
      <ol>
        <li>
          <Link href="/" aria-label="Главная">
            <Image
              src={`${iconPath}/house.svg`}
              alt=""
              width={16}
              height={16}
            />
          </Link>
        </li>
        {items.map(({ label, href, current }) => (
          <li key={label}>
            <Image
              className={styles.separator}
              src={`${iconPath}/chevron-right.svg`}
              alt=""
              width={16}
              height={16}
            />
            {href && !current ? (
              <Link href={href}>{label}</Link>
            ) : (
              <span aria-current={current ? "step" : undefined}>{label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
