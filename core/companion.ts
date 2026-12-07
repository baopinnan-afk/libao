import { readFileSync } from 'node:fs';
import { join } from 'node:path';
type Place={id:string;name:string;aliases:string[];status:string;description:string;notes:string;last_verified:string;sources:{title:string;url:string}[]};
const places=(JSON.parse(readFileSync(join(process.cwd(),'data/research/landmarks-candidate.json'),'utf8')) as {landmarks:Place[]}).landmarks;
export function retrieve(question:string){
 const q=question.normalize('NFKC').toLowerCase().trim();
 const policy=/政策|报到|学费|缴费|材料|开放时间|几点|预约|招生|借阅权限/.test(q);
 const cards=places.map(p=>({p,score:[p.name,p.name.replace(/^学生/,''),...p.aliases].reduce((s,n)=>{n=n.toLowerCase();return Math.max(s,q.includes(n)?n.length:0)},0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,4).map(({p})=>({id:p.id,name:p.name,description:p.description,status:p.status,notes:p.notes,sourceVerifiedAt:p.last_verified,review:'待独立核验',sources:p.sources.filter(s=>/^https?:\/\//.test(s.url))}));
 return {mode:'reference' as const,answer:policy?'年度政策、费用和开放规则需要有效的官方发布信息。目前尚未接通官方动态知识源，不能确认现行要求。以下仅为相关研究资料。':cards.length?'找到以下相关研究资料。它们尚未完成独立核验；建成不等于当前开放，计划日期不等于实际投用。':'暂未找到直接匹配的资料。请尝试具体地点名称，例如“图书馆”“生活三区”“一号食堂”。我不会猜测地点或政策。',cards};
}
