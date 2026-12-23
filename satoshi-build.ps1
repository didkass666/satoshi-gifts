Write-Host "🚀 Satoshi Gifts v1.5 rebuild"

$src = ".\webapp\src"

# folders
$folders = @(
    "$src\components",
    "$src\pages",
    "$src\store",
    "$src\data",
    "$src\styles"
)

foreach($f in $folders){
    New-Item -ItemType Directory -Force $f | Out-Null
}


# GLOBAL CSS
@'
*{
box-sizing:border-box;
}

body{
margin:0;
min-height:100vh;
background:
radial-gradient(circle at top,#7c3aed,#090014);
font-family:Inter,Arial,sans-serif;
color:white;
}

button{
cursor:pointer;
font-size:16px;
}
'@ | Set-Content "$src\styles\global.css"


# GIFTS
@'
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
'@ | Set-Content "$src\data\gifts.js"


# STORE
@'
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
'@ | Set-Content "$src\store\game.js"


# HEADER
@'
import {useGame} from "../store/game";

export default function Header(){

const stars=useGame(s=>s.stars);

return(
<div style={{
display:"flex",
justifyContent:"space-between",
marginBottom:20
}}>

<h2>
Satoshi Gifts
</h2>

<div>
⭐ {stars}
</div>

</div>
)

}
'@ | Set-Content "$src\components\Header.jsx"


# CASE CARD
@'
import {rollGift} from "../data/gifts";
import {useGame} from "../store/game";


export default function CaseCard(){

const open=useGame(s=>s.open);


function click(){

const gift=rollGift();

open(gift);

}


return(

<div style={{
background:"rgba(255,255,255,.12)",
padding:30,
borderRadius:30,
textAlign:"center"
}}>

<h2>
🎁 Premium Case
</h2>

<p>
Cost ⭐500
</p>

<button
onClick={click}
style={{
padding:15,
borderRadius:20,
border:0
}}
>
OPEN
</button>


</div>

)

}
'@ | Set-Content "$src\components\CaseCard.jsx"


# HOME
@'
import Header from "../components/Header";

export default function Home(){

return(
<>
<Header/>

<div style={{
background:"rgba(255,255,255,.12)",
padding:30,
borderRadius:30
}}>

<h1>
Welcome 🎁
</h1>

<p>
Open digital gifts
</p>

</div>

</>
)

}
'@ | Set-Content "$src\pages\Home.jsx"


# CASES
@'
import CaseCard from "../components/CaseCard";

export default function Cases(){

return(
<>
<h1>
Cases
</h1>

<CaseCard/>

</>
)

}
'@ | Set-Content "$src\pages\Cases.jsx"


# INVENTORY
@'
import {useGame} from "../store/game";

export default function Inventory(){

const items=useGame(s=>s.inventory);

return(
<>
<h1>
📦 Inventory
</h1>

{
items.map((x,i)=>
<div key={i}
style={{
padding:20,
margin:10,
background:"rgba(255,255,255,.12)",
borderRadius:20
}}
>

{x.icon} {x.name}

<br/>

{x.rarity}

</div>
)
}

</>
)

}
'@ | Set-Content "$src\pages\Inventory.jsx"


# PROFILE
@'
export default function Profile(){

return(
<>
<h1>
👤 Profile
</h1>

<p>
Satoshi Collector
</p>

</>
)

}
'@ | Set-Content "$src\pages\Profile.jsx"


# APP
@'
import {BrowserRouter,Routes,Route,NavLink} from "react-router-dom";

import Home from "./pages/Home";
import Cases from "./pages/Cases";
import Inventory from "./pages/Inventory";
import Profile from "./pages/Profile";

import "./styles/global.css";


export default function App(){

return(

<BrowserRouter>

<main style={{
maxWidth:430,
margin:"auto",
padding:20,
paddingBottom:100
}}>

<Routes>

<Route path="/" element={<Home/>}/>
<Route path="/cases" element={<Cases/>}/>
<Route path="/inventory" element={<Inventory/>}/>
<Route path="/profile" element={<Profile/>}/>

</Routes>


<nav style={{
position:"fixed",
bottom:20,
left:"50%",
transform:"translateX(-50%)",
background:"rgba(255,255,255,.15)",
padding:20,
borderRadius:30
}}>

<NavLink to="/">🏠</NavLink>{" "}
<NavLink to="/cases">🎁</NavLink>{" "}
<NavLink to="/inventory">📦</NavLink>{" "}
<NavLink to="/profile">👤</NavLink>

</nav>


</main>

</BrowserRouter>

)

}
'@ | Set-Content "$src\App.jsx"


Write-Host "Satoshi v1.5 installed"