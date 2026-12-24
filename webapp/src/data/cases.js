// webapp/src/data/cases.js

export const CASES = [

{
    id: "daily",
    name: "Daily Case",
    price: 0,
    color: "#8B5CF6",
    cooldown: 86400000, // 24 часа

    rewards: [

        { type:"stars", amount:25, chance:30 },
        { type:"stars", amount:50, chance:20 },
        { type:"stars", amount:75, chance:10 },

        { type:"common", chance:35 },
        { type:"rare", chance:5 }

    ]
},

{
    id:"basic",
    name:"Basic Case",
    price:50,
    color:"#A78BFA",

    rewards:[

        {type:"stars",amount:25,chance:20},
        {type:"stars",amount:50,chance:15},
        {type:"stars",amount:75,chance:10},
        {type:"stars",amount:100,chance:5},

        {type:"common",chance:40},
        {type:"rare",chance:10}

    ]
},

{
    id:"rare",
    name:"Rare Case",
    price:150,
    color:"#7C3AED",

    rewards:[

        {type:"stars",amount:100,chance:15},
        {type:"stars",amount:150,chance:10},
        {type:"stars",amount:250,chance:10},

        {type:"common",chance:25},
        {type:"rare",chance:30},
        {type:"epic",chance:10}

    ]
},

{
    id:"epic",
    name:"Epic Case",
    price:200,
    color:"#9333EA",

    rewards:[

        {type:"stars",amount:150,chance:15},
        {type:"stars",amount:300,chance:10},
        {type:"stars",amount:500,chance:5},

        {type:"rare",chance:40},
        {type:"epic",chance:25},
        {type:"legendary",chance:5}

    ]
},

{
    id:"premium",
    name:"Premium Case",
    price:400,
    color:"#C026D3",

    rewards:[

        {type:"stars",amount:250,chance:10},
        {type:"stars",amount:500,chance:10},
        {type:"stars",amount:1000,chance:5},

        {type:"rare",chance:30},
        {type:"epic",chance:35},
        {type:"legendary",chance:10}

    ]
},

{
    id:"collector",
    name:"Collector Case",
    price:600,
    color:"#6D28D9",

    rewards:[

        {type:"common",chance:55},
        {type:"rare",chance:25},
        {type:"epic",chance:15},
        {type:"legendary",chance:5}

    ]
}

];

export const cases = CASES;

export function randomReward(caseData){

    const total = caseData.rewards.reduce(
        (sum,item)=>sum+item.chance,
        0
    );

    let roll = Math.random()*total;

    for(const reward of caseData.rewards){

        roll -= reward.chance;

        if(roll<=0){

            return reward;

        }

    }

    return caseData.rewards[0];

}

export function getCase(id){

    return CASES.find(c=>c.id===id);

}
