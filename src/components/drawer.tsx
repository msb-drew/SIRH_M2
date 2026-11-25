'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Drawer({ title, back, children }: { title: string; back: string; children: ReactNode }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const panel = dialog.current;
    if (panel && !panel.open) panel.showModal();
    return () => panel?.close();
  }, []);

  const goBack = () => router.replace(back, { scroll: false });
  return <dialog ref={dialog} className="side-drawer" aria-labelledby="drawer-title"
    onCancel={event => { event.preventDefault(); goBack(); }}>
    <div className="drawer-top">
      <h2 id="drawer-title">{title}</h2>
      <button type="button" className="icon-button" aria-label="Fermer le panneau" onClick={goBack}><X size={22} /></button>
    </div>
    <div className="drawer-body">{children}</div>
  </dialog>;
}
