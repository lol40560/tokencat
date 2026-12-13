import fs from "node:fs";
const asset = (file) =>
	fs.existsSync(`public/art/${file}`) ? `/art/${file}` : "";
export default {
	devIndicators: false,
	env: {
		NEXT_PUBLIC_CAT: asset("cat.png"),
		NEXT_PUBLIC_ROOM: asset("room.png"),
	},
};
