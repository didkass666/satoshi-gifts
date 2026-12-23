export const gifts=[
{
id:"diamond",
name:"Diamond Bear",
icon:"💎",
rarity:"Legendary",
chance:3
},
{
id:"gold",
name:"Golden Gift",
icon:"🎁",
rarity:"Epic",
chance:12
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
chance:50
}
];


export function rollGift(){

let r=Math.random()*100;
let total=0;

for(const gift of gifts){

total+=gift.chance;

if(r<=total)
return gift;

}

return gifts[3];

}
