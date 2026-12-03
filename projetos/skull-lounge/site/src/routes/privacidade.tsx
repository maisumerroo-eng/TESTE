import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { CONTACT_PHONE, WHATSAPP_URL } from "@/lib/social";
import { organizerLine } from "@/lib/legal";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Privacidade e dados pessoais | Skull" },
      {
        name: "description",
        content:
          "Saiba como a Skull usa dados de conta, pedidos, pagamentos, entrada e fotos e como exercer seus direitos.",
      },
      { property: "og:title", content: "Privacidade e dados pessoais | Skull" },
      {
        property: "og:description",
        content: "Informações sobre seus dados e o canal de atendimento da Skull.",
      },
      { name: "robots", content: "index,follow" },
    ],
  }),
  component: Privacy,
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <div className="space-y-3 leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function Privacy() {
  const organizer = organizerLine();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl space-y-8 px-5 pb-28 pt-28">
        <Link to="/" className="inline-flex min-h-11 items-center text-sm text-primary">
          Voltar à Skull
        </Link>
        <h1 className="section-title text-4xl leading-none md:text-5xl">
          Privacidade e proteção de dados
        </h1>
        <p className="text-sm text-muted-foreground">
          Como a Skull trata seus dados pessoais, conforme a Lei Geral de Proteção de Dados (Lei
          13.709/2018).
        </p>

        <Section title="Quais dados e para quê">
          <p>
            <b className="text-foreground">Conta e pedido:</b> nome, e-mail, WhatsApp, CPF quando
            informado, se você é homem ou mulher e os ingressos comprados. Servem para emitir o
            ingresso, mostrar só os ingressos que valem para você, identificar o comprador na
            entrada e atender pedidos de suporte e desistência. Base legal: execução do contrato de
            compra (LGPD, art. 7º, V).
          </p>
          <p>
            <b className="text-foreground">Entrada:</b> o QR Code identifica o pedido e o uso dele
            na portaria é registrado, para impedir que o mesmo ingresso entre duas vezes.
          </p>
          <p>
            <b className="text-foreground">Pagamento:</b> o pagamento acontece na InfinitePay. A
            Skull recebe apenas a confirmação e o valor pago; dados de cartão nunca passam pelo
            nosso site.
          </p>
          <p>
            <b className="text-foreground">Indicação:</b> se você chegou pelo link de um divulgador,
            o código dele fica guardado no seu navegador por até 30 dias para que a indicação seja
            contada.
          </p>
        </Section>

        <Section title="Senha e segurança">
          <p>
            A senha da sua conta é guardada apenas em forma cifrada (hash), e ninguém da Skull
            consegue lê-la. O acesso à conta e ao painel da organização usa cookies de sessão
            protegidos, e a navegação é sempre por conexão segura (HTTPS).
          </p>
        </Section>

        <Section title="Cookies">
          <p>
            Usamos apenas cookies necessários para manter você conectado à sua conta. Não usamos
            cookies de publicidade nem de rastreamento de terceiros.
          </p>
        </Section>

        <Section title="Com quem compartilhamos">
          <p>
            Com a InfinitePay, para processar o pagamento; com a Vercel e a Neon, que hospedam o
            site e o banco de dados. Não vendemos nem cedemos seus dados para marketing de
            terceiros.
          </p>
        </Section>

        <Section title="Fotos e imagem">
          <p>
            A galeria da noite mostra fotos selecionadas pela organização. Se você aparece em uma
            foto e quer que ela saia do site, peça pelo WhatsApp e removemos.
          </p>
        </Section>

        <Section title="Seus direitos">
          <p>
            Você pode pedir confirmação de que tratamos seus dados, acesso, correção, informação
            sobre compartilhamento e, quando aplicável, exclusão da conta. Nome, WhatsApp e CPF
            podem ser corrigidos por você mesmo em Minha conta. Registros de compra podem ser
            mantidos pelo prazo exigido em lei.
          </p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center text-primary underline"
          >
            Falar sobre meus dados pelo WhatsApp {CONTACT_PHONE}
          </a>
        </Section>

        <Section title="Responsável pelo tratamento">
          <p>
            {organizer ? `${organizer}. ` : ""}Canal de contato para assuntos de dados pessoais:
            WhatsApp {CONTACT_PHONE}.
          </p>
        </Section>
      </main>
    </>
  );
}
