import test from 'node:test';import assert from 'node:assert';import{parseOrder,toOpenUI,samples}from'./engine.js';
test('parses supplier message',()=>{const o=parseOrder(samples.Warung);assert.equal(o.items.length,6);assert.equal(o.items[0].price,68000);assert.equal(o.items[0].stock,2)});
test('emits streaming OpenUI Lang root first',()=>{const s=toOpenUI(parseOrder(samples.Coffee));assert.match(s,/^root = RestockBoard/);assert.match(s,/i4 = StockItem/)});
test('reports unreadable lines',()=>{assert.equal(parseOrder('X\nmystery').warnings.length,1)});
