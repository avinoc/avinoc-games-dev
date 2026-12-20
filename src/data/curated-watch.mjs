export const curated = {
  chaoszero: {
    creators: [
      { title:"Dahlia carry in Tower", by:"UngUng Gaming · Dec 3", detail:"Dahlia, Blazebell, and Orlea. Jump to the gear and deck breakdown.",
        links:[{label:"Build at 9:52",url:"https://www.youtube.com/watch?v=sMK3eU7O80I&t=592s"}] },
      { title:"Dahlia with Mika and Cassius", by:"Syv · Dec 7", detail:"See Dahlia start a 9/9 Nebula run with Mika and Cassius before swapping in Blazebell.",
        links:[{label:"Nebula replay",url:"https://www.youtube.com/watch?v=1QCR_riaBig"}] },
    ],
    official: [
      { title:"Season 6 and Ethea", by:"Season preview · Dec 23", detail:"Preview Ethea’s Void kit and the changes for the next season.",
        links:[{label:"Developer note",url:"https://page.onstove.com/chaoszeronightmare/en/view/14678908"},{label:"Ethea preview",url:"https://www.youtube.com/watch?v=NX4GmZuoIv4"}] },
    ],
  },
  poe2: {
    creators: [
      { title:"Low-budget Abyss farming", by:"MisoxShiru · Dec 18", detail:"Copy the Amanamu setup, then see the results from a 20-map sample.",
        links:[{label:"Setup at 9:21",url:"https://www.youtube.com/watch?v=3OgR3Zv0zYw&t=561s"},{label:"Sample at 10:54",url:"https://www.youtube.com/watch?v=3OgR3Zv0zYw&t=654s"}] },
      { title:"Grand Expedition farming", by:"Fubgun · Dec 17", detail:"Use the tablet setup and watch where to place explosives in a Grand Expedition.",
        links:[{label:"Tablets at 1:46",url:"https://www.youtube.com/watch?v=dhq32DLp5wM&t=106s"},{label:"Example at 9:49",url:"https://www.youtube.com/watch?v=dhq32DLp5wM&t=589s"}] },
    ],
    official: [
      { title:"Bell Shrine Portal Twitch Drop", by:"Claim deadline", end:"2026-12-26T10:59:00Z", detail:"Watch 3 hours in the PoE 2 category with Drops enabled, then claim in Twitch Inventory.",
        links:[{label:"Drop and linking details",url:"https://pathofexile2.com/en/news/995"}] },
      { title:"Patch 1.0.0c: troops and Sevira", by:"Patch notes", detail:"Endgame troop gold costs were halved. If Sevira didn’t grant The Reaper, talk to Doryani in your hideout.",
        links:[{label:"Official patch notes",url:"https://pathofexile2.com/en/community/post/12865"}] },
    ],
  },
};

export function minutesLeft(end, now=Date.now()) {
  const ms=Date.parse(end)-now;
  return Number.isFinite(ms) ? Math.max(0,Math.ceil(ms/60000)) : null;
}
