export const systemCategories = {
	"cpu-server": {
		path: "tjänster/cpu-servrar",
		topic: "tjänster",
	},
	"server": {
		path: "rootmanualen/machiner",
		topic: "machiner",
	},
} as const;

export type SystemCategory = keyof typeof systemCategories;

export const systemCategoryValues = Object.keys(systemCategories) as [
	SystemCategory,
	...SystemCategory[],
];

export const defaultSystemCategory = systemCategoryValues[0];
