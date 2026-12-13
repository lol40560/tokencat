"use client";
import type { ComponentProps, ReactNode } from "react";
import { asset } from "./assets";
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
	id = "mascot_idle",
	size = 48,
	label = "",
}: {
	id?: string;
	size?: number;
	label?: string;
}) {
	const part = asset(id);
	if (!part) return null;
	return (
		<img
			className="sprite"
			src={part.src}
			width={size}
			height={Math.round((size * part.frame_height) / part.frame_width)}
			alt={label}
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
