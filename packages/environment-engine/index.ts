export const reference = {
	version: "gemini-apps-2025-05-v1",
	provider: "Gemini Apps",
	workload: "median text prompt",
	published: "2025-08-21",
	source:
		"https://cloud.google.com/blog/products/infrastructure/measuring-the-environmental-impact-of-ai-inference",
	boundary:
		"Full-stack serving including idle capacity, hosts and facility overhead. On-site cooling consumption, not withdrawal.",
	method: "May 2025 fleet measurements and average intensity factors",
	basis: "Median energy per text prompt",
	limitations:
		"Historical population reference only. Not a personal measurement or an agent task.",
	wh: 0.24,
	directMl: 0.26,
	indirectMl: null,
	gCO2e: 0.03,
};
export function impact(workload: string) {
	return workload === "gemini-apps-median-text-may-2025"
		? { coverage: 1, ...reference }
		: { coverage: 0, directMl: null, indirectMl: null, wh: null, gCO2e: null };
}
