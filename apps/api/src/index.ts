import { createApp } from "./app";
import { ensureSeedUser } from "./auth/users";
import { config } from "./config";

// The seed user must exist before anyone can sign in.
await ensureSeedUser();

createApp().listen(config.port, () => {
  console.log(`api listening on http://localhost:${config.port}`);
});
