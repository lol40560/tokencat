import { type Asset, frameAt } from "./manifest";
// Source pixels are always rendered at the same integer scale. The host reserves
// the largest logical envelope, so a prop cannot shrink or displace the cat.
export function play(
	canvas: HTMLCanvasElement,
	clip: Asset,
	zoom = 2,
	blink?: Asset,
) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return () => {};
	const { frame_width: w, frame_height: h, anchor_position: p } = clip;
	canvas.width = w;
	canvas.height = h;
	canvas.style.cssText = `width:${w * zoom}px;height:${h * zoom}px;max-height:none;image-rendering:pixelated;position:absolute;left:calc(50% - ${p.x * zoom}px);bottom:${(p.y + 1 - h) * zoom}px`;
	ctx.imageSmoothingEnabled = false;
	const wink = new Image();
	if (blink) wink.src = blink.src;
	const img = new Image(),
		media = matchMedia("(prefers-reduced-motion: reduce)");
	let visible = false,
		timer = 0,
		elapsed = 0,
		start = 0,
		loaded = false;
	function draw() {
		const ms = media.matches ? 0 : elapsed + performance.now() - start;
		const blinking = blink && wink.naturalWidth && ms % 6500 >= 6000;
		const index = frameAt(
			blinking ? blink : clip,
			blinking ? (ms % 6500) - 6000 : ms,
		);
		canvas.dataset.frame = String(index);
		ctx?.clearRect(0, 0, w, h);
		if (blinking) {
			const { frame_width: bw, frame_height: bh, anchor_position: bp } = blink;
			ctx?.drawImage(
				wink,
				index * bw,
				0,
				bw,
				bh,
				p.x - bp.x,
				p.y - bp.y,
				bw,
				bh,
			);
		} else ctx?.drawImage(img, index * w, 0, w, h, 0, 0, w, h);
		if (index === clip.frame_count - 1 && clip.loop_behavior !== "loop")
			clearInterval(timer);
	}
	function update() {
		if (start) elapsed += performance.now() - start;
		start = 0;
		clearInterval(timer);
		if (!loaded || document.hidden || !visible) return;
		start = performance.now();
		if (!media.matches && clip.frame_count > 1)
			timer = window.setInterval(draw, 33);
		draw();
	}
	const observer = new IntersectionObserver(([e]) => {
		visible = e.isIntersecting;
		update();
	});
	observer.observe(canvas);
	media.addEventListener("change", update);
	document.addEventListener("visibilitychange", update);
	img.onload = () => {
		loaded = true;
		update();
	};
	img.src = clip.src;
	return () => {
		observer.disconnect();
		clearInterval(timer);
		img.onload = null;
		media.removeEventListener("change", update);
		document.removeEventListener("visibilitychange", update);
	};
}
