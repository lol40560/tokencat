"use client";
import { useEffect, useRef, useState } from "react";
import type { reactions } from "../pet-engine";
import { asset, available, resolveState, composition } from "./assets";
import { frameAt, type Asset } from "./manifest";
const ink = "#30372b",
	wood = "#b87d50",
	tan = "#edbb77",
	leaf = "#77915c",
	green = "#bbcb9d",
	cream = "#fffae0",
	blue = "#9dbfcc",
	red = "#bd6250",
	gold = "#ffda65";
export const layers = [
	"clouds",
	"stars",
	"meteor",
	"rain",
	"server",
	"monitor",
	"fan",
	"droplets",
	"plants",
	"fire",
	"clock",
	"tv",
] as const;
export type Layer = (typeof layers)[number];
const visibleLayers: Layer[] = [];
const overlayLayers = available.filter((a) => a.overlay_placements?.length);
const rooms = available.filter(
	(a) => a.filename.includes("/environments/") && a.frame_count === 1,
);
const walkingBounds: Record<string, number> = {
	"headquarters-day": 23,
	"headquarters-night": 20,
	"env-data-center": 28,
	"env-dry-lake": 31,
	"env-hall-of-shame": 23,
	"env-achievement-museum": 23,
};

export function World({
	state,
	react,
	fps,
	loop,
	night = false,
	hidden = visibleLayers,
	grid = false,
	override,
	equipped,
	room,
	paused = false,
	manual = 0,
	autonomous = false,
	gameCamera = false,
	petCue = 0,
	speech = "",
}: {
	state: string;
	react: (e: keyof typeof reactions) => void;
	fps?: number;
	loop?: boolean;
	night?: boolean;
	hidden?: Layer[];
	grid?: boolean;
	override?: Asset;
	equipped?: string[];
	room?: string;
	paused?: boolean;
	manual?: number;
	autonomous?: boolean;
	gameCamera?: boolean;
	petCue?: number;
	speech?: string;
}) {
	const ref = useRef<HTMLCanvasElement>(null);
	const hotspot = useRef<HTMLButtonElement>(null);
	const bubble = useRef<HTMLDivElement>(null);
	const petX = useRef(160);
	const petAt = useRef(-100);
	const walking = useRef(false);
	const cache = useRef(new Map<string, HTMLImageElement>());
	const env =
		rooms.find((a) => a.src === room)?.asset_id ??
		(night ? "headquarters-night" : "headquarters-day");
	const headquarters = env.startsWith("headquarters-");
	const [rain, setRain] = useState(false);
	const [tv, setTv] = useState(true);
	const [fire, setFire] = useState(true);
	const [active, setActive] = useState(false);
	const [motion, setMotion] = useState(true);
	const elapsed = useRef(0);
	const start = useRef(0);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const media = matchMedia("(prefers-reduced-motion: reduce)");
		let visible = false;
		function update() {
			setActive(visible && !document.hidden);
			setMotion(!media.matches);
		}
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			update();
		});
		observer.observe(el);
		document.addEventListener("visibilitychange", update);
		media.addEventListener("change", update);
		return () => {
			observer.disconnect();
			document.removeEventListener("visibilitychange", update);
			media.removeEventListener("change", update);
		};
	}, []);
	useEffect(() => {
		if (petCue) petAt.current = elapsed.current;
	}, [petCue]);

	useEffect(() => {
		start.current = elapsed.current;
	}, [state, override, loop]);
	useEffect(() => {
		const canvas = ref.current,
			ctx = canvas?.getContext("2d");
		if (!ctx) return;
		const c = ctx;
		c.imageSmoothingEnabled = false;
		const images = cache.current;
		let alive = true;
		function image(src?: string) {
			if (!src) return;
			let img = images.get(src);
			if (!img) {
				img = new Image();
				images.set(src, img);

				img.src = src;
			}
			if (!img.complete)
				img.onload = () => {
					if (alive) draw();
				};
			return img.naturalWidth ? img : undefined;
		}
		const on = (name: Layer) => !hidden.includes(name);
		function box(x: number, y: number, w: number, h: number, color: string) {
			c.fillStyle = color;
			c.fillRect(Math.round(x), Math.round(y), w, h);
		}
		function rect(x: number, y: number, w: number, h: number, color: string) {
			box(x, y, w, h, ink);
			box(x + 1, y + 1, w - 2, h - 2, color);
		}
		function draw() {
			const t = elapsed.current,
				f = Math.floor(t * 5),
				now = new Date();
			const bg =
				image(
					room ?? asset(night ? "headquarters-night" : "headquarters-day")?.src,
				) ?? image(asset("headquarters-day")?.src);
			box(0, 0, 320, 180, night ? ink : cream);
			if (bg) {
				const scale = Math.min(320 / bg.width, 180 / bg.height);
				c.drawImage(
					bg,
					Math.round((320 - bg.width * scale) / 2),
					Math.round((180 - bg.height * scale) / 2),
					Math.round(bg.width * scale),
					Math.round(bg.height * scale),
				);
			}
			if (headquarters) {
				// Clip weather separately to each window pane. Avoid frames and plant.
				const wx = night ? 174 : 89,
					wy = night ? 22 : 16;
				c.save();
				c.beginPath();
				if (night) {
					for (const dx of [0, 13, 27, 40])
						for (const dy of [0, 21]) c.rect(wx + dx, wy + dy, 10, 16);
				} else {
					c.rect(wx, wy, 50, 21);
					c.rect(wx, wy + 29, 34, 19);
				}
				c.clip();
				if (night && on("stars"))
					for (let i = 0; i < 13; i++)
						box(
							wx + ((i * 29) % 50),
							wy + ((i * 11) % 39),
							1,
							1,
							(f + i) % 4 ? blue : cream,
						);
				if (night && on("meteor") && t % 8 < 1)
					for (let i = 0; i < 6; i++)
						box(
							wx + 45 - (t % 8) * 38 + i,
							wy + (t % 8) * 17 - i / 2,
							2,
							1,
							cream,
						);
				if (on("clouds")) {
					const x = wx + ((t * 3) % 80) - 24;
					box(x, wy + 9, 20, 2, night ? "#414c41" : cream);
					box(x + 5, wy + 7, 11, 2, night ? "#414c41" : cream);
				}
				if (rain && on("rain"))
					for (let i = 0; i < 32; i++)
						box(wx + ((i * 7) % 50), wy + ((i * 19 + t * 46) % 50), 1, 4, blue);
				c.restore();
				// Follow the slant of the CRT glass and the power light on the tower.
				const mx = night ? 53 : 39,
					my = night ? 69 : 82;
				if (on("monitor"))
					for (let i = 0; i < 3; i++)
						for (let x = 0; x < 3 + ((i * 4 + f) % 8); x++)
							box(mx + x, my + 3 * i - Math.floor(x * 0.5), 1, 1, green);
				if (!gameCamera && on("server"))
					box(night ? 38 : 25, night ? 146 : 162, 2, 1, f % 4 ? green : gold);
				if (!gameCamera && on("fan"))
					for (let i = 0; i < 4; i++)
						box(
							(night ? 36 : 21) + Math.cos(t * 4 + (i * Math.PI) / 2) * 3,
							(night ? 138 : 155) + Math.sin(t * 4 + (i * Math.PI) / 2) * 3,
							1,
							1,
							leaf,
						);
				if (on("plants")) {
					const x = night ? 216 : 130,
						y = night ? 52 : 50;
					box(x + Math.round(Math.sin(t * 2)), y, 3, 2, green);
					box(x + 3, y - 1, 2, 2, leaf);
				}
				// Retain the original movable fireplace and television on the free right wall.
				const floor = night ? 100 : 116;
				const trim = night ? "#4e5b45" : wood;
				rect(239, floor - 33, 36, 34, trim);
				rect(243, floor - 26, 28, 25, "#1c2119");
				rect(237, floor - 34, 40, 5, trim);
				box(239, floor - 33, 36, 1, night ? leaf : tan);
				if (on("fire") && fire)
					for (let i = 0; i < 10; i++) {
						const h = 6 + ((i * 7 + Math.floor(f / 2) * 3) % 11);
						box(247 + i * 2, floor - 4 - h, 2, h, gameCamera ? "#aa573f" : red);
						box(247 + i * 2, floor + 1 - h, 2, h - 5, gold);
						box(247 + i * 2, floor - 5 - ((i * 5 + f) % 19), 1, 1, gold);
					}
				rect(242, floor - 54, 30, 20, trim);
				rect(244, floor - 52, 21, 16, "#1c2119");
				box(267, floor - 50, 2, 2, cream);
				box(267, floor - 46, 2, 2, red);
				if (on("tv") && tv) {
					box(245, floor - 51, 19, 14, blue);
					for (let i = 0; i < 4; i++)
						box(245, floor - 50 + i * 4, 19, 1, "#5c7d8c");
					box(246 + (f % 14), floor - 47, 3, 3, cream);
				}
				if (on("clock")) {
					const x = night ? 130 : 215,
						y = night ? 54 : 61;
					rect(x, y, 21, 9, "#1c2119");
					const digits = [
						31599, 11415, 29671, 29647, 23497, 31183, 31215, 29257, 31727,
						31695, 1040,
					];
					[...now.toTimeString().slice(0, 5)].forEach((d, i) => {
						const bits = digits[d === ":" ? 10 : Number(d)];
						for (let j = 0; j < 15; j++)
							if (bits & (1 << (14 - j)))
								box(
									x + 1 + i * 4 + (j % 3),
									y + 2 + Math.floor(j / 3),
									1,
									1,
									gold,
								);
					});
				}
				const water = image(asset("item-water-drop")?.src);
				if (gameCamera) {
					// A shallow ceramic bowl sits on the floor in the same native space as the furniture.
					box(205, 149, 17, 1, night ? "#222922" : "#936e62");
					box(206, 143, 13, 7, ink);
					box(204, 144, 17, 3, ink);
					box(205, 145, 15, 2, "#70929b");
					box(207, 147, 11, 2, "#a79279");
					box(208, 147, 9, 1, "#c8b18d");
					if (on("droplets")) box(208 + (f % 5), 144, 3, 1, "#bcdbdf");
				} else {
					if (water) c.drawImage(water, 201, 132);
					if (on("droplets")) box(208, 121 + (f % 11), 2, 3, blue);
				}
				if (state === "Error" || state === "Offline")
					for (let i = 0; i < 6; i++)
						box(
							mx + 12 + Math.sin(i + f) * 4,
							my - 23 - ((i * 4 + f) % 23),
							4,
							4,
							"#999786",
						);
			}
			for (const layer of overlayLayers) {
				const type = {
					"envanim-server-lights": "server",
					"envanim-cooling-fans": "fan",
					"envanim-water-ripples": "droplets",
					"envanim-arena-sparkles": "stars",
				}[layer.asset_id] as Layer;
				if (!on(type)) continue;
				for (const { env: scene, x, y, scale } of layer.overlay_placements ??
					[]) {
					if (scene !== env) continue;
					const sheet = image(layer.src);
					if (!sheet) continue;
					const { frame_width: w, frame_height: h } = layer;
					c.drawImage(
						sheet,
						frameAt(layer, t * 1000) * w,
						0,
						w,
						h,
						x,
						y,
						Math.round(w * scale),
						Math.round(h * scale),
					);
				}
			}
			const water = image(asset("item-water-drop")?.src);
			if (state === "Celebrating" && (!gameCamera || t - petAt.current > 2.4))
				for (let i = 0; i < 28; i++)
					box(
						122 + ((i * 17) % 78),
						66 + ((i * 7 + f * 3) % 72),
						2,
						2,
						[gold, cream, red][i % 3],
					);
			const seconds = t - start.current;
			const slot = t % 28;
			const live = autonomous && !paused && motion && !override;
			const canRoam = live && state === "Idle";
			const spread = walkingBounds[env] ?? 20;
			const target = slot < 9 ? -spread : slot < 18 ? spread : 0;
			const drift = target - (petX.current - 160);
			const roam = canRoam && Math.abs(drift) > 1;
			const effective = roam
				? "Walk"
				: canRoam && slot >= 20 && slot < 21
					? "Confused"
					: canRoam && slot >= 22 && slot < 24
						? "Philosophical"
						: canRoam && slot >= 25 && slot < 27 && headquarters
							? "Drinking"
							: state;
			const blinking =
				effective.toLowerCase() === "idle" &&
				!paused &&
				motion &&
				t % 6 > 5.5 &&
				asset("cat-blink") &&
				!override;
			const resolved = resolveState(blinking ? "Blink" : effective);
			let clip = override ?? resolved.clip;
			if (clip && !image(clip.src)) clip = asset("mascot_idle");
			if (!clip) return;
			const x =
				(autonomous ? Math.round(petX.current) : 160) +
				(!autonomous && state === "Walk"
					? Math.round(Math.sin(t * 2) * 20)
					: 0) +
				(state === "Error" && motion && resolved.fallback ? (f % 3) - 1 : 0);
			const ground = gameCamera && env === "env-hall-of-shame" ? 145 : 151;
			const y =
				ground -
				(resolved.fallback && !override && !paused && motion
					? state === "Celebrating"
						? (f % 2) * 5
						: Math.floor(t * 2) % 2
					: 0);
			const scale = gameCamera
				? 1
				: Math.max(
						1,
						Math.min(
							2,
							Math.floor(135 / clip.frame_height),
							Math.floor(140 / clip.frame_width),
						),
					);
			if (hotspot.current) {
				hotspot.current.style.left = `${x / 3.2}%`;
				if (gameCamera) hotspot.current.style.top = `${(ground - 14) / 1.8}%`;
			}
			if (bubble.current) {
				bubble.current.style.left = `${x / 3.2}%`;
				bubble.current.style.top = `${(ground - 38) / 1.8}%`;
			}
			const sincePet = t - petAt.current;
			canvas?.setAttribute(
				"data-petting",
				String(gameCamera && motion && !paused && sincePet < 0.85),
			);
			if (gameCamera && motion && !paused && sincePet < 0.85) {
				const hy = Math.round(y - 31 - sincePet * 14);
				box(x + 5, hy, 2, 2, "#d28382");
				box(x + 9, hy, 2, 2, "#d28382");
				box(x + 4, hy + 2, 8, 2, "#d28382");
				box(x + 5, hy + 4, 6, 1, "#d28382");
				box(x + 6, hy + 5, 4, 1, "#d28382");
				box(x + 7, hy + 6, 2, 1, "#d28382");
			}
			canvas?.setAttribute("data-sprite-scale", String(scale));
			canvas?.setAttribute("data-environment", env);
			canvas?.setAttribute("data-pet-x", String(x));
			const index = paused
				? Math.min(manual, clip.frame_count - 1)
				: frameAt(clip, (blinking ? (t % 6) - 5.5 : seconds) * 1000, fps, loop);
			canvas?.setAttribute("data-clip", clip.asset_id);
			canvas?.setAttribute("data-frame", String(index));
			for (const part of composition(clip, equipped)) {
				const img = image(part.src);
				if (!img) continue;
				const { frame_width: w, frame_height: h, anchor_position: a } = part;
				c.save();
				const flip = autonomous && effective === "Walk" && walking.current;
				if (flip) {
					c.translate(x * 2, 0);
					c.scale(-1, 1);
				}
				c.drawImage(
					img,
					(index % part.frame_count) * w,
					0,
					w,
					h,
					x - a.x * scale,
					y - a.y * scale,
					w * scale,
					h * scale,
				);
				c.restore();
			}
			if (state === "Coding" || state === "Drinking") {
				const badge =
					state === "Drinking" ? water : image(asset("item-gpu")?.src);
				if (badge && resolved.fallback) c.drawImage(badge, x - 8, 78 + (f % 2));
			}
			if (grid) {
				const left = x - clip.anchor_position.x * scale,
					top = y - clip.anchor_position.y * scale;
				const width = clip.frame_width * scale,
					height = clip.frame_height * scale;
				for (let i = 0; i <= width; i += scale)
					box(left + i, top, 1, height, "#a395bb55");
				for (let j = 0; j <= height; j += scale)
					box(left, top + j, width, 1, "#a395bb55");
				box(x - 9, y, 19, 1, red);
				box(x, y - 9, 1, 19, red);
			}
		}
		image(asset("cat-blink")?.src);
		if (autonomous) {
			for (const item of [...rooms, ...overlayLayers]) image(item.src);
		}
		draw();
		if (!active)
			return () => {
				alive = false;
			};
		const timer = setInterval(
			() => {
				if (motion && !paused) {
					elapsed.current += 1 / 30;
					if (autonomous && state === "Idle" && !override) {
						const slot = elapsed.current % 28;
						const spread = walkingBounds[env] ?? 20;
						const target = 160 + (slot < 9 ? -spread : slot < 18 ? spread : 0);
						const delta = target - petX.current;
						walking.current = delta < 0;
						petX.current += Math.sign(delta) * Math.min(Math.abs(delta), 0.38);
					}
				}
				draw();
			},
			motion && !paused ? 1000 / 30 : 60000,
		);
		return () => {
			alive = false;
			clearInterval(timer);
		};
	}, [
		state,
		active,
		motion,
		grid,
		hidden,
		rain,
		fire,
		tv,
		override,
		room,
		fps,
		loop,
		night,
		paused,
		manual,
		equipped,
		autonomous,
		gameCamera,
		env,
		headquarters,
	]);
	const actions = [
		[
			"Fireplace",
			257,
			night ? 84 : 100,
			() => {
				setFire(!fire);
				react("fire");
			},
		],
		["Window rain", night ? 192 : 104, night ? 41 : 34, () => setRain(!rain)],
		["Pet the cat", 160, gameCamera ? 137 : 121, () => react("pet")],
		[
			"Water",
			gameCamera ? 213 : 209,
			gameCamera ? 145 : 140,
			() => react("water"),
		],
		[
			"Television",
			257,
			night ? 56 : 72,
			() => {
				setTv(!tv);
				react("tv");
			},
		],
		["Plant", night ? 217 : 132, night ? 56 : 56, () => react("plant")],
	] as const;
	return (
		<div className="world">
			<canvas
				ref={ref}
				width={320}
				height={180}
				aria-label={`Headquarters · ${state} · ${night ? "night" : "day"}`}
			/>
			{gameCamera && (
				<div ref={bubble} className="game-dialogue" aria-live="polite">
					{speech && <span>{speech}</span>}
				</div>
			)}
			{actions
				.filter(([label]) => headquarters || label === "Pet the cat")
				.map(([label, x, y, handler]) => (
					<button
						key={label}
						ref={label === "Pet the cat" ? hotspot : undefined}
						type="button"
						aria-label={label}
						title={gameCamera ? undefined : label}
						style={{
							left: `${(label === "Pet the cat" ? petX.current : x) / 3.2}%`,
							top: `${y / 1.8}%`,
							width:
								label === "Pet the cat" ? (gameCamera ? "12%" : "18%") : "8%",
							height:
								label === "Pet the cat" ? (gameCamera ? "23%" : "32%") : "13%",
						}}
						onClick={handler}
					/>
				))}
		</div>
	);
}
