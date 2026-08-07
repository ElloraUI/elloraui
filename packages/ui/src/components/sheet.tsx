import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  type DialogContentProps,
  type DialogProps,
} from "./dialog";

/**
 * Sheet — a model that slides in from the edge (left or right) for context
 * panels, filters and secondary content. Shares the Dialog internals.
 */

export { Dialog as Sheet };
export { DialogTrigger as SheetTrigger };

export type SheetContentProps = Omit<DialogContentProps, "variant">;

export function SheetContent({
  side = "right",
  children,
  ...props
}: SheetContentProps) {
  return (
    <DialogContent variant="sheet" side={side} {...props}>
      {children}
    </DialogContent>
  );
}

export type SheetProps = DialogProps;
export const SheetHeader = DialogHeader;
export const SheetTitle = DialogTitle;
export const SheetDescription = DialogDescription;
export const SheetBody = DialogBody;
export const SheetFooter = DialogFooter;
export const SheetClose = DialogClose;