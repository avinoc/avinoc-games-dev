import { questKey } from "./osrs-quest-import.mjs";
import { levelAt, xpAt } from "./osrs-plan.mjs";

// Route steps and prep tasks share these rules. Missing data never counts as complete.
export function makeRouteProgress({ completed=[], quests=[], snapshot, xp={}, checks={}, values={} }={}) {
  const done=new Set(completed), byId=new Map(quests.map(q=>[q.id,q]));
  const states=new Map(snapshot?.rows?.map(q=>[questKey(q.name),q.state]));
  const finished=new Set(snapshot?.finished);
  function met(rule) {
    if (!rule) return false;
    if (rule.any) return rule.any.some(met);
    if (rule.all) return rule.all.every(met);
    if (rule.quest) {
      if (done.has(rule.quest)) return true;
      // A manual catalog override wins over imported completion.
      if (snapshot?.ignored?.includes(rule.quest)) return false;
      const quest=byId.get(rule.quest);
      return Boolean(rule.started&&quest&&states.get(questKey(quest.name))==="IN_PROGRESS");
    }
    if (rule.importedQuest) return finished.has(questKey(rule.importedQuest));
    if (rule.check) return checks[rule.check]===true;
    if (rule.metric) {
      const value=values[rule.metric];
      return value!==""&&value!=null&&Number.isFinite(Number(value))&&Number(value)>=rule.atLeast;
    }
    if (rule.skill) return Object.hasOwn(xp,rule.skill)&&xp[rule.skill]>=xpAt(rule.level);
    return false;
  }
  function remaining(steps) { return steps.filter(step=>!met(step.done)); }
  function missingSkills(requirements) {
    return requirements.filter(([skill,level])=>!met({skill,level})).map(([skill,target])=>({
      skill,target,level:Object.hasOwn(xp,skill)?levelAt(xp[skill]):null
    }));
  }
  return {met,remaining,missingSkills};
}

export function remainingQuestStops(ids, quests, completed) {
  const byId=new Map(quests.map(q=>[q.id,q]));
  const progress=makeRouteProgress({completed});
  return progress.remaining(ids.filter(id=>byId.has(id)).map(id=>({id,name:byId.get(id).name,done:{quest:id}})));
}
