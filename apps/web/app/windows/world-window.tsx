"use client";

import { PixelAvatar } from "../../../../packages/ui";
import { asset, mappings, resolveState } from "../../../../packages/ui/assets";
import { destinations } from "../destinations";
import { GameButton, GameSection } from "../game-ui";

export function WorldWindow({
	scene,
	rest,
	pose,
	state,
	onVisit,
	onPet,
	onTalk,
	onRest,
	onPreviewPose,
}: {
	scene: string;
	rest: boolean;
	pose: string;
	state: string;
	onVisit: (id: string) => void;
	onPet: () => void;
	onTalk: () => void;
	onRest: () => void;
	onPreviewPose: (next: string) => void;
}) {
	const current = destinations.find((d) => d.id === scene) ?? destinations[0];
	const activeClip = resolveState(pose || (rest ? "Sleeping" : state));

	return (
		<div className="game-section">
			<GameSection title="Destinations" meta={`Current · ${current.name}`}>
				<div className="destination-grid">
					{destinations.map((d) => {
						const here = scene === d.id;
						return (
							<button
								key={d.id}
								type="button"
								className="destination-card"
								aria-current={here ? "location" : undefined}
								onClick={() => onVisit(d.id)}
							>
								<div className="destination-thumb">
									{/* Native-resolution approved environment preview. */}
									{/* biome-ignore lint/performance/noImgElement: Pixel art is deliberately served at native resolution. */}
									<img
										src={asset(d.asset)?.src}
										width="320"
										height="180"
										alt=""
									/>
									{here && <span className="destination-here">Current</span>}
								</div>
								<div className="destination-meta">
									<strong>{d.name}</strong>
									<small>{d.note}</small>
								</div>
							</button>
						);
					})}
					<div className="destination-guide" aria-hidden="true">
						<div>
							<strong>Interactive Room</strong>
							<p style={{ marginTop: 4 }}>
								Click Mochi, the rain window, fireplace, TV, plant, or water
								bowl directly in the world canvas.
							</p>
						</div>
						<span className="game-badge" data-tone="muted">
							1x native pixel art
						</span>
					</div>
				</div>
			</GameSection>

			<GameSection title="Companion" meta={pose || (rest ? "Sleeping" : state)}>
				<div className="pet-care-bar">
					<div className="pet-care-id">
						<PixelAvatar id="mascot_portrait" size={44} />
						<div>
							<strong
								style={{
									display: "block",
									font: "700 16px/1.15 var(--pixel)",
								}}
							>
								Mochi
							</strong>
							<span className="game-prose" style={{ fontSize: 13 }}>
								{activeClip.fallback ? "Static pose" : "Animated"} ·{" "}
								{rest ? "Resting" : "Awake"}
							</span>
						</div>
					</div>
					<div className="pet-care-actions">
						<GameButton variant="primary" size="sm" onClick={onPet}>
							Pet
						</GameButton>
						<GameButton size="sm" onClick={onTalk}>
							Talk
						</GameButton>
						<GameButton
							size="sm"
							variant={rest ? "gold" : "default"}
							onClick={onRest}
						>
							{rest ? "Wake" : "Rest"}
						</GameButton>
					</div>
				</div>

				<details className="game-disclosure">
					<summary>Inspect Mochi</summary>
					<div
						className="row"
						style={{ gap: 10, marginTop: 8, alignItems: "center" }}
					>
						<label className="game-field" style={{ flex: 1 }}>
							Mochi animation
							<select
								aria-label="Mochi animation"
								value={pose}
								onChange={(e) => onPreviewPose(e.target.value)}
							>
								<option value="">Auto</option>
								{Object.keys(mappings).map((k) => (
									<option key={k} value={k}>
										{k}
									</option>
								))}
							</select>
						</label>
						<span className="game-badge" data-tone="olive">
							{activeClip.fallback ? "Static pose" : "Animated"}
						</span>
					</div>
				</details>
			</GameSection>
		</div>
	);
}
