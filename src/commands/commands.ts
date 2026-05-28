import { readConfig } from "../config";
import { getUserByName } from "../db/queries/users";
import type { users } from "../schema";

export type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;

export type User = typeof users.$inferSelect;

export type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;

export type CommandsRegistry = {
  [cmdName: string]: CommandHandler;
};

export async function registerCommand(registry: CommandsRegistry, cmdName: string, handler: CommandHandler){
  registry[cmdName] = handler;
}

export async function runCommand(registry: CommandsRegistry, cmdName: string, ...args: string[]){
  const handler = registry[cmdName];
  if (handler) {
    await handler(cmdName, ...args);
  } else {
    throw new Error(`Unknown command: ${cmdName}`);
  }
}

export function middlewareLoggedIn(handler: UserCommandHandler): CommandHandler {
  return async (cmdName: string, ...args: string[]) => {
    const currentUserName = readConfig().currentUserName;
    if (!currentUserName) {
      throw new Error("No current user set. Please login before running this command.");
    }

    const user = await getUserByName(currentUserName);
    if (!user) {
      throw new Error(`Current user not found in database: ${currentUserName}`);
    }

    await handler(cmdName, user, ...args);
  };
}