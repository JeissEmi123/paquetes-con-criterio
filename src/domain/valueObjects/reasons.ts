export type ReasonCode =
  | "duplicate_event"
  | "invalid_dimensions"
  | "out_of_expected_range";

export const ReasonDescriptions: Record<ReasonCode, string> = {
  duplicate_event: "El eventId ya fue procesado",
  invalid_dimensions: "Dimensiones faltantes o inválidas",
  out_of_expected_range: "Dimensiones fuera de rango esperado"
};
