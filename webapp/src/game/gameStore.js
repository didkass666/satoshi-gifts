import {create} from "zustand";
import {persist} from "zustand/middleware";


export const useGameStore=create(
persist(

(set)=>({

stars:10000,

inventory:[],

lastReward:null,


openCase:(price,gift)=>{

set(state=>{

if(state.stars < price)
return state


return {

stars:state.stars-price,

inventory:[
...state.inventory,
gift
],

lastReward:gift

}

})

},


clearReward:()=>set({
lastReward:null
})

}),

{
name:"satoshi-game"
}

)

)
