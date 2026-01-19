import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, index } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Registries table for CLINOS app
export const registries = mysqlTable("registries", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  date: varchar("date", { length: 10 }).notNull(), // YYYY-MM-DD format
  sleep: int("sleep").notNull(), // 0-10 scale (stored as integer, divide by 10 for display)
  mentalClarity: int("mentalClarity").notNull(), // 0-10 scale
  bodyTension: int("bodyTension").notNull(), // 0-10 scale
  emotion: mysqlEnum("emotion", ["calm", "anxious", "sad", "happy", "neutral"]).notNull(),
  markableEvent: text("markableEvent"),
  hadDreams: int("hadDreams").default(0).notNull(), // 0 or 1 (boolean)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("userIdIdx").on(table.userId),
  dateIdx: index("dateIdx").on(table.date),
}));

export type Registry = typeof registries.$inferSelect;
export type InsertRegistry = typeof registries.$inferInsert;

// Sync metadata table to track sync status
export const syncMetadata = mysqlTable("syncMetadata", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  lastSyncTime: timestamp("lastSyncTime").defaultNow().notNull(),
  deviceId: varchar("deviceId", { length: 255 }).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SyncMetadata = typeof syncMetadata.$inferSelect;
export type InsertSyncMetadata = typeof syncMetadata.$inferInsert;
