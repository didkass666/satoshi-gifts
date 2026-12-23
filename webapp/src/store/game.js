import {create} from "zustand";
import {persist} from "zustand/middleware";


export const useGame=create(

persist(

(set)=>({

stars:10000,

inventory:[],

reward:null,


open:(gift)=>set(state=>({

stars:state.stars-500,

inventory:[
...state.inventory,
gift
],

reward:gift

})),


clear:()=>set({
reward:null
})

}),

{
name:"satoshi-save"
}

)

);
