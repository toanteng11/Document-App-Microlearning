import { cloneElement, isValidElement, type ButtonHTMLAttributes, type ReactElement } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  asChild?: false;
};

type ButtonAsChildProps = {
  variant?: "primary" | "secondary" | "ghost";
  asChild: true;
  children: ReactElement<{ className?: string }>;
};

export function Button(props: ButtonProps | ButtonAsChildProps) {
  const variant = props.variant ?? "primary";
  const className = `button button--${variant}`;

  if ("asChild" in props && props.asChild) {
    if (!isValidElement(props.children)) {
      throw new Error("Button asChild expects a valid React element.");
    }

    return cloneElement(props.children, {
      className: [className, props.children.props.className].filter(Boolean).join(" ")
    });
  }

  const { variant: _variant, asChild: _asChild, className: extraClassName, ...buttonProps } = props;

  return (
    <button className={[className, extraClassName].filter(Boolean).join(" ")} {...buttonProps} />
  );
}
