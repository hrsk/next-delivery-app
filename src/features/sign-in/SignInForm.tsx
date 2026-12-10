"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/Button";
import styles from "./SignInForm.module.scss";

const phoneSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "Введите номер телефона")
    .refine(
      (value) =>
        /^[+\d\s()-]+$/.test(value) &&
        /^[78]\d{10}$/.test(value.replaceAll(/\D/g, "")),
      "Введите телефон в формате +7 999 123 45 67",
    ),
});
const codeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Введите проверочный код")
    .regex(/^\d+$/, "Код должен содержать только цифры"),
});

export function SignInForm() {
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [deadline, setDeadline] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(60);
  const [message, setMessage] = useState("");
  const {
    register: registerPhone,
    handleSubmit: submitPhone,
    formState: { errors: phoneErrors },
  } = useForm<z.infer<typeof phoneSchema>>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });
  const {
    register: registerCode,
    handleSubmit: submitCode,
    setFocus,
    reset,
    formState: { errors: codeErrors },
  } = useForm<z.infer<typeof codeSchema>>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: "" },
  });

  useEffect(() => {
    if (step === "code") setFocus("code");
  }, [step, setFocus]);

  useEffect(() => {
    if (deadline === null) return;
    const timer = globalThis.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds === 0) globalThis.clearInterval(timer);
    }, 250);
    return () => globalThis.clearInterval(timer);
  }, [deadline]);

  const startCountdown = useCallback(() => {
    reset({ code: "" });
    setMessage("");
    setRemaining(60);
    setDeadline(Date.now() + 60_000);
    setStep("code");
    setFocus("code");
  }, [reset, setFocus]);

  return (
    <div className={styles.flow}>
      <div className={styles.heading}>
        {step === "code" && (
          <button
            className={styles.back}
            type="button"
            aria-label="Изменить номер телефона"
            onClick={() => {
              setDeadline(null);
              setStep("phone");
              setMessage("");
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m15 6-6 6 6 6" />
            </svg>
          </button>
        )}
        <h1>{step === "phone" ? "Авторизация" : "Проверочный код"}</h1>
      </div>
      {step === "phone" ? (
        <form
          className={styles.form}
          key="phone"
          aria-label="Вход по телефону"
          noValidate
          onSubmit={submitPhone(() => startCountdown())}
        >
          <p className={styles.description}>
            Введите номер телефона для входа в свой профиль
          </p>
          <div className={styles.field}>
            <label htmlFor="auth-phone">Телефон</label>
            <input
              id="auth-phone"
              type="tel"
              autoComplete="tel"
              placeholder="+7"
              required
              maxLength={30}
              aria-invalid={Boolean(phoneErrors.phone)}
              aria-describedby={
                phoneErrors.phone ? "auth-phone-error" : undefined
              }
              {...registerPhone("phone")}
            />
            {phoneErrors.phone && (
              <p className={styles.error} id="auth-phone-error" role="alert">
                {phoneErrors.phone.message}
              </p>
            )}
          </div>
          <Button type="submit" fullWidth>
            Войти
          </Button>
        </form>
      ) : (
        <form
          className={styles.form}
          key="code"
          aria-label="Ввод проверочного кода"
          noValidate
          onChange={() => setMessage("")}
          onSubmit={submitCode(() =>
            setMessage("Проверка кода и вход пока недоступны."),
          )}
        >
          <p className={styles.description}>
            Введите проверочный код для указанного вами номера
          </p>
          <div className={styles.field}>
            <label htmlFor="auth-code">Проверочный код</label>
            <input
              id="auth-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              aria-invalid={Boolean(codeErrors.code)}
              aria-describedby={codeErrors.code ? "auth-code-error" : undefined}
              {...registerCode("code")}
            />
            {codeErrors.code && (
              <p className={styles.error} id="auth-code-error" role="alert">
                {codeErrors.code.message}
              </p>
            )}
          </div>
          <Button type="submit" fullWidth>
            Войти
          </Button>
          {remaining > 0 ? (
            <p className={styles.countdown} role="timer" aria-live="off">
              Отправить код повторно через {remaining} сек
            </p>
          ) : (
            <Button
              type="button"
              variant="secondary"
              fullWidth
              onClick={() => startCountdown()}
            >
              Отправить код повторно
            </Button>
          )}
          {message && (
            <p className={styles.notice} role="status">
              {message}
            </p>
          )}
        </form>
      )}
      <p className={styles.notice}>Отправка SMS пока недоступна.</p>
    </div>
  );
}
