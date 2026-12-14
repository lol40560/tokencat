import pack from "../art.json";
import { frameAt, type Asset } from "../../../packages/ui/manifest";
const art = pack as Asset[];
export const icon = (name: string) => art.find((x) => x.asset_id === name);
export function animate(canvas: HTMLCanvasElement, state: string) {
	const a = icon(`cat-${state}`) ?? icon("mascot_idle");
	const ctx = canvas.getContext("2d");
	if (!ctx || !a) return () => {};
	const img = new Image();
	const { frame_width: w, frame_height: h, anchor_position: p } = a;
	canvas.width = w;
	canvas.height = h;
	ctx.imageSmoothingEnabled = false;
	const start = performance.now();
	let timer = 0;
	function draw() {
		if (!ctx || !a || document.hidden) return;
		const f = frameAt(a, performance.now() - start);
		ctx.clearRect(0, 0, w, h);
		ctx.drawImage(img, f * w, 0, w, h, 0, 0, w, h);
	}
	canvas.style.transformOrigin = `${(100 * p.x) / w}% ${(100 * p.y) / h}%`;
	document.addEventListener("visibilitychange", draw);
	img.onload = () => {
		draw();
		if (
			a.frame_count > 1 &&
			!matchMedia("(prefers-reduced-motion: reduce)").matches
		)
			timer = window.setInterval(draw, 33);
	};
	img.src = a.src;
	return () => {
		document.removeEventListener("visibilitychange", draw);
		img.onload = null;
		clearInterval(timer);
	};
}
