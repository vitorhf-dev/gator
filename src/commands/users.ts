import { readConfig, setUser } from "../config";
import { createUser, deleteAllUsers, getUserByName, getUsers } from "../db/queries/users";

export async function handlerLogin(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error("login command requires exactly one argument: the username");
  }

  const name = args[0];
  const existingUser = await getUserByName(name);
  if (!existingUser) {
    throw new Error(`User does not exist: ${name}`);
  }

  // set the current user to the provided username
  setUser(name);
  console.log(`User set to: ${name}`);
}

export async function handlerRegister(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error("register command requires exactly one argument: the username");
  }

  const name = args[0];
  const existingUser = await getUserByName(name);
  if (existingUser) {
    throw new Error(`User already exists: ${name}`);
  }

  const user = await createUser(name);
  setUser(name);
  console.log(`User created: ${name}`);
  console.log(user);
}

export async function handlerUsers(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 0) {
    throw new Error("users command does not take any arguments");
  }

  const users = await getUsers();
  let currentUserName = "";

  try {
    currentUserName = readConfig().currentUserName;
  } catch {
    currentUserName = "";
  }

  for (const user of users) {
    const suffix = user.name === currentUserName ? " (current)" : "";
    console.log(`* ${user.name}${suffix}`);
  }
}

export async function handlerReset(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 0) {
    throw new Error("reset command does not take any arguments");
  }

  await deleteAllUsers();
  console.log("Database reset successful: all users deleted.");
}