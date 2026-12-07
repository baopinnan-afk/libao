'use client';
import {useState} from 'react';

import { tasks, topics } from '../../core/meeting-data';
export default function MeetingGuide(){
 const [done,setDone]=useState<string[]>([]); const next=tasks.find(([id])=>!done.includes(id));
 return <><section className='welcome-panel' aria-labelledby='meeting-first'><h2 id='meeting-first'>报到后 48 小时 · 我的三件事</h2><p>完成一项就勾一项。只记录你自己的进度，不代表学院已确认办结。</p>{tasks.map(([id,title,detail])=><div key={id}><label className='welcome-check'><input type='checkbox' checked={done.includes(id)} onChange={e=>{const checked=e.target.checked;setDone(prev=>checked?[...prev,id]:prev.filter(x=>x!==id));}}/>{title}</label><p className='welcome-meta'>{detail}</p></div>)}<p aria-live='polite'><strong>{done.length}/3 · 下一步：</strong>{next?next[1]:'三件事已勾完。接下来确认北邮邮箱是否激活，按 enrollment 邮件完成英方注册。'}</p></section><section className='welcome-tutorial' aria-label='年级会速查'><h2>年级会速查 · 按问题找入口</h2>{topics.map(t=><details key={t.title}><summary style={{cursor:'pointer',paddingBlock:12,fontWeight:650}}>{t.title}</summary><ul>{t.rows.map(r=><li key={r}>{r}</li>)}</ul>{t.links&&<p className='welcome-links'>{t.links.map(([label,url])=><a key={url} href={url} target='_blank' rel='noopener noreferrer'>{label} ↗</a>)}</p>}</details>)}</section></>;
}
