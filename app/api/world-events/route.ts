import {NextResponse} from 'next/server';
export function GET(){return NextResponse.json({events:[],categories:['natural','official','community'],source:'No event source connected',demo:false,notice:'尚无经核验的实时事件；官方内容继续通过原内容服务独立审核。社区与AI接入未启用。'},{headers:{'Cache-Control':'no-store'}});}
