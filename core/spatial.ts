export type Verification = 'unverified' | 'source_observed' | 'official_verified';
export interface Park {id:string;name:string;verification:Verification}
export interface Region {id:string;parkId:string;name:string;boundary:unknown|null;verification:Verification}
export interface Building {id:string;parkId:string;regionId:string|null;name:string;panoramaIds:string[];coordinates:[number,number]|null;verification:Verification}
export interface Facility {id:string;parkId:string;buildingId:string|null;name:string;verification:Verification}
export interface Path {id:string;parkId:string;geometry:unknown|null;verification:Verification}
export interface Panorama {id:string;name:string;url:string;sceneUrl:string|null}
export type Theme = 'learning'|'living'|'sport'|'overview';
export interface ArtworkNode {id:string;panoramaId:string;buildingId:null;x:number;y:number;theme:Theme;kind:'hall'|'tower'|'arena'|'home'}
export interface MapArtwork {id:string;parkId:string;width:number;height:number;coordinateSystem:'illustration-pixels';isNavigable:false;nodes:ArtworkNode[]}
export const themes:Record<Theme,string>={learning:'学习主题',living:'生活主题',sport:'运动主题',overview:'全景总览'};
export const park:Park={id:'source-park-5dejtgefzu6',name:'海南陵水黎安国际教育创新试验区',verification:'source_observed'};
// Explicit source-ID associations. These are editorial themes, NOT physical zoning.
const groups:Record<Theme,string[]>={learning:['27335703','27310152','27310174','27335705','27335350','27335349','27335708','27335709','27335717','27335353','27335714','27335715','27335716'],living:['27335706','27335712','27335711','27335352','27335351'],sport:['27335704','27335707','27335713'],overview:['27335710']};
const positions:Record<Theme,[number,number][]>= {learning:[[240,210],[365,185],[490,200],[620,175],[750,210],[870,180],[220,330],[350,305],[485,330],[625,300],[760,330],[880,300],[555,430]],living:[[250,520],[380,550],[510,580],[650,550],[780,540]],sport:[[930,435],[970,555],[880,660]],overview:[[140,660]]};
export const artwork:MapArtwork={id:'libao-island-concept-v1',parkId:park.id,width:1200,height:820,coordinateSystem:'illustration-pixels',isNavigable:false,nodes:(Object.keys(groups) as Theme[]).flatMap(theme=>groups[theme].map((id,i)=>({id:'art-panorama-'+id,panoramaId:id,buildingId:null,x:positions[theme][i][0],y:positions[theme][i][1],theme,kind:theme==='sport'?'arena':theme==='living'?'home':i%3===0?'tower':'hall'})))};
export const buildings:Building[]=[];export const regions:Region[]=[];export const facilities:Facility[]=[];export const paths:Path[]=[];
