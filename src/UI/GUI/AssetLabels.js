// Text for controls whose shipped BMPs contain Korean lettering. Keep the
// original paths and event targets; only replace the lettering at render time.
const labels = {
	'btn_ok.bmp': [null, 'OK'],
	'btn_cancel.bmp': [218, 'Cancel'],
	'btn_close.bmp': [1299, 'Close'],
	'btn_yes.bmp': [3066, 'Yes'],
	'btn_no.bmp': [3067, 'No'],
	'btn_del.bmp': [351, 'Delete'],
	'btn_make.bmp': [426, 'Create'],
	'btn_view.bmp': [null, 'View'],
	'btn_apply.bmp': [null, 'Apply'],
	'btn_reset.bmp': [null, 'Reset'],
	'btn_skill.bmp': [526, 'Skill'],
	'btn_edit.bmp': [null, 'Edit'],
	'btn_next.bmp': [1054, 'Next'],
	'btn_disband.bmp': [null, 'Disband'],
	'btn_use.bmp': [1465, 'Use'],
	'btn_rewrite.bmp': [null, 'Rename'],
	'btn_feed.bmp': [null, 'Feed'],
	'btn_sell.bmp': [1778, 'Sell'],
	'btn_buy.bmp': [1842, 'Buy'],
	'btn_ok_dis.bmp': [null, 'OK'],
	'btn_exchange.bmp': [206, 'Trade'],
	'btn_exchange_dis.bmp': [206, 'Trade'],
	'btn_cancel2_normal.bmp': [218, 'Cancel'],
	'btn_q_active.bmp': [null, 'Activate'],
	'btn_big_unused.bmp': [1465, 'Use'],
	'btn_del_res.bmp': [null, 'Schedule'],
	'btn_cancel_res.bmp': [null, 'Cancel Del.'],
	'basic_interface/btn_close.bmp': [1299, 'Close'],
	'basic_interface/btn_ok.bmp': [null, 'OK'],
	'inventory/btn_close_out.bmp': [1299, 'Close'],
	'cashemotion/btn_close_normal.bmp': [null, 'X'],
	'lapine/btn_cancel_out.bmp': [218, 'Cancel'],
	'lapine/btn_make_out.bmp': [null, 'Craft'],
	'lapine/btn_moveitem_out.bmp': [null, 'Submit'],
	'basic_interface/rodexsystem/renewal/btn_delete_out.bmp': [351, 'Delete'],
	'basic_interface/rodexsystem/renewal/btn_reply_out.bmp': [3543, 'Reply'],
	'basic_interface/inputzeny.bmp': [null, 'Zeny'],
	'basic_interface/setzeny.bmp': [null, 'OK'],
	'basic_interface/send.bmp': [2956, 'Send'],
	'basic_interface/cancel2.bmp': [218, 'Cancel'],
	'basic_interface/return.bmp': [2848, 'Return'],
	'basic_interface/remail.bmp': [3543, 'Reply'],
	'basic_interface/del.bmp': [351, 'Delete'],
	'guild_helper/create_guild.bmp': [2076, 'Create Guild'],
	'guild_helper/btn_ok.bmp': [null, 'OK'],
	'achievement_re/btn_receive_out.bmp': [null, 'Claim Reward'],
	'bank/btn_deposit_out.bmp': [2774, 'Deposit'],
	'bank/btn_withdraw_out.bmp': [2775, 'Withdraw', true],
	'bank/btn_max_out.bmp': [null, 'Max'],
	'bank/btn_1000mil_out.bmp': [null, '+10M'],
	'bank/btn_100mil_out.bmp': [null, '+1M'],
	'bank/btn_10mil_out.bmp': [null, '+100K'],
	'grade_enchant/btn_chance_up.bmp': [null, '+'],
	'grade_enchant/btn_chance_down.bmp': [null, '-'],
	'basic_interface/btn_e_change_a.bmp': [null, 'Swap'],
	'basic_interface/btn_e_off_a.bmp': [null, 'Off'],
	'make_character/btn_create_out.bmp': [426, 'Create'],
	'login_interface/btn_connect.bmp': [3383, 'Connect'],
	'login_interface/btn_request.bmp': [314, 'Register'],
	'login_interface/btn_exit.bmp': [2202, 'Exit'],
	'login_interface/chk_saveoff.bmp': [null, 'Save ID'],
	'login_interface/chk_saveon.bmp': [null, 'Save ID'],
	'esc_04a.bmp': [null, 'Return to Save Point'],
	'esc_05a.bmp': [null, 'Revive Here']
};

const filterLabels = { Use: 'Use', Cash: 'Cash', Armor: 'Arm', Weapon: 'Wpn', Ammo: 'Am.', Card: 'Card', Etc: 'Etc' };

export function applyAssetLabel(node, path, DB) {
	if (!node.matches('button, ui-button')) return;
	const key = path?.replaceAll('\\', '/').toLowerCase();
	const filter =
		node.matches('.filter-buttons button[data-tab-id][data-title]') &&
		Object.hasOwn(filterLabels, node.dataset.title);
	const entry = Object.hasOwn(labels, key)
		? labels[key]
		: filter
			? [null, filterLabels[node.dataset.title], true]
			: null;
	if (!entry) return;
	const [id, fallback, compact = false] = entry;
	const label = id === null ? fallback : DB.getMessage(id, fallback);
	if (filter) {
		node.title = node.dataset.title;
		node.setAttribute('aria-label', node.dataset.title);
	}
	// Bank buttons already contain a hidden hover tooltip. Keep that child and
	// its full amount, while adding a separate caption that fits the button.
	if (key?.startsWith('bank/') && node.querySelector(':scope > .name')) {
		let caption = node.querySelector(':scope > .asset-button-label');
		if (!caption) {
			caption = node.ownerDocument.createElement('span');
			caption.className = 'asset-button-label';
			node.appendChild(caption);
		}
		caption.textContent = label;
	} else if (!node.textContent.trim() && !node.children.length) {
		node.textContent = label;
	}
	node.classList.add('asset-label-button');
	node.classList.toggle('asset-label-compact', compact);
	node.classList.toggle('asset-label-disabled', key?.endsWith('_dis.bmp') ?? false);
}
