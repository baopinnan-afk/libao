import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {artwork,buildings,regions,facilities,paths} from '../core/spatial.ts';
const data=JSON.parse(readFileSync(new URL('../data/panoramas.json',import.meta.url),'utf8')) as {scenes:{id:string;url:string;sceneUrl:null}[]};
test('22场景ID完整映射，不合并同名场景',()=>{assert.equal(data.scenes.length,22);assert.deepEqual(new Set(artwork.nodes.map(n=>n.panoramaId)),new Set(data.scenes.map(s=>s.id)));assert.equal(new Set(artwork.nodes.map(n=>n.id)).size,22)});
test('概念像素与真实GIS隔离，不伪造建筑与道路',()=>{assert.equal(artwork.coordinateSystem,'illustration-pixels');assert.equal(artwork.isNavigable,false);assert.equal([...buildings,...regions,...facilities,...paths].length,0);assert.ok(artwork.nodes.every(n=>n.buildingId===null&&n.x>=0&&n.x<artwork.width&&n.y>=0&&n.y<artwork.height))});
test('保留项目入口而非伪造场景深链',()=>{assert.ok(data.scenes.every(s=>s.url==='https://www.720yun.com/vr/5dejtgefzu6'&&s.sceneUrl===null))});
