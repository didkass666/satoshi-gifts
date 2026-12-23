Write-Host "🔥 Satoshi Experience Update"


$src="./webapp/src"


# STORE
@'
import {create} from "zustand";
import {persist} from "zustand/middleware";


export const useGame=create(

persist(

(set)=>({

stars:10000,

level:7,

xp:340,

opened:42,

inventory:[],

history:[],

opening:false,

reward:null,


startOpening:(gift)=>{

set({

opening:true,
reward:null

});


setTimeout(()=>{

set(state=>({

opening:false,

reward:gift,

opened:state.opened+1,

inventory:[
...state.inventory,
gift
],

history:[
gift,
...state.history
]

}))


},2000)

},


pay:(amount)=>set(state=>({

stars:state.stars-amount

}))

}),

{
name:"satoshi-experience"
}

)

)
'@ | Set-Content "$src\store\game.js"



# HEADER

@'
import {useGame} from "../store/game";


export default function Header(){

const stars=useGame(s=>s.stars);
const level=useGame(s=>s.level);


return(

<div
style={{
background:"rgba(255,255,255,.12)",
padding:20,
borderRadius:25,
marginBottom:20
}}
>

<div>
⭐ {stars}
</div>

<div>
Level {level}
</div>


</div>

)

}
'@ | Set-Content "$src\components\Header.jsx"



# OPENING PAGE

@'
import {motion} from "framer-motion";
import {useGame} from "../store/game";


export default function Opening(){

const opening=useGame(s=>s.opening);
const reward=useGame(s=>s.reward);


return(

<div
style={{
textAlign:"center",
paddingTop:80
}}
>


<motion.div

animate={{
rotate:opening?[0,360]:0,
scale:opening?[1,1.3,1]:1
}}

transition={{
duration:2
}}

style={{
fontSize:100
}}

>

🎁

</motion.div>


{
opening &&
<h2>
OPENING...
</h2>
}


{
reward &&

<motion.div

initial={{
scale:0,
opacity:0
}}

animate={{
scale:1,
opacity:1
}}

>

<h1>
{reward.icon}
</h1>

<h2>
{reward.name}
</h2>

<h3>
{reward.rarity}
</h3>

</motion.div>

}


</div>

)

}
'@ | Set-Content "$src\pages\Opening.jsx"



# PROFILE

@'
import {useGame} from "../store/game";


export default function Profile(){

const data=useGame();


return(

<div>

<h1>
👤 Profile
</h1>


<div>

Level:
{data.level}

</div>


<div>

Opened:
{data.opened}

</div>


<div>

Inventory:
{data.inventory.length}

</div>


<div>

XP:
{data.xp}

</div>


</div>

)

}
'@ | Set-Content "$src\pages\Profile.jsx"



# CASE CARD

@'
import {useNavigate} from "react-router-dom";
import {useGame} from "../store/game";
import {rollGift} from "../data/gifts";


export default function CaseCard(){

const nav=useNavigate();

const start=useGame(s=>s.startOpening);


function open(){

const gift=rollGift();

start(gift);

nav("/opening");

}


return(

<div

style={{
background:"rgba(255,255,255,.12)",
padding:30,
borderRadius:30,
textAlign:"center"
}}

>

<h2>
💎 Diamond Case
</h2>


<p>
Cost ⭐500
</p>


<button

onClick={open}

style={{
padding:18,
borderRadius:25,
border:0
}}

>

OPEN CASE

</button>


</div>

)

}
'@ | Set-Content "$src\components\CaseCard.jsx"



Write-Host "Experience installed"