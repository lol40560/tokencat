// Local-only runner. Keys flow directly from the local CLI into the child process.
import { execFileSync, spawn } from "node:child_process";
const cfg = JSON.parse(
	execFileSync("npx", ["-y", "supabase@3.6.0", "status", "-o", "json"], {
		encoding: "utf8",
	}),
);
if (cfg.API_URL !== "http://127.0.0.1:54321") throw Error("Local API required");
const testing = process.argv.includes("--test");
const child = spawn(
	testing ? "node" : "pnpm",
	testing
		? ["--import", "tsx", "tests/hall.mjs"]
		: ["--filter", "@tokencat/web", "start", "-p", "3377"],
	{
		stdio: "inherit",
		env: {
			...process.env,
			SUPABASE_URL: cfg.API_URL,
			SUPABASE_PUBLISHABLE_KEY: cfg.ANON_KEY,
			SUPABASE_SERVICE_ROLE_KEY: cfg.SERVICE_ROLE_KEY,
		},
	},
);
child.on("exit", (code) => {
	process.exitCode = code ?? 1;
});
