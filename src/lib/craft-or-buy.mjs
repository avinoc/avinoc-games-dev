export function craftOrBuy({cost, probability, buy, attempts, finish=0}) {
  if (![cost, probability, buy, attempts, finish].every(Number.isFinite) ||
      cost <= 0 || probability <= 0 || probability > 1 || buy <= 0 ||
      !Number.isSafeInteger(attempts) || attempts < 1 || finish < 0) return null;
  const average=cost/probability+finish;
  const budget=cost*attempts;
  if (!Number.isFinite(average) || !Number.isFinite(budget)) return null;
  const success=-Math.expm1(attempts*Math.log1p(-probability));
  const required=buy>finish ? cost/(buy-finish) : Infinity;
  const difference=buy-average;
  const verdict=Math.abs(difference)<=Number.EPSILON*8*Math.max(1,buy,average)?"tie":difference>0?"craft":"buy";
  return {average,budget,success,required:required<=1+Number.EPSILON*8?Math.min(1,required):null,difference,verdict};
}
