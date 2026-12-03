import type { Gender } from "@/lib/customer.functions";
import { cn } from "@/lib/utils";

/** Escolha obrigatória de homem ou mulher: define quais ingressos a conta pode comprar. */
export function GenderPicker({
  value,
  onChange,
}: {
  value: Gender | "";
  onChange: (value: Gender) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Você é</legend>
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            ["male", "Homem"],
            ["female", "Mulher"],
          ] as const
        ).map(([key, label]) => (
          <label
            key={key}
            className={cn(
              "flex h-12 cursor-pointer items-center justify-center gap-2 rounded-md border text-sm font-bold transition",
              value === key
                ? key === "male"
                  ? "border-male bg-male/15 text-foreground"
                  : "border-female bg-female/15 text-foreground"
                : "text-muted-foreground hover:border-primary",
            )}
          >
            <input
              type="radio"
              name="gender"
              value={key}
              checked={value === key}
              onChange={() => onChange(key)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Define quais ingressos você pode comprar. Depois de salvo, só a Skull altera.
      </p>
    </fieldset>
  );
}
