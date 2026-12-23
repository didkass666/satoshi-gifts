Write-Host "🎁 Satoshi Gifts Game Core"


$src="./webapp/src"


New-Item -ItemType Directory -Force "$src/game" | Out-Null


# gifts data
Set-Content "$src/game/gifts.js" @'
export const gifts=[
{
id:"diamond",
name:"Diamond Bear",
icon:"💎",
rarity:"Legendary",
chance:5
},
{
id:"gold",
name:"Golden Gift",
icon:"🎁",
rarity:"Epic",
chance:15
},
{
id:"bear",
name:"Cute Bear",
icon:"🧸",
rarity:"Rare",
chance:35
},
{
id:"star",
name:"Star Pack",
icon:"⭐",
rarity:"Common",
chance:45
}
]


export function randomGift(){

const roll=Math.random()*100

let total=0

for(const gift of gifts){

total+=gift.chance

if(roll<=total)
return gift

}

return gifts[gifts.length-1]

}
'@


# game store
Set-Content "$src\game\gameStore.js" @'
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
'@


# Case Card
Set-Content "$src/components/CaseCard.jsx" @'
import {useGameStore} from "../game/gameStore";
import {randomGift} from "../game/gifts";
import {useState} from "react";


export default function CaseCard(){

const open=useGameStore(s=>s.openCase)

const [text,setText]=useState("")


function handle(){

const gift=randomGift()

open(500,gift)

setText(
"🎉 "+gift.icon+" "+gift.name
)

}


return(

<div
style={{
background:"rgba(255,255,255,.1)",
padding:30,
borderRadius:30,
textAlign:"center"
}}
>


<h2>
🎁 Premium Case
</h2>

<p>
Price: ⭐500
</p>


<button

onClick={handle}

style={{
padding:15,
borderRadius:20,
border:0,
cursor:"pointer"
}}

>

OPEN

</button>


<h3>
{text}
</h3>


</div>

)

}
'@


# Cases page
Set-Content "$src/pages/Cases.jsx" @'
import CaseCard from "../components/CaseCard";


export default function Cases(){

return(

<div>

<h1>
🎁 Cases
</h1>


<CaseCard/>


</div>

)

}
'@


# Inventory
Set-Content "$src/pages/Inventory.jsx" @'
import {useGameStore} from "../game/gameStore";


export default function Inventory(){

const items=useGameStore(
s=>s.inventory
)


return(

<div>

<h1>
📦 Inventory
</h1>


{
items.length===0
?
<p>No gifts yet</p>

:

items.map((item,i)=>(

<div
key={i}
style={{
background:"rgba(255,255,255,.1)",
padding:15,
margin:10,
borderRadius:20
}}
>

{item.icon}

<b>
{item.name}
</b>

<br/>

{item.rarity}

</div>

))

}


</div>

)

}
'@


Write-Host "✅ Game core installed"