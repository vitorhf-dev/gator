import { registerCommand, runCommand, type CommandsRegistry, middlewareLoggedIn } from "./commands/commands";
import { handlerLogin, handlerRegister, handlerReset, handlerUsers } from "./commands/users";
import { handlerAddFeed, handlerFeeds, handlerFollow, handlerFollowing, handlerUnfollow, handlerBrowse } from "./commands/feeds";
import { handlerAgg } from "./commands/aggregate";

const commands: CommandsRegistry = {};

// wrap synchronous handlerLogin in an async function so it matches CommandHandler (Promise<void>)
registerCommand(commands, "login", async (cmdName: string, ...args: string[]) => {
  return handlerLogin(cmdName, ...args);
});

registerCommand(commands, "register", async (cmdName: string, ...args: string[]) => {
  return handlerRegister(cmdName, ...args);
});

registerCommand(commands, "reset", async (cmdName: string, ...args: string[]) => {
  return handlerReset(cmdName, ...args);
});

registerCommand(commands, "users", async (cmdName: string, ...args: string[]) => {
  return handlerUsers(cmdName, ...args);
});

registerCommand(
  commands,
  "addfeed",
  middlewareLoggedIn(handlerAddFeed),
);

registerCommand(commands, "feeds", async (cmdName: string, ...args: string[]) => {
  return handlerFeeds(cmdName, ...args);
});

registerCommand(commands, "agg", async (cmdName: string, ...args: string[]) => {
  return handlerAgg(cmdName, ...args);
});

registerCommand(
  commands,
  "follow",
  middlewareLoggedIn(handlerFollow),
);

registerCommand(
  commands,
  "following",
  middlewareLoggedIn(handlerFollowing),
);

registerCommand(
  commands,
  "unfollow",
  middlewareLoggedIn(handlerUnfollow),
);

registerCommand(
  commands,
  "browse",
  middlewareLoggedIn(handlerBrowse),
);

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error("No command provided");
    process.exit(1);
  }

  const cmdName = args[0];
  const cmdArgs = args.slice(1);

  try {
    await runCommand(commands, cmdName, ...cmdArgs);
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
  process.exit(0);
}
main();