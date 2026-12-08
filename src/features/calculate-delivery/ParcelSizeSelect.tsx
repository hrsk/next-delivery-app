"use client";

import Image from "next/image";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { dimensionFields, parcelPresets } from "@/entities/delivery";
import type { ParcelSelection } from "@/entities/delivery";
import styles from "./ParcelSizeSelect.module.scss";

type ParcelSizeSelectProps = {
  value: ParcelSelection;
  onChange: (value: ParcelSelection) => void;
  onBlur: () => void;
  inputRef: (node: HTMLButtonElement | null) => void;
  error?: string;
};

export function ParcelSizeSelect({
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: ParcelSizeSelectProps) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const approximateTab = useRef<HTMLButtonElement>(null);
  const exactTab = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !wrapper.current?.contains(event.target)
      ) {
        setOpen(false);
        onBlur();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open, onBlur]);

  const summary =
    value.mode === "approximate"
      ? value.preset
      : dimensionFields.every(({ name }) => value[name].trim())
        ? `${value.length} × ${value.width} × ${value.height} см, ${value.weight} кг`
        : "Точные размеры";

  return (
    <div
      ref={wrapper}
      className={styles.field}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          onBlur();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <label id="parcel-size-label" htmlFor="delivery-size">
        Размер посылки
      </label>
      <button
        id="delivery-size"
        type="button"
        className={styles.trigger}
        ref={(node) => {
          trigger.current = node;
          inputRef(node);
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? "parcel-size-panel" : undefined}
        data-invalid={Boolean(error)}
        aria-describedby={error ? "parcel-size-error" : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
            requestAnimationFrame(() =>
              (value.mode === "approximate"
                ? approximateTab
                : exactTab
              ).current?.focus(),
            );
          }
        }}
      >
        {summary}
      </button>
      {open && (
        <div
          className={styles.panel}
          id="parcel-size-panel"
          role="dialog"
          aria-labelledby="parcel-size-label"
        >
          <div
            className={styles.scrollContent}
            data-testid="parcel-size-scroll"
          >
            <div
              className={styles.tabs}
              role="tablist"
              aria-label="Способ указания размера"
            >
              {(["approximate", "exact"] as const).map((mode) => (
                <button
                  type="button"
                  key={mode}
                  role="tab"
                  id={`parcel-tab-${mode}`}
                  ref={mode === "approximate" ? approximateTab : exactTab}
                  aria-selected={value.mode === mode}
                  aria-controls={`parcel-panel-${mode}`}
                  tabIndex={value.mode === mode ? 0 : -1}
                  className={clsx(
                    styles.tab,
                    value.mode === mode && styles.activeTab,
                  )}
                  onClick={() => onChange({ ...value, mode })}
                  onKeyDown={(event) => {
                    if (
                      ["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                        event.key,
                      )
                    ) {
                      event.preventDefault();
                      const next =
                        event.key === "Home"
                          ? "approximate"
                          : event.key === "End"
                            ? "exact"
                            : mode === "exact"
                              ? "approximate"
                              : "exact";
                      onChange({ ...value, mode: next });
                      (next === "approximate"
                        ? approximateTab
                        : exactTab
                      ).current?.focus();
                    }
                  }}
                >
                  {mode === "approximate" ? "Примерные" : "Точные"}
                </button>
              ))}
            </div>
            <div
              role="tabpanel"
              id={`parcel-panel-${value.mode}`}
              aria-labelledby={`parcel-tab-${value.mode}`}
            >
              {value.mode === "approximate" ? (
                <div
                  className={styles.presets}
                  role="radiogroup"
                  aria-label="Примерный размер посылки"
                >
                  {parcelPresets.map((preset) => (
                    <label className={styles.preset} key={preset.name}>
                      <Image
                        src={`/images/parcels/${preset.image}.png`}
                        alt=""
                        width={48}
                        height={48}
                      />
                      <span className={styles.presetText}>
                        <span>{preset.name}</span>
                        <small>{preset.dimensions}</small>
                      </span>
                      <input
                        type="radio"
                        name="parcel-preset"
                        value={preset.name}
                        checked={value.preset === preset.name}
                        onChange={() => {
                          onChange({ ...value, preset: preset.name });
                        }}
                        onClick={() => {
                          setOpen(false);
                          trigger.current?.focus();
                        }}
                      />
                    </label>
                  ))}
                </div>
              ) : (
                <div className={styles.dimensions}>
                  {dimensionFields.map(({ name, label, unit }) => (
                    <div className={styles.dimension} key={name}>
                      <label htmlFor={`parcel-${name}`}>{label}</label>
                      <input
                        id={`parcel-${name}`}
                        inputMode="decimal"
                        type="text"
                        placeholder={unit}
                        value={value[name]}
                        aria-invalid={Boolean(error)}
                        aria-describedby={
                          error ? "parcel-size-error" : undefined
                        }
                        onChange={(event) =>
                          onChange({ ...value, [name]: event.target.value })
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            setOpen(false);
                            trigger.current?.focus();
                            onBlur();
                          }
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {error && (
        <p className={styles.error} id="parcel-size-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
