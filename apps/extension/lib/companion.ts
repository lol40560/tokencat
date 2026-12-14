import { animate, poses } from "./mochi";
import { quip } from "../../../packages/humor-engine/browser";
export function companion(jokes: boolean) {
	const host = document.createElement("div");
	host.style.cssText =
		"all:initial!important;position:fixed!important;z-index:2147483000!important;pointer-events:none!important";
	const root = host.attachShadow({ mode: "closed" });
	const style = document.createElement("style");
	style.textContent =
		"div{position:relative;width:64px;height:64px;display:flex;align-items:center;pointer-events:auto}canvas{width:64px;image-rendering:pixelated;cursor:grab;touch-action:none}button{background:#edebd6;border:2px solid #30372b;color:#30372b;position:absolute;top:-30px;right:-30px;cursor:pointer}span{position:absolute;width:150px;bottom:102px;background:#edebd6;border:2px solid #30372b;padding:6px;font:13px monospace;color:#30372b;pointer-events:none}";
	const wrap = document.createElement("div"),
		cat = document.createElement("canvas"),
		close = document.createElement("button"),
		line = document.createElement("span");
	close.type = "button";
	close.textContent = "×";
	close.ariaLabel = "Hide Mochi";
	cat.ariaLabel = "Drag Mochi";
	line.hidden = true;
	wrap.append(cat, close, line);
	root.append(style, wrap);
	document.body.append(host);
	let stop = animate(cat, "idle"),
		x = 16,
		y = innerHeight - 170,
		drag = false,
		count = 0,
		timer = 0,
		demo = -1,
		moved = false;
	cat.title = "Click for a pose · drag to move";
	cat.onclick = () => {
		if (moved) return;
		clearTimeout(timer);
		stop();
		line.hidden = true;
		demo = (demo + 1) % poses.length;
		stop = animate(cat, poses[demo]);
		host.dataset.pose = poses[demo];
		timer = window.setTimeout(() => {
			stop();
			stop = animate(cat, "idle");
			demo = -1;
			delete host.dataset.pose;
		}, 5000);
	};
	function position() {
		if (!host.isConnected || document.hidden) return;
		x = Math.max(34, Math.min(x, innerWidth - 98));
		y = Math.max(42, Math.min(y, innerHeight - 72));
		host.style.setProperty("left", `${x}px`, "important");
		host.style.setProperty("top", `${y}px`, "important");
		line.style.left = x > innerWidth / 2 ? "-118px" : "0px";
		if (drag) return;
		const bubble = line.getBoundingClientRect();
		const busy = [
			...document.querySelectorAll(
				'button,a,input,textarea,[role="button"],[contenteditable="true"],[role="dialog"]',
			),
		].some((e) => {
			const r = e.getBoundingClientRect();
			return (
				r.width &&
				r.height &&
				((!line.hidden &&
					r.left < bubble.right &&
					r.right > bubble.left &&
					r.top < bubble.bottom &&
					r.bottom > bubble.top) ||
					(r.left < x + 98 &&
						r.right > x - 34 &&
						r.top < y + 66 &&
						r.bottom > y - 42))
			);
		});
		wrap.style.visibility = busy ? "hidden" : "visible";
	}
	cat.onpointerdown = (e) => {
		drag = true;
		moved = false;
		cat.setPointerCapture(e.pointerId);
	};
	cat.onpointermove = (e) => {
		if (drag) {
			moved = true;
			x = e.clientX - 32;
			y = e.clientY - 32;
			position();
		}
	};
	cat.onlostpointercapture = () => {
		drag = false;
		position();
	};
	const check = window.setInterval(position, 900);
	window.addEventListener("resize", position);
	document.addEventListener("visibilitychange", position);
	document.addEventListener("scroll", position, true);
	function remove() {
		window.removeEventListener("resize", position);
		document.removeEventListener("visibilitychange", position);
		document.removeEventListener("scroll", position, true);
		host.remove();
		clearInterval(check);
		clearTimeout(timer);
		stop();
	}
	close.onclick = remove;
	position();
	return {
		remove,
		react(retry: boolean) {
			if (!host.isConnected || document.hidden) return;
			stop();
			stop = animate(cat, "celebrating");
			line.textContent = quip(retry ? "retry" : "prompt", count);
			line.hidden = !jokes || count++ % 3 !== 0 || y < 172;
			position();
			clearTimeout(timer);
			timer = window.setTimeout(() => {
				line.hidden = true;
				stop();
				stop = animate(cat, "idle");
			}, 2800);
		},
	};
}
