Write-Host "🚀 Satoshi Gifts v1 build"

$src = ".\webapp\src"

# folders
New-Item -ItemType Directory -Force "$src\components" | Out-Null
New-Item -ItemType Directory -Force "$src\pages" | Out-Null
New-Item -ItemType Directory -Force "$src\store" | Out-Null
New-Item -ItemType Directory -Force "$src\data" | Out-Null
New-Item -ItemType Directory -Force "$src\styles" | Out-Null


# global styles
Set-Content "$src\styles\global.css" @'
*{
box-sizing:border-box;
}

body{
margin:0;
background:
radial-gradient(circle at top,#6d28d9,#090014 55%);
color:white;
font-family:Inter,Arial,sans-serif;
min-height:100vh;
}

button{
font-family:inherit;
}
'@


# data
Set-Content "$src\data\gifts.js" @'
export const gifts=[
{
id:1,
name:"Diamond Bear",
icon:"💎",
rarity:"Legendary",
chance:2
},
{
id:2,
name:"Golden Box",
icon:"🎁",
rarity:"Epic",
chance:15
},
{
id:3,
name:"Cute Bear",
icon:"🧸",
rarity:"Rare",
chance:40
},
{
id:4,
name:"Star Pack",
icon:"⭐",
rarity:"Common",
chance:43
}
]
'@


# store
Set-Content "$src\store\userStore.js" @'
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
'@


# layout
Set-Content "$src\components\Layout.jsx" @'
import BottomNav from "./BottomNav";

export default function Layout({children}){

return(
<>
<main
style={{
maxWidth:430,
margin:"auto",
padding:20,
paddingBottom:110
}}
>
{children}
</main>

<BottomNav/>

</>
)

}
'@


# header
Set-Content "$src\components\Header.jsx" @'
import {Star} from "lucide-react";
import {useUserStore} from "../store/userStore";

export default function Header(){

const stars=useUserStore(s=>s.stars)

return(
<div
style={{
display:"flex",
justifyContent:"space-between",
alignItems:"center",
marginBottom:25
}}
>

<h1>
Satoshi Gifts
</h1>

<div
style={{
background:"rgba(255,255,255,.12)",
padding:"10px 16px",
borderRadius:20
}}
>
<Star size={16}/> {stars}
</div>

</div>
)

}
'@


# nav
Set-Content "$src\components\BottomNav.jsx" @'
import {NavLink} from "react-router-dom";
import {Home,Gift,Box,User} from "lucide-react";


const links=[
["/",Home],
["/cases",Gift],
["/inventory",Box],
["/profile",User]
];


export default function BottomNav(){

return(

<nav
style={{
position:"fixed",
bottom:20,
left:"50%",
transform:"translateX(-50%)",
display:"flex",
gap:25,
background:"rgba(255,255,255,.1)",
backdropFilter:"blur(20px)",
padding:"14px 22px",
borderRadius:30
}}
>

{
links.map(([url,Icon])=>(

<NavLink
key={url}
to={url}
style={{
color:"white"
}}
>

<Icon/>

</NavLink>

))
}

</nav>

)

}
'@


# gift card
Set-Content "$src\components\GiftCard.jsx" @'
import {motion} from "framer-motion";

export default function GiftCard({gift}){

return(
<motion.div
whileHover={{scale:1.05}}
style={{
background:"rgba(255,255,255,.1)",
borderRadius:25,
padding:25,
textAlign:"center"
}}
>

<div style={{fontSize:55}}>
{gift.icon}
</div>

<h3>
{gift.name}
</h3>

<p>
{gift.rarity}
</p>

</motion.div>
)

}
'@


# pages
Set-Content "$src\pages\Home.jsx" @'
import Header from "../components/Header";

export default function Home(){

return(
<>
<Header/>

<div
style={{
background:"linear-gradient(135deg,#a855f7,#ec4899)",
padding:30,
borderRadius:30
}}
>

<h2>
🎁 Welcome
</h2>

<p>
Open rare digital gifts
</p>

</div>

</>
)

}
'@


Set-Content "$src\pages\Cases.jsx" @'
import GiftCard from "../components/GiftCard";
import {gifts} from "../data/gifts";

export default function Cases(){

return(
<>
<h1>🎁 Cases</h1>

<div
style={{
display:"grid",
gap:15
}}
>

{
gifts.map(g=>
<GiftCard key={g.id} gift={g}/>
)
}

</div>

</>
)

}
'@


Set-Content "$src\pages\Inventory.jsx" @'
import {useUserStore} from "../store/userStore";

export default function Inventory(){

const items=useUserStore(s=>s.inventory)

return(
<>
<h1>📦 Inventory</h1>

<p>
{items.length} gifts collected
</p>

</>
)

}
'@


Set-Content "$src\pages\Profile.jsx" @'
export default function Profile(){

return(
<>
<h1>👤 Profile</h1>
<p>Satoshi Collector</p>
</>
)

}
'@


# app
Set-Content "$src\App.jsx" @'
import {BrowserRouter,Routes,Route} from "react-router-dom";

import Layout from "./components/Layout";

import Home from "./pages/Home";
import Cases from "./pages/Cases";
import Inventory from "./pages/Inventory";
import Profile from "./pages/Profile";

import "./styles/global.css";


export default function App(){

return(

<BrowserRouter>

<Layout>

<Routes>

<Route path="/" element={<Home/>}/>
<Route path="/cases" element={<Cases/>}/>
<Route path="/inventory" element={<Inventory/>}/>
<Route path="/profile" element={<Profile/>}/>

</Routes>

</Layout>

</BrowserRouter>

)

}
'@


Write-Host "✅ Satoshi Gifts v1 complete"