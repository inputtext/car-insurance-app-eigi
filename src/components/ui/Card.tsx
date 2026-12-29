import { createElement, type HTMLAttributes, type ReactNode } from "react";

type CardElement = "div" | "section" | "article";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: CardElement;
  children: ReactNode;
}

export function Card({ as: Element = "div", className = "", children, ...props }: CardProps) {
  const classes = ["ui-card", className].filter(Boolean).join(" ");

  return createElement(Element, { ...props, className: classes } as never, children);
}
