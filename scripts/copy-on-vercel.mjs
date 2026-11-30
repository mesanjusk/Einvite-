// Opt-in migration in the original production build environment. Never reveal the source or destination URI.
import {createRequire} from 'node:module';
import {runCopy} from './sk-copy.mjs';
export async function copyOnVercel(env=process.env){
 if(env.VERCEL_ENV!=='production'||env.SK_MIGRATION_COPY!=='1')return;
 let source;
 try{
  if(!env.DATABASE_URL)throw Error('Source not configured');
  const require=createRequire(import.meta.url),{MongoClient,BSON}=require('./sk-migration-driver/node_modules/mongodb');
  source=new MongoClient(env.DATABASE_URL,{serverSelectionTimeoutMS:15000,maxPoolSize:3});
  await source.connect();
  await runCopy({source:source.db(),clientClass:MongoClient,EJSON:BSON.EJSON,owner:'einvite'});
 }catch(e){console.error('SK_MIGRATION_BLOCKED Einvite production source '+e.name);}
 finally{await source?.close().catch(()=>{});}
}
await copyOnVercel();
