/**
 * Identificação do organizador exigida em venda online (Decreto 7.962/2013, art. 2º):
 * nome empresarial, CNPJ ou CPF e endereço físico. Campo vazio não aparece no site;
 * preencher com os dados reais da Skull antes de divulgar a venda.
 */
export const ORGANIZER = {
  name: "",
  document: "",
  address: "",
};

export function organizerLine() {
  return [ORGANIZER.name, ORGANIZER.document && `CNPJ ${ORGANIZER.document}`, ORGANIZER.address]
    .filter(Boolean)
    .join(" · ");
}
