"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { pickLocale } from "@/lib/locale";
import {
  isValidEmail,
  isValidFullName,
  isValidPhone,
  normalizeEmail,
  normalizeFullName,
} from "@/lib/contact-validation";
import type { Service } from "@/types/database";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type ContactFormProps = {
  services: Service[];
  locale: AppLocale;
  /** Prefill only when arriving from a service “Request this service” link. */
  initialServiceSlug?: string;
};

export function ContactForm({
  services,
  locale,
  initialServiceSlug,
}: ContactFormProps) {
  const t = useTranslations("contact.form");
  const tVal = useTranslations("contact.validation");
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const submittingLock = useRef(false);

  const prefilledService =
    initialServiceSlug &&
    services.some((service) => service.slug === initialServiceSlug)
      ? initialServiceSlug
      : "";

  const schema = z.object({
    fullName: z
      .string()
      .transform(normalizeFullName)
      .pipe(
        z
          .string()
          .min(1, tVal("fullNameRequired"))
          .refine(isValidFullName, tVal("fullNameInvalid"))
      ),
    email: z
      .string()
      .min(1, tVal("emailRequired"))
      .refine((value) => isValidEmail(value), tVal("emailInvalid"))
      .transform(normalizeEmail),
    phone: z
      .string()
      .optional()
      .refine((value) => isValidPhone(value), tVal("phoneInvalid")),
    serviceRequired: z.string().min(1, tVal("serviceRequired")),
    projectDetails: z
      .string()
      .trim()
      .min(1, tVal("projectDetailsRequired"))
      .min(20, tVal("projectDetailsMin")),
  });

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      serviceRequired: prefilledService,
      projectDetails: "",
    },
  });

  async function onSubmit(values: FormValues) {
    if (submittingLock.current) return;
    submittingLock.current = true;
    setServerError(null);
    setSuccess(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !data.success) {
        setServerError(data.error ?? t("errorBody"));
        return;
      }

      setSuccess(true);
      reset({
        fullName: "",
        email: "",
        phone: "",
        serviceRequired: prefilledService,
        projectDetails: "",
      });
    } catch {
      setServerError(t("errorBody"));
    } finally {
      submittingLock.current = false;
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
      noValidate
      aria-busy={isSubmitting}
    >
      {success ? (
        <div
          className="border border-brand/30 bg-brand/5 px-4 py-3 text-sm text-charcoal"
          role="status"
        >
          <p className="font-semibold">{t("successTitle")}</p>
          <p className="mt-1 text-charcoal-400">{t("successBody")}</p>
        </div>
      ) : null}

      {serverError ? (
        <div
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <p className="font-semibold">{t("errorTitle")}</p>
          <p className="mt-1">{serverError}</p>
        </div>
      ) : null}

      <FormField>
        <label htmlFor="fullName" className="label-field">
          {t("fullName")}
        </label>
        <input
          id="fullName"
          autoComplete="name"
          className={cn("input-field", errors.fullName && "border-red-300")}
          placeholder={t("fullNamePlaceholder")}
          {...register("fullName")}
        />
        {errors.fullName ? (
          <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
        ) : null}
      </FormField>

      <FormField className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="label-field">
            {t("email")}
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            className={cn(
              "input-field",
              errors.email && "border-red-300"
            )}
            placeholder={t("emailPlaceholder")}
            {...register("email")}
          />
          {errors.email ? (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          ) : null}
        </div>
        <div>
          <label htmlFor="phone" className="label-field">
            {t("phone")}
          </label>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            className={cn(
              "input-field text-start",
              errors.phone && "border-red-300"
            )}
            placeholder={t("phonePlaceholder")}
            {...register("phone")}
          />
          {errors.phone ? (
            <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
          ) : null}
        </div>
      </FormField>

      <FormField>
        <label htmlFor="serviceRequired" className="label-field">
          {t("service")}
        </label>
        <select
          id="serviceRequired"
          className={cn(
            "input-field appearance-none",
            errors.serviceRequired && "border-red-300"
          )}
          {...register("serviceRequired")}
        >
          <option value="" disabled>
            {t("servicePlaceholder")}
          </option>
          {services.map((service) => (
            <option key={service.id} value={service.slug}>
              {pickLocale(service, "title", locale)}
            </option>
          ))}
        </select>
        {errors.serviceRequired ? (
          <p className="mt-1 text-xs text-red-600">
            {errors.serviceRequired.message}
          </p>
        ) : null}
      </FormField>

      <FormField>
        <label htmlFor="projectDetails" className="label-field">
          {t("projectDetails")}
        </label>
        <textarea
          id="projectDetails"
          rows={5}
          className={cn(
            "input-field min-h-[140px] resize-y",
            errors.projectDetails && "border-red-300"
          )}
          placeholder={t("projectDetailsPlaceholder")}
          {...register("projectDetails")}
        />
        {errors.projectDetails ? (
          <p className="mt-1 text-xs text-red-600">
            {errors.projectDetails.message}
          </p>
        ) : null}
      </FormField>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full sm:w-auto disabled:pointer-events-none disabled:opacity-60"
      >
        {isSubmitting ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}

function FormField({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}
