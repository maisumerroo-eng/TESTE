// Próximas sextas e sábados (datas da festa). Ajuste aqui se a agenda mudar.
export function upcomingDates(count = 6): string[] {
  const out: string[] = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  while (out.length < count) {
    const day = d.getDay();
    if (day === 5 || day === 6) out.push(d.toISOString().slice(0, 10));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export function formatDateParts(iso: string) {
  if (!iso) return { weekday: "", day: "—", month: "", long: "Data a anunciar" };
  const d = new Date(`${iso}T12:00:00`);
  return {
    weekday: d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""),
    day: d.getDate(),
    month: d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
    long: d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }),
  };
}
