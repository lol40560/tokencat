import { useEffect, useState } from "react";
import { PixelAvatar } from "../../../packages/ui";
import { available } from "../../../packages/ui/assets";

const trophies = available.filter((item) => item.asset_id.startsWith("ach-"));
const outfit = ["cosmetic-collar-purple", "cosmetic-bell-gold"].flatMap((id) =>
	available.filter((item) => item.asset_id === id),
);

export function GameInventory({ demo }: { demo: boolean }) {
	const [earned, setEarned] = useState<string[] | null>(null);
	const [selected, select] = useState("");
	useEffect(() => {
		if (demo) return;
		const abort = new AbortController();
		void (async () => {
			try {
				const session = JSON.parse(
					sessionStorage.getItem("tokencat-auth") ?? "null",
				);
				if (!session?.access_token) return;
				const res = await fetch("/api/hall", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${session.access_token}`,
					},
					body: JSON.stringify({ op: "account", data: {} }),
					signal: abort.signal,
				});
				if (res.ok) {
					const account = await res.json();
					if (Array.isArray(account.achievements))
						setEarned(account.achievements);
				}
			} catch {
				/* The local preview remains available. */
			}
		})();
		return () => abort.abort();
	}, [demo]);
	function status(id: string) {
		if (id.startsWith("cosmetic-")) return "Outfit preview";
		if (demo || !earned) return "Preview";
		return earned.includes(id) ? "Unlocked" : "Locked";
	}
	function label(id: string) {
		return id.replace(/^(ach|cosmetic)-/, "").replaceAll("-", " ");
	}
	const item = [...trophies, ...outfit].find((x) => x.asset_id === selected);
	return (
		<div className="game-inventory">
			<h2>Achievements</h2>
			<div className="inventory-slots">
				{trophies.map((a) => (
					<button
						type="button"
						key={a.asset_id}
						data-kind="trophy"
						aria-label={`${label(a.asset_id)} · ${status(a.asset_id)}`}
						aria-pressed={selected === a.asset_id}
						data-locked={status(a.asset_id) === "Locked"}
						onClick={() => select(selected === a.asset_id ? "" : a.asset_id)}
					>
						<PixelAvatar id={a.asset_id} size={36} />
						<span className="slot-mark" aria-hidden="true" />
					</button>
				))}
			</div>
			<h2>Mochi’s outfit</h2>
			<div className="inventory-slots">
				{outfit.map((a) => (
					<button
						type="button"
						key={a.asset_id}
						data-kind="outfit"
						aria-label={`${label(a.asset_id)} · Outfit preview`}
						aria-pressed={selected === a.asset_id}
						onClick={() => select(selected === a.asset_id ? "" : a.asset_id)}
					>
						<PixelAvatar id={a.asset_id} size={36} />
						<span className="slot-mark" aria-hidden="true" />
					</button>
				))}
			</div>
			{item ? (
				<section
					className="inventory-detail"
					aria-live="polite"
					aria-label="Item details"
				>
					<div>
						<strong>{label(item.asset_id)}</strong>
						<small>{status(item.asset_id)}</small>
					</div>
					<button
						type="button"
						onClick={() => select("")}
						aria-label="Close item details"
					>
						×
					</button>
				</section>
			) : (
				<p>
					{earned
						? "Select a slot to see its status."
						: "Collection preview · select a slot to inspect."}
				</p>
			)}
		</div>
	);
}
