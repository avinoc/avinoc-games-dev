// Resetting the quest plan or trying a sample should not erase travel unlocks.
export function retainTravelProfiles(profiles) {
  return Object.fromEntries(Object.entries(profiles??{}).flatMap(([character,profile])=>
    profile?.travel ? [[character,{checks:{},packed:{},kudos:"",travel:profile.travel}]] : []
  ));
}
