"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { sound } from "@/audio/sound";
import { HardwareButton } from "./Hardware";
import hardware from "./Hardware.module.scss";
import styles from "./HardwareSelect.module.scss";

type Option = { value: string; label: string };

export function HardwareSelect({ label, options, value, onChange, buttonRef }: {
  label: string;
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
  buttonRef?: Ref<HTMLButtonElement>;
}) {
  const id = useId();
  const field = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const search = useRef({ text: "", time: 0 });
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const selected = Math.max(0, options.findIndex(option => option.value === value));
  const open = highlighted !== null;

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !field.current?.contains(event.target)) setHighlighted(null);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  useEffect(() => {
    if (highlighted !== null) list.current?.children[highlighted]?.scrollIntoView({ block: "nearest" });
  }, [highlighted]);

  function choose(index: number) {
    setHighlighted(null);
    const option = options[index];
    if (option.value === value) return;
    onChange(option.value);
    void sound.play("mechanical-click");
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    if (key === "Tab") {
      setHighlighted(null);
      return;
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      const step = key === "ArrowDown" ? 1 : -1;
      setHighlighted(index => index === null ? selected : Math.min(options.length - 1, Math.max(0, index + step)));
    } else if (key === "Home" || key === "End") {
      setHighlighted(key === "Home" ? 0 : options.length - 1);
    } else if (open && (key === "Enter" || key === " ")) {
      if (!event.repeat) choose(highlighted);
    } else if (open && key === "Escape") {
      setHighlighted(null);
    } else if (key.length === 1 && key !== " " && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const now = performance.now();
      const letter = key.toLocaleLowerCase();
      const last = search.current;
      const prefix = now - last.time > 600 || last.text === letter ? letter : last.text + letter;
      search.current = { text: prefix, time: now };
      const start = highlighted ?? selected;
      const next = options.findIndex((_, offset) => {
        const index = (start + offset + 1) % options.length;
        return options[index].label.toLocaleLowerCase().startsWith(prefix);
      });
      if (next !== -1) setHighlighted((start + next + 1) % options.length);
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div className={styles.field} ref={field}>
      <span className={hardware.label} id={`${id}-label`}>{label}</span>
      <HardwareButton
        ref={buttonRef}
        className={styles.trigger}
        data-filtered={value !== ""}
        role="combobox"
        aria-labelledby={`${id}-label`}
        aria-expanded={open}
        aria-controls={open ? `${id}-options` : undefined}
        aria-activedescendant={open ? `${id}-${highlighted}` : undefined}
        onClick={() => setHighlighted(open ? null : selected)}
        onKeyDown={onKeyDown}
        onBlur={() => setHighlighted(null)}
      >
        <span className={styles.value}>{options[selected].label}</span>
        <span className={styles.chevron}><ChevronDown size={16} aria-hidden="true" /></span>
      </HardwareButton>
      {open && (
        <ul className={styles.options} ref={list} id={`${id}-options`} role="listbox" aria-labelledby={`${id}-label`}
          onMouseDown={event => event.preventDefault()}>
          {options.map((option, index) => (
            <li key={option.value} id={`${id}-${index}`} role="option" aria-selected={index === selected}
              data-highlighted={index === highlighted}
              onPointerEnter={event => { if (event.pointerType === "mouse") setHighlighted(index); }}
              onClick={() => choose(index)}>
              <span>{option.label}</span>
              {index === selected && <Check size={15} aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
