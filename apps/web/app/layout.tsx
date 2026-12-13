import "@fontsource/press-start-2p/latin-400.css";
import "@fontsource/pixelify-sans/latin-500.css";
import "@fontsource/pixelify-sans/latin-700.css";
import "./game.css";
export const metadata = {
	title: "TokenCat · Local AI usage",
	description: "Artificial intelligence. Natural stupidity.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
