"use client";
import {
	useEffect,
	useRef,
	useState,
	type ComponentProps,
	type ReactNode,
	type CSSProperties,
} from "react";
export function PixelButton(props: ComponentProps<"button">) {
	return <button type="button" {...props} />;
}
export function PixelPanel({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<section className="panel">
			<h2>{title}</h2>
			{children}
		</section>
	);
}
export function PixelDialog({ children }: { children: ReactNode }) {
	return <div className="dialog">{children}</div>;
}
export function PixelTooltip({
	text,
	children,
}: {
	text: string;
	children: ReactNode;
}) {
	return (
		<details>
			<summary>{children}</summary>
			{text}
		</details>
	);
}
export function PixelBadge({ children }: { children: ReactNode }) {
	return <strong className="badge">{children}</strong>;
}
export function PixelProgressBar({ value }: { value: number }) {
	return (
		<div
			className="progress"
			role="img"
			aria-label={`${Math.round(value * 100)}%`}
		>
			<i style={{ width: `${value * 100}%` }} />
		</div>
	);
}
export function PixelTabs({
	items,
	value,
	onChange,
}: {
	items: string[];
	value: string;
	onChange: (x: string) => void;
}) {
	return (
		<div className="row">
			{items.map((x) => (
				<PixelButton
					key={x}
					aria-pressed={value === x}
					onClick={() => onChange(x)}
				>
					{x}
				</PixelButton>
			))}
		</div>
	);
}
type Point = { label: string; value: number | null };
export function PixelChart({ points }: { points: Point[] }) {
	const max = Math.max(1, ...points.map((p) => p.value ?? 0));
	return (
		<div className="chart">
			{points.map((p) => (
				<div key={p.label} title={`${p.label} · ${p.value ?? "Unknown"}`}>
					<i
						style={{
							height:
								p.value === null ? 0 : `${Math.ceil((100 * p.value) / max)}%`,
						}}
					/>
					<small>{p.label.slice(-2)}</small>
				</div>
			))}
		</div>
	);
}
export function PixelHeatmap({ points }: { points: Point[] }) {
	const max = Math.max(1, ...points.map((p) => p.value ?? 0));
	return (
		<div className="heat">
			{points.map((p) => (
				<i
					key={p.label}
					title={`${p.label} · ${p.value ?? "Unknown"}`}
					style={{
						background: p.value === null ? "transparent" : "var(--fill)",
						opacity: p.value === null ? 1 : 0.35 + (0.65 * p.value) / max,
					}}
				/>
			))}
		</div>
	);
}
export function PixelSprite({
	index = 0,
	fps = 3,
}: {
	index?: number;
	fps?: number;
}) {
	const ref = useRef<HTMLSpanElement>(null);
	const [active, play] = useState(false);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		let visible = false;
		function update() {
			play(visible && !document.hidden);
		}
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			update();
		});
		observer.observe(el);
		document.addEventListener("visibilitychange", update);
		return () => {
			observer.disconnect();
			document.removeEventListener("visibilitychange", update);
		};
	}, []);
	return (
		<span
			ref={ref}
			className="sprite"
			aria-hidden
			style={
				{
					backgroundImage: process.env.NEXT_PUBLIC_CAT
						? `url(${process.env.NEXT_PUBLIC_CAT})`
						: undefined,
					backgroundPositionX: -index * 256,
					"--end": `${-(index + 1) * 256}px`,
					animationDuration: `${4 / fps}s`,
					animationPlayState: active ? "running" : "paused",
				} as CSSProperties
			}
		/>
	);
}
export const PixelAvatar = PixelSprite;
export function PixelInventory({ items }: { items: string[] }) {
	return (
		<ul className="slots">
			{items.map((x) => (
				<li key={x}>{x}</li>
			))}
		</ul>
	);
}
export function PixelLeaderboard({ players }: { players: string[] }) {
	return (
		<ol>
			{players.map((x) => (
				<li key={x}>{x}</li>
			))}
		</ol>
	);
}
export function PixelToast({ children }: { children: ReactNode }) {
	return <p role="status">{children}</p>;
}
export function PixelDropdown(props: ComponentProps<"select">) {
	return <select {...props} />;
}
export function PixelSkeleton() {
	return <p className="loading">Loading…</p>;
}
export const PixelWindow = PixelPanel;
