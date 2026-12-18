// CENNIK: jedyne miejsce z cenami i wariantami usług.
// UWAGA: wszystkie ceny to PLACEHOLDERY. Prawdziwe ceny ustalić po próbnych
// wizytach (SPEC.md, sekcja 2). Kwoty w groszach.

import type { ServiceType } from "@/db/schema";

export type Variant = { id: string; label: string; price: number };
export type Service = {
  id: ServiceType;
  label: string;
  description: string;
  variants: Variant[];
  // Opcjonalny dodatek (np. wymiana wkładu w zniczu)
  addon?: Variant;
};

export const SERVICES: Service[] = [
  {
    id: "candle",
    label: "Znicz",
    description: "Zapalimy znicz przy grobie.",
    variants: [
      { id: "small", label: "Mały", price: 1500 },
      { id: "medium", label: "Średni", price: 2500 },
      { id: "large", label: "Duży", price: 4000 },
    ],
    addon: { id: "refill", label: "Wymiana wkładu w istniejącym zniczu", price: 1000 },
  },
  {
    id: "cleaning",
    label: "Sprzątanie grobu",
    description: "Usuniemy liście, wypalone znicze i zwiędłe kwiaty, umyjemy płytę.",
    variants: [
      { id: "single", label: "Pojedynczy", price: 8000 },
      { id: "double", label: "Podwójny", price: 12000 },
      { id: "large", label: "Większy", price: 18000 },
    ],
  },
  {
    id: "bouquet",
    label: "Wiązanka",
    description: "Położymy świeżą wiązankę.",
    variants: [
      { id: "small", label: "Mała", price: 6000 },
      { id: "medium", label: "Średnia", price: 9000 },
    ],
  },
];

export function getService(id: string) {
  return SERVICES.find((s) => s.id === id);
}

export function getVariant(serviceId: string, variantId: string) {
  return getService(serviceId)?.variants.find((v) => v.id === variantId);
}

export function variantLabel(serviceId: string, variantId: string): string {
  const s = getService(serviceId);
  if (!s) return variantId;
  if (s.addon?.id === variantId) return s.addon.label;
  return s.variants.find((v) => v.id === variantId)?.label ?? variantId;
}

export function formatPrice(grosze: number): string {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
  }).format(grosze / 100);
}
