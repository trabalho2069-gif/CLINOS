import { eq, and, gte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, registries, InsertRegistry, Registry, syncMetadata, InsertSyncMetadata } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Registry queries for CLINOS app

export async function getUserRegistries(userId: number): Promise<Registry[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(registries).where(eq(registries.userId, userId));
}

export async function getUserRegistriesSinceSync(
  userId: number,
  lastSyncTime: Date
): Promise<Registry[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(registries)
    .where(
      and(
        eq(registries.userId, userId),
        gte(registries.updatedAt, lastSyncTime)
      )
    );
}

export async function createRegistry(data: InsertRegistry): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(registries).values(data);
  return (result as any).insertId || 0;
}

export async function updateRegistry(
  id: number,
  userId: number,
  data: Partial<InsertRegistry>
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(registries)
    .set(data)
    .where(and(eq(registries.id, id), eq(registries.userId, userId)));
}

export async function deleteRegistry(id: number, userId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .delete(registries)
    .where(and(eq(registries.id, id), eq(registries.userId, userId)));
}

export async function getSyncMetadata(
  userId: number,
  deviceId: string
): Promise<InsertSyncMetadata | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(syncMetadata)
    .where(
      and(
        eq(syncMetadata.userId, userId),
        eq(syncMetadata.deviceId, deviceId)
      )
    )
    .limit(1);
  return result[0] || null;
}

export async function updateSyncMetadata(
  userId: number,
  deviceId: string
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await getSyncMetadata(userId, deviceId);
  if (existing) {
    await db
      .update(syncMetadata)
      .set({ lastSyncTime: new Date() })
      .where(
        and(
          eq(syncMetadata.userId, userId),
          eq(syncMetadata.deviceId, deviceId)
        )
      );
  } else {
    await db.insert(syncMetadata).values({
      userId,
      deviceId,
      lastSyncTime: new Date(),
    });
  }
}
