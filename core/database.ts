import pg from 'pg';
import type {PoolClient} from 'pg';
let pool:pg.Pool|undefined;
export function database(){if(!process.env.DATABASE_URL)throw new Error('数据库尚未配置');return pool??=new pg.Pool({connectionString:process.env.DATABASE_URL,max:5});}
export async function transaction<T>(fn:(client:PoolClient)=>Promise<T>):Promise<T>{const c=await database().connect();try{await c.query('BEGIN');const result=await fn(c);await c.query('COMMIT');return result}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}}
