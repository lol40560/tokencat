import { useEffect, useState } from "react";
import { PixelAvatar } from "../../../packages/ui";
import { available } from "../../../packages/ui/assets";
import { GameButton, GameInventorySlot, GameSection } from "./game-ui";

const trophies = available.filter((item) => item.asset_id.startsWith("ach-"));
const outfit = ["cosmetic-collar-purple", "cosmetic-bell-gold"].flatMap((id) =>
	available.filter((item) => item.asset_id === id),
);

const descriptions: Record<string, string> = {
	"ach-independent-thought":
		"Trophy emblem from the Museum of Bad Decisions. Achievement rewards arrive in Milestone 5.",
	"ach-tokenmaxxer":
		"Trophy emblem for industrial-scale context window ambition. Preview only.",
	"ach-hydrological-liability":
		"Trophy emblem celebrating questionable cooling math. Preview only.",
	"ach-completely-cooked":
		"Trophy emblem for moments when Mochi stares into the CRT void. Preview only.",
	"cosmetic-collar-purple":
		"Mochi's signature purple collar from the canonical sprite composite.",
	"cosmetic-bell-gold":
		"Mochi's signature gold bell wearable from the canonical sprite composite.",
};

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
	const itemStatus = item ? status(item.asset_id) : "";
	return (
		<div className="game-inventory">
			<GameSection
				title="Achievements"
				meta={
					earned
						? `${earned.length}/${trophies.length} unlocked`
						: `${trophies.length} preview slots`
				}
			>
				<div className="game-inventory-grid">
					{trophies.map((a) => {
						const state = status(a.asset_id);
						return (
							<GameInventorySlot
								key={a.asset_id}
								rarity={a.asset_id === "ach-tokenmaxxer" ? "rare" : "common"}
								locked={state === "Locked"}
								selected={selected === a.asset_id}
								label={`${label(a.asset_id)} · ${state}`}
								icon={<PixelAvatar id={a.asset_id} size={40} />}
								onClick={() =>
									select(selected === a.asset_id ? "" : a.asset_id)
								}
							/>
						);
					})}
				</div>
			</GameSection>

			<GameSection title="Mochi’s outfit" meta="Canonical wearables">
				<div className="game-inventory-grid">
					{outfit.map((a) => (
						<GameInventorySlot
							key={a.asset_id}
							rarity="outfit"
							selected={selected === a.asset_id}
							label={`${label(a.asset_id)} · Outfit preview`}
							icon={<PixelAvatar id={a.asset_id} size={40} />}
							onClick={() => select(selected === a.asset_id ? "" : a.asset_id)}
						/>
					))}
				</div>
			</GameSection>

			{item ? (
				<section
					className="inventory-detail"
					aria-live="polite"
					aria-label="Item details"
				>
					<div className="inventory-detail-main">
						<PixelAvatar id={item.asset_id} size={52} />
						<div>
							<div className="row" style={{ gap: 8 }}>
								<strong>{label(item.asset_id)}</strong>
								<span
									className="game-badge"
									data-tone={
										itemStatus === "Unlocked"
											? "olive"
											: itemStatus === "Outfit preview"
												? "water"
												: "muted"
									}
								>
									{itemStatus}
								</span>
							</div>
							<small>
								{descriptions[item.asset_id] ??
									"Approved pixel-art inventory item preview."}
							</small>
						</div>
					</div>
					<GameButton
						size="sm"
						variant="ghost"
						onClick={() => select("")}
						aria-label="Close item details"
					>
						×
					</GameButton>
				</section>
			) : (
				<p className="game-prose" style={{ marginTop: 12 }}>
					{earned
						? "Select a slot to see its status."
						: "Collection preview · select a slot to inspect."}
				</p>
			)}
		</div>
	);
}
