import buildingsData from '../data/map-assets/buildings.json';
import futureData from '../data/map-assets/future_projects.json';
import panoramaData from '../data/map-assets/panoramas.json';
import zonesData from '../data/map-assets/zones.json';
import relationsData from '../data/map-assets/spatial_relations.json';
import roadsData from '../data/map-assets/roads.json';
export const MAP_W=3200, MAP_H=2400;
export type Building=typeof buildingsData.buildings[number];
export const buildings:Building[]=buildingsData.buildings.map(b=>futureData.future_projects.find(f=>f.building_id===b.building_id)??b);
export const panoramas=panoramaData.panoramas, zones=zonesData.zones, relations=relationsData.spatial_relations;
export const roads=roadsData.roads;
export function positioned(b:Building){return typeof b.position.x==='number'&&Number.isFinite(b.position.x)&&b.position.x>=0&&b.position.x<=1&&typeof b.position.y==='number'&&Number.isFinite(b.position.y)&&b.position.y>=0&&b.position.y<=1;}
export function asset(path:string){if(!/^(buildings|map|environment|references\/720yun_screenshots)\/[a-zA-Z0-9_./-]+\.png$/.test(path)||path.includes('..'))throw Error('Invalid asset path');return '/assets/libao/'+path.replace(/\.png$/,'.webp');}
export const statuses:Record<string,string>={existing:'已建成',under_construction:'建设中',approved:'已批复',planned:'规划中',unverified:'待核实'};
export function searchBuildings(query:string,zone='all',status='all'){const q=query.trim().toLowerCase();return buildings.filter(b=>(zone==='all'||b.zone===zone)&&(status==='all'||b.status===status)&&[b.name,b.name_en,b.building_id,b.architecture_summary].join(' ').toLowerCase().includes(q));}
export function placeContext(id:string){const place=buildings.find(b=>b.building_id===id);if(!place)return null;return {place,panoramas:panoramas.filter(p=>(place.panorama_ids as string[]).includes(p.panorama_id)),relations:relations.find(r=>r.building_id===id)??null,sourceVerification:'asset-package-reported-not-independently-reverified',routingAvailable:false};}
export type WorldEvent={id:string;campusId:string;kind:'natural'|'official'|'community';status:'forecast'|'upcoming'|'active'|'archived';title:string;placeId:string|null;startAt:string;endAt:string|null;source:string;observedAt:string;confidence:'low'|'medium'|'high';};
export type PlaceAttachment={id:string;placeId:string;kind:'photo'|'story'|'favorite'|'footprint'|'memory';ownerId:string;visibility:'private'|'campus'|'public';eventId:string|null;};
export function mapEvents(events:WorldEvent[],now=Date.now()){return events.filter(e=>e.status==='active'&&Date.parse(e.startAt)<=now&&(!e.endAt||Date.parse(e.endAt)>now)).map(e=>({event:e,place:e.placeId?buildings.find(b=>b.building_id===e.placeId&&positioned(b))??null:null}));}
