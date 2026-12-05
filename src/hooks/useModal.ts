import { useEffect, useRef } from "react";

export function useModal(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return {
    dialogProps: {
      ref,
      onClose,
      onClick: (e: React.MouseEvent) => e.target === ref.current && ref.current?.close(),
    },
    close: () => ref.current?.close(),
  };
}
