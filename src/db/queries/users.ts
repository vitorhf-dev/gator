import { db } from "..";
import { users } from "../../schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

export async function createUser(name: string) {
  const id = randomUUID();
  const [result] = await db.insert(users).values({ id, name }).returning();
  return result;
}

export async function getUserByName(name: string) {
  const [result] = await db.select().from(users).where(eq(users.name, name));
  return result;
}

export async function getUsers() {
  return await db.select().from(users).orderBy(users.name);
}

export async function deleteAllUsers() {
  return await db.delete(users);
}