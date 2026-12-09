import { describe, expect, it, vi } from 'vitest';
import { applyAssetLabel } from 'UI/GUI/AssetLabels.js';

const DB = { getMessage: (id, fallback) => (id === 218 ? 'Cancel' : fallback) };

describe('image button labels', () => {
	it('labels a legacy button without changing its asset or click behavior', () => {
		const button = document.createElement('button');
		button.dataset.background = 'btn_cancel.bmp';
		const clicked = vi.fn();
		button.addEventListener('click', clicked);
		applyAssetLabel(button, button.dataset.background, DB);
		expect(button.textContent).toBe('Cancel');
		expect(button.dataset.background).toBe('btn_cancel.bmp');
		button.click();
		expect(clicked).toHaveBeenCalledOnce();
	});

	it('preserves custom text, child elements, and disabled state', () => {
		const button = document.createElement('button');
		button.innerHTML = '<span data-text="426">Create Character</span>';
		button.disabled = true;
		const child = button.firstChild;
		applyAssetLabel(button, 'btn_make.bmp', DB);
		expect(button.firstChild).toBe(child);
		expect(button.textContent).toBe('Create Character');
		expect(button.disabled).toBe(true);
	});

	it('does not label icons, already English images, or unrelated elements', () => {
		for (const path of ['basic_interface/sys_close_off.bmp', 'login_interface/bt_start_normal.bmp']) {
			const button = document.createElement('button');
			applyAssetLabel(button, path, DB);
			expect(button.classList.contains('asset-label-button')).toBe(false);
		}
		const image = document.createElement('div');
		applyAssetLabel(image, 'btn_ok.bmp', DB);
		expect(image.textContent).toBe('');
	});

	it('keeps bank tooltips intact and creates one visible amount caption', () => {
		const button = document.createElement('button');
		button.innerHTML = '<span class="name">+ 10,000,000</span>';
		const tooltip = button.firstChild;
		applyAssetLabel(button, 'bank/btn_1000mil_out.bmp', DB);
		applyAssetLabel(button, 'bank/btn_1000mil_out.bmp', DB);
		expect(button.firstChild).toBe(tooltip);
		expect(tooltip.textContent).toBe('+ 10,000,000');
		expect(button.querySelectorAll('.asset-button-label')).toHaveLength(1);
		expect(button.querySelector('.asset-button-label').textContent).toBe('+10M');
	});

	it('distinguishes disabled artwork without enabling the control', () => {
		const button = document.createElement('ui-button');
		button.className = 'btn trade disabled';
		applyAssetLabel(button, 'btn_exchange_dis.bmp', DB);
		expect(button.classList.contains('disabled')).toBe(true);
		expect(button.classList.contains('asset-label-disabled')).toBe(true);
		expect(button.textContent).toBe('Trade');
	});

	it('labels storage filters without changing their tab or selected state', () => {
		const footer = document.createElement('div');
		footer.className = 'filter-buttons';
		footer.innerHTML = '<button class="active" data-tab-id="3" data-title="Weapon"></button>';
		const button = footer.firstChild;
		applyAssetLabel(button, 'original-filter.bmp', DB);
		expect(button.textContent).toBe('Wpn');
		expect(button.title).toBe('Weapon');
		expect(button.dataset.tabId).toBe('3');
		expect(button.dataset.title).toBe('Weapon');
		expect(button.classList.contains('active')).toBe(true);
	});
});
