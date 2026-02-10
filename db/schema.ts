import { relations } from "drizzle-orm"
import {
  pgTable,
  text,
  integer,
  timestamp,
  boolean,
  json,
  pgEnum,
  index
} from "drizzle-orm/pg-core"

// Auth tables
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull()
})

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" })
  },
  (table) => [index("session_userId_idx").on(table.userId)]
)

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull()
  },
  (table) => [index("account_userId_idx").on(table.userId)]
)

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull()
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
)

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account)
}))

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id]
  })
}))

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id]
  })
}))

// Enums
export const roleEnum = pgEnum("role", ["user", "admin"])
export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "paid",
  "shipped",
  "delivered",
  "cancelled"
])

// 1. User Profile (Managed by BetterAuth mostly, but we define the table)
export const userProfile = pgTable("user_profile", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  role: roleEnum("role").default("user").notNull(),
  phone: text("phone"),
  defaultAddressId: text("default_address_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .$onUpdate(() => new Date())
    .notNull()
})

// 2. Products
export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(), // CUID
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    price: integer("price").notNull(), // Stored in PAISE
    stock: integer("stock").notNull().default(0),
    images: json("images").$type<string[]>().notNull(), // Array of UploadThing URLs
    isActive: boolean("isActive").default(true),
    createdAt: timestamp("createdAt").defaultNow(),
    updatedAt: timestamp("updatedAt")
      .$onUpdate(() => new Date())
      .notNull()
  },
  (table) => [index("products_isActive_idx").on(table.isActive)]
)

// 3. Orders
export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    userId: text("userId")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    status: orderStatusEnum("status").default("pending"),
    total: integer("total").notNull(),
    paymentId: text("paymentId"),
    paymentStatus: text("paymentStatus"),
    paymentMeta: json("paymentMeta"),
    address: json("address").notNull(),
    createdAt: timestamp("createdAt").defaultNow(),
    updatedAt: timestamp("updatedAt")
      .$onUpdate(() => new Date())
      .notNull()
  },
  (table) => [
    index("orders_userId_idx").on(table.userId),
    index("orders_createdAt_idx").on(table.createdAt)
  ]
)

// 4. Order Items (Snapshot)
export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("orderId")
    .references(() => orders.id)
    .notNull(),
  productId: text("productId")
    .references(() => products.id)
    .notNull(),
  quantity: integer("quantity").notNull(),
  price: integer("price").notNull() // PRICE AT TIME OF SALE
})

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(user, {
    fields: [orders.userId],
    references: [user.id]
  }),
  items: many(orderItems)
}))

export const schema = {
  user,
  session,
  account,
  verification,
  userProfile,
  products,
  orders,
  orderItems
}
