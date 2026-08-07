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
 * Drawer — a modal that slides up from the bottom, built for touch-first
 * confirmation and inline panel flows. Same Dialog contract and internals;
 * only the surface geometry differs.
 */

export { Dialog as Drawer };
export { DialogTrigger as DrawerTrigger };

export function DrawerContent({
  children,
  ...props
}: Omit<DialogContentProps, "variant" | "side">) {
  return (
    <DialogContent variant="drawer" {...props}>
      {children}
    </DialogContent>
  );
}

export type DrawerProps = DialogProps;
export const DrawerHeader = DialogHeader;
export const DrawerTitle = DialogTitle;
export const DrawerDescription = DialogDescription;
export const DrawerBody = DialogBody;
export const DrawerFooter = DialogFooter;
export const DrawerClose = DialogClose;