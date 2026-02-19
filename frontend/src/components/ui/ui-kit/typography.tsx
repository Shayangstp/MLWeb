import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

const h1Variants = "text-2.5xl";

const H1 = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  (props, ref) => {
    return (
      <h1 {...props} ref={ref} className={cn(h1Variants, props.className)}>
        {props.children}
      </h1>
    );
  }
);

H1.displayName = "H1";
export { H1, h1Variants };

const h2Variants = "text-2xl leading-7";
const H2 = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  (props, ref) => {
    return (
      <h2 {...props} ref={ref} className={cn(h2Variants, props.className)}>
        {props.children}
      </h2>
    );
  }
);
H2.displayName = "H2";
export { H2, h2Variants };

const h3Variants = "text-xl leading-6.5";
const H3 = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  (props, ref) => {
    return (
      <h3 {...props} ref={ref} className={cn(h3Variants, props.className)}>
        {props.children}
      </h3>
    );
  }
);

H3.displayName = "H3";
export { H3, h3Variants };

const h4Variants = "text-base leading-6";
const H4 = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  (props, ref) => {
    return (
      <h4 {...props} ref={ref} className={cn(h4Variants, props.className)}>
        {props.children}
      </h4>
    );
  }
);

H4.displayName = "H4";
export { H4, h4Variants };

const h5Variants = "text-sm";
const H5 = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  (props, ref) => {
    return (
      <h5 {...props} ref={ref} className={cn(h5Variants, props.className)}>
        {props.children}
      </h5>
    );
  }
);

H5.displayName = "H5";
export { H5, h5Variants };

const pVariants = "text-xs";
const P = forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  (props, ref) => {
    return (
      <p {...props} ref={ref} className={cn(pVariants, props.className)}>
        {props.children}
      </p>
    );
  }
);

P.displayName = "P";
export { P, pVariants };

const InlineCode = forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  (props, ref) => {
    return (
      <code
        {...props}
        ref={ref}
        className={cn(
          "relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold",
          props.className
        )}
      >
        {props.children}
      </code>
    );
  }
);

InlineCode.displayName = "InlineCode";
export { InlineCode };

const Quote = forwardRef<HTMLQuoteElement, React.HTMLAttributes<HTMLQuoteElement>>((props, ref) => {
  return (
    <blockquote
      {...props}
      ref={ref}
      className={cn("mt-6 border-l-2 pl-6 italic text-muted-foreground", props.className)}
    >
      {props.children}
    </blockquote>
  );
});

Quote.displayName = "Quote";
export { Quote };

const labelVariants = "text-xxs";
const Label = forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  (props, ref) => {
    return (
      <label {...props} ref={ref} className={cn(labelVariants, props.className)}>
        {props.children}
      </label>
    );
  }
);

Label.displayName = "Label";
export { Label, labelVariants };

const InputLabel = forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  (props, ref) => {
    return (
      <label {...props} ref={ref} className={cn(h3Variants, props.className)}>
        {props.children}
      </label>
    );
  }
);

InputLabel.displayName = "InputLabel";

export { InputLabel };
