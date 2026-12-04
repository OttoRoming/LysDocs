import { type CollectionEntry, getCollection } from "astro:content";

export type System = NonNullable<CollectionEntry<"docs">["data"]["system"]>;
export type SystemMetadata = Map<string, { label: string; value: string }>;

export type SystemWithMetadata = {
	entry: CollectionEntry<"docs">;
	metadata: SystemMetadata;
	system: System;
};

export async function getSystemMetadata(
	name: string,
): Promise<SystemMetadata | undefined> {
	const [docs, netboxDevices] = await Promise.all([
		getCollection("docs"),
		getCollection("netboxDevices"),
	]);

	const normalizedName = name.toLowerCase();
	const entry = docs.find(
		(doc) =>
			doc.data.system !== undefined &&
			doc.data.title.toLowerCase() === normalizedName,
	);
	const system = entry?.data.system;
	if (!system) return undefined;

	const netboxData = netboxDevices.find(
		(device) => device.data.name === normalizedName,
	)?.data;

	const unfilteredMetadata = new Map<
		string,
		{ label: string; value: string | undefined }
	>([
		["hostname", { label: "Värdnamn", value: system.hostname }],
		["os", { label: "Operativsystem", value: system.os }],
		["arch", { label: "Arkitektur", value: system.arch }],
		[
			"model",
			{
				label: "Modell",
				value:
					[
						netboxData?.device_type.manufacturer.display,
						netboxData?.device_type.display,
					]
						.filter(Boolean)
						.join(" ") || system.model,
			},
		],
		["cpu", { label: "Processor", value: system.cpu }],
		["ram", { label: "Minne", value: system.ram }],
		["gpu", { label: "Grafikkort", value: system.gpu }],
		[
			"placement",
			{
				label: "Placering",
				value:
					[netboxData?.location?.display, netboxData?.rack?.display]
						.filter(Boolean)
						.join(", ") || system.placement,
			},
		],
		[
			"coolingMethod",
			{
				label: "Kylsystem",
				value: netboxData?.cooling_method?.label || system.coolingMethod,
			},
		],
		[
			"airflow",
			{
				label: "Luftflöde",
				value: netboxData?.airflow?.label || system.airflow,
			},
		],
		["namedAfter", { label: "Namngiven efter", value: system.namedAfter }],
		["admin", { label: "Ansvarig root", value: system.admin }],
	]);

	return new Map(
		[...unfilteredMetadata].filter(
			(entry): entry is [string, { label: string; value: string }] =>
				entry[1].value !== undefined,
		),
	);
}

export async function getSystems(): Promise<SystemWithMetadata[]> {
	const systems = await Promise.all(
		(await getCollection("docs")).map(async (entry) => {
			const system = entry.data.system;
			if (!system) return undefined;

			const metadata = await getSystemMetadata(entry.data.title);
			return metadata ? { entry, metadata, system } : undefined;
		}),
	);

	return systems.filter(
		(system): system is SystemWithMetadata => system !== undefined,
	);
}
