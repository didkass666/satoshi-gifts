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
