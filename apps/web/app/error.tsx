"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
	return (
		<main>
			<h1>Cartridge error</h1>
			<button type="button" onClick={reset}>
				Retry
			</button>
		</main>
	);
}
