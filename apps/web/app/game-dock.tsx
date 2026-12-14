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

export const glyph: Record<(typeof dockItems)[number][0], string> = {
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
				connect: "settings",
				public: "profile",
				friends: "profile",
				development: "settings",
			} as Record<string, string>
		)[route]
	);
}

function dockIndex(kind?: string) {
	return dockItems.findIndex(([, key]) => key === kind);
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
		prevKind?: string;
		nextKind?: string;
		width: number;
		height: number;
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

	const locateOrigin = useEffectEvent(() => {
		const el = panel.current;
		const button = buttons.current
			.get(source.current ?? "")
			?.getBoundingClientRect();
		const parent = el?.parentElement?.getBoundingClientRect();
		if (button && parent) {
			origin.current = {
				x: button.left + button.width / 2 - (parent.left + parent.width / 2),
				y: button.top + button.height / 2 - (parent.top + parent.height / 2),
			};
		}
	});

	useLayoutEffect(() => {
		if (open && heading.current?.textContent === title) {
			show(true);
			expand(false);
			source.current = selected;
			lastFocused.current = selected;
			locateOrigin();
			heading.current?.focus({ preventScroll: true });
			const previous = swapFrom.current;
			const el = panel.current;
			if (
				previous &&
				el &&
				!matchMedia("(prefers-reduced-motion: reduce)").matches
			) {
				const prevI = dockIndex(previous.prevKind);
				const nextI = dockIndex(previous.nextKind);
				const dir = nextI >= prevI ? 1 : -1;
				el.getAnimations().forEach((animation) => {
					animation.cancel();
				});
				el.animate(
					[
						{
							transform: `translate3d(${dir * 18}px, 6px, 0) scale(0.965)`,
							opacity: 0.78,
						},
						{
							transform: "translate3d(0px, 0px, 0) scale(1)",
							opacity: 1,
						},
					],
					{
						duration: 210,
						easing: "cubic-bezier(0.22, 1, 0.36, 1)",
						fill: "none",
					},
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

		function paint() {
			const distance = 1 - state.value;
			const { x, y } = origin.current;
			const scale =
				distance < 0
					? 1 - distance * 0.55
					: Math.max(0.54, 1 - distance * 0.46);
			el?.style.setProperty(
				"transform",
				`translate3d(${distance * x}px,${distance * y}px,0) scale(${scale})`,
			);
			el?.style.setProperty(
				"opacity",
				String(Math.min(1, Math.max(0, state.value * 2.1))),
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
			let remaining = Math.min(0.04, (time - before) / 1000);
			before = time;
			if (!open) {
				state.value = Math.max(0, state.value - remaining * 6.2);
				state.velocity = 0;
				paint();
				if (state.value <= 0.005) finish();
				else frame = requestAnimationFrame(tick);
				return;
			}
			while (remaining > 0) {
				const dt = Math.min(remaining, 1 / 120);
				state.velocity +=
					((410 * (target - state.value) - 23 * state.velocity) / 0.85) * dt;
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

		locateOrigin();
		if (
			reduced.matches ||
			document.hidden ||
			(state.value === target && state.velocity === 0)
		) {
			finish();
		} else {
			paint();
			frame = requestAnimationFrame(tick);
			deadline = setTimeout(finish, 720);
		}
		addEventListener("resize", locateOrigin);
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(deadline);
			removeEventListener("resize", locateOrigin);
		};
	}, [open, shown]);

	const content = useRef({ title, children, route });
	if (open) content.current = { title, children, route };
	const activeKind = dockFor(content.current.route);
	const activeDockLabel =
		dockItems.find(([, key]) => key === activeKind)?.[0] ?? "World";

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
						onClick={() => {
							const rect = panel.current?.getBoundingClientRect();
							if (open && selected !== key && rect) {
								swapFrom.current = {
									prevKind: selected,
									nextKind: key,
									width: rect.width,
									height: rect.height,
								};
							}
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
				<div className="game-window-overlay">
					<div
						className="game-window-position"
						data-kind={activeKind}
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
								<svg
									className="game-titlebar-icon"
									aria-hidden="true"
									viewBox="0 0 16 16"
									shapeRendering="crispEdges"
								>
									<path
										fill="currentColor"
										fillRule="evenodd"
										d={glyph[activeDockLabel]}
									/>
								</svg>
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
										<svg
											aria-hidden="true"
											viewBox="0 0 12 12"
											shapeRendering="crispEdges"
										>
											<path
												fill="currentColor"
												fillRule="evenodd"
												d={
													expanded
														? "M4 1h7v7H9V3H4zM1 4h7v7H1zm2 2v3h3V6z"
														: "M1 1h10v10H1zm2 3v5h6V4z"
												}
											/>
										</svg>
									</button>
								)}
								<button
									type="button"
									aria-label="Close window"
									onClick={() => onNavigate("dashboard")}
								>
									<svg
										aria-hidden="true"
										viewBox="0 0 12 12"
										shapeRendering="crispEdges"
									>
										<path
											fill="currentColor"
											d="M2 2h2v1h1v1h2V3h1V2h2v2H9v1H8v2h1v1h1v2H8V9H7V8H5v1H4v1H2V8h1V7h1V5H3V4H2z"
										/>
									</svg>
								</button>
							</div>
							<div className="game-window-body game-scrollbar" key={activeKind}>
								{content.current.children}
							</div>
						</div>
					</div>
				</div>
			)}
		</>
	);
}
