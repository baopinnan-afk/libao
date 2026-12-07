import type { NextRequest } from 'next/server';
import { retrieve } from '../../../core/companion';
import { generateGroundedAnswer } from '../../../core/deepseek';
// Process-local circuit budget; production requires shared rate limiting before enablement.
let calls=0;
let inflight=false;
export async function POST(request: NextRequest) {
 if(Number(request.headers.get('content-length')||0)>8192)return Response.json({error:'请求过长'},{status:413});
 try {
  const body=await request.text();
  if(body.length>8192)return Response.json({error:'请求过长'},{status:413});
  const {question}=JSON.parse(body);
  if(typeof question!=='string'||!question.trim()||question.length>500)return Response.json({error:'请输入1–500字的问题'},{status:400});
  const result=retrieve(question);
  const eligible=process.env.LIBAO_DEEPSEEK_ENABLED==='true'&&process.env.DEEPSEEK_API_KEY&&result.cards.length>0&&!/政策|报到|学费|缴费|材料|开放时间|几点|预约|招生|借阅权限/.test(question)&&calls<20&&!inflight;
  let generated:string|null=null;
  if(eligible){calls++;inflight=true;try{generated=await generateGroundedAnswer(question,result.cards,{enabled:true,key:process.env.DEEPSEEK_API_KEY,model:process.env.DEEPSEEK_MODEL});}finally{inflight=false}}
  return Response.json({...result,...(generated?{mode:'ai',answer:generated}:{})},{headers:{'Cache-Control':'no-store'}});
 }catch{return Response.json({error:'请求格式错误'},{status:400})}
}
