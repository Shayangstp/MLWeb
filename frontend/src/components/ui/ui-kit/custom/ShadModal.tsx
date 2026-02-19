import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button, ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DialogAction = {
  key?: string;
  label: React.ReactNode;

  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  disabled?: boolean;
  loading?: boolean;

  className?: string;

  onClick?: () => void;
  closeOnClick?: boolean;
};

export type AppDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  title?: React.ReactNode;
  description?: React.ReactNode;

  children?: React.ReactNode;

  actions?: DialogAction[];

  contentClassName?: string;
  footerClassName?: string;
  headerClassName?: string;

  actionsStacked?: boolean;
};

export const ShadModal: React.FC<AppDialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  actions = [],
  contentClassName,
  footerClassName,
  headerClassName,
  actionsStacked = false,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("bg-additional-1 max-w-md w-[400px]", contentClassName)}>
        {(title || description) && (
          <DialogHeader className={cn("space-y-2", headerClassName)}>
            {title ? <DialogTitle className="font-medium text-lg">{title}</DialogTitle> : null}
            {description ? (
              <DialogDescription className="text-additional-600 text-sm">
                {description}
              </DialogDescription>
            ) : null}
          </DialogHeader>
        )}

        {children}

        {actions.length > 0 && (
          <DialogFooter className={cn("mt-4", footerClassName)}>
            <div
              className={cn(
                "w-full flex gap-2",
                actionsStacked ? "flex-col" : "flex-row justify-end",
              )}
            >
              {actions.map((a, idx) => (
                <Button
                  key={a.key ?? idx}
                  type="button"
                  variant={a.variant ?? "default"}
                  size={a.size}
                  disabled={a.disabled || a.loading}
                  className={cn(actionsStacked ? "w-full" : "", a.className)}
                  onClick={() => {
                    a.onClick?.();
                    if (a.closeOnClick ?? true) onOpenChange(false);
                  }}
                >
                  {a.loading ? "..." : a.label}
                </Button>
              ))}
            </div>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

type Preset = "delete" | "discard" | "confirm" | "save";

const presetActions = (
  preset: Preset,
  opts?: { onPrimary?: () => void; onCancel?: () => void },
): DialogAction[] => {
  switch (preset) {
    case "delete":
      return [
        {
          key: "primary",
          label: "Yes, Delete",
          variant: "default",
          className:
            "bg-error-500 text-additional-1 dark:text-additional-700 hover:bg-error-400 active:bg-error-400",
          onClick: opts?.onPrimary,
        },
        {
          key: "cancel",
          label: "Cancel",
          variant: "outline",
          className: "border-additional-200 text-additional-600 active:bg-additional-200",
          onClick: opts?.onCancel,
        },
      ];

    case "discard":
      return [
        {
          key: "primary",
          label: "Discard changes",
          variant: "default",
          className:
            "bg-warning-500 text-additional-1 dark:text-additional-700 hover:bg-warning-400 active:bg-warning-400",
          onClick: opts?.onPrimary,
        },
        {
          key: "cancel",
          label: "Keep editing",
          variant: "outline",
          className: "border-additional-200 text-additional-600 active:bg-additional-200",
          onClick: opts?.onCancel,
        },
      ];

    case "save":
      return [
        {
          key: "primary",
          label: "Save",
          variant: "default",
          className: "bg-primary-500 text-additional-1 hover:bg-primary-400 active:bg-primary-400",
          onClick: opts?.onPrimary,
        },
        {
          key: "cancel",
          label: "Cancel",
          variant: "outline",
          className: "border-additional-200 text-additional-600 active:bg-additional-200",
          onClick: opts?.onCancel,
        },
      ];

    case "confirm":
    default:
      return [
        {
          key: "primary",
          label: "Confirm",
          variant: "default",
          onClick: opts?.onPrimary,
        },
        {
          key: "cancel",
          label: "Cancel",
          variant: "outline",
          onClick: opts?.onCancel,
        },
      ];
  }
};

export const ShadModalRenderer: React.FC<
  Omit<AppDialogProps, "actions"> & {
    preset: Preset;
    onPrimary?: () => void;
    onCancel?: () => void;
  }
> = ({ preset, onPrimary, onCancel, ...rest }) => {
  return (
    <ShadModal {...rest} actions={presetActions(preset, { onPrimary, onCancel })} actionsStacked />
  );
};
