import type { ComponentProps } from "react";
import styles from "./Hardware.module.scss";

export function HardwareButton({ active, className = "", ...props }: ComponentProps<"button"> & { active?: boolean }) {
  return <button type="button" className={`${styles.button} ${active ? styles.active : ""} ${className}`} {...props} />;
}

export function Screw() {
  return <span aria-hidden="true" className={styles.screw} />;
}

export function Led() {
  return <span aria-hidden="true" className={styles.led} />;
}
