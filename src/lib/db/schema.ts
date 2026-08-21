import { sql } from "drizzle-orm";
import {
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

const common = {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).$onUpdate(()=>new Date()).defaultNow(),
};


export const outlets = pgTable("outlet", {
  ...common,
  name: text("name").notNull(),
  description: text("description").notNull(),
  userId: text("userId")
    .references(() => users.id, { onDelete: "cascade", onUpdate: "cascade" })
    .notNull(),
  image: text("image").notNull(),
  phoneNumber: varchar("phone", { length: 20 }).notNull(),
  franchiseId: text("franchiseId")
    .references(() => franchise.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    })
    .notNull(),
  openingTime: varchar("openingTime", { length: 20 }).notNull(),
  closingTime: varchar("closingTime", { length: 20 }).notNull(),
});


export const userRole = pgEnum("UserRole", [
  "SUPERADMIN",
  "ADMIN",
  "USER",
  "RECEPTIONIST",
]);


export const users = pgTable("user", {
  id: common.id,
  name: text("name"),
  email: text("email"),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
  phone: varchar("phone", { length: 20 }).default(""),
  role: userRole("role").notNull().default("USER"),
  franchiseId: text("franchiseId").references(() => franchise.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
});


export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    {
      compoundKey: primaryKey({
        columns: [account.provider, account.providerAccountId],
      }),
    },
  ]
);


export const franchise = pgTable("franchise", {
  name: text("name").notNull(),
  expireAt: timestamp("expire_at").notNull(),
  phoneNumber: varchar("phone", { length: 20 }),
  ...common,
});


// export const visiblefranchise = pgTable("visible_franchise", {
//   name: text("name").notNull(),
//   link: timestamp("expire_at").notNull(),
//   ...common
// });


export const franchiseHistory = pgTable("franchiseHistory", {
  ...common,
  name: text("name")
    .references(() => franchise.name, {
      onDelete: "cascade",
      onUpdate: "cascade",
    })
    .notNull(),
  franchiseId: text("franchiseId")
    .references(() => franchise.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    })
    .notNull(),
  lastAllortedAt: timestamp("lastAllortedAt", { mode: "date" })
    .defaultNow()
    .notNull(),
});


export const outletMenu = pgTable("menu", {
  ...common,
  image: text("image").notNull(),
  name: text("name").notNull(),
  fakePrice: numeric("fakePrice", { precision: 10, scale: 2 }).notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  outletId: text("outletId").references(() => outlets.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  description: text("description"),
});


export const outletToken = pgTable("token", {
  ...common,
  userId: text("userId")
    .references(() => users.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    })
    .notNull(),
  outletId: text("outletId")
    .references(() => outlets.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    })
    .notNull(),
  token: numeric("token").notNull(),
});


export const orderStatus = pgEnum("status", [
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "CANCELED",
]);


export const orderPaymentStatus = pgEnum("billstatus", ["PAID", "UNPAID"]);


export const orders = pgTable("orders", {
  ...common,
  status: orderStatus("status").notNull().default("PENDING"),
  userId: text("userId")
    .references(() => users.id, { onDelete: "cascade", onUpdate: "cascade" })
    .notNull(),
  outletId: text("outletId")
    .references(() => outlets.id, { onDelete: "cascade", onUpdate: "cascade" })
    .notNull(),
  totalPrice: numeric("totalPrice", { precision: 10, scale: 2 }).notNull(),
  billStatus: orderPaymentStatus("billstatus").notNull().default("UNPAID"),
});


export const OrderItems = pgTable("OrderItems", {
  ...common,
  image: text("image").notNull(),
  name: text("name").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  quantity: numeric("quantity", { precision: 10, scale: 2 })
    .default("1")
    .notNull(),
  orderId: text("orderId").references(() => orders.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  userId: text("userId")
    .references(() => users.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    })
    .notNull(),
  menuId: text("menuId").references(() => outletMenu.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  outletId: text("outletId").references(() => outlets.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
});


export const reviews = pgTable(
  "reviews",
  {
    ...common,
    outletId: text("outletId")
      .references(() => outlets.id, {
        onDelete: "cascade",
        onUpdate: "cascade",
      })
      .notNull(),
    userId: text("userId")
      .references(() => users.id, { onDelete: "cascade", onUpdate: "cascade" })
      .notNull(),
    rating: integer("rating").notNull(),
    comment: text("comment"),
  },
  (table) => {
    return {
      ratingCheck: sql`CHECK (${table.rating} >= 1 AND ${table.rating} <= 5)`, // ✅ SQL CHECK constraint
    };
  }
);

export type InsertUserT = typeof users.$inferInsert;
export type SelectUserT = typeof users.$inferSelect;

export type UserRole = InsertUserT["role"];
