import { Instagram, MessageCircle } from "lucide-react";
import { INSTAGRAM_URL, WHATSAPP_URL } from "@/lib/social";

export function FloatingContact() {
  return (
    <div className="fixed bottom-24 right-4 z-40 flex flex-col gap-3 md:bottom-6 md:right-6">
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Instagram da Skull"
        className="grid h-12 w-12 place-items-center rounded-full border border-primary/40 bg-card text-primary shadow-gold transition hover:scale-110 hover:bg-primary hover:text-primary-foreground"
      >
        <Instagram className="h-5 w-5" />
      </a>
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Tirar dúvidas no WhatsApp"
        className="grid h-12 w-12 place-items-center rounded-full bg-gold text-primary-foreground shadow-gold transition hover:scale-110"
      >
        <MessageCircle className="h-5 w-5" />
      </a>
    </div>
  );
}
