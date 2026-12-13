export const modes = [
	"Wholesome",
	"Brainrot",
	"Dark",
	"Existential",
	"Developer",
	"Corporate Satire",
	"Absurd",
	"Off",
] as const;
// First seven columns follow modes. Last four are low intensity alternatives.
const bank = {
	loading:
		"Warming the paw pads.|Buffering the lore.|The spinner outlived the roadmap.|Does time load us too?|Awaiting a very small promise.|Progress is in a meeting.|Teaching a spoon to compile.|One paw at a time.|Counting little squares.|The kettle is thinking.|Booting the biscuits.",
	empty:
		"A blank page has excellent posture.|No lore unlocked.|The archive has become a ghost town.|Is an empty box still storage?|An array at its ideal weight.|The pipeline has gone minimalist.|A tumbleweed requested access.|Nothing to dust yet.|Room for a first save.|Fresh paper smells like pixels.|The shelves are resting.",
	welcome:
		"I saved you a window seat.|New player just dropped.|Another soul for the terms of service.|Who created the player creator?|Hello, local world.|Welcome to unpaid onboarding.|Your starter potato is invisible.|The door was unlocked for you.|A small cat awaits instructions.|First day in the cartridge.|Pick a comfortable key.",
	connection:
		"A new friend for the cable drawer.|Adapter arc unlocked.|The dongles have formed a cartel.|Can two endpoints ever meet?|Handshake without the sweaty bits.|Synergy found a socket.|A plug adopted a cloud.|One more chair at the desk.|Cables enjoy company.|A port with a view.|Adapters like introductions.",
	tokens:
		"Little words in hiking boots.|The tokenizer ate the alphabet.|Punctuation pays rent here.|How many pieces make a thought?|Whitespace joined the bill.|Language has been itemized.|A comma split into twins.|Letters travel in packs.|The syllables are lining up.|Tiny tiles of text.|Even a space takes space.",
	prompts:
		"Good questions need snacks.|Certified yap protocol.|The cursor feeds at midnight.|Who asked the first question?|Another input seeks a return.|Questions are billable curiosity.|A question mark grew legs.|A curious key clicked.|Ideas waiting in line.|The keyboard has opinions.|A thought knocks twice.",
	value:
		"Keep the piggy bank cozy.|Wallet simulator unlocked.|The meter dreams in debt.|What is a penny worth to a machine?|Floating point meets floating rent.|Fictional dollars, real spreadsheets.|The calculator wants a tip.|A price tag in pencil.|Budget tea is brewing.|Coins in a pretend jar.|A quote wearing slippers.",
	environment:
		"A little shade for the servers.|Hydration side quest.|Every cloud has a cooling tower.|Where does a digital river end?|Water has no undo stack.|The sustainability deck needs watering.|A raindrop applied for remote work.|The fern likes footnotes.|Small drops, careful sums.|The river reads the fine print.|Clouds prefer a clear boundary.",
	leaderboard:
		"Room on the podium for naps.|Ranked yapping lobby.|The ladder leads to more ladders.|Who ranks the ranker?|Sorting humans is unstable.|Performance reviews with confetti.|First prize is a smaller podium.|Even last place gets a chair.|Ties make good scarves.|The scoreboard is on break.|The podium needs sweeping.",
	achievement:
		"A shiny thing for your shelf.|Badge goblin hours.|The trophy gathers premium dust.|Would a private medal still shine?|Achievement stored in a tiny boolean.|Recognition without compensation.|A sticker just earned a sticker.|Shelf space well spent.|A pocket-sized parade.|The ribbon fits your keyboard.|A little sparkle for later.",
	overnight:
		"The moon saved you a blanket.|Night shift lore.|The clock unionized against overtime.|When does tomorrow start compiling?|Midnight is a timezone bug.|Sleep is pending approval.|An owl filed a pull request.|The stars use dark mode.|Moonlight on the keys.|The pillow is hiring.|A bookmark until morning.",
	offline:
		"The room still has sunshine.|Wi-Fi left the chat.|The router has crossed the rainbow cable.|Is a disconnected node still a network?|Localhost is still home.|Connectivity took annual leave.|A pigeon is handling packets.|A quiet moment for cables.|The desk works unplugged.|Airplane mode without the peanuts.|The wire takes a nap.",
	error:
		"A small knot in the yarn.|Oops has entered the lobby.|Another byte for the graveyard.|Can a failure succeed at failing?|The happy path took a detour.|An opportunity for incident paperwork.|A semicolon fell down the stairs.|A hiccup in the gears.|The cartridge needs a second try.|One loose pixel.|The cat found a kink.",
	settings:
		"Make this corner yours.|Vibe sliders acquired.|Even chaos has preferences.|Who configures the self?|A config without YAML.|Personalization at enterprise scale.|The knobs have smaller knobs.|A dial for every mood.|A tidy little toolbox.|Adjust the seat first.|Your switches, your rules.",
	privacy:
		"A blanket for your bits.|Stealth mode energy.|The surveillance buffet is closed.|Can a secret have a backup?|The best request never leaves.|Analytics missed the invitation.|A curtain for your mouse.|Draw the little blinds.|Keep the notebook nearby.|Your desk has a door.|Hush goes the keyboard.",
	deletion:
		"A fresh start fits in one box.|Save file despawn ritual.|The recycle bin is hungry.|What remains after forgetting?|Garbage collection gets personal.|Offboarding the spreadsheet.|An eraser ate the instructions.|Check the drawer twice.|Pack a copy before leaving.|A clean slate needs a cloth.|Last call for keepsakes.",
	weekly:
		"Seven squares in a little row.|Weekly lore recap.|The calendar devours another page.|Why does Monday respawn?|Seven days, one rolling window.|A sprint in calendar clothing.|Thursday borrowed a hat.|Seven sunsets later.|A week in small print.|The calendar turns a tile.|A row of little mornings.",
	landing:
		"I kept your spot warm.|Lore before chores.|The cloud collects rent.|Do dreams count as local storage?|A cat with no dependencies on you.|Meet your new middle meow-nager.|A keyboard grew a roommate.|Pull up a chair.|The game fits on your desk.|A quiet room for loud ideas.|Your cartridge is ready.",
	footer:
		"Thanks for visiting the desk.|End credits speedrun.|The scroll ends here. The backlog lives.|Is the bottom a destination?|Reached EOF with paws intact.|This footer could have been an email.|A sock lives below the fold.|The cat signed in paw prints.|A little room at the end.|Time to stretch a paw.|The page folds here.",
};
export type Topic = keyof typeof bank;
export const lines = Object.values(bank).flatMap((row) => row.split("|"));
export function joke(
	topic: Topic,
	mode: string,
	intensity: number,
	seed: number,
	history: string[] = [],
) {
	const i = (modes as readonly string[]).indexOf(mode);
	if (i < 0 || i === 7 || !intensity) return "";
	const row = bank[topic]?.split("|");
	if (!row) return "";
	const options = [
		row[7 + (seed % 4)],
		row[7 + ((seed + 1) % 4)],
		row[7 + ((seed + 2) % 4)],
		row[7 + ((seed + 3) % 4)],
	];
	if (intensity === 2) options.unshift(row[i]);
	return options.find((line) => !history.includes(line)) ?? "";
}
