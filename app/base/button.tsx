"use client";

interface ButtonProps {
  action: (formData: FormData) => Promise<never>;
  label: string;
}

export const Button = ({ action, label }: ButtonProps) => {
  return (
    <button
      type="submit"
      className="button-primary w-full justify-center"
      formAction={action}
    >
      {label}
    </button>
  );
};
