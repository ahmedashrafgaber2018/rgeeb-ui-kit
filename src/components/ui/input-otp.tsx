import { OTPInput, OTPInputContext } from "input-otp";
import * as React from "react";
import { cn } from "../../lib/cn";

/**
 * 6-digit code input (shadcn `input-otp`). Digits always read left-to-right, even in Arabic,
 * so the container is forced to `dir="ltr"`.
 */
const InputOTP = React.forwardRef<
  React.ElementRef<typeof OTPInput>,
  React.ComponentPropsWithoutRef<typeof OTPInput>
>(({ className, containerClassName, ...props }, ref) => (
  <OTPInput
    ref={ref}
    dir="ltr"
    containerClassName={cn("flex items-center gap-2 has-[:disabled]:opacity-50", containerClassName)}
    className={cn("disabled:cursor-not-allowed", className)}
    {...props}
  />
));
InputOTP.displayName = "InputOTP";

const InputOTPGroup = React.forwardRef<React.ElementRef<"div">, React.ComponentPropsWithoutRef<"div">>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("flex items-center gap-2", className)} {...props} />,
);
InputOTPGroup.displayName = "InputOTPGroup";

const InputOTPSlot = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentPropsWithoutRef<"div"> & { index: number; invalid?: boolean }
>(({ index, invalid, className, ...props }, ref) => {
  const ctx = React.useContext(OTPInputContext);
  const slot = ctx.slots[index];
  return (
    <div
      ref={ref}
      data-active={slot?.isActive || undefined}
      className={cn(
        "border-input bg-background relative flex size-12 items-center justify-center rounded-md border-2 text-xl font-semibold shadow-sm transition-all",
        slot?.isActive && "border-ring ring-ring/30 z-10 ring-4",
        invalid && "border-destructive",
        className,
      )}
      {...props}
    >
      {slot?.char}
      {slot?.hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="animate-caret-blink bg-foreground h-5 w-px duration-1000" />
        </div>
      )}
    </div>
  );
});
InputOTPSlot.displayName = "InputOTPSlot";

const InputOTPSeparator = React.forwardRef<React.ElementRef<"div">, React.ComponentPropsWithoutRef<"div">>(
  (props, ref) => (
    <div ref={ref} role="separator" className="text-muted-foreground" {...props}>
      –
    </div>
  ),
);
InputOTPSeparator.displayName = "InputOTPSeparator";

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
