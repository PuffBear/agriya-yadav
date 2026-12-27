import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { createHash } from 'node:crypto';
import { MODES, processRequest } from '../../../lib/ack-game.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;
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
    for(let i=0;i<8;i++){
      const stored=await get(path,{access:'private',useCache:false});
      const state=stored?await new Response(stored.stream).json():{queue:[],matches:[]};
      const {changed,view}=processRequest(state,mode,key,op,Date.now(),phase,value);
      if(!changed)return response(view);
      try {
        await put(path,JSON.stringify(state),{
          access:'private',contentType:'application/json',addRandomSuffix:false,
          ...(stored?{allowOverwrite:true,ifMatch:stored.blob.etag}:{allowOverwrite:false})
        });
        return response(view);
      }catch(err){
        if(!(err instanceof BlobPreconditionFailedError)&&!( !stored && /already exists|overwrite|conflict/i.test(err.message)))throw err;
        await pause(30+Math.random()*100);
      }
    }
    return response({error:'The match server is busy. Try again.'},503);
  }catch(err){
    console.error('ack storage error',err.name,err.message);
    return response({error:'Match server temporarily unavailable. Please retry.'},503);
  }
}
