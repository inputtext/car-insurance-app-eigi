import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {}

export function TextInput({ className = "", ...props }: TextInputProps) {
  return <input className={["ui-input", className].filter(Boolean).join(" ")} {...props} />;
}

export interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {}

export function SelectInput({ className = "", children, ...props }: SelectInputProps) {
  return (
    <select className={["ui-select", className].filter(Boolean).join(" ")} {...props}>
      {children}
    </select>
  );
}
