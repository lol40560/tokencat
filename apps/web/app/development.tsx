import { Pose } from "./poses";
export function Development({ report }: { report?: number[] }) {
	return (
		<section className="panel">
			<div className="row">
				<Pose state="philosophical" />
				<h2>We used AI to build an app that makes fun of people using AI.</h2>
			</div>
			<p>
				TokenCat project only · Founder-approved figures only. No project
				directories are scanned.
			</p>
			{["Recorded development tokens", "Observed development prompts"].map(
				(k, i) => (
					<div className="pair" key={k}>
						{k}
						<b>{report?.[i]?.toLocaleString("en-US") ?? "Not measured"}</b>
					</div>
				),
			)}
			<p>Water and carbon · Unknown</p>
		</section>
	);
}
