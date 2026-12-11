import { Dialog } from "radix-ui";
import type { ReactNode } from "react";

/**
 * Side drawer on desktop, bottom sheet on phones (Radix Dialog: focus trap, Esc closes, focus back
 * to the trigger). Shared by the scenarios' Why? explanations.
 */
export default function Drawer({
  trigger,
  title,
  description,
  close,
  testId,
  onOpenChange,
  children,
}: {
  trigger: string;
  title: string;
  description: string;
  close: string;
  /** Prefix for data-testid: `<id>-button`, `<id>-drawer`, `<id>-close`. */
  testId: string;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}) {
  return (
    <Dialog.Root onOpenChange={onOpenChange}>
      <Dialog.Trigger
        className="rounded-full border border-accent px-4 py-1.5 font-semibold text-accent dark:border-indigo-300 dark:text-indigo-300"
        data-testid={`${testId}-button`}
      >
        {trigger}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content
          className="fixed inset-x-0 bottom-0 max-h-[85dvh] space-y-4 overflow-y-auto rounded-t-2xl bg-paper p-5 text-ink shadow-xl sm:inset-x-auto sm:top-0 sm:right-0 sm:bottom-0 sm:max-h-none sm:w-[28rem] sm:rounded-none dark:bg-ink dark:text-paper"
          data-testid={`${testId}-drawer`}
        >
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
            <Dialog.Close className="rounded border border-slate-300 px-2 py-1 text-sm" data-testid={`${testId}-close`}>
              {close}
            </Dialog.Close>
          </div>
          <Dialog.Description className="text-sm">{description}</Dialog.Description>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
