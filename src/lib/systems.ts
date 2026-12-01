import { getCollection } from "astro:content";

export async function getSystems() {
	return (await getCollection("docs")).flatMap((entry) => {
		const system = entry.data.system;
		if (!system) return [];
		return [{ entry, system }];
	});
}
