const validAmount=(n)=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=1e9?n:null;
export function readAmount(s){
  if(typeof s!=="string"||!s.trim())return null;
  return validAmount(Number(s));
}
export function normalizeTracker(raw,stages){
  const v=raw&&typeof raw==="object"?raw:{};
  const entries={};
  for(const stage of stages){
    const item=v.entries?.[stage.id];
    entries[stage.id]={
      complete:item?.complete===true,
      target:item && Object.hasOwn(item,"target") ? validAmount(item.target) : stage.target??null,
      paid:validAmount(item?.paid),
    };
  }
  const craftAttempts=validAmount(v.craftAttempts);
  return {bank:validAmount(v.bank),entries,craftAttempts:Number.isSafeInteger(craftAttempts)?craftAttempts:null};
}
export function nextUpgrade(stages,state){
  const stage=stages.find(x=>!state.entries[x.id]?.complete);
  if(!stage)return null;
  const goal=state.entries[stage.id]?.target??null;
  return {stage,goal,remaining:goal===null||state.bank===null?null:Math.max(0,goal-state.bank)};
}
export function paidTotal(state){
  const paid=Object.values(state.entries).map(x=>x.paid).filter(x=>x!==null);
  return paid.length?paid.reduce((a,b)=>a+b,0):null;
}
