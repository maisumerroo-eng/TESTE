import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { WHATSAPP_URL } from "@/lib/social";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Privacidade e dados pessoais | Skull" },
      {
        name: "description",
        content:
          "Saiba como a Skull usa dados de pedidos, pagamentos, entrada e fotos e como exercer seus direitos.",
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

function Privacy() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl space-y-8 px-5 pb-28 pt-28">
        <Link to="/" className="text-sm text-primary">
          Voltar à Skull
        </Link>
        <h1 className="text-3xl font-bold md:text-4xl">Privacidade e proteção de dados</h1>
        <section className="space-y-3">
          <h2 className="text-xl font-bold">Dados do pedido</h2>
          <p className="leading-relaxed text-muted-foreground">
            A Skull utiliza nome, CPF, e-mail, celular quando informado, ingressos e registros de
            pagamento para realizar o pedido, identificar o comprador, atender solicitações e
            controlar a entrada. O QR Code identifica o pedido e seu uso é registrado na portaria.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold">Pagamento e acesso</h2>
          <p className="leading-relaxed text-muted-foreground">
            Os dados dos pedidos e do check-in são armazenados no banco Neon Postgres. O login
            administrativo usa Supabase. O painel de pedidos e as operações de entrada são restritos
            à administração. O checkout ainda não está integrado a um provedor de pagamentos; não
            informe dados de cartão até que um gateway seja configurado.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold">Fotos e imagem</h2>
          <p className="leading-relaxed text-muted-foreground">
            A galeria Estrela da Noite apresenta fotos selecionadas pela organização. Se você
            estiver em uma foto e quiser solicitar sua remoção ou esclarecer o uso da imagem, entre
            em contato. A organização deve verificar a autorização e a base legal aplicável antes de
            publicar imagens.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold">Seus direitos</h2>
          <p className="leading-relaxed text-muted-foreground">
            Você pode solicitar confirmação de tratamento, acesso, correção, informações sobre
            compartilhamento e, quando aplicável, exclusão e revogação de consentimento. Podemos
            solicitar informações mínimas para confirmar sua identidade. Alguns registros podem
            precisar ser mantidos por obrigação legal ou exercício de direitos.
          </p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex text-primary underline"
          >
            Solicitar atendimento pelo WhatsApp
          </a>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold">Responsável pelo tratamento</h2>
          <p className="leading-relaxed text-muted-foreground">
            O canal de atendimento é o WhatsApp da Skull. A razão social, CNPJ e os prazos
            específicos de retenção ainda precisam ser definidos pela organização antes do
            lançamento. Este aviso não representa certificação de conformidade com a LGPD.
          </p>
        </section>
      </main>
    </>
  );
}
