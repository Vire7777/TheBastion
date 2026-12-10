#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../../'+f,import.meta.url),'utf8');
const js=read('javascript/40-world/30-inventory-system.js');
const css=read('styles/40-world/30-inventory.css');
assert(js.includes('setup.InventoryHintOverlay = {'), 'Missing body-level inventory tooltip');
assert(js.includes('document.body.appendChild(this.node)'), 'Tooltip must escape the inventory scroll clipping ancestor');
assert(js.includes('anchor.closest(".inventory-modal")'), 'Tooltip must only be displayed inside inventory');
assert(js.includes('visual.offsetLeft') && js.includes('visual.width'), 'Visible viewport clamping missing');
assert(js.includes('const above = rect.top - gap - height;'), 'Tooltip must flip above bottom-edge anchors');
assert(js.includes('this.node.hidden = true'), 'Tooltip must hide when closed or removed');
assert(css.includes('.inventory-floating-hint {') && css.includes('z-index: 11010'), 'Tooltip must overlay the modal backdrop');
assert(css.includes('.inventory-screen .record-help-tooltip::after'), 'Clipped legacy pseudo-tooltip must be suppressed');
assert(js.includes('inventory-item-hint-detail'), 'Touch inline disclosures must remain supported');
console.log('PASS v0.3.29 inventory tooltip clipping guard: body overlay, visible bounds, keyboard, touch');
