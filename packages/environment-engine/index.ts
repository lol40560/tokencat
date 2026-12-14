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

export const registry = [
	{
		...reference,
		workload: "Gemini Apps text prompt · May 2025",
		basis: "Median energy × fleet intensities",
		boundary:
			"Serving, hosts, spare capacity and facility overhead. On-site consumption. Carbon includes market-based electricity and embodied emissions.",
		limitations:
			"No indirect water factor. The fleet median does not predict a specific prompt.",
	},
	{
		version: "openai-inference-us-2026-07-v1",
		provider: "OpenAI",
		published: "2026-12-09",
		workload: "ChatGPT and Codex mixed queries · July 2026",
		basis: "Arithmetic means · Table of resource distributions",
		method: "0.1% sample of queries traced to inference infrastructure.",
		boundary:
			"Data-center power including idle resources. Direct water across sampled sites. Grid water including hydropower and electricity emissions for US sites only.",
		limitations:
			"Different populations. Do not add these water estimates. Some site withdrawals were conservatively treated as consumption. A whole coding task is not a query.",
		source: "https://cdn.openai.com/pdf/inference-energy-and-water-use.pdf",
		wh: 2.9,
		directMl: 0.97,
		indirectMl: 11,
		gCO2e: 1.5,
	},
] as const;
export const independent = {
	published: "2025-03-26",
	version: "li-2025-v5",
	source: "https://arxiv.org/abs/2304.03271v5",
	basis:
		"Li et al. model site and grid water under regional and temporal assumptions. Their GPT-3 case is not a current chatbot conversion factor.",
};
export function scenario(index: number, n: number, days: 1 | 30) {
	const r = registry[index];
	if (
		!r ||
		!Number.isInteger(n) ||
		n < 1 ||
		n > 100000 ||
		![1, 30].includes(days)
	)
		throw Error("Invalid scenario");
	const count = n * days;
	return {
		label: "Hypothetical · not personal usage",
		count,
		version: r.version,
		wh: r.wh * count,
		directMl: r.directMl * count,
		bottles: (r.directMl * count) / 500,
		indirectMl: r.indirectMl === null ? null : r.indirectMl * count,
		gCO2e: r.gCO2e * count,
	};
}
