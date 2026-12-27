import { get, put, list, BlobPreconditionFailedError } from '@vercel/blob';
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
  const prefix='ack-game/v2/'+mode+'/';
  const pathFor=n=>prefix+String(n).padStart(12,'0')+'.json';
  try {
    const started=Date.now();
    const storeId=process.env.BLOB_STORE_ID?.replace(/^store_/, '');
    const read=path=>get(storeId
      ? `https://${storeId}.private.blob.vercel-storage.com/${path}?revision=${randomUUID()}`
      : path,{access:'private',useCache:false,headers:{'cache-control':'no-cache, no-store'}});
    // Each snapshot is immutable. Creating revision N+1 is the atomic
    // commit; rival requests cannot overwrite that revision. No ETag
    // from an overwritten CDN object is needed.
    let revision=0, cursor;
    do {
      const page=await list({prefix,limit:1000,cursor});
      for(const b of page.blobs){
        const n=Number(b.pathname.slice(prefix.length,-5));
        if(Number.isSafeInteger(n)&&n>revision)revision=n;
      }
      cursor=page.hasMore?page.cursor:undefined;
    }while(cursor);
    for(let i=0;i<12 && Date.now()-started<24000;i++){
      // Discover revisions committed since the list call, including a
      // competing writer whose snapshot was not yet in the listing.
      let newer=await read(pathFor(revision+1));
      if(newer){
        await newer.stream.cancel();
        revision++;
        continue;
      }
      const stored=revision?await read(pathFor(revision)):null;
      if(revision&&!stored){await pause(200);continue;}
      const state=stored?await new Response(stored.stream).json():{queue:[],matches:[]};
      const {changed,view}=processRequest(state,mode,key,op,Date.now(),phase,value);
      if(!changed)return response(view);
      try {
        await put(pathFor(revision+1),JSON.stringify(state),{
          access:'private',contentType:'application/json',addRandomSuffix:false,
          allowOverwrite:false,cacheControlMaxAge:60,ttlDays:1
        });
        return response(view);
      }catch(err){
        if(!(err instanceof BlobPreconditionFailedError)&&!/already exists|overwrite|conflict/i.test(err.message))throw err;
        // The existing revision is immutable. Re-read it and replay the
        // requested operation against the winner's committed state.
        revision++;
        await pause(Math.min(600,40*2**i)+Math.random()*100);
      }
    }
    return response({error:'The match server is busy. Try again.'},503);
  }catch(err){
    console.error('ack storage error',err.name,err.message);
    return response({error:'Match server temporarily unavailable. Please retry.'},503);
  }
}
