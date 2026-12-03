import type {Metadata} from 'next';
import Link from 'next/link';
import './style.css';
import './world.css';
export const metadata:Metadata={title:'LIBAO 黎宝 · 园区空间服务',description:'空间有迹，服务有据'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="zh-CN"><body><header><Link className="brand" href="/">◈ LIBAO <small>黎宝</small></Link><nav><Link href="/">探索园区</Link><Link href="/admin">运营工作台</Link><Link href="/join">工作人员加入</Link></nav><span className="badge">MVP 开发预览</span></header>{children}<footer>LIBAO · 空间有迹，服务有据。尚未接入官方身份与发布服务。</footer></body></html>}
