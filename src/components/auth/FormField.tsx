"use client";

import { forwardRef, useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ShowPassword } from "./ShowPassword";

interface BaseFieldProps {
  label: string;
  error?: string;
  required?: boolean;
}

interface InputFieldProps extends BaseFieldProps {
  type: "text" | "email" | "password";
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  showPassword?: boolean;
  onTogglePassword?: () => void;
}

interface TextareaFieldProps extends BaseFieldProps {
  type: "textarea";
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  rows?: number;
}

type FormFieldProps = InputFieldProps | TextareaFieldProps;

export const FormField = forwardRef<HTMLInputElement, FormFieldProps>((props, ref) => {
  const id = useId();
  const { label, error, required } = props;

  if (props.type === "textarea") {
    return (
      <div className="space-y-2">
        <Label htmlFor={id}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
        <Textarea
          id={id}
          value={props.value}
          onChange={props.onChange}
          placeholder={props.placeholder}
          rows={props.rows}
          className={error ? "border-red-500" : ""}
        />
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <div className="relative">
        <Input
          ref={ref}
          id={id}
          type={props.type === "password" && props.showPassword ? "text" : props.type}
          value={props.value}
          onChange={props.onChange}
          placeholder={props.placeholder}
          className={error ? "border-red-500" : ""}
        />
        {props.type === "password" && props.onTogglePassword && (
          <ShowPassword
            show={props.showPassword || false}
            onToggle={props.onTogglePassword}
          />
        )}
      </div>
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
});

FormField.displayName = "FormField";
