import { cn } from "@/lib/utils";

type FormFieldProps = {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children?: React.ReactNode;
  className?: string;
} & (
  | {
      as?: "input" | "textarea";
      type?: string;
      defaultValue?: string | number;
      placeholder?: string;
      rows?: number;
      dir?: "ltr" | "rtl";
    }
  | { as: "custom" }
);

export function FormField(props: FormFieldProps) {
  const { label, name, error, required, hint, className } = props;
  const id = `field-${name}`;

  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={props.as === "custom" ? undefined : id} className="label-field">
        {label}
        {required ? <span className="text-brand"> *</span> : null}
      </label>
      {props.as === "custom" ? (
        props.children
      ) : props.as === "textarea" ? (
        <textarea
          id={id}
          name={name}
          rows={props.rows ?? 4}
          defaultValue={props.defaultValue}
          placeholder={props.placeholder}
          dir={props.dir}
          className="input-field min-h-[100px] resize-y"
          required={required}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={props.type ?? "text"}
          defaultValue={props.defaultValue}
          placeholder={props.placeholder}
          dir={props.dir}
          className="input-field"
          required={required}
        />
      )}
      {hint ? <p className="text-xs text-charcoal-400">{hint}</p> : null}
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}