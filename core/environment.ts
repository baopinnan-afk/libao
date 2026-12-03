export type TimePeriod='dawn'|'day'|'sunset'|'night';
export type Weather='clear'|'partly_cloudy'|'overcast'|'rain'|'snow'|'fog'|'thunderstorm'|'unknown';
export interface EnvironmentState {
  timePeriod:TimePeriod; weather:Weather; temperature:number|null; apparentTemperature:number|null;
  humidity:number|null; cloudCover:number|null; windSpeed:number|null; windDirection:number|null;
  precipitation:number|null; rain:number|null; showers:number|null; weatherCode:number|null;
  sunrise:string|null; sunset:string|null; isDay:boolean|null; lighting:string;
  specialEvent:null; observedAt:string|null; fetchedAt:string|null; updatedAt:string|null;
  source:'Open-Meteo'|'device-clock'; sourceUrl:string; timezone:'Asia/Shanghai';
  stale:boolean; quality:'model'|'stale'|'unavailable'; message:string;
  latitude:number; longitude:number;
}
export const DEFAULT_LOCATION={latitude:18.3993,longitude:110.0142675};
export const CACHE_MS=600_000;
const MAX_AGE=90*60_000;
export function periodAt(now:Date,sunrise:string|null=null,sunset:string|null=null):TimePeriod {
  const t=now.getTime(),rise=Date.parse(sunrise??''),set=Date.parse(sunset??'');
  if(Number.isFinite(rise)&&Number.isFinite(set)&&rise<set&&new Date(rise+8*3600_000).toISOString().slice(0,10)===new Date(t+8*3600_000).toISOString().slice(0,10)){
    if(t>=rise-30*60_000&&t<rise+45*60_000)return 'dawn';
    if(t>=set-45*60_000&&t<set+30*60_000)return 'sunset';
    return t>=rise&&t<set?'day':'night';
  }
  const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',hourCycle:'h23'}).format(now));
  return hour===6?'dawn':hour>=7&&hour<17?'day':hour>=17&&hour<19?'sunset':'night';
}
export function weatherFor(code:number):Weather {
  if(code===0)return 'clear';if(code===1||code===2)return 'partly_cloudy';if(code===3)return 'overcast';
  if([45,48].includes(code))return 'fog';if([95,96,99].includes(code))return 'thunderstorm';
  if([71,73,75,77,85,86].includes(code))return 'snow';
  if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))return 'rain';return 'unknown';
}
export function fallbackEnvironment(now=new Date(),location=DEFAULT_LOCATION):EnvironmentState {
  const timePeriod=periodAt(now);return {...location,timePeriod,weather:'unknown',temperature:null,apparentTemperature:null,humidity:null,cloudCover:null,windSpeed:null,windDirection:null,precipitation:null,rain:null,showers:null,weatherCode:null,sunrise:null,sunset:null,isDay:null,lighting:timePeriod,specialEvent:null,observedAt:null,fetchedAt:null,updatedAt:null,source:'device-clock',sourceUrl:'https://open-meteo.com/',timezone:'Asia/Shanghai',stale:true,quality:'unavailable',message:'天气数据暂不可用；昼夜仅按上海时区设备时间估算，并非实际日出日落。'};
}
export function forecastUrl(location=DEFAULT_LOCATION){
  if(!Number.isFinite(location.latitude)||!Number.isFinite(location.longitude)||Math.abs(location.latitude)>90||Math.abs(location.longitude)>180)throw Error('Invalid weather coordinates');
  const url=new URL('https://api.open-meteo.com/v1/forecast');
  url.search=new URLSearchParams({latitude:String(location.latitude),longitude:String(location.longitude),current:'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,rain,showers,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,is_day',daily:'sunrise,sunset',timezone:'Asia/Shanghai',forecast_days:'2',timeformat:'unixtime',temperature_unit:'celsius',wind_speed_unit:'kmh',precipitation_unit:'mm'}).toString();return url.toString();
}
function object(value:unknown):Record<string,unknown>{if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid weather response');return value as Record<string,unknown>}
function number(value:unknown,min=-Infinity,max=Infinity){if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max)throw Error('Invalid weather value');return value}
export function parseEnvironment(raw:unknown,now=new Date(),location=DEFAULT_LOCATION):EnvironmentState {
  const root=object(raw),c=object(root.current),d=object(root.daily);
  const observed=number(c.time)*1000;
  if(observed>now.getTime()+15*60_000)throw Error('Weather timestamp is in future');
  const days=d.time,rises=d.sunrise,sets=d.sunset;
  if(!Array.isArray(days)||!Array.isArray(rises)||!Array.isArray(sets))throw Error('Missing solar data');
  const localDate=new Date(now.getTime()+8*3600_000).toISOString().slice(0,10);
  const index=days.findIndex(v=>typeof v==='number'&&new Date(v*1000+8*3600_000).toISOString().slice(0,10)===localDate);
  if(index<0)throw Error('Missing current solar day');
  const sunrise=new Date(number(rises[index])*1000).toISOString(),sunset=new Date(number(sets[index])*1000).toISOString();
  if(Date.parse(sunrise)>=Date.parse(sunset))throw Error('Invalid solar interval');
  const code=number(c.weather_code,0,99),isDay=number(c.is_day,0,1);if(!Number.isInteger(code)||!Number.isInteger(isDay))throw Error('Invalid weather code');
  const stale=now.getTime()-observed>MAX_AGE,timePeriod=periodAt(now,sunrise,sunset);
  return {...location,timePeriod,weather:weatherFor(code),temperature:number(c.temperature_2m,-100,70),apparentTemperature:number(c.apparent_temperature,-120,90),humidity:number(c.relative_humidity_2m,0,100),cloudCover:number(c.cloud_cover,0,100),windSpeed:number(c.wind_speed_10m,0,500),windDirection:number(c.wind_direction_10m,0,360),precipitation:number(c.precipitation,0,1000),rain:number(c.rain,0,1000),showers:number(c.showers,0,1000),weatherCode:code,sunrise,sunset,isDay:isDay===1,lighting:timePeriod,specialEvent:null,observedAt:new Date(observed).toISOString(),fetchedAt:now.toISOString(),updatedAt:new Date(observed).toISOString(),source:'Open-Meteo',sourceUrl:'https://open-meteo.com/',timezone:'Asia/Shanghai',stale,quality:stale?'stale':'model',message:stale?'天气数据已过期，仅供参考，不代表当前天气。':'园区附近气象模型数据，不代表每栋建筑的局部实况。'};
}
/** Per-process, single-location bounded cache with coalescing and failure backoff. */
export function createEnvironmentProvider(fetcher:typeof fetch=fetch,clock:()=>Date=()=>new Date()){
  let cache:EnvironmentState|null=null,lastAttempt=0,key='',pending:Promise<EnvironmentState>|null=null;
  return async function get(location=DEFAULT_LOCATION):Promise<EnvironmentState>{
    const url=forecastUrl(location),now=clock();
    if(key===url&&pending)return pending;
    if(key===url&&cache&&now.getTime()-lastAttempt<CACHE_MS){
      const stale=cache.stale||!cache.observedAt||now.getTime()-Date.parse(cache.observedAt)>MAX_AGE;
      return {...cache,timePeriod:periodAt(now,cache.sunrise,cache.sunset),lighting:periodAt(now,cache.sunrise,cache.sunset),stale,quality:cache.quality==='unavailable'?'unavailable':stale?'stale':'model',message:stale&&cache.quality!=='unavailable'?'天气数据已过期，仅供参考，不代表当前天气。':cache.message};
    }
    if(key!==url)cache=null;key=url;lastAttempt=now.getTime();
    pending=(async()=>{try{
      const response=await fetcher(url,{signal:AbortSignal.timeout(8000),cache:'no-store'});
      if(!response.ok)throw Error('Weather upstream unavailable');
      cache=parseEnvironment(await response.json(),clock(),location);return cache;
    }catch{
      cache=cache&&cache.source==='Open-Meteo'?{...cache,stale:true,quality:'stale',timePeriod:periodAt(clock(),cache.sunrise,cache.sunset),message:'天气刷新失败；以下为过期缓存，不代表当前天气。'}:fallbackEnvironment(clock(),location);return cache;
    }finally{pending=null}})();return pending;
  };
}
