"use client";

import Image from "next/image";
import clsx from "clsx";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/shared/ui/button";
import { ParcelSizeSelect } from "./ParcelSizeSelect";
import { defaultParcel, parcelSchema } from "./parcel";
import styles from "./CalculateDelivery.module.scss";

const cities = ["Москва", "Санкт-Петербург", "Новосибирск", "Томск"] as const;
const schema = z.object({
  origin: z.enum(cities, { error: "Выберите город отправки" }),
  destination: z.enum(cities, { error: "Выберите город назначения" }),
  parcel: parcelSchema,
});
type DeliveryValues = z.infer<typeof schema>;
const cityFields = [
  {
    name: "origin",
    label: "Город отправки",
    shortcuts: ["Санкт-Петербург", "Новосибирск", "Томск"],
  },
  {
    name: "destination",
    label: "Город назначения",
    shortcuts: ["Новосибирск", "Томск", "Москва"],
  },
] as const;

export function CalculateDelivery() {
  const [message, setMessage] = useState("");
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<DeliveryValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      origin: "Москва",
      destination: "Санкт-Петербург",
      parcel: defaultParcel,
    },
  });

  return (
    <form
      className={styles.card}
      aria-labelledby="calculate-title"
      noValidate
      onChange={() => setMessage("")}
      onSubmit={handleSubmit(
        () => setMessage("Расчёт доставки пока недоступен."),
        () => setMessage(""),
      )}
    >
      <h1 id="calculate-title">Рассчитать доставку</h1>
      <div className={styles.fields}>
        {cityFields.map(({ name, label, shortcuts }) => (
          <div className={styles.field} key={name}>
            <label htmlFor={`delivery-${name}`}>{label}</label>
            <div className={styles.selectWrapper}>
              <Image
                className={styles.marker}
                src={`/icons/main-page/${name}.svg`}
                alt=""
                width={16}
                height={16}
              />
              <select
                id={`delivery-${name}`}
                {...register(name)}
                className={clsx(styles.select, styles.citySelect)}
                aria-invalid={Boolean(errors[name])}
                aria-describedby={errors[name] ? `${name}-error` : undefined}
              >
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <div
              className={styles.shortcuts}
              aria-label={`Быстрый выбор: ${label.toLowerCase()}`}
            >
              {shortcuts.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    setValue(name, city, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    setMessage("");
                  }}
                >
                  {city}
                </button>
              ))}
            </div>
            {errors[name] && (
              <p className={styles.error} id={`${name}-error`} role="alert">
                {errors[name].message}
              </p>
            )}
          </div>
        ))}
        <Controller
          name="parcel"
          control={control}
          render={({ field, fieldState }) => (
            <ParcelSizeSelect
              value={field.value}
              onChange={(value) => {
                field.onChange(value);
                setMessage("");
              }}
              onBlur={field.onBlur}
              inputRef={field.ref}
              error={fieldState.error?.message}
            />
          )}
        />
      </div>
      <Button
        type="submit"
        fullWidth
        rightIcon={
          <Image
            src="/icons/main-page/arrow-right.svg"
            alt=""
            width={16}
            height={16}
          />
        }
      >
        Рассчитать
      </Button>
      <p className={styles.status} role="status">
        {message}
      </p>
    </form>
  );
}
