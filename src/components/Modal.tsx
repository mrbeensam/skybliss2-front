import { useLenis } from 'lenis/react';
import { useEffect, useRef, type ReactNode } from 'react';

/** Native modal dialog: focus trapping, Escape and focus return come from the browser. */
export default function Modal({ label, onClose, children, className = '' }: { label: string; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    lenis?.stop();
    return () => { d.close(); lenis?.start(); };
  }, [lenis]);
  return (
    <dialog ref={ref} aria-label={label} data-lenis-prevent className={className}
      onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}>
      {children}
    </dialog>
  );
}
