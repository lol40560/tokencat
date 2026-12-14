import { defineConfig } from "wxt";
import { sites, origin } from "../../packages/shared/browser";
export default defineConfig({
	modules: ["@wxt-dev/module-react"],
	imports: false,
	manifest: {
		name: "TokenCat · The Dependency",
		description:
			"Count confirmed AI activity on sites you enable. Local by default with optional paired sync.",
		permissions: ["storage", "scripting"],
		optional_host_permissions: sites.map(origin),
		incognito: "not_allowed",
		minimum_chrome_version: "120",
		icons: { 16: "mochi.png" },
		action: { default_icon: "mochi.png" },
	},
});
