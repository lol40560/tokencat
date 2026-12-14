export default {
	devIndicators: false,
	poweredByHeader: false,
	outputFileTracingIncludes: { "/api/card/*": ["./public/art/**/*.png"] },
	async headers() {
		return [
			{
				source: "/:path*",
				headers: [
					{ key: "X-Content-Type-Options", value: "nosniff" },
					{ key: "Referrer-Policy", value: "no-referrer" },
					{
						key: "Content-Security-Policy",
						value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
					},
					{
						key: "Permissions-Policy",
						value: "camera=(), microphone=(), geolocation=()",
					},
				],
			},
		];
	},
};
