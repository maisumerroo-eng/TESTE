import type { SVGProps } from "react";

/** Símbolo do WhatsApp (balão com telefone), no mesmo traço dos ícones Lucide. */
export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M12 2.8a9.2 9.2 0 0 0-7.95 13.83L2.8 21.2l4.68-1.22A9.2 9.2 0 1 0 12 2.8Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.1 7.6c-.2-.45-.42-.46-.62-.47h-.53a1 1 0 0 0-.74.35c-.25.28-.97.95-.97 2.31s.99 2.68 1.13 2.86c.14.19 1.92 3.07 4.75 4.18 2.35.93 2.83.74 3.34.7.51-.05 1.65-.68 1.88-1.33.23-.65.23-1.21.16-1.33-.07-.11-.25-.18-.53-.32l-1.65-.81c-.22-.08-.39-.12-.55.12-.16.25-.63.81-.78.98-.14.16-.28.18-.53.06-.25-.13-1.05-.39-2-1.24-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.1-.5.12-.12.26-.3.39-.45.12-.15.16-.25.24-.42.08-.16.04-.31-.02-.43-.06-.13-.55-1.36-.77-1.85Z"
        fill="currentColor"
      />
    </svg>
  );
}
