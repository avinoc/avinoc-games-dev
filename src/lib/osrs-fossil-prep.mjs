import { makeRouteProgress } from "./osrs-route-progress.mjs";

const boneStarted={quest:"bone",started:true};
const dig={any:[{quest:"dig"},boneStarted]};
const herb={any:[{quest:"druid"},dig]};
const museum={any:[{metric:"kudos",atLeast:100},boneStarted]};
const quiz={any:[{check:"quiz"},{importedQuest:"Natural History Quiz"}]};
const cleaning={check:"clean"};
const steps=[
  {name:"Druidic Ritual",done:herb},
  {name:"The Dig Site",done:dig},
  {name:"100 museum kudos",done:museum},
  {name:"Bone Voyage",done:{quest:"bone"}},
];
const digRequirements = [["Herblore",10],["Agility",10],["Thieving",25]];
export function fossilProgress(completed, xp, kudos, {quests, snapshot, checks}={}) {
  const p=makeRouteProgress({completed,xp,quests,snapshot,checks,values:{kudos}});
  const unlocked=p.met({quest:"bone"}), digDone=p.met(dig), herbUnlocked=p.met(herb);
  const museumDone=p.met(museum), quizDone=p.met(quiz), cleanDone=p.met(cleaning);
  const museumFromQuest=p.met(boneStarted);
  const kudosLeft=museumDone?0:kudos===""?null:Math.max(0,100-Number(kudos));
  const digSkills=digDone?[]:p.missingSkills(digRequirements);
  const order=unlocked?[]:p.remaining(steps).map(step=>step.name);
  const taskDone={meats:herbUnlocked,tools:digDone,ropes:digDone,tea:digDone,opal:digDone,
    quiz:museumDone||quizDone,clean:museumDone||cleanDone,minas:museumDone,vodka:unlocked,potion:unlocked};
  return {unlocked,digDone,herbUnlocked,kudosLeft,digSkills,order,museumDone,museumFromQuest,quizDone,cleanDone,taskDone};
}
