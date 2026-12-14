import { animate } from "./mochi";
import { quip } from "../../../packages/humor-engine/browser";
export function companion(jokes: boolean) {
	const host = document.createElement("div");
	host.style.cssText =
		"all:initial!important;position:fixed!important;z-index:2147483000!important;pointer-events:none!important";
	const root = host.attachShadow({ mode: "closed" });
	const style = document.createElement("style");
	style.textContent =
		"div{position:relative;display:flex;align-items:center;pointer-events:auto}canvas{width:64px;image-rendering:pixelated;cursor:grab;touch-action:none}button{background:#edebd6;border:2px solid #30372b;color:#30372b;position:absolute;top:-9px;right:-10px;cursor:pointer}span{position:absolute;width:150px;bottom:74px;background:#edebd6;border:2px solid #30372b;padding:6px;font:13px monospace;color:#30372b;pointer-events:none}";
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
		timer = 0;
	function position() {
		if (!host.isConnected || document.hidden) return;
		x = Math.max(10, Math.min(x, innerWidth - 78));
		y = Math.max(12, Math.min(y, innerHeight - 72));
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
					(r.left < x + 76 &&
						r.right > x &&
						r.top < y + 66 &&
						r.bottom > y - 12))
			);
		});
		wrap.style.visibility = busy ? "hidden" : "visible";
	}
	cat.onpointerdown = (e) => {
		drag = true;
		cat.setPointerCapture(e.pointerId);
	};
	cat.onpointermove = (e) => {
		if (drag) {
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
			if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
				cat.animate(
					[
						{ transform: "translateY(0)" },
						{ transform: "translateY(-9px)" },
						{ transform: "translateY(0)" },
					],
					{ duration: 400, easing: "steps(4)" },
				);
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
