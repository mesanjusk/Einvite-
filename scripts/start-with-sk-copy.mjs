import {spawn} from 'node:child_process';import {createRequire} from 'node:module';import {runCopy} from './sk-copy.mjs';
const require=createRequire(import.meta.url),port=String(process.env.PORT||'10000');
const server=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','0.0.0.0','-p',port],{stdio:'inherit',env:process.env});
server.on('error',()=>process.exit(1));server.on('exit',code=>process.exit(code??1));for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.kill(signal));
if(process.env.SK_MIGRATION_COPY==='1'){
 async function migrate(){let ready=false;for(let i=0;i<60;i++){try{const r=await fetch('http://127.0.0.1:'+port+'/api/health',{signal:AbortSignal.timeout(3000)});if(r.status<500){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,1000));}
 if(!ready){console.error('SK_MIGRATION_BLOCKED Einvite server not ready');return;}
 let source;
 try{const {MongoClient,BSON}=require('./sk-migration-driver/node_modules/mongodb');if(!process.env.DATABASE_URL)throw Error('Source not configured');source=new MongoClient(process.env.DATABASE_URL,{serverSelectionTimeoutMS:15000,maxPoolSize:3});await source.connect();await runCopy({source:source.db(),clientClass:MongoClient,EJSON:BSON.EJSON,owner:'einvite'});}
 catch(e){console.error('SK_MIGRATION_BLOCKED Einvite source '+e.name);}finally{await source?.close().catch(()=>{});}}
 void migrate().catch(()=>console.error('SK_MIGRATION_BLOCKED Einvite initialization'));
}
