import {create} from "zustand";
import {persist} from "zustand/middleware";


export const useUserStore=create(
persist(
(set)=>({

stars:12450,

inventory:[],

addGift:(gift)=>
set(state=>({
inventory:[
...state.inventory,
gift
]
}))

}),
{
name:"satoshi-user"
}
)
)
