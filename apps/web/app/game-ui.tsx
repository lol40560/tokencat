"use client";

import type { ComponentProps, ReactNode } from "react";

export function GameButton({
	variant = "default",
	size = "md",
	className = "",
	type = "button",
	...rest
}: ComponentProps<"button"> & {
	variant?: "default" | "primary" | "gold" | "ghost" | "danger";
	size?: "sm" | "md";
}) {
	return (
		<button
			type={type}
			data-variant={variant}
			data-size={size}
			className={className ? `game-btn ${className}` : "game-btn"}
			{...rest}
		/>
	);
}

export function GameTabs({
	items,
	value,
	onChange,
}: {
	items: readonly (string | { id: string; label: string; badge?: string })[];
	value: string;
	onChange: (id: string) => void;
	label?: string;
}) {
	return (
		<div className="game-tabs">
			{items.map((entry) => {
				const item =
					typeof entry === "string" ? { id: entry, label: entry } : entry;
				const active = value === item.id;
				return (
					<button
						key={item.id}
						type="button"
						aria-pressed={active}
						className="game-tab"
						onClick={() => onChange(item.id)}
					>
						<span>{item.label}</span>
						{item.badge && <span className="game-tab-badge">{item.badge}</span>}
					</button>
				);
			})}
		</div>
	);
}

export function GameSection({
	title,
	meta,
	icon,
	action,
	children,
	className = "",
}: {
	title: string;
	meta?: string;
	icon?: ReactNode;
	action?: ReactNode;
	children: ReactNode;
	className?: string;
}) {
	return (
		<section
			className={className ? `game-section ${className}` : "game-section"}
		>
			<div className="game-section-head">
				<h2 className="game-section-title">
					{icon}
					<span>{title}</span>
				</h2>
				{(meta || action) && (
					<div className="row" style={{ gap: 8 }}>
						{meta && <span className="game-section-meta">{meta}</span>}
						{action}
					</div>
				)}
			</div>
			{children}
		</section>
	);
}

export function GameStat({
	label,
	value,
	note,
	hero = false,
	tone = "default",
}: {
	label: string;
	value: ReactNode;
	note?: string;
	hero?: boolean;
	tone?: "default" | "water" | "gold";
}) {
	return (
		<div
			className="game-stat"
			data-hero={hero ? "true" : undefined}
			data-tone={tone}
		>
			<span className="game-stat-label">{label}</span>
			<strong className="game-stat-value">{value}</strong>
			{note && <span className="game-stat-note">{note}</span>}
		</div>
	);
}

export function GameList({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div className={className ? `game-list ${className}` : "game-list"}>
			{children}
		</div>
	);
}

export function GameListRow({
	label,
	sub,
	value,
	icon,
}: {
	label: ReactNode;
	sub?: string;
	value: ReactNode;
	icon?: ReactNode;
}) {
	return (
		<div className="game-list-row">
			{icon}
			<span className="game-list-key">
				{label}
				{sub && <small className="game-list-sub">{sub}</small>}
			</span>
			<strong className="game-list-val">{value}</strong>
		</div>
	);
}

export function GameTooltip({
	text,
	children,
	inline = true,
}: {
	text: string;
	children: ReactNode;
	inline?: boolean;
}) {
	if (inline) {
		return (
			<details className="game-disclosure">
				<summary>{children}</summary>
				<div style={{ marginTop: 6 }}>{text}</div>
			</details>
		);
	}
	return (
		<span className="game-tooltip-wrap">
			{children}
			<span className="game-tooltip-pop" role="tooltip">
				{text}
			</span>
		</span>
	);
}

export function GameInventorySlot({
	label,
	rarity = "common",
	locked = false,
	selected = false,
	icon,
	onClick,
}: {
	label: string;
	rarity?: "common" | "rare" | "outfit";
	locked?: boolean;
	selected?: boolean;
	icon: ReactNode;
	onClick: () => void;
}) {
	return (
		<button
			type="button"
			className="game-inv-slot"
			data-rarity={rarity}
			data-locked={locked ? "true" : undefined}
			aria-label={label}
			aria-pressed={selected}
			onClick={onClick}
		>
			{icon}
			<span className="game-inv-slot-pip" aria-hidden="true" />
		</button>
	);
}

export function GameScrollbar({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			className={className ? `game-scrollbar ${className}` : "game-scrollbar"}
		>
			{children}
		</div>
	);
}

export function GameToggle({
	label,
	description,
	checked,
	onChange,
	disabled = false,
}: {
	label: string;
	description?: string;
	checked: boolean;
	onChange: (next: boolean) => void;
	disabled?: boolean;
}) {
	return (
		<div className="game-toggle">
			<div className="game-toggle-text">
				<span className="game-toggle-label">{label}</span>
				{description && <span className="game-toggle-desc">{description}</span>}
			</div>
			<button
				type="button"
				role="switch"
				aria-checked={checked}
				aria-label={label}
				disabled={disabled}
				className="game-switch"
				onClick={() => onChange(!checked)}
			>
				<span className="game-switch-thumb" aria-hidden="true" />
			</button>
		</div>
	);
}

export { GameDock as GameWindow } from "./game-dock";
