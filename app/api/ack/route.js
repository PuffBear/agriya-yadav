import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { createHash, randomUUID } from 'node:crypto';
import { MODES, processRequest } from '../../../lib/ack-game.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;
export const fetchCache = 'force-no-store';
const response = (body, status=200) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
const pause = ms => new Promise(r=>setTimeout(r,ms));

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return response({error:'Invalid request.'},400); }
  const {mode, token, op, phase, value} = body || {};
  if (!MODES.includes(mode) || !['join','status','act','leave'].includes(op) ||
      typeof token!=='string' || !/^[a-f0-9]{64}$/.test(token) ||
      (op==='act' && (typeof phase!=='string'||typeof value!=='string'||value.length>100))) {
    return response({error:'Invalid game request.'},400);
  }
  const key=createHash('sha256').update(token).digest('hex');
  const path='ack-game/v1/'+mode+'.json';
  try {
    // A unique read URL prevents a stale cached representation from being
    // reused after another player overwrites the blob.
    const storeId=process.env.BLOB_STORE_ID?.replace(/^store_/, '');
    const started=Date.now();
    for(let i=0;i<10 && Date.now()-started<22000;i++){
      const readUrl=storeId
        ? `https://${storeId}.private.blob.vercel-storage.com/${path}?revision=${randomUUID()}`
        : path;
      const stored=await get(readUrl,{access:'private',useCache:false,headers:{'cache-control':'no-cache, no-store','pragma':'no-cache'}});

      const state=stored?await new Response(stored.stream).json():{queue:[],matches:[]};
      const {changed,view}=processRequest(state,mode,key,op,Date.now(),phase,value);
      if(!changed)return response(view);
      try {
        await put(path,JSON.stringify(state),{
          access:'private',contentType:'application/json',addRandomSuffix:false,cacheControlMaxAge:60,
          ...(stored?{allowOverwrite:true,ifMatch:stored.blob.etag}:{allowOverwrite:false})
        });
        return response(view);
      }catch(err){
        if(!(err instanceof BlobPreconditionFailedError)&&!( !stored && /already exists|overwrite|conflict/i.test(err.message)))throw err;
        console.warn('ack conditional write retry',mode,i+1,Boolean(stored));
        await pause(Math.min(1500,100*2**i)+Math.random()*150);
      }
    }
    return response({error:'The match server is busy. Try again.'},503);
  }catch(err){
    console.error('ack storage error',err.name,err.message);
    return response({error:'Match server temporarily unavailable. Please retry.'},503);
  }
}
