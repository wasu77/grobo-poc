import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  date,
  timestamp,
  smallint,
  index,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// Model danych zgodny z SPEC.md, sekcja 4. Ceny w groszach (integer).

export const orderStatus = pgEnum("order_status", [
  "waitlist",
  "contacted",
  "done",
  "cancelled",
]);
export const serviceType = pgEnum("service_type", [
  "candle",
  "cleaning",
  "bouquet",
]);
export const consentType = pgEnum("consent_type", ["contact", "reminders"]);

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email"),
    phone: text("phone"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check(
      "customers_email_or_phone",
      sql`${t.email} IS NOT NULL OR ${t.phone} IS NOT NULL`,
    ),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    status: orderStatus("status").notNull().default("waitlist"),
    // NULL = „jak najszybciej”
    preferredDate: date("preferred_date"),
    notes: text("notes"),
    totalPrice: integer("total_price").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("orders_status_idx").on(t.status),
    index("orders_created_at_idx").on(t.createdAt),
  ],
);

export const graves = pgTable("graves", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .unique()
    .references(() => orders.id, { onDelete: "cascade" }),
  deceasedName: text("deceased_name").notNull(),
  burialYear: smallint("burial_year"),
  quarter: text("quarter"),
  row: text("row"),
  number: text("number"),
  // Klucz obiektu w magazynie S3 (nie publiczny URL); podgląd przez podpisany link.
  photoUrl: text("photo_url"),
});

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  service: serviceType("service").notNull(),
  variant: text("variant").notNull(),
  price: integer("price").notNull(),
});

export const consents = pgTable("consents", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerId: uuid("customer_id")
    .notNull()
    .references(() => customers.id, { onDelete: "cascade" }),
  type: consentType("type").notNull(),
  givenAt: timestamp("given_at", { withTimezone: true }).notNull().defaultNow(),
  withdrawnAt: timestamp("withdrawn_at", { withTimezone: true }),
});

export type OrderStatus = (typeof orderStatus.enumValues)[number];
export type ServiceType = (typeof serviceType.enumValues)[number];
