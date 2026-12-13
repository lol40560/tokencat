import { useState } from "react";
import { states, reactions, type State } from "../../../packages/pet-engine";
import { World, layers, type Layer } from "../../../packages/ui/world";
export default function Lab() {
	const [state, set] = useState<State>("Idle"),
		[fps, speed] = useState(5),
		[loop, repeat] = useState(true),
		[night, dark] = useState(false),
		[grid, align] = useState(true),
		[hidden, hide] = useState<Layer[]>([]),
		[paused, pause] = useState(false),
		[manual, step] = useState(0);
	const [assets, updateAssets] = useState<Record<string, string>>({}),
		[error, warn] = useState("");
	function preview(file: File, key: string, w: number, h: number) {
		const url = URL.createObjectURL(file),
			img = new Image();
		img.onload = () => {
			if (img.width === w && img.height === h && file.type === "image/png") {
				updateAssets((prev) => ({ ...prev, [key]: url }));
				warn("");
			} else {
				URL.revokeObjectURL(url);
				warn("Wrong PNG layout");
			}
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			warn("Unreadable image");
		};
		img.src = url;
	}
	return (
		<>
			<h1>Sprite lab</h1>
			<World
				{...{
					state,
					fps,
					loop,
					night,
					grid,
					hidden,
					paused,
					manual,
					...assets,
				}}
				react={(e) => set(reactions[e])}
			/>
			<p>
				Development assets · {state} · anchor (16, 30) · {fps} FPS
			</p>
			<div className="row">
				{states.map((s) => (
					<button
						type="button"
						key={s}
						aria-pressed={state === s}
						onClick={() => set(s)}
					>
						{s}
					</button>
				))}
			</div>
			<section className="panel">
				<div className="row">
					<label>
						FPS{" "}
						<input
							type="range"
							min="1"
							max="30"
							value={fps}
							onChange={(e) => speed(+e.target.value)}
						/>
					</label>
					<label>
						<input
							type="checkbox"
							checked={night}
							onChange={() => dark(!night)}
						/>{" "}
						Night
					</label>
					<label>
						<input
							type="checkbox"
							checked={loop}
							onChange={() => repeat(!loop)}
						/>{" "}
						Loop
					</label>
					<label>
						<input
							type="checkbox"
							checked={grid}
							onChange={() => align(!grid)}
						/>{" "}
						Guides
					</label>
					<label>
						<input
							type="checkbox"
							checked={paused}
							onChange={() => pause(!paused)}
						/>{" "}
						Pause
					</label>
					<label>
						Frame {manual + 1}{" "}
						<input
							type="range"
							min="0"
							max="3"
							value={manual}
							onChange={(e) => {
								pause(true);
								step(+e.target.value);
							}}
						/>
					</label>
				</div>
				<p>Layers · use the window to toggle rain</p>
				<div className="row">
					{layers.map((l) => (
						<label key={l}>
							<input
								type="checkbox"
								checked={!hidden.includes(l)}
								onChange={() =>
									hide(
										hidden.includes(l)
											? hidden.filter((x) => x !== l)
											: [...hidden, l],
									)
								}
							/>
							{l}
						</label>
					))}
				</div>
				<p>Preview local PNG files · reload to reset</p>
				<label>
					Cat 1664 × 32{" "}
					<input
						type="file"
						accept="image/png"
						onChange={(e) => {
							const f = e.target.files?.[0];
							if (f) preview(f, "sheet", 1664, 32);
						}}
					/>
				</label>
				<label>
					Room 320 × 96{" "}
					<input
						type="file"
						accept="image/png"
						onChange={(e) => {
							const f = e.target.files?.[0];
							if (f) preview(f, "room", 320, 96);
						}}
					/>
				</label>
				<p role="alert">{error}</p>
			</section>
		</>
	);
}
