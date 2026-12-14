"use client";

import type { RefObject } from "react";
import type { Snapshot } from "../../../../packages/shared";
import type { BrowserSnapshot } from "../../../../packages/shared/browser";
import { modes } from "../../../../packages/humor-engine";
import { PixelDropdown } from "../../../../packages/ui";
import {
	GameButton,
	GameList,
	GameListRow,
	GameSection,
	GameTabs,
	GameToggle,
} from "../game-ui";

export type SettingsTab =
	"General" | "Tracking" | "Sync" | "Data" | "Privacy" | "Advanced";

export function SettingsWindow({
	tab,
	onTabChange,
	dark,
	onToggleTheme,
	analytics,
	onSwitchMode,
	mode,
	onChangeMode,
	level,
	onChangeLevel,
	sound,
	onToggleSound,
	motion,
	onToggleMotion,
	demo,
	data,
	browser,
	retention,
	onChangeRetention,
	fileInput,
	onFileSelected,
	onExport,
	onClear,
	onOpenPlayer,
}: {
	tab: SettingsTab;
	onTabChange: (next: SettingsTab) => void;
	dark: boolean;
	onToggleTheme: () => void;
	analytics: boolean;
	onSwitchMode: (analytics: boolean) => void;
	mode: string;
	onChangeMode: (next: string) => void;
	level: number;
	onChangeLevel: (next: number) => void;
	sound: boolean;
	onToggleSound: () => void;
	motion: boolean;
	onToggleMotion: (next: boolean) => void;
	demo: boolean;
	data: Snapshot | null;
	browser: BrowserSnapshot | null;
	retention: string;
	onChangeRetention: (limit: string) => void;
	fileInput: RefObject<HTMLInputElement | null>;
	onFileSelected: (file: File) => void;
	onExport: () => void;
	onClear: () => void;
	onOpenPlayer: () => void;
}) {
	return (
		<section className="game-settings">
			<GameTabs
				label="Settings categories"
				items={["General", "Tracking", "Sync", "Data", "Privacy", "Advanced"]}
				value={tab}
				onChange={(next) => onTabChange(next as SettingsTab)}
			/>

			{tab === "General" ? (
				<div className="game-section">
					<GameSection title="Display & Mode">
						<div className="row" style={{ gap: 10 }}>
							<GameButton aria-label="Toggle theme" onClick={onToggleTheme}>
								{dark ? "Day palette" : "Night palette"}
							</GameButton>
							<GameButton onClick={() => onSwitchMode(!analytics)}>
								{analytics ? "Game Mode" : "Analytics Mode"}
							</GameButton>
						</div>
					</GameSection>

					<GameSection title="Mochi Personality & Audio">
						<div className="row" style={{ gap: 12 }}>
							<label className="game-field" htmlFor="humor">
								Humor
								<PixelDropdown
									id="humor"
									value={mode}
									onChange={(e) => onChangeMode(e.target.value)}
								>
									{modes.map((m) => (
										<option key={m}>{m}</option>
									))}
								</PixelDropdown>
							</label>
							<label className="game-field" htmlFor="intensity">
								Intensity
								<PixelDropdown
									id="intensity"
									value={level}
									onChange={(e) => onChangeLevel(+e.target.value)}
								>
									<option value="0">Off</option>
									<option value="1">Gentle</option>
									<option value="2">Full</option>
								</PixelDropdown>
							</label>
						</div>

						<GameToggle
							label="Room animation"
							description="Animate Mochi, window weather, fireplace, and scene overlays."
							checked={motion}
							onChange={onToggleMotion}
						/>
						<GameToggle
							label="Room sound · this tab"
							description="Play soft 8-bit clicks when petting or watering Mochi."
							checked={sound}
							onChange={() => onToggleSound()}
						/>
					</GameSection>
				</div>
			) : tab === "Tracking" ? (
				<div className="game-section">
					<GameSection title="Local Collector" meta="Consent required">
						<p className="game-prose">
							Run from the repository root. Replace DIR with the JSONL directory
							you want to allow. Only use <code>--consent</code> if you agree to
							local parsing.
						</p>
						<pre>
							pnpm collect scan --consent --codex DIR --file usage.local.json
						</pre>
						<p className="game-prose">
							Use <code>--claude DIR</code> or <code>--antigravity DIR</code>{" "}
							for other adapters. Import the generated file in Settings &gt;
							Data. Agent and browser saves remain separate.
						</p>
					</GameSection>

					<GameSection title="The Dependency · Chromium">
						<p className="game-prose">
							In the TokenCat browser extension, allow each provider separately.
							Choose Export JSON, then import that file under Settings &gt;
							Data. A new browser export replaces the previous browser snapshot
							and preserves agent data.
						</p>
					</GameSection>
				</div>
			) : tab === "Sync" ? (
				<div className="game-section">
					<GameSection title="Opt-in Cloud Sync" meta="Off by default">
						<p className="game-prose">
							TokenCat runs 100% locally by default. Optional cloud sync and
							device pairing live inside the Player window, where each feed
							(browser and agent) requires explicit registration and consent.
						</p>
						<div className="row" style={{ gap: 10 }}>
							<GameButton variant="primary" onClick={onOpenPlayer}>
								Open Player &amp; Device Sync
							</GameButton>
						</div>
					</GameSection>
				</div>
			) : tab === "Data" ? (
				<div className="game-section">
					<GameSection
						title="Import & Export"
						meta={demo ? "Demo preview active" : "Local browser storage"}
					>
						<input
							hidden
							ref={fileInput}
							type="file"
							accept="application/json"
							onChange={(e) => {
								const file = e.target.files?.[0];
								if (file) onFileSelected(file);
								e.target.value = "";
							}}
						/>
						<div className="row" style={{ gap: 10 }}>
							<GameButton
								variant="primary"
								onClick={() => fileInput.current?.click()}
							>
								↑ Import JSON
							</GameButton>
							{data && !demo && (
								<GameButton onClick={onExport}>
									{browser ? "Export agents" : "Export"}
								</GameButton>
							)}
							{!data && !browser?.days.length && (
								<a className="game-btn" href="/dashboard?demo">
									Try demo
								</a>
							)}
						</div>
						<p className="game-prose">
							Accepts aggregate agent snapshots or <code>tokencat.browser</code>{" "}
							exports. Transcripts, prompts, and file paths are never stored.
						</p>
					</GameSection>

					<GameSection title="Retention">
						<label className="game-field">
							Browser retention
							<select
								aria-label="Browser retention"
								disabled={demo}
								value={retention}
								onChange={(e) => onChangeRetention(e.target.value)}
							>
								<option value="0">Until cleared</option>
								<option value="30">30 days</option>
								<option value="90">90 days</option>
								<option value="365">365 days</option>
							</select>
						</label>
						<p className="game-prose">
							Applied when opening a local save or importing a snapshot. Manage
							optional cloud saves in Player.
						</p>
					</GameSection>

					<GameSection title="Danger Zone">
						<div className="game-notice" data-tone="danger">
							<div
								className="row"
								style={{ justifyContent: "space-between", gap: 12 }}
							>
								<span>
									Permanently erase local usage snapshots, retention settings,
									and pending device keys from this browser.
								</span>
								<GameButton variant="danger" onClick={onClear}>
									Clear local data
								</GameButton>
							</div>
						</div>
					</GameSection>
				</div>
			) : tab === "Privacy" ? (
				<div className="game-section">
					<GameSection title="Privacy Guarantees">
						<GameList>
							<GameListRow
								label="Default mode"
								value="Local-only browser storage"
							/>
							<GameListRow
								label="Export schema"
								value="Aggregate daily counts only"
							/>
							<GameListRow
								label="Unknown metrics"
								value="Nullable (—), never guessed"
							/>
							<GameListRow
								label="Public rankings"
								value="Disabled / consent-gated"
							/>
						</GameList>
						<p className="game-prose">
							No prompt text, source code, or file paths are collected by the
							web app. Turning off public visibility in Player immediately
							blocks profile and SVG card access at the source.
						</p>
						<div className="row" style={{ gap: 10 }}>
							<GameButton onClick={onOpenPlayer}>
								Device pairing &amp; cloud privacy
							</GameButton>
						</div>
					</GameSection>
				</div>
			) : (
				<div className="game-section">
					<GameSection title="Local Diagnostics">
						<GameList>
							<GameListRow
								label="Agent daily groups"
								value={data ? String(data.days.length) : "0"}
							/>
							<GameListRow
								label="Browser daily groups"
								value={browser ? String(browser.days.length) : "0"}
							/>
							<GameListRow
								label="Timezone"
								value={data?.timezone ?? browser?.timezone ?? "UTC"}
							/>
							<GameListRow label="Demo mode" value={demo ? "Active" : "Off"} />
						</GameList>
					</GameSection>

					<GameSection title="Developer & Documentation Tools">
						<div className="row" style={{ gap: 10 }}>
							<a className="game-btn" href="/dev/sprite-lab">
								Sprite Lab
							</a>
							<a className="game-btn" href="/development">
								Development
							</a>
							<a className="game-btn" href="/connect">
								Collector guide
							</a>
						</div>
					</GameSection>
				</div>
			)}
		</section>
	);
}
