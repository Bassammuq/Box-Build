"use client";

import { forwardRef } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline";

type ButtonBaseProps = {
  variant?: ButtonVariant;
  className?: string;
  children: React.ReactNode;
};

type ButtonAsLink = ButtonBaseProps & {
  asChild: true;
  href: string;
};

type ButtonAsButton = ButtonBaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    asChild?: false;
  };

export type ButtonProps = ButtonAsLink | ButtonAsButton;

const variantClass: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  outline: "btn-outline",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(props, ref) {
    const { variant = "primary", className, children } = props;

    if ("asChild" in props && props.asChild) {
      return (
        <Link href={props.href} className={cn(variantClass[variant], className)}>
          {children}
        </Link>
      );
    }

    const rest = { ...(props as ButtonAsButton) };
    delete (rest as { asChild?: boolean }).asChild;

    return (
      <button
        ref={ref}
        type={rest.type ?? "button"}
        className={cn(variantClass[variant], className)}
        {...rest}
      >
        {children}
      </button>
    );
  }
);