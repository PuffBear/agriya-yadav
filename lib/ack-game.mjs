import {randomInt,randomUUID} from 'node:crypto';
export const MODES=['handshake','bluff','skin'];
export const MESSAGES=['Our interests are aligned.','Our interests are different.','You should continue.','You should exit.','Remain silent.'];
const choice=a=>a[randomInt(a.length)];
const type=()=>choice(['latency','cost']);
const draw=p=>randomInt(100)<p;
export const WAIT=10000, TURN=90000, RETAIN=600000;
export const reward=(t,o)=>t===o?3:-2;
export const expected=(t,p)=>t==='latency'?5*p/100-2:3-5*p/100;
export function createMatch(mode, players, now){
 const game={id:randomUUID(), mode, players:randomInt(2)?players:[...players].reverse(), phase:mode==='handshake'?'ack':'signal', deadline:now+TURN, ack:[null,null], follow:[null,null], signal:null, decision:null};
 if(mode==='handshake'){game.types=[type(),type()];game.p=choice([20,40,50,60,80]);}
 else {const [q,k]=mode==='skin'?choice([[40,5],[40,2],[40,3],[80,5],[40,1],[80,2]]):[choice([30,40,50,70,80]),0];game.q=q;game.k=k;game.compatible=draw(q);}
 advance(game,now);
 return game;
}
const both=a=>a.every(x=>x!==null);
const botIndex=g=>g.players.indexOf('bot');
function finish(g,now,reason){
 g.phase='done';g.reason=reason;g.deadline=now+RETAIN;
 if(reason==='timeout'||reason==='left'){g.scores=null;return}
 if(g.mode==='handshake'){g.scores=reason==='followed'?g.types.map(t=>reward(t,g.outcome)):[0,0]}
 else {const yes=g.decision==='continue';g.scores=[yes?(g.compatible?2:-4):0,(yes?3:0)-(g.mode==='skin'&&g.signal==='disclose'?(g.compatible?1:g.k):0)]}
}
export function advance(g,now){
 if(g.phase==='done')return;
 if(now>=g.deadline){finish(g,now,'timeout');return}
 const bot=botIndex(g);
 if(g.mode==='handshake'){
  if(g.phase==='ack'){
   if(bot>=0&&g.ack[bot]===null)g.ack[bot]=expected(g.types[bot],g.p)>=-1e-9?'acknowledge':'reject';
   if(both(g.ack)){
    if(g.ack.some(x=>x==='reject')){finish(g,now,'rejected');return}
    g.outcome=draw(g.p)?'latency':'cost';g.phase='follow';g.deadline=now+TURN;
   }
  }
  if(g.phase==='follow'){
   if(bot>=0&&g.follow[bot]===null)g.follow[bot]=reward(g.types[bot],g.outcome)>=0?'follow':'exit';
   if(both(g.follow))finish(g,now,g.follow.every(x=>x==='follow')?'followed':'exited');
  }
 }else{
  if(g.phase==='signal'){
   if(bot===1&&g.signal===null){
    // Bots use only their own type and public configuration.
    if(g.mode==='bluff')g.signal=MESSAGES[0];
    else g.signal=g.q<100*2/3&&g.compatible&&g.k>=3?'disclose':'silent';
   }
   if(g.signal!==null){g.phase='decision';g.deadline=now+TURN}
  }
  if(g.phase==='decision'){
   if(bot===0&&g.decision===null){
    // Receiver follows a public threshold policy, and trusts expensive disclosure.
    g.decision=g.q>=100*2/3||(g.mode==='skin'&&g.k>=3&&g.signal==='disclose')?'continue':'exit';
   }
   if(g.decision!==null)finish(g,now,g.decision);
  }
 }
}
export function act(g,index,phase,value,now){
 advance(g,now);
 if(g.phase!==phase||g.phase==='done')return false;
 if(g.phase==='ack'&&g.ack[index]===null&&['acknowledge','reject'].includes(value))g.ack[index]=value;
 else if(g.phase==='follow'&&g.follow[index]===null&&['follow','exit'].includes(value))g.follow[index]=value;
 else if(g.phase==='signal'&&index===1&&g.signal===null&&(g.mode==='bluff'?MESSAGES.includes(value):['disclose','silent'].includes(value)))g.signal=value;
 else if(g.phase==='decision'&&index===0&&g.decision===null&&['continue','exit'].includes(value))g.decision=value;
 else return false;
 advance(g,now);return true;
}
export function project(g,i,now){
 const v={status:g.phase==='done'?'done':'playing',id:g.id,mode:g.mode,phase:g.phase,role:i,opponent:g.players[1-i]==='bot'?'AI':'Human',remaining:Math.max(0,g.deadline-now)};
 if(g.phase==='done'&&!g.scores)return {...v,reason:g.reason,scores:null};
 if(g.mode==='handshake'){
  Object.assign(v,{type:g.types[i],p:g.p,ownAck:g.ack[i],ownFollow:g.follow[i]});
  if(g.phase!=='ack')v.ack=g.ack;
  if(g.outcome)v.outcome=g.outcome;
 }else{
  Object.assign(v,{q:g.q,k:g.k,ownSignal:i===1?g.signal:null,signal:g.phase==='signal'?null:g.signal});
  if(i===1)v.compatible=g.compatible;
 }
 if(g.phase==='done'){
  Object.assign(v,{reason:g.reason,scores:g.scores,compatible:g.mode==='handshake'?g.types[0]===g.types[1]:g.compatible,types:g.types,follow:g.follow,decision:g.decision});
 }
 return v;
}
// Store is partitioned per mode. Update state only when a transition occurs.
export function processRequest(state,mode,key,op,now,phase,value){
 const before=JSON.stringify(state);
 // Read-only polling must not contend just to clean up unrelated rounds.
 if(op==='join'){
  state.queue=state.queue.filter(q=>now-q.at<RETAIN);
  state.matches=state.matches.filter(g=>g.phase==='done'?now<g.deadline:now<g.deadline+RETAIN);
 }
 let g=state.matches.find(g=>g.players.includes(key));
 let q=state.queue.find(q=>q.key===key);
 if(g){
  advance(g,now);
  if(op==='leave'&&g.phase!=='done')finish(g,now,'left');
  if(op==='act')act(g,g.players.indexOf(key),phase,value,now);
  return {changed:before!==JSON.stringify(state),view:project(g,g.players.indexOf(key),now)};
 }
 if(op==='leave'){
  state.queue=state.queue.filter(q=>q.key!==key);
  return {changed:before!==JSON.stringify(state),view:{status:'idle'}};
 }
 if(op==='join'&&!q){
  if(state.queue.length>=48||state.matches.length>=128)return {changed:false,view:{status:'busy'}};
  q={key,at:now};state.queue.push(q);
 }
 if(!q)return {changed:before!==JSON.stringify(state),view:{status:'idle'}};
 const partner=state.queue.find(other=>other.key!==key&&now-other.at<WAIT);
 if(partner&&now-q.at<WAIT){
  g=createMatch(mode,[key,partner.key],now);
  state.queue=state.queue.filter(x=>x.key!==key&&x.key!==partner.key);
 }else if(now-q.at>=WAIT){
  g=createMatch(mode,[key,'bot'],now);state.queue=state.queue.filter(x=>x.key!==key);
 }
 if(g){
  state.matches.push(g);return {changed:true,view:project(g,g.players.indexOf(key),now)};
 }
 return {changed:before!==JSON.stringify(state),view:{status:'waiting',remaining:Math.max(0,WAIT-(now-q.at))}};
}
