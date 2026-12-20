import { levelAt, xpAt } from "./osrs-plan.mjs";

const digRequirements = [["Herblore",10],["Agility",10],["Thieving",25]];
export function fossilProgress(completed, xp, kudos) {
  const done=new Set(completed);
  const unlocked=done.has("bone"), digDone=done.has("dig")||unlocked;
  // Completing The Dig Site also establishes that its quest prerequisite was met.
  const herbUnlocked=done.has("druid")||digDone;
  const kudosLeft=kudos===""?null:Math.max(0,100-Number(kudos));
  const digSkills=digDone?[]:digRequirements.flatMap(([skill,target])=>{
    if (!Object.hasOwn(xp,skill)) return [{skill,target,level:null}];
    return xp[skill]<xpAt(target)?[{skill,target,level:levelAt(xp[skill])}]:[];
  });
  const order=[
    !herbUnlocked&&"Druidic Ritual",
    !digDone&&"The Dig Site",
    kudosLeft!==0&&"100 museum kudos",
    !unlocked&&"Bone Voyage",
  ].filter(Boolean);
  return {unlocked,digDone,herbUnlocked,kudosLeft,digSkills,order};
}
