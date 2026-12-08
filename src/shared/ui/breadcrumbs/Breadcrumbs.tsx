import Image from "next/image";
import Link from "next/link";
import styles from "./Breadcrumbs.module.scss";

type BreadcrumbItem = { label: string; href?: string; current?: boolean };

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Хлебные крошки" className={styles.breadcrumbs}>
      <ol>
        <li>
          <Link href="/" aria-label="Главная">
            <Image
              src="/icons/delivery/house.svg"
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
              src="/icons/delivery/chevron-right.svg"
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
