"use server";

import { db } from "@/db";
import { customers, orders, graves, orderItems, consents } from "@/db/schema";
import { orderSchema, parseItems } from "@/lib/order-input";
import { isStorageEnabled, uploadGravePhoto } from "@/lib/storage";
import { sendEmail } from "@/lib/email";
import { formatPrice, variantLabel, getService } from "@/config/pricing";

export type OrderFormState =
  | { ok: false; errors: Record<string, string>; message?: string }
  | { ok: true; total: number; email: string | null };

const MAX_PHOTO_BYTES = 3 * 1024 * 1024;

export async function submitOrder(
  _prev: OrderFormState | null,
  form: FormData,
): Promise<OrderFormState> {
  const raw = Object.fromEntries(
    [
      "deceasedName",
      "burialYear",
      "quarter",
      "row",
      "number",
      "dateMode",
      "preferredDate",
      "email",
      "phone",
      "notes",
      "consentContact",
      "consentReminders",
    ].map((k) => [k, form.get(k) ?? (k.startsWith("consent") ? undefined : "")]),
  );
  const parsed = orderSchema.safeParse(raw);
  const errors: Record<string, string> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      errors[key] ??= issue.message;
    }
  }

  const items = parseItems(form);
  if (items.length === 0) errors.services = "Wybierz co najmniej jedną usługę.";

  const photo = form.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;
  if (hasPhoto) {
    if (!isStorageEnabled()) errors.photo = "Dodawanie zdjęć jest chwilowo wyłączone.";
    else if (photo.type !== "image/jpeg") errors.photo = "Zdjęcie musi być w formacie JPEG.";
    else if (photo.size > MAX_PHOTO_BYTES) errors.photo = "Zdjęcie jest za duże.";
  }

  if (!parsed.success || Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  const d = parsed.data;
  const total = items.reduce((sum, i) => sum + i.price, 0);

  try {
    const photoKey = hasPhoto ? await uploadGravePhoto(photo) : null;

    await db.transaction(async (tx) => {
      const [customer] = await tx
        .insert(customers)
        .values({ email: d.email, phone: d.phone })
        .returning({ id: customers.id });

      await tx.insert(consents).values([
        { customerId: customer.id, type: "contact" as const },
        ...(d.consentReminders
          ? [{ customerId: customer.id, type: "reminders" as const }]
          : []),
      ]);

      const [order] = await tx
        .insert(orders)
        .values({
          customerId: customer.id,
          preferredDate: d.dateMode === "date" ? d.preferredDate! : null,
          notes: d.notes,
          totalPrice: total,
        })
        .returning({ id: orders.id });

      await tx.insert(graves).values({
        orderId: order.id,
        deceasedName: d.deceasedName,
        burialYear: d.burialYear,
        quarter: d.quarter,
        row: d.row,
        number: d.number,
        photoUrl: photoKey,
      });

      await tx
        .insert(orderItems)
        .values(items.map((i) => ({ ...i, orderId: order.id })));
    });
  } catch {
    console.error("[order] Nie udało się zapisać zgłoszenia.");
    return {
      ok: false,
      errors: {},
      message: "Nie udało się zapisać zgłoszenia. Spróbuj ponownie za chwilę.",
    };
  }

  const lines = items
    .map(
      (i) =>
        `- ${getService(i.service)?.label}: ${variantLabel(i.service, i.variant)} (${formatPrice(i.price)})`,
    )
    .join("\n");
  const when =
    d.dateMode === "date" ? d.preferredDate : "jak najszybciej";

  if (d.email) {
    await sendEmail(
      d.email,
      "Zapisaliśmy Twoje zgłoszenie",
      [
        "Dzień dobry,",
        "",
        "zapisaliśmy Twoje zgłoszenie na liście oczekujących.",
        "Nie pobieramy żadnej płatności. Skontaktujemy się, zanim cokolwiek zrobimy.",
        "",
        `Grób: ${d.deceasedName}`,
        `Termin: ${when}`,
        "Usługi:",
        lines,
        `Szacunkowa suma: ${formatPrice(total)}`,
        "",
        "Pozdrawiamy",
      ].join("\n"),
    );
  }
  if (process.env.OWNER_NOTIFY_EMAIL) {
    await sendEmail(
      process.env.OWNER_NOTIFY_EMAIL,
      "Nowe zgłoszenie na liście oczekujących",
      `Nowe zgłoszenie, suma ${formatPrice(total)}. Szczegóły w panelu.`,
    );
  }

  return { ok: true, total, email: d.email };
}
