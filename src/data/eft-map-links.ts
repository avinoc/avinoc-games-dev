// Keys match the publicly listed interactive routes in Tarkov.dev’s map catalog.
export const eftMapLinks = [
  {name:"Customs", key:"customs"},
  {name:"Factory", key:"factory"},
  {name:"Ground Zero", key:"ground-zero"},
  {name:"Icebreaker", key:"icebreaker"},
  {name:"Interchange", key:"interchange"},
  {name:"The Lab", key:"the-lab"},
  {name:"The Labyrinth", key:"the-labyrinth"},
  {name:"Lighthouse", key:"lighthouse"},
  {name:"Reserve", key:"reserve"},
  {name:"Shoreline", key:"shoreline"},
  {name:"Streets of Tarkov", key:"streets-of-tarkov"},
  {name:"Terminal", key:"terminal"},
  {name:"Woods", key:"woods"},
].map(map=>({...map,href:`https://tarkov.dev/map/${map.key}`}));
