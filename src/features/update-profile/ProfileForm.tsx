"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/Button";
import { profileSchema } from "./model/profile";
import type { ProfileValues } from "./model/profile";
import styles from "./ProfileForm.module.scss";

const columns = [
  [
    {
      name: "lastName",
      label: "Фамилия",
      placeholder: "Иванов",
      autoComplete: "family-name",
      type: "text",
    },
    {
      name: "firstName",
      label: "Имя",
      placeholder: "Иван",
      autoComplete: "given-name",
      type: "text",
    },
    {
      name: "middleName",
      label: "Отчество",
      placeholder: "Иванович",
      autoComplete: "additional-name",
      type: "text",
    },
  ],
  [
    {
      name: "phone",
      label: "Телефон",
      placeholder: "+7 999 123 45 67",
      autoComplete: "tel",
      type: "tel",
    },
    {
      name: "email",
      label: "Email",
      placeholder: "Email",
      autoComplete: "email",
      type: "email",
    },
    {
      name: "city",
      label: "Город",
      placeholder: "Москва",
      autoComplete: "address-level2",
      type: "text",
    },
  ],
] as const;

export function ProfileForm() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      lastName: "",
      firstName: "",
      middleName: "",
      phone: "",
      email: "",
      city: "",
    },
  });

  return (
    <form
      className={styles.form}
      aria-label="Данные профиля"
      noValidate
      onChange={() => setSubmitted(false)}
      onSubmit={handleSubmit(
        () => setSubmitted(true),
        () => setSubmitted(false),
      )}
    >
      <div className={styles.fields}>
        {columns.map((fields, index) => (
          <div className={styles.column} key={index}>
            {fields.map(({ name, label, placeholder, autoComplete, type }) => (
              <div className={styles.field} key={name}>
                <label htmlFor={`profile-${name}`}>{label}</label>
                <input
                  id={`profile-${name}`}
                  type={type}
                  placeholder={placeholder}
                  autoComplete={autoComplete}
                  maxLength={
                    name === "email" ? 254 : name === "phone" ? 30 : 100
                  }
                  required={name !== "email"}
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={
                    errors[name] ? `profile-${name}-error` : undefined
                  }
                  {...register(name)}
                />
                {errors[name] && (
                  <p
                    className={styles.error}
                    id={`profile-${name}-error`}
                    role="alert"
                  >
                    {errors[name].message}
                  </p>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <Button type="submit" className={styles.submit}>
        Обновить данные
      </Button>
      {submitted && (
        <p className={styles.message} role="status">
          Данные проверены. Сохранение профиля пока недоступно.
        </p>
      )}
    </form>
  );
}
