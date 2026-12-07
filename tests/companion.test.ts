import test from 'node:test';
import assert from 'node:assert/strict';
import {retrieve} from '../core/companion.ts';
test('reference mode explicitly avoids pretending to be AI',()=>assert.equal(retrieve('图书馆').mode,'reference'));
test('library returns cited candidate evidence',()=>{const r=retrieve('图书馆在哪');assert.ok(r.cards.some(c=>c.id==='lian-library-learning-center'));assert.ok(r.cards.every(c=>c.sources.length>0&&c.review==='待独立核验'));});
test('policy requests cannot be answered as current policy',()=>assert.match(retrieve('图书馆开放时间').answer,/不能确认现行要求/));
test('unknown location does not invent a match',()=>assert.equal(retrieve('不存在的火星大楼').cards.length,0));
test('zone three is retained without invented coordinates',()=>{const r=retrieve('生活三区');assert.ok(r.cards.some(c=>c.id==='lian-dorm-zone-3'));assert.ok(r.cards.every(c=>!('lon' in c)));});
