import { z } from "astro/zod";

/**
 * NetBox serializes choice fields as `{ value, label }` pairs.
 */
export const netboxChoiceSchema = z.object({
	value: z.union([z.string(), z.number()]),
	label: z.string(),
});

export const netboxTagSchema = z.looseObject({
	id: z.number(),
	url: z.string(),
	display: z.string(),
	name: z.string(),
	slug: z.string(),
	color: z.string(),
	description: z.string(),
});

/**
 * Every nested object in the NetBox API includes at least these fields.
 * `looseObject` keeps additional fields returned by newer NetBox versions
 * instead of stripping them.
 */
const briefSchema = z.looseObject({
	id: z.number(),
	url: z.string(),
	display: z.string(),
});

const manufacturerSchema = briefSchema.extend({
	name: z.string(),
	slug: z.string(),
	description: z.string(),
});

const deviceTypeSchema = briefSchema.extend({
	manufacturer: manufacturerSchema,
	model: z.string(),
	slug: z.string(),
	description: z.string(),
	device_count: z.number(),
});

const deviceRoleSchema = briefSchema.extend({
	name: z.string(),
	slug: z.string(),
	description: z.string(),
	device_count: z.number(),
	virtualmachine_count: z.number(),
	_depth: z.number(),
});

const siteSchema = briefSchema.extend({
	name: z.string(),
	slug: z.string(),
	description: z.string(),
});

const locationSchema = briefSchema.extend({
	name: z.string(),
	slug: z.string(),
	description: z.string(),
	rack_count: z.number(),
	_depth: z.number(),
});

const rackSchema = briefSchema.extend({
	name: z.string(),
	description: z.string(),
});

const tenantSchema = briefSchema.extend({
	name: z.string(),
	slug: z.string(),
	description: z.string(),
});

const platformSchema = briefSchema.extend({
	name: z.string(),
	slug: z.string(),
	description: z.string(),
	device_count: z.number(),
	virtualmachine_count: z.number(),
	_depth: z.number(),
});

const clusterSchema = briefSchema.extend({
	name: z.string(),
	description: z.string(),
	virtualmachine_count: z.number(),
});

const virtualChassisSchema = briefSchema.extend({
	name: z.string(),
	description: z.string(),
	member_count: z.number(),
});

const ownerSchema = briefSchema.extend({
	name: z.string(),
	description: z.string(),
});

const configTemplateSchema = briefSchema.extend({
	name: z.string(),
	description: z.string(),
});

const ipAddressSchema = briefSchema.extend({
	family: netboxChoiceSchema,
	address: z.string(),
	nat_inside: briefSchema.nullable(),
	nat_outside: z.array(briefSchema),
	dns_name: z.string(),
	description: z.string(),
});

const nestedDeviceSchema = briefSchema.extend({
	display_url: z.string(),
	name: z.string(),
});

const deviceBaySchema = briefSchema.extend({
	display_url: z.string(),
	name: z.string(),
	device: nestedDeviceSchema,
});

const parentDeviceSchema = nestedDeviceSchema.extend({
	device_bay: deviceBaySchema,
});

/**
 * Schema for an object returned by `GET /api/dcim/devices/`.
 *
 * Based on NetBox's `DeviceSerializer`. See:
 * https://netboxlabs.com/docs/netbox/integrations/rest-api/#endpoint-hierarchy
 */
export const netboxDeviceSchema = z.looseObject({
	id: z.number(),
	url: z.string(),
	display_url: z.string(),
	display: z.string(),
	name: z.string(),
	device_type: deviceTypeSchema,
	role: deviceRoleSchema,
	tenant: tenantSchema.nullable(),
	platform: platformSchema.nullable(),
	serial: z.string(),
	asset_tag: z.string().nullable(),
	site: siteSchema,
	location: locationSchema.nullable(),
	rack: rackSchema.nullable(),
	position: z.number().nullable(),
	face: netboxChoiceSchema.nullable(),
	latitude: z.number().nullable(),
	longitude: z.number().nullable(),
	parent_device: parentDeviceSchema.nullable(),
	status: netboxChoiceSchema,
	airflow: netboxChoiceSchema.nullable(),
	cooling_method: netboxChoiceSchema.nullable(),
	primary_ip: ipAddressSchema.nullable(),
	primary_ip4: ipAddressSchema.nullable(),
	primary_ip6: ipAddressSchema.nullable(),
	oob_ip: ipAddressSchema.nullable(),
	cluster: clusterSchema.nullable(),
	virtual_chassis: virtualChassisSchema.nullable(),
	vc_position: z.number().nullable(),
	vc_priority: z.number().nullable(),
	description: z.string(),
	owner: ownerSchema.nullable(),
	comments: z.string(),
	config_template: configTemplateSchema.nullable(),
	config_context: z.record(z.string(), z.unknown()),
	local_context_data: z.record(z.string(), z.unknown()).nullable(),
	tags: z.array(netboxTagSchema),
	custom_fields: z.record(z.string(), z.unknown()),
	created: z.string(),
	last_updated: z.string(),
	console_port_count: z.number(),
	console_server_port_count: z.number(),
	power_port_count: z.number(),
	power_outlet_count: z.number(),
	cooling_intake_count: z.number(),
	cooling_outflow_count: z.number(),
	interface_count: z.number(),
	front_port_count: z.number(),
	rear_port_count: z.number(),
	device_bay_count: z.number(),
	module_bay_count: z.number(),
	inventory_item_count: z.number(),
});

/**
 * Schema for the paginated response returned by
 * `GET /api/dcim/devices/`.
 */
export const netboxDevicesResponseSchema = z.object({
	count: z.number().nullable(),
	next: z.string().nullable(),
	previous: z.string().nullable(),
	results: z.array(netboxDeviceSchema),
});

export type NetboxChoice = z.infer<typeof netboxChoiceSchema>;
export type NetboxTag = z.infer<typeof netboxTagSchema>;
export type NetboxDevice = z.infer<typeof netboxDeviceSchema>;
export type NetboxDevicesResponse = z.infer<typeof netboxDevicesResponseSchema>;
