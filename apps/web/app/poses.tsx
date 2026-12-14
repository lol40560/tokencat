import { useRef, useEffect, useState } from "react";
import { available, resolveState } from "../../../packages/ui/assets";
import { play } from "../../../packages/ui/play";
export function Pose({ state }: { state: string }) {
	const ref = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		const a = resolveState(state).clip;
		if (a && ref.current) return play(ref.current, a);
	}, [state]);
	return (
		<span
			style={{
				display: "inline-block",
				width: 128,
				height: 96,
				position: "relative",
			}}
		>
			<canvas ref={ref} aria-label={state} />
		</span>
	);
}
export function Gallery() {
	const [version, replay] = useState(0);
	return (
		<section className="panel" id="poses">
			<div className="pair">
				<h2>Canonical motion</h2>
				<button type="button" onClick={() => replay(version + 1)}>
					Replay
				</button>
			</div>
			<div key={version} className="poses">
				{available
					.filter((a) => a.asset_id.startsWith("cat-"))
					.map((a) => (
						<div key={a.asset_id}>
							<Pose state={a.asset_id.slice(4)} />
							<b>{a.asset_id.slice(4)}</b>
							<small>
								{a.frame_width}×{a.frame_height} · {a.frame_count} frames
							</small>
						</div>
					))}
			</div>
		</section>
	);
}
