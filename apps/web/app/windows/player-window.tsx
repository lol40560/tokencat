"use client";

import { PixelAvatar } from "../../../../packages/ui";
import { available } from "../../../../packages/ui/assets";
import { Arena } from "../arena";
import { GameSection } from "../game-ui";

const crests = available.filter((a) => a.asset_id.startsWith("faction-"));

const factionNames: Record<string, string> = {
	"faction-peoples-republic-of-gpt": "People's Republic of GPT",
	"faction-church-of-anthropic": "Church of Anthropic",
	"faction-order-of-technical-debt": "Order of Technical Debt",
	"faction-autonomous-republic": "Autonomous Republic",
	"faction-anti-newton-society": "Anti-Newton Society",
	"faction-twin-kingdom": "Twin Kingdom",
};

export function PlayerWindow({
	route,
	player,
	demo,
}: {
	route: string;
	player?: string;
	demo: boolean;
}) {
	if (demo) {
		return (
			<div className="game-section">
				<div className="player-sheet-header">
					<div className="player-sheet-id">
						<PixelAvatar id="mascot_portrait" size={64} />
						<div>
							<strong
								style={{
									display: "block",
									font: "700 18px/1.2 var(--pixel)",
								}}
							>
								Demo Adventurer
							</strong>
							<span className="game-prose" style={{ fontSize: 13 }}>
								Synthetic preview · no account bound
							</span>
						</div>
					</div>
					<span className="game-badge" data-tone="muted">
						Cloud disabled in demo
					</span>
				</div>
				<div className="game-notice">
					Cloud tools are disabled in demo mode. Exit demo from the top-right
					badge to sign in or configure device sync.
				</div>
				{route === "profile" && (
					<GameSection title="Faction crests" meta={`${crests.length} orders`}>
						<div className="crest-gallery">
							{crests.map((a) => (
								<figure key={a.asset_id} className="crest-tile">
									<PixelAvatar id={a.asset_id} size={44} />
									<figcaption>
										{factionNames[a.asset_id] ??
											a.asset_id.slice(8).replaceAll("-", " ")}
									</figcaption>
								</figure>
							))}
						</div>
					</GameSection>
				)}
			</div>
		);
	}

	return (
		<div className="game-section">
			<Arena key={player ?? route} route={route} player={player} />
			{route === "profile" && (
				<GameSection title="Faction crests" meta={`${crests.length} orders`}>
					<div className="crest-gallery">
						{crests.map((a) => (
							<figure key={a.asset_id} className="crest-tile">
								<PixelAvatar id={a.asset_id} size={44} />
								<figcaption>
									{factionNames[a.asset_id] ??
										a.asset_id.slice(8).replaceAll("-", " ")}
								</figcaption>
							</figure>
						))}
					</div>
				</GameSection>
			)}
		</div>
	);
}
