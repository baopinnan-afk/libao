import {NextResponse} from 'next/server';
import {createEnvironmentProvider,DEFAULT_LOCATION,fallbackEnvironment} from '../../../core/environment';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const environment=createEnvironmentProvider();
export async function GET(){
  try{
    const location={latitude:process.env.LIBAO_WEATHER_LATITUDE?Number(process.env.LIBAO_WEATHER_LATITUDE):DEFAULT_LOCATION.latitude,longitude:process.env.LIBAO_WEATHER_LONGITUDE?Number(process.env.LIBAO_WEATHER_LONGITUDE):DEFAULT_LOCATION.longitude};
    return NextResponse.json(await environment(location),{headers:{'Cache-Control':'no-store'}});
  }catch{return NextResponse.json({...fallbackEnvironment(),message:'天气配置或服务暂不可用；昼夜仅按上海时区时间估算。'},{status:503,headers:{'Cache-Control':'no-store'}})}
}
