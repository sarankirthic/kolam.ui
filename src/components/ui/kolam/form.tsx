"use client";
import { type ComponentProps, createContext, type FormEvent, type ReactNode, useContext, useId, useState } from "react";
import { TbAlertCircle } from "react-icons/tb";
import { cn } from "@/lib/utils";

type FieldState = { id: string; describedBy?: string; invalid: boolean; required?: boolean };
const FormErrors = createContext<Record<string, string>>({});

/**
 * Validates on submit, then clears each error as its field changes.
 * `validate` returns a message per field name; an empty object means valid.
 */
export function Form({
  validate,
  onSubmit,
  children,
  className,
  ...props
}: Omit<ComponentProps<"form">, "onSubmit"> & {
  validate?: (values: Record<string, FormDataEntryValue>) => Record<string, string>;
  onSubmit?: (values: Record<string, FormDataEntryValue>) => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const found = validate?.(values) ?? {};
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus?.();
    else onSubmit?.(values);
  };
  return (
    <FormErrors.Provider value={errors}>
      <form
        noValidate
        onSubmit={submit}
        className={cn("grid gap-5", className)}
        onChange={(e) => {
          const name = (e.target as unknown as HTMLInputElement).name;
          if (errors[name]) setErrors(({ [name]: _, ...rest }) => rest);
        }}
        {...props}
      >
        {children}
      </form>
    </FormErrors.Provider>
  );
}

export function Field({
  name,
  label,
  hint,
  error,
  required,
  className,
  children,
}: {
  name: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
  children: (props: {
    id: string;
    name: string;
    required?: boolean;
    "aria-invalid"?: true;
    "aria-describedby"?: string;
  }) => ReactNode;
}) {
  const id = useId();
  const errors = useContext(FormErrors);
  const message = error ?? errors[name];
  const state: FieldState = {
    id,
    invalid: !!message,
    required,
    describedBy: message ? `${id}-error` : hint ? `${id}-hint` : undefined,
  };
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {!required && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {children({
        id,
        name,
        required,
        "aria-invalid": state.invalid || undefined,
        "aria-describedby": state.describedBy,
      })}
      {message ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex animate-rise items-center gap-1.5 text-[13px] text-destructive"
        >
          <TbAlertCircle aria-hidden className="animate-pop" />
          {message}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-[13px] text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
