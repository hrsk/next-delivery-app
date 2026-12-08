"use client";

import Image from "next/image";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/shared/ui/button";
import { ParcelSizeSelect } from "./ParcelSizeSelect";
import {
  cities,
  calculationSchema,
  defaultCalculation,
  getDeliveryStepHref,
  useDeliveryDraft,
} from "@/entities/delivery";
import type { CalculationValues } from "@/entities/delivery";
import styles from "./CalculateDelivery.module.scss";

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
  const router = useRouter();
  const { calculation, startCalculation, hydrated } = useDeliveryDraft();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CalculationValues>({
    resolver: zodResolver(calculationSchema),
    defaultValues: defaultCalculation,
    values: calculation,
  });

  return (
    <form
      className={styles.card}
      aria-labelledby="calculate-title"
      noValidate
      onSubmit={handleSubmit((values) => {
        startCalculation(values);
        router.push(getDeliveryStepHref("type"));
      })}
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
        disabled={!hydrated || isSubmitting}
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
    </form>
  );
}
