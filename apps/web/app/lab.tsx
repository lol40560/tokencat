import { useState } from "react";
import { states, reactions } from "../../../packages/pet-engine";
import { World, layers, type Layer } from "../../../packages/ui/world";
import {
	all,
	available,
	asset,
	resolveState,
	mappings,
} from "../../../packages/ui/assets";
import type { Asset } from "../../../packages/ui/manifest";
import { PixelAvatar } from "../../../packages/ui";
const choices = [
	...new Set([
		...states,
		...Object.keys(mappings).map(
			(s) => s[0].toUpperCase() + s.slice(1).replaceAll("-", " "),
		),
		...available
			.filter((a) => a.asset_id.startsWith("cat-"))
			.map(
				(a) =>
					a.asset_id[4].toUpperCase() +
					a.asset_id.slice(5).replaceAll("-", " "),
			),
	]),
];
const wearables = available.filter((a) => a.layer_slot?.startsWith("neck_"));
import { Gallery } from "./poses";
export default function Lab() {
	const [state, set] = useState<string>("Idle"),
		[fps, speed] = useState<number>(),
		[loop, repeat] = useState<boolean>(),
		[night, dark] = useState(false),
		[grid, align] = useState(false),
		[hidden, hide] = useState<Layer[]>([]),
		[paused, pause] = useState(false),
		[manual, step] = useState(0);
	const [chosen, select] = useState(""),
		[local, load] = useState<Asset>(),
		[room, backdrop] = useState<string>(),
		[error, warn] = useState(""),
		[equipped, equip] = useState(wearables.map((x) => x.asset_id)),
		[modular, toggle] = useState(false);
	const mapping = resolveState(state);
	const target = all.find((a) => a.asset_id === mapping.id);
	const selected = asset(chosen);
	const bg = selected?.asset_id.startsWith("headquarters-");
	const override = local ?? (bg ? undefined : selected);
	const clip = override ?? mapping.clip;
	const inspected = local ?? selected ?? mapping.clip;
	const rate = fps ?? clip?.fps ?? 0;
	const looping = loop ?? clip?.loop_behavior === "loop";
	const frames = clip?.frame_count ?? 1;
	const info = inspected ?? clip;
	function reset() {
		speed(undefined);
		repeat(undefined);
		step(0);
		pause(false);
		select("");
		if (local) URL.revokeObjectURL(local.src);
		load(undefined);
		warn("");
	}
	function change(s: string) {
		reset();
		set(s);
	}
	function preview(file: File, isRoom: boolean) {
		const url = URL.createObjectURL(file),
			img = new Image();
		img.onload = () => {
			if (file.type !== "image/png" || !clip) {
				warn("Choose a PNG file");
				URL.revokeObjectURL(url);
				return;
			}
			if (isRoom) {
				if (room) URL.revokeObjectURL(room);
				backdrop(url);
				return;
			}
			const w = clip.frame_width;
			if (img.width % w || img.height !== clip.frame_height) {
				warn(`Expected horizontal cells of ${w} × ${clip.frame_height}`);
				URL.revokeObjectURL(url);
				return;
			}
			reset();
			load({
				...clip,
				src: url,
				filename: "Local tab only",
				asset_id: "Local sheet",
				production_status: "Unreviewed preview",
				native_dimensions: `${img.width}x${img.height}`,
				default_layers: undefined,
				frame_count: img.width / w,
				frame_durations_ms: undefined,
				fps: clip.fps || 5,
				loop_behavior: "loop",
				original: [],
				preview: [],
			});
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			warn("Unreadable PNG");
		};
		img.src = url;
	}
	return (
		<>
			<div className="heading">
				<h1>Asset Inspector</h1>
				<span>
					Sprite Lab · {available.length} approved ·{" "}
					{all.filter((a) => a.issue).length} validation errors
				</span>
			</div>
			<div className="inspect">
				<div>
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
							override,
							room,
						}}
						equipped={modular ? equipped : undefined}
						react={(e) => change(reactions[e])}
					/>
					<div className="row">
						{choices.map((s) => (
							<button
								type="button"
								key={s}
								aria-pressed={state === s && !override}
								onClick={() => change(s)}
							>
								{s}
							</button>
						))}
					</div>
					<p>
						{state} · {mapping.status}{" "}
						{mapping.fallback && !override ? "→ canonical static fallback" : ""}
					</p>
				</div>
				<section className="panel">
					<h2>{inspected?.asset_id ?? "Unavailable"}</h2>
					<code>{inspected?.filename}</code>
					<p>
						{inspected?.src?.startsWith("/") ? inspected.src : "Local preview"}
					</p>
					<p>
						{inspected?.production_status} · {inspected?.native_dimensions} px
					</p>
					<p>
						{info?.frame_count} frame(s) · {info?.frame_width} ×{" "}
						{info?.frame_height} · anchor ({info?.anchor_position?.x},{" "}
						{info?.anchor_position?.y})
					</p>
					<p>
						Timing ·{" "}
						{(!fps && clip?.frame_durations_ms
							? clip.frame_durations_ms.join(" / ")
							: undefined) ?? (rate ? Math.round(1000 / rate) : "static")}{" "}
						{rate || clip?.frame_durations_ms ? "ms" : ""}
					</p>
					<p>
						Original GIF ·{" "}
						{(override ?? target)?.original.join(" / ") || "unavailable"}
					</p>
					<div className="row">
						<label>
							FPS {rate}{" "}
							<input
								type="range"
								min="1"
								max="30"
								value={rate || 1}
								onChange={(e) => speed(+e.target.value)}
							/>
						</label>
						<label>
							Frame {manual + 1}{" "}
							<input
								type="range"
								min="0"
								max={Math.max(1, frames - 1)}
								value={manual}
								onChange={(e) => {
									pause(true);
									step(Math.min(frames - 1, +e.target.value));
								}}
								onKeyDown={() => pause(true)}
							/>
						</label>
						<label>
							<input
								type="checkbox"
								checked={night}
								onChange={() => {
									dark(!night);
									backdrop(undefined);
									if (bg) select("");
								}}
							/>{" "}
							Night
						</label>
						<label>
							<input
								type="checkbox"
								checked={looping}
								onChange={() => repeat(!looping)}
							/>{" "}
							Loop
						</label>
						<label>
							<input
								type="checkbox"
								checked={grid}
								onChange={() => align(!grid)}
							/>{" "}
							Pixel grid + anchor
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
							<input
								type="checkbox"
								checked={modular}
								onChange={() => {
									change("Idle");
									select("mascot_idle");
									toggle(!modular);
								}}
							/>{" "}
							Separate body layers
						</label>
						{modular &&
							clip?.default_layers &&
							wearables.map((w) => (
								<label key={w.asset_id}>
									<input
										type="checkbox"
										checked={equipped.includes(w.asset_id)}
										onChange={() =>
											equip(
												equipped.includes(w.asset_id)
													? equipped.filter((i) => i !== w.asset_id)
													: [...equipped, w.asset_id],
											)
										}
									/>
									{w.layer_slot}
								</label>
							))}
					</div>
				</section>
			</div>
			<section className="panel">
                <Gallery/>
				<h2>Production assets</h2>
				<div className="row assets">
					{available.map((a) => (
						<button
							type="button"
							key={a.asset_id}
							aria-pressed={chosen === a.asset_id}
							onClick={() => {
								reset();
								select(a.asset_id);
								if (a.asset_id.startsWith("headquarters-")) {
									dark(a.asset_id.endsWith("night"));
									backdrop(undefined);
								}
							}}
						>
							{a.frame_count === 1 && <PixelAvatar id={a.asset_id} size={32} />}
							{a.asset_id}
						</button>
					))}
				</div>
				<h3>Legacy · blocked</h3>
				{all
					.filter((a) => a.production_status === "legacy")
					.map((a) => (
						<p key={a.asset_id}>
							{a.asset_id} · {a.native_dimensions} · {a.frame_count} frames ·{" "}
							{a.fps} FPS · preview GIF {a.preview.join(" / ")} ms
						</p>
					))}
				<p>
					Missing ·{" "}
					{choices
						.filter((s) => resolveState(s).status === "missing")
						.join(", ")}
				</p>
				{all
					.filter(
						(a) => a.issue || (!a.src && a.production_status !== "legacy"),
					)
					.map((a) => (
						<p key={a.asset_id}>
							{a.filename} · {a.issue || a.production_status}
						</p>
					))}
			</section>
			<section className="panel">
				<h2>Room layers</h2>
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
				<p>
					Preview in this tab only. Match the current cell dimensions. Reload to
					reset.
				</p>
				<label>
					Local sheet{" "}
					<input
						type="file"
						accept="image/png"
						onChange={(e) => {
							const f = e.target.files?.[0];
							if (f) preview(f, false);
						}}
					/>
				</label>
				<label>
					Room{" "}
					<input
						type="file"
						accept="image/png"
						onChange={(e) => {
							const f = e.target.files?.[0];
							if (f) preview(f, true);
						}}
					/>
				</label>
				<p role="alert">{error}</p>
			</section>
		</>
	);
}
