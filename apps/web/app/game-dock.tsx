import {
	type ReactNode,
	useEffect,
	useEffectEvent,
	useLayoutEffect,
	useRef,
	useState,
} from "react";

export const dockItems = [
	["World", "pet"],
	["Stats", "stats"],
	["Water", "environment"],
	["Arena", "leaderboard"],
	["Inventory", "achievements"],
	["Player", "profile"],
	["Settings", "settings"],
] as const;
const glyph = {
	World: "M1 7v7h5v-4h4v4h5V7h-2V5h-2V3H9V1H7v2H5v2H3v2z",
	Stats: "M1 9h3v5H1zM6 6h3v8H6zM11 2h3v12h-3z",
	Water: "M7 1h2v3h2v3h2v5h-2v2H5v-2H3V7h2V4h2zm-2 7v3h2V8z",
	Arena:
		"M3 2h10v2h2v5h-3v2h-3v2h3v2H4v-2h3v-2H4V9H1V4h2zm0 4v1h1V6zm9 0v1h1V6z",
	Inventory: "M3 2h10v2h2v10H1V4h2zm-2 5v2h5v2h4V9h5V7h-5v1H6V7z",
	Player: "M3 1h2v2h6V1h2v3h2v7h-2v3H3v-3H1V4h2zm1 6v2h2V7zm6 0v2h2V7z",
	Settings:
		"M6 1h4v3h2V3h2v3h2v4h-3v2h1v2h-4v2H6v-3H4v1H2v-4H0V6h3V4H2V2h4zm0 5v4h4V6z",
};
export function dockFor(route: string) {
	return (
		dockItems.find(([, key]) => route === key)?.[1] ??
		(
			{
				wrapped: "stats",
				providers: "stats",
				connect: "stats",
				public: "profile",
				friends: "profile",
				development: "settings",
			} as Record<string, string>
		)[route]
	);
}

export function GameDock({
	route,
	title,
	children,
	onNavigate,
}: {
	route: string;
	title: string;
	children: ReactNode;
	onNavigate: (route: string) => void;
}) {
	const open = route !== "dashboard";
	const selected = open ? dockFor(route) : "pet";
	const [shown, show] = useState(open);
	const [expanded, expand] = useState(false);
	const panel = useRef<HTMLDivElement>(null);
	const heading = useRef<HTMLHeadingElement>(null);
	const buttons = useRef(new Map<string, HTMLButtonElement>());
	const spring = useRef({ value: open ? 1 : 0, velocity: 0 });
	const source = useRef(selected);
	const lastFocused = useRef<string | undefined>(selected);
	const wasOpen = useRef(open);
	const origin = useRef({ x: 0, y: 0 });
	const swapFrom = useRef<{
		width: number;
		height: number;
		anchor: number;
	} | null>(null);

	const closeWindow = useEffectEvent(() => onNavigate("dashboard"));
	useEffect(() => {
		if (!open) return;
		function onEscape(event: KeyboardEvent) {
			if (event.key === "Escape" && !event.defaultPrevented) {
				event.preventDefault();
				closeWindow();
			}
		}
		document.addEventListener("keydown", onEscape);
		return () => document.removeEventListener("keydown", onEscape);
	}, [open]);

	useLayoutEffect(() => {
		if (open && heading.current?.textContent === title) {
			show(true);
			expand(false);
			source.current = selected;
			lastFocused.current = selected;
			heading.current?.focus({ preventScroll: true });
			const previous = swapFrom.current;
			const el = panel.current;
			if (
				previous &&
				el &&
				!matchMedia("(prefers-reduced-motion: reduce)").matches
			) {
				const next = el.getBoundingClientRect();
				const limited = (ratio: number) => Math.min(1.1, Math.max(0.88, ratio));
				el.getAnimations().forEach((animation) => {
					animation.cancel();
				});
				el.animate(
					[
						{
							scale: `${limited(previous.width / next.width)} ${limited(previous.height / next.height)}`,
							translate: `${previous.anchor * 0.045}px 7px`,
							opacity: 0.72,
						},
						{ scale: "1", translate: "0 0", opacity: 1 },
					],
					{ duration: 190, easing: "cubic-bezier(.2,.7,.25,1)" },
				);
			}
			swapFrom.current = null;
		} else if (wasOpen.current && lastFocused.current) {
			buttons.current.get(lastFocused.current)?.focus({ preventScroll: true });
		}
		wasOpen.current = open;
	}, [open, title, selected]);

	useLayoutEffect(() => {
		const el = panel.current;
		if (!el || (!shown && !open)) return;
		const target = open ? 1 : 0;
		const state = spring.current;
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let frame = 0;
		let deadline: ReturnType<typeof setTimeout> | undefined;
		let before = performance.now();
		function locate() {
			const button = buttons.current
				.get(source.current ?? "")
				?.getBoundingClientRect();
			const parent = el?.parentElement?.getBoundingClientRect();
			if (button && parent)
				origin.current = {
					x: button.left + button.width / 2 - (parent.left + parent.width / 2),
					y: button.top + button.height / 2 - (parent.top + parent.height / 2),
				};
		}
		function paint() {
			const distance = 1 - state.value;
			const { x, y } = origin.current;
			const scale =
				distance < 0
					? 1 - distance * 0.65
					: Math.max(0.75, 1 - distance * 0.25);
			el?.style.setProperty(
				"transform",
				`translate3d(${distance * x}px,${distance * y}px,0) scale(${scale})`,
			);
			el?.style.setProperty(
				"opacity",
				String(Math.min(1, Math.max(0, state.value * 1.9))),
			);
		}
		function finish() {
			cancelAnimationFrame(frame);
			clearTimeout(deadline);
			state.value = target;
			state.velocity = 0;
			paint();
			if (!open) show(false);
		}
		function tick(time: number) {
			if (reduced.matches || document.hidden) return finish();
			if (!open) {
				state.value = Math.max(
					0,
					state.value - Math.min(0.04, (time - before) / 1000) * 5,
				);
				state.velocity = 0;
				before = time;
				paint();
				if (!state.value) finish();
				else frame = requestAnimationFrame(tick);
				return;
			}
			let remaining = Math.min(0.04, (time - before) / 1000);
			before = time;
			while (remaining > 0) {
				const dt = Math.min(remaining, 1 / 120);
				state.velocity +=
					((380 * (target - state.value) - 23 * state.velocity) / 0.8) * dt;
				state.value += state.velocity * dt;
				remaining -= dt;
			}
			paint();
			if (
				Math.abs(state.value - target) < 0.001 &&
				Math.abs(state.velocity) < 0.01
			)
				finish();
			else frame = requestAnimationFrame(tick);
		}
		locate();
		if (
			reduced.matches ||
			document.hidden ||
			(state.value === target && state.velocity === 0)
		)
			finish();
		else {
			paint();
			frame = requestAnimationFrame(tick);
			deadline = setTimeout(finish, 650);
		}
		addEventListener("resize", locate);
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(deadline);
			removeEventListener("resize", locate);
		};
	}, [open, shown]);

	const content = useRef({ title, children, route });
	if (open) content.current = { title, children, route };
	return (
		<>
			<nav className="game-dock" aria-label="Game dock">
				{dockItems.map(([label, key]) => (
					<button
						key={key}
						aria-label={label}
						onKeyDown={(event) => {
							const offset =
								event.key === "ArrowRight"
									? 1
									: event.key === "ArrowLeft"
										? -1
										: 0;
							if (!offset) return;
							event.preventDefault();
							const i = dockItems.findIndex(([, id]) => id === key);
							buttons.current
								.get(
									dockItems[
										(i + offset + dockItems.length) % dockItems.length
									][1],
								)
								?.focus();
						}}
						type="button"
						ref={(el) => {
							if (el) buttons.current.set(key, el);
							else buttons.current.delete(key);
						}}
						aria-pressed={selected === key}
						aria-expanded={open && selected === key}
						onClick={(event) => {
							const rect = panel.current?.getBoundingClientRect();
							const button = event.currentTarget.getBoundingClientRect();
							if (open && selected !== key && rect)
								swapFrom.current = {
									width: rect.width,
									height: rect.height,
									anchor:
										button.left + button.width / 2 - rect.left - rect.width / 2,
								};
							onNavigate(open && selected === key ? "dashboard" : key);
						}}
					>
						<svg
							aria-hidden="true"
							viewBox="0 0 16 16"
							shapeRendering="crispEdges"
						>
							<path fill="currentColor" fillRule="evenodd" d={glyph[label]} />
						</svg>
						<span className="dock-tooltip" aria-hidden="true">
							{label}
						</span>
					</button>
				))}
			</nav>
			{(open || shown) && (
				<div
					className="game-window-position"
					data-kind={dockFor(content.current.route)}
					data-expanded={expanded}
				>
					<div
						className="game-window"
						ref={panel}
						role="dialog"
						aria-labelledby="game-window-title"
						inert={!open}
					>
						<div className="game-titlebar">
							<h1 id="game-window-title" ref={heading} tabIndex={-1}>
								{content.current.title}
							</h1>
							{selected !== "pet" && (
								<button
									type="button"
									aria-label={
										expanded ? "Restore window size" : "Expand window"
									}
									onClick={() => expand(!expanded)}
								>
									{expanded ? "−" : "□"}
								</button>
							)}
							<button
								type="button"
								aria-label="Close window"
								onClick={() => onNavigate("dashboard")}
							>
								×
							</button>
						</div>
						<div className="game-window-body" key={content.current.route}>
							{content.current.children}
						</div>
					</div>
				</div>
			)}
		</>
	);
}
