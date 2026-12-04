import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { CONTACT_PHONE, WHATSAPP_URL } from "@/lib/social";
import { organizerLine } from "@/lib/legal";
import { MAX_PER_ORDER } from "@/lib/tickets";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de compra | Skull" },
      {
        name: "description",
        content:
          "Como funciona a compra de ingressos da Skull: pagamento, QR Code, desistência, cancelamento e atendimento.",
      },
      { name: "robots", content: "index,follow" },
    ],
  }),
  component: Terms,
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <div className="space-y-3 leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function Terms() {
  const organizer = organizerLine();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl space-y-8 px-5 pb-28 pt-28">
        <Link to="/" className="inline-flex min-h-11 items-center text-sm text-primary">
          Voltar à Skull
        </Link>
        <h1 className="section-title text-4xl leading-none md:text-5xl">Termos de compra</h1>
        <p className="text-sm text-muted-foreground">
          Resumo do que vale para todo ingresso vendido neste site. Ao finalizar o pedido, você
          declara que leu estes termos.
        </p>

        <Section title="O que você compra">
          <p>
            Cada ingresso dá direito a uma entrada na edição da festa indicada no pedido, na data e
            no local mostrados na página de compra. O preço de cada tipo de ingresso aparece antes
            da compra e o total do pedido é exatamente o valor cobrado: não há taxa de conveniência
            nem custo adicional no fim. Cada pedido aceita até {MAX_PER_ORDER} ingressos.
          </p>
        </Section>

        <Section title="Pagamento">
          <p>
            O pagamento é feito por Pix ou cartão no ambiente da InfinitePay. A Skull não recebe nem
            guarda dados do seu cartão. O pedido só é confirmado quando a InfinitePay aprova o
            pagamento; pedidos não pagos não reservam ingresso.
          </p>
        </Section>

        <Section title="Seu ingresso">
          <p>
            Confirmado o pagamento, o QR Code é liberado na página do pedido e fica salvo em Minha
            conta. O grupo inteiro de um pedido entra com um único QR Code, no nome de quem compra.
            Cada QR Code vale para uma entrada por ingresso e é registrado na portaria. Não divulgue
            o seu QR Code: quem apresentar primeiro entra.
          </p>
        </Section>

        <Section title="Desistência em 7 dias">
          <p>
            Como a compra é feita pela internet, você pode desistir em até 7 dias contados da compra
            e receber de volta o valor integral pago, pelo mesmo meio de pagamento (Código de Defesa
            do Consumidor, art. 49, e Decreto 7.962/2013, art. 5º). Basta pedir pelo WhatsApp
            informando o número do pedido. Ingresso já usado na entrada não pode ser devolvido.
          </p>
        </Section>

        <Section title="Se a festa mudar ou for cancelada">
          <p>
            Se a Skull cancelar a festa, você recebe o valor integral de volta. Se a data ou o local
            mudarem, avisamos pelo WhatsApp informado no pedido e você pode escolher entre manter o
            ingresso para a nova data ou receber o valor de volta.
          </p>
        </Section>

        <Section title="Meia-entrada">
          <p>
            Têm direito à meia-entrada, na forma da Lei 12.933/2013 e do Decreto 8.537/2015,
            estudantes, pessoas com deficiência e acompanhante quando necessário, e jovens de 15 a
            29 anos de baixa renda inscritos no CadÚnico. Para usar o direito, fale com a Skull pelo
            WhatsApp antes da compra; o documento que comprova o benefício é conferido na entrada.
          </p>
        </Section>

        <Section title="Entrada na festa">
          <p>
            Apresente o QR Code na portaria. A entrada segue as regras da casa e a legislação sobre
            idade mínima e venda de bebida alcoólica.
          </p>
        </Section>

        <Section title="Atendimento">
          <p>
            Dúvidas, pedido de desistência, troca de dados ou reclamação: WhatsApp{" "}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="text-primary underline"
            >
              {CONTACT_PHONE}
            </a>
            . Seus dados pessoais seguem a{" "}
            <Link to="/privacidade" className="text-primary underline">
              política de privacidade
            </Link>
            .
          </p>
          {organizer && <p>Organizador: {organizer}</p>}
        </Section>
      </main>
    </>
  );
}
