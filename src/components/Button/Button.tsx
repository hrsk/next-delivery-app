"use client";

import Link from "next/link";
import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";
import styles from "./Button.module.scss";

export type ButtonVariant =
  "primary" | "secondary" | "outline" | "ghost" | "link";
export type ButtonSize = "large" | "regular" | "small";

type SharedProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  className?: string;
  disabled?: boolean;
};

type NativeButtonProps = SharedProps &
  Omit<ComponentProps<"button">, keyof SharedProps> & {
    as?: "button";
    href?: never;
    prefetch?: never;
    replace?: never;
    scroll?: never;
  };

type LinkButtonProps = SharedProps &
  Omit<ComponentProps<"a">, keyof SharedProps | "href"> & {
    as: "link";
    href: ComponentProps<typeof Link>["href"];
    prefetch?: ComponentProps<typeof Link>["prefetch"];
    replace?: boolean;
    scroll?: boolean;
  };

export type ButtonProps = NativeButtonProps | LinkButtonProps;

/** `as` chooses semantics; `variant` independently chooses the visual style. */
export function Button({
  children,
  variant = "primary",
  size = "large",
  leftIcon,
  rightIcon,
  fullWidth = false,
  className,
  disabled = false,
  ...props
}: ButtonProps) {
  const classes = clsx(
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    className,
  );
  const content = (
    <>
      {leftIcon && (
        <span className={styles.icon} aria-hidden="true">
          {leftIcon}
        </span>
      )}
      <span className={styles.label}>{children}</span>
      {rightIcon && (
        <span className={styles.icon} aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </>
  );

  if (props.as === "link") {
    const {
      as: element,
      href,
      prefetch,
      replace,
      scroll,
      ...linkProps
    } = props;

    if (disabled) {
      // No href: context menus and modifier clicks must not navigate either.
      return (
        <a
          {...linkProps}
          className={classes}
          role="link"
          aria-disabled="true"
          tabIndex={-1}
          onClick={undefined}
          onAuxClick={undefined}
          onKeyDown={undefined}
          data-element={element}
        >
          {content}
        </a>
      );
    }

    return (
      <Link
        {...linkProps}
        href={href}
        prefetch={prefetch}
        replace={replace}
        scroll={scroll}
        className={classes}
        data-element={element}
      >
        {content}
      </Link>
    );
  }

  const { as: element = "button", type = "button", ...buttonProps } = props;
  return (
    <button
      {...buttonProps}
      type={type}
      className={classes}
      disabled={disabled}
      data-element={element}
    >
      {content}
    </button>
  );
}
