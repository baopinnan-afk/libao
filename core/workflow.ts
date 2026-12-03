export type Status = 'draft'|'pending'|'approved'|'published'|'rejected'|'expired'|'archived';
export type Member = {userId:string;parkId:string;departmentId:string|null;role:'platform_admin'|'park_admin'|'department_admin'|'editor'|'reviewer'|'user'};
export type Content = {id:string;parkId:string;departmentId:string;authorId:string;status:Status;title:string;body:string;validFrom:string;validUntil:string|null;version:number};
export function isCurrent(c:Content, now=new Date()):boolean {const start=Date.parse(c.validFrom),end=c.validUntil===null?Infinity:Date.parse(c.validUntil);return c.status==='published'&&Number.isFinite(start)&&start<=now.getTime()&&end>now.getTime();}
export function transition(c:Content,next:Status,m:Member):Content {
 if(m.parkId!==c.parkId)throw new Error('园区权限不足');
 if(m.role==='platform_admin'||m.role==='user')throw new Error('无业务操作权限');
 if(m.role!=='park_admin'&&m.departmentId!==c.departmentId)throw new Error('部门权限不足');
 const allowed:Partial<Record<Status,Status[]>>={draft:['pending'],pending:['approved','rejected'],approved:['published'],rejected:['draft'],published:['archived'],expired:['archived']};
 if(!allowed[c.status]?.includes(next))throw new Error('非法状态变更');
 if(['approved','rejected','published'].includes(next)&&!['park_admin','reviewer'].includes(m.role))throw new Error('需要审核或发布权限');
 if(['approved','rejected'].includes(next)&&m.userId===c.authorId)throw new Error('不能审核自己的内容');
 if(!c.title.trim()||!c.body.trim()||!Number.isFinite(Date.parse(c.validFrom))||(c.validUntil!==null&&(!Number.isFinite(Date.parse(c.validUntil))||Date.parse(c.validUntil)<=Date.parse(c.validFrom))))throw new Error('内容或有效期不完整');
 return {...c,status:next,version:c.version+1};
}
