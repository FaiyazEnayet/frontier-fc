import type { CollectionSchema } from 'deepspace/schema'
import { usersSchema } from './schemas/users-schema'
const readOnly = { read: true, create: false, update: false, delete: false } as const
const ownWrite = { read: true, create: true, update: 'own', delete: false } as const
export const schemas: CollectionSchema[] = [usersSchema, {
  name: 'rooms',
  columns: [{ name: 'key', storage: 'text', interpretation: 'plain', required: true, immutable: true }, { name: 'title', storage: 'text', interpretation: 'plain', maxLength: 80 }],
  uniqueOn: ['key'],
  permissions: { '*': readOnly, viewer: readOnly, member: readOnly, admin: readOnly },
}, {
  name: 'squads',
  columns: [
    { name: 'userId', storage: 'text', interpretation: 'plain', userBound: true, immutable: true },
    { name: 'roomId', storage: 'text', interpretation: 'plain', required: true, immutable: true },
    { name: 'playerIds', storage: 'text', interpretation: { kind: 'json' }, required: true },
    { name: 'locked', storage: 'number', interpretation: { kind: 'boolean' }, default: false },
    { name: 'label', storage: 'text', interpretation: 'plain', maxLength: 48 },
  ],
  uniqueOn: ['roomId', 'userId'], ownerField: 'userId',
  permissions: { '*': readOnly, viewer: readOnly, member: ownWrite, admin: ownWrite },
}]
