import { Link } from "@tanstack/react-router";
import { Ticket, UserRound } from "lucide-react";
import { useMe } from "@/lib/use-me";
import { WhatsAppIcon } from "@/components/icons";
import { WHATSAPP_URL } from "@/lib/social";
import { useEvent } from "@/lib/use-event";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

/**
 * Cabeçalho transparente: logo dourada sem fundo à esquerda, ações em ícones à direita.
 * No topo da página não tem fundo nenhum. Ao rolar, ganha um degradê do preto do site para o
 * transparente: o texto que passa por baixo some suavemente em vez de colidir com os ícones.
 */
export function SiteHeader(_props: { cta?: boolean }) {
  const ev = useEvent();
  const { data: me } = useMe();
  const group = ev.whatsappGroupUrl;
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 top-0 h-32 bg-linear-to-b from-background from-55% to-transparent transition-opacity duration-300",
          scrolled ? "opacity-100" : "opacity-0",
        )}
      />
      <a
        href="#main"
        className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Pular para o conteúdo
      </a>
      <div className="relative mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5">
        <Link
          to="/"
          className="pointer-events-auto block drop-shadow-[0_2px_10px_oklch(0_0_0/70%)]"
          aria-label="Skull Lounge, página inicial"
        >
          <img
            src="/assets/skull-mark-gold.png"
            alt="Skull Lounge"
            width={40}
            height={50}
            className="h-14 w-auto"
          />
        </Link>
        <nav aria-label="Ações" className="pointer-events-auto flex items-center gap-2.5">
          <a
            href={group || WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            aria-label={group ? "Entrar no grupo do WhatsApp" : "Falar com a Skull no WhatsApp"}
            title={group ? "Grupo do WhatsApp" : "WhatsApp da Skull"}
            className="grid h-11 w-11 place-items-center rounded-full bg-[#1f9d55] text-white shadow-[0_6px_18px_-6px_oklch(0_0_0/70%)] transition hover:brightness-110"
          >
            <WhatsAppIcon className="h-6 w-6" />
          </a>
          <Link
            to="/ingressos"
            hash="comprar"
            aria-label="Comprar ingressos"
            title="Ingressos"
            className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_6px_18px_-6px_oklch(0_0_0/70%)] transition hover:brightness-110"
          >
            <Ticket className="h-5 w-5 -rotate-12" strokeWidth={2.2} />
          </Link>
          {/* Perfil sempre na ponta direita: a foto da conta, ou um ícone de usuário até a pessoa pôr a dela. */}
          <Link
            to="/conta"
            aria-label={me ? `Minha conta (${me.name})` : "Entrar ou criar conta"}
            title={me ? "Minha conta" : "Entrar ou criar conta"}
            className={
              me?.avatar_url
                ? "block h-11 w-11 overflow-hidden rounded-full ring-2 ring-primary shadow-[0_6px_18px_-6px_oklch(0_0_0/70%)] transition hover:ring-ivory"
                : "grid h-11 w-11 place-items-center rounded-full border border-ivory/40 bg-background/60 text-ivory shadow-[0_6px_18px_-6px_oklch(0_0_0/70%)] backdrop-blur transition hover:border-primary hover:text-primary"
            }
          >
            {me?.avatar_url ? (
              <img src={me.avatar_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <UserRound className="h-5 w-5" />
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
