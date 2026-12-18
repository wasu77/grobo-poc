import { z } from "zod";
import { SERVICES, getVariant, getService } from "@/config/pricing";
import type { ServiceType } from "@/db/schema";

const optText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maksymalnie ${max} znaków.`)
    .transform((v) => (v === "" ? null : v));

const thisYear = new Date().getFullYear();

export const orderSchema = z
  .object({
    deceasedName: z
      .string()
      .trim()
      .min(3, "Podaj imię i nazwisko zmarłego.")
      .max(200),
    burialYear: z.coerce
      .number({ message: "Podaj rok pochówku." })
      .int("Podaj rok pochówku.")
      .min(1900, "Sprawdź rok pochówku.")
      .max(thisYear, "Rok nie może być z przyszłości."),
    quarter: optText(20),
    row: optText(20),
    number: optText(20),
    dateMode: z.enum(["asap", "date"]),
    preferredDate: z.string().optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .transform((v) => (v === "" ? null : v))
      .pipe(z.email("Sprawdź adres e-mail.").nullable()),
    phone: z
      .string()
      .trim()
      .transform((v) => v.replace(/[\s-]/g, ""))
      .transform((v) => (v === "" ? null : v))
      .pipe(
        z
          .string()
          .regex(/^\+?\d{9,15}$/, "Sprawdź numer telefonu.")
          .nullable(),
      ),
    notes: optText(1000),
    consentContact: z.literal("on", {
      message: "Ta zgoda jest potrzebna, żeby odpowiedzieć na zgłoszenie.",
    }),
    consentReminders: z.literal("on").optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.email && !v.phone) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Podaj e-mail lub telefon.",
      });
    }
    if (v.dateMode === "date") {
      const d = v.preferredDate ?? "";
      const today = new Date().toISOString().slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d < today) {
        ctx.addIssue({
          code: "custom",
          path: ["preferredDate"],
          message: "Wybierz datę od dziś wzwyż.",
        });
      }
    }
  });

export type OrderItemInput = {
  service: ServiceType;
  variant: string;
  price: number;
};

/** Pozycje zamówienia liczone po stronie serwera z cennika (nie ufamy cenom z formularza). */
export function parseItems(form: FormData): OrderItemInput[] {
  const items: OrderItemInput[] = [];
  for (const s of SERVICES) {
    const variantId = String(form.get(`service_${s.id}`) ?? "");
    const v = variantId ? getVariant(s.id, variantId) : undefined;
    if (v) items.push({ service: s.id, variant: v.id, price: v.price });
    const addon = getService(s.id)?.addon;
    if (addon && form.get(`addon_${s.id}`) === "on") {
      items.push({ service: s.id, variant: addon.id, price: addon.price });
    }
  }
  return items;
}
