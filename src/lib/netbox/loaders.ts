import type { Loader } from "astro/loaders";
import ky from "ky";

import { netboxDeviceSchema, netboxDevicesResponseSchema } from "./schema";

export function netboxDevicesLoader(options: { base_url: string }) {
	return {
		name: "netbox-devices-loader",
		load: async ({ store, logger, parseData }) => {
			store.clear();

			const auth_header = import.meta.env.NETBOX_TOKEN;
			if (auth_header === undefined) {
				logger.warn("No NETBOX_TOKEN set, skipping fetching from nextbox api");
				return;
			}

			const page = await ky
				.get(`${options.base_url}/api/dcim/devices/?limit=0`, {
					headers: {
						Authorization: auth_header,
					},
				})
				.json(netboxDevicesResponseSchema);

			for (const device of page.results) {
				const id = device.id.toString();
				const data = await parseData({ id, data: device });
				store.set({ id, data });
			}
		},
		schema: netboxDeviceSchema,
	} satisfies Loader;
}
