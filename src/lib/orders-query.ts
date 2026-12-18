import "server-only";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orders, customers, graves, orderItems } from "@/db/schema";
import type { OrderStatus } from "@/db/schema";

export async function listOrders(status?: OrderStatus) {
  const rows = await db
    .select({
      id: orders.id,
      status: orders.status,
      preferredDate: orders.preferredDate,
      totalPrice: orders.totalPrice,
      notes: orders.notes,
      createdAt: orders.createdAt,
      email: customers.email,
      phone: customers.phone,
      deceasedName: graves.deceasedName,
      burialYear: graves.burialYear,
      quarter: graves.quarter,
      row: graves.row,
      number: graves.number,
      hasPhoto: graves.photoUrl,
    })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .leftJoin(graves, eq(graves.orderId, orders.id))
    .where(status ? eq(orders.status, status) : undefined)
    .orderBy(desc(orders.createdAt));

  const items = rows.length
    ? await db
        .select()
        .from(orderItems)
        .where(inArray(orderItems.orderId, rows.map((r) => r.id)))
    : [];

  return rows.map((r) => ({
    ...r,
    hasPhoto: Boolean(r.hasPhoto),
    items: items.filter((i) => i.orderId === r.id),
  }));
}
