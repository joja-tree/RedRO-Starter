import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('Core/Client.js', () => ({ default: {} }));
vi.mock('DB/Loaders/LuaRuntime.js', () => ({ lua: {} }));

import { createSystemDatabase, resetSystemData, setMsgStringTable } from 'DB/System/SystemDatabase.js';

const { SystemDatabase } = createSystemDatabase({}, () => 'windows-1252');

describe('message fallbacks with older client tables', () => {
	beforeEach(resetSystemData);

	it('fills missing labels even when custom elements request an empty default', () => {
		expect(SystemDatabase.getMessage(3827, '')).toBe('Reputation');
		expect(SystemDatabase.getMessage(3724)).toContain('%d%');
	});

	it('keeps loaded translations authoritative', () => {
		setMsgStringTable(3827, 'Loaded translation');
		expect(SystemDatabase.getMessage(3827, 'Fallback')).toBe('Loaded translation');
	});

	it('treats an empty table entry as missing', () => {
		setMsgStringTable(3827, '  ');
		expect(SystemDatabase.getMessage(3827)).toBe('Reputation');
	});

	it('preserves caller defaults and diagnostic IDs for unknown messages', () => {
		expect(SystemDatabase.getMessage(99999, '')).toBe('');
		expect(SystemDatabase.getMessage(99999, 'Fallback')).toBe('Fallback');
		expect(SystemDatabase.getMessage(99999)).toBe('NO MSG 99999');
	});
});
