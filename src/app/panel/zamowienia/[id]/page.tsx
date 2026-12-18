import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders, customers, graves, orderItems, consents } from "@/db/schema";
import { requireOwner } from "@/lib/auth";
import { getPhotoUrl } from "@/lib/storage";
import { STATUS_LABELS, formatDateTime } from "@/lib/labels";
import { formatPrice, getService, variantLabel } from "@/config/pricing";
import { StatusForm } from "../../StatusForm";

export default async function OrderPage({ params }: PageProps<"/panel/zamowienia/[id]">) {
  await requireOwner();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const [order] = await db
    .select()
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(eq(orders.id, id));
  if (!order) notFound();

  const [grave] = await db.select().from(graves).where(eq(graves.orderId, id));
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
  const consentRows = await db
    .select()
    .from(consents)
    .where(eq(consents.customerId, order.customers.id));
  const photoUrl = grave?.photoUrl ? await getPhotoUrl(grave.photoUrl) : null;

  const o = order.orders;
  const c = order.customers;

  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-6">
      <Link href="/panel" className="text-sm text-emerald-800">← Wszystkie zgłoszenia</Link>
      <h1 className="text-xl font-semibold">{grave?.deceasedName ?? "Zgłoszenie"}</h1>
      <p className="text-sm text-stone-600">
        Przyjęte {formatDateTime(o.createdAt)} · status: {STATUS_LABELS[o.status]}
      </p>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="mb-2 font-semibold">Zmień status</h2>
        <StatusForm id={o.id} status={o.status} />
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="mb-2 font-semibold">Grób</h2>
        {grave && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-stone-500">Zmarły</dt><dd>{grave.deceasedName}</dd>
            <dt className="text-stone-500">Rok pochówku</dt><dd>{grave.burialYear ?? "–"}</dd>
            <dt className="text-stone-500">Kwatera</dt><dd>{grave.quarter ?? "–"}</dd>
            <dt className="text-stone-500">Rząd</dt><dd>{grave.row ?? "–"}</dd>
            <dt className="text-stone-500">Numer</dt><dd>{grave.number ?? "–"}</dd>
          </dl>
        )}
        {grave?.photoUrl && (
          photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt="Zdjęcie nagrobka od klienta" className="mt-3 w-full rounded-lg" />
          ) : (
            <p className="mt-3 text-sm text-stone-500">Zdjęcie jest zapisane, ale magazyn nie jest skonfigurowany.</p>
          )
        )}
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="mb-2 font-semibold">Usługi</h2>
        <ul className="space-y-1 text-sm">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-2">
              <span>{getService(i.service)?.label}: {variantLabel(i.service, i.variant)}</span>
              <span className="tabular-nums">{formatPrice(i.price)}</span>
            </li>
          ))}
          <li className="flex justify-between gap-2 border-t border-stone-200 pt-1 font-semibold">
            <span>Suma</span>
            <span className="tabular-nums">{formatPrice(o.totalPrice)}</span>
          </li>
        </ul>
        <p className="mt-2 text-sm">Termin: {o.preferredDate ?? "jak najszybciej"}</p>
        {o.notes && <p className="mt-2 whitespace-pre-wrap text-sm">Uwagi: {o.notes}</p>}
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="mb-2 font-semibold">Kontakt</h2>
        <p className="text-sm">E-mail: {c.email ? <a className="text-emerald-800" href={`mailto:${c.email}`}>{c.email}</a> : "–"}</p>
        <p className="text-sm">Telefon: {c.phone ? <a className="text-emerald-800" href={`tel:${c.phone}`}>{c.phone}</a> : "–"}</p>
        <ul className="mt-2 text-sm text-stone-600">
          {consentRows.map((k) => (
            <li key={k.id}>
              Zgoda „{k.type === "contact" ? "kontakt" : "przypomnienia"}”: {formatDateTime(k.givenAt)}
              {k.withdrawnAt ? `, wycofana ${formatDateTime(k.withdrawnAt)}` : ""}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
