// Barra de compra no celular: aparece depois que o título da hero sai da tela e some na chamada
// final (onde o ingresso já está). Zona do polegar, material translúcido, entra e sai pelo mesmo lado.
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

export function MobileBuyBar({ price, hideOn }: { price?: string | undefined; hideOn: string }) {
  const reduce = false; // animação sempre: o Windows com efeitos desligados marca "movimento reduzido" e travava o site
  const [show, setShow] = useState(false);
  useEffect(() => {
    let finalVisible = false;
    const target = document.getElementById(hideOn);
    const io = target
      ? new IntersectionObserver(([e]) => {
          finalVisible = !!e?.isIntersecting;
          update();
        })
      : null;
    if (target) io?.observe(target);
    function update() {
      setShow(window.scrollY > window.innerHeight * 0.9 && !finalVisible);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      io?.disconnect();
    };
  }, [hideOn]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={reduce ? false : { y: "110%" }}
          animate={{ y: 0 }}
          exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { y: "110%" }}
          transition={{ type: "spring", bounce: 0, duration: 0.4 }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/30 bg-[#120E0C]/80 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl backdrop-saturate-150 md:hidden [@media(prefers-reduced-transparency:reduce)]:bg-[#120E0C]"
        >
          <Link
            to="/ingressos"
            hash="comprar"
            className="press flex h-14 items-center justify-between gap-3 rounded-md bg-[linear-gradient(105deg,#9c7432_0%,#e9c878_22%,#c99a45_48%,#f3d98f_70%,#b58738_100%)] pl-5 font-display text-xl font-bold text-[#1b1206]"
          >
            <span className="truncate">
              Comprar ingresso
              {price && <span className="ml-2 text-base font-semibold opacity-75">{price}</span>}
            </span>
            <span className="grid h-full w-14 shrink-0 place-items-center rounded-r-md bg-[#FF2E7E] text-white">
              <ArrowUpRight className="h-6 w-6" />
            </span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
