'use client';
import {useEffect,useRef,useState} from 'react';
import {fallbackEnvironment,periodAt,type EnvironmentState,type Weather} from '../../core/environment';
const names:Record<Weather,string>={clear:'晴',partly_cloudy:'多云',overcast:'阴',rain:'雨',snow:'雪',fog:'雾',thunderstorm:'雷阵雨',unknown:'天气暂不可用'};
const time=(value:string|null)=>value?new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(value)):'—';
const unit=(value:number|null,suffix:string)=>value===null?'—':`${Math.round(value*10)/10}${suffix}`;
export default function EnvironmentPanel({onChange,className}:{onChange?:(state:EnvironmentState)=>void;className?:string}){
  const [state,setState]=useState<EnvironmentState|null>(null),[loading,setLoading]=useState(true);
  const callback=useRef(onChange);useEffect(()=>{callback.current=onChange},[onChange]);
  useEffect(()=>{
    let alive=true;let controller:AbortController|undefined;
    const publish=(next:EnvironmentState)=>{if(alive){setState(next);callback.current?.(next)}};
    publish(fallbackEnvironment());
    async function refresh(){
      controller?.abort();controller=new AbortController();const timer=setTimeout(()=>controller?.abort(),12000);
      try{const response=await fetch('/api/environment',{signal:controller.signal,cache:'no-store'});if(!response.ok)throw Error('Weather unavailable');const next=await response.json() as EnvironmentState;if(!['model','stale','unavailable'].includes(next.quality)||!['day','night','dawn','sunset'].includes(next.timePeriod)||!Object.hasOwn(names,next.weather))throw Error('Invalid response');publish(next)}
      catch{publish(fallbackEnvironment())}finally{clearTimeout(timer);if(alive)setLoading(false)}
    }
    void refresh();const polling=setInterval(refresh,600_000);
    const clock=setInterval(()=>{setState(old=>{if(!old)return old;const now=new Date(),expired=old.stale||!old.observedAt||now.getTime()-Date.parse(old.observedAt)>90*60_000;const timePeriod=periodAt(now,old.sunrise,old.sunset);const next={...old,timePeriod,lighting:timePeriod,stale:expired,quality:old.quality==='unavailable'?'unavailable' as const:expired?'stale' as const:'model' as const,message:expired&&old.quality!=='unavailable'?'天气数据已过期，仅供参考，不代表当前天气。':old.message};return next})},60_000);
    const online=()=>void refresh();window.addEventListener('online',online);
    return()=>{alive=false;controller?.abort();clearInterval(polling);clearInterval(clock);window.removeEventListener('online',online)};
  },[]);
  useEffect(()=>{if(state)callback.current?.(state)},[state]);
  return <aside className={className} aria-label="园区附近天气" style={{fontSize:13,lineHeight:1.65,padding:'10px 14px',background:'rgba(255,253,246,.94)',borderRadius:16,color:'#244b45',maxWidth:360}}>
    <div role="status"><strong>{loading?'正在获取天气…':state?`${names[state.weather]} · ${unit(state.temperature,'°C')}`:'天气暂不可用'}</strong>{state?.stale&&!loading&&<span> · {state.quality==='stale'?'过期缓存':'时间估算'}</span>}</div>
    {state&&<details><summary>天气与昼夜详情</summary><div>体感 {unit(state.apparentTemperature,'°C')} · 湿度 {unit(state.humidity,'%')}<br/>风速 {unit(state.windSpeed,' km/h')} · 云量 {unit(state.cloudCover,'%')}<br/>日出 {time(state.sunrise)} · 日落 {time(state.sunset)}<br/>数据时间 {state.observedAt?new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(state.observedAt)):'暂无'}（上海时区）</div><p style={{margin:'4px 0'}}>{state.message}</p><a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Weather data by Open-Meteo</a></details>}
    <small>园区附近气象数据，非单栋建筑局部实况</small>
  </aside>;
}
