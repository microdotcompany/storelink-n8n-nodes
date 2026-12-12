import { Storelink } from '../nodes/Storelink/Storelink.node';
import { dropBlanks } from '../nodes/Storelink/shared/transport';
import { NODE } from './helpers';
import {
	NodeHelpers,
	type IDataObject,
	type IExecuteSingleFunctions,
	type IHttpRequestOptions,
	type INode,
	type INodeParameters,
	type INodeProperties,
} from 'n8n-workflow';
import { describe, expect, test } from 'vitest';

const { description } = new Storelink();

/** The node's parameters as n8n stores them: defaults filled in, hidden ones left out. */
const resolve = (parameters: INodeParameters) =>
	NodeHelpers.getNodeParameters(
		description.properties,
		{ resource: 'customer', operation: 'create', ...parameters },
		true,
		false,
		NODE,
		description,
	) as INodeParameters;

const shown = (property: INodeProperties, root: INodeParameters) =>
	NodeHelpers.displayParameter(root, property, NODE, description, root);

/**
 * The body n8n's routing builds: each shown field, and each shown option a collection holds,
 * sends its value to its body property. Then the Resource's `dropBlanks` runs.
 */
const createBody = async (parameters: INodeParameters) => {
	const root = resolve(parameters);
	const body: IDataObject = {};
	const send = (property: INodeProperties, value: unknown) => {
		const target = property.routing?.send;
		if (target?.type === 'body' && target.property) body[target.property] = value as IDataObject;
	};
	for (const property of description.properties.filter((p) => shown(p, root))) {
		if (property.type !== 'collection') {
			send(property, root[property.name]);
			continue;
		}
		const values = root[property.name] as IDataObject;
		for (const option of property.options as INodeProperties[]) {
			if (option.name in values && shown(option, root)) send(option, values[option.name]);
		}
	}
	const options = await dropBlanks.call(
		{} as IExecuteSingleFunctions,
		{
			url: '/customers',
			body,
		} as IHttpRequestOptions,
	);
	return options.body;
};

const issues = (parameters: INodeParameters) =>
	NodeHelpers.getNodeParametersIssues(
		description.properties,
		{ ...NODE, parameters: resolve(parameters) } as INode,
		description,
	)?.parameters ?? {};

describe('Customer > Create', () => {
	test('asks for an email by default, and needs one', () => {
		expect(resolve({})).toMatchObject({ contact: 'email', email: '', additionalFields: {} });
		expect(Object.keys(issues({}))).toEqual(['email']);
		expect(issues({ email: 'ann@example.com' })).toEqual({});
	});

	test('needs a phone when Contact is Phone', () => {
		expect(Object.keys(issues({ contact: 'phone' }))).toEqual(['phone']);
		expect(issues({ contact: 'phone', phone: '+15550100' })).toEqual({});
	});

	test('sends the email, with the name and phone from Additional Fields', async () => {
		expect(
			await createBody({
				email: 'ann@example.com',
				additionalFields: { name: 'Ann', phone: '+15550100' },
			}),
		).toEqual({ email: 'ann@example.com', name: 'Ann', phone: '+15550100' });
	});

	test('creates a customer with only a phone', async () => {
		expect(await createBody({ contact: 'phone', phone: '+15550100' })).toEqual({
			phone: '+15550100',
		});
	});

	test('sends the email from Additional Fields when Contact is Phone', async () => {
		expect(
			await createBody({
				contact: 'phone',
				phone: '+15550100',
				additionalFields: { email: 'ann@example.com' },
			}),
		).toEqual({ phone: '+15550100', email: 'ann@example.com' });
	});

	test('sends only the fields of the chosen contact after switching it', async () => {
		expect(
			await createBody({
				contact: 'phone',
				email: 'old@example.com',
				phone: '+15550100',
				additionalFields: { phone: '+15550199', name: 'Ann' },
			}),
		).toEqual({ phone: '+15550100', name: 'Ann' });
	});

	test('leaves out an Additional Field left empty', async () => {
		expect(
			await createBody({ email: 'ann@example.com', additionalFields: { name: '', phone: '' } }),
		).toEqual({ email: 'ann@example.com' });
	});
});
