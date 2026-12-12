import { getManyFields, paginateByCursor } from '../shared/getMany';
import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({ show: { resource: ['customer'], operation } });

const showForContact = (contact: 'email' | 'phone') => ({
	show: { resource: ['customer'], operation: ['create'], contact: [contact] },
});

const BOTH_MUST_MATCH = 'Matches customers whose email and phone both match. Map one of the two.';

export const customerDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['customer'] } },
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create a customer',
				description: 'Create a customer',
				routing: { request: { method: 'POST', url: '/customers' } },
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many customers',
				description: 'Get many customers, newest first',
				routing: {
					request: { method: 'GET', url: '/customers' },
					send: { paginate: true },
					operations: { pagination: paginateByCursor },
				},
			},
		],
		default: 'create',
	},

	{
		displayName: 'Contact',
		name: 'contact',
		type: 'options',
		required: true,
		options: [
			{ name: 'Email', value: 'email' },
			{ name: 'Phone', value: 'phone' },
		],
		default: 'email',
		description:
			'Storelink needs an email or a phone for each customer. Add the other one under Additional Fields.',
		displayOptions: show(['create']),
	},
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		required: true,
		placeholder: 'name@email.com',
		default: '',
		displayOptions: showForContact('email'),
		routing: { send: { type: 'body', property: 'email' } },
	},
	{
		displayName: 'Phone',
		name: 'phone',
		type: 'string',
		required: true,
		default: '',
		displayOptions: showForContact('phone'),
		routing: { send: { type: 'body', property: 'phone' } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(['create']),
		options: [
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				placeholder: 'name@email.com',
				default: '',
				displayOptions: { show: { '/contact': ['phone'] } },
				routing: { send: { type: 'body', property: 'email' } },
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
				routing: { send: { type: 'body', property: 'name' } },
			},
			{
				displayName: 'Phone',
				name: 'phone',
				type: 'string',
				default: '',
				displayOptions: { show: { '/contact': ['email'] } },
				routing: { send: { type: 'body', property: 'phone' } },
			},
		],
	},

	...getManyFields('customer'),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: show(['getAll']),
		options: [
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				placeholder: 'name@email.com',
				default: '',
				description: BOTH_MUST_MATCH,
				routing: { send: { type: 'query', property: 'email' } },
			},
			{
				displayName: 'Phone',
				name: 'phone',
				type: 'string',
				default: '',
				description: BOTH_MUST_MATCH,
				routing: { send: { type: 'query', property: 'phone' } },
			},
		],
	},
];
