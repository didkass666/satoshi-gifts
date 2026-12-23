Write-Host "🚀 Satoshi Gifts Sprint 1.2"


$src = ".\webapp\src"


New-Item -ItemType Directory -Force "$src\pages" | Out-Null
New-Item -ItemType Directory -Force "$src\widgets" | Out-Null


Set-Content "$src\widgets\BottomNav.jsx" @'
import { NavLink } from "react-router-dom";
import {
Home,
Gift,
Box,
Sparkles,
User
} from "lucide-react";


const items=[
{
path:"/",
icon:<Home/>,
name:"Home"
},
{
path:"/cases",
icon:<Gift/>,
name:"Cases"
},
{
path:"/inventory",
icon:<Box/>,
name:"Items"
},
{
path:"/upgrade",
icon:<Sparkles/>,
name:"Upgrade"
},
{
path:"/profile",
icon:<User/>,
name:"Profile"
}
];


export default function BottomNav(){

return (

<nav
style={{
position:"fixed",
bottom:20,
left:"50%",
transform:"translateX(-50%)",

display:"flex",
gap:12,

background:"rgba(255,255,255,.08)",
backdropFilter:"blur(20px)",
borderRadius:30,
padding:"12px 16px"
}}
>

{
items.map(item=>(

<NavLink
key={item.path}
to={item.path}

style={{
color:"white",
textDecoration:"none",
opacity:.8
}}

>

{item.icon}

</NavLink>

))
}

</nav>

)

}
'@


Set-Content "$src\pages\Cases.jsx" @'
export default function Cases(){

return (
<div>
<h1>🎁 Cases</h1>
<p>Open legendary gifts</p>
</div>
)

}
'@


Set-Content "$src\pages\Inventory.jsx" @'
export default function Inventory(){

return (
<div>
<h1>📦 Inventory</h1>
<p>Your collected gifts</p>
</div>
)

}
'@


Set-Content "$src\pages\Upgrade.jsx" @'
export default function Upgrade(){

return (
<div>
<h1>⭐ Upgrade</h1>
<p>Improve your collection</p>
</div>
)

}
'@


Set-Content "$src\pages\Profile.jsx" @'
export default function Profile(){

return (
<div>
<h1>👤 Profile</h1>
<p>Satoshi member</p>
</div>
)

}
'@


Set-Content "$src\App.jsx" @'
import {
BrowserRouter,
Routes,
Route
} from "react-router-dom";

import Home from "./pages/Home";
import Cases from "./pages/Cases";
import Inventory from "./pages/Inventory";
import Upgrade from "./pages/Upgrade";
import Profile from "./pages/Profile";

import BottomNav from "./widgets/BottomNav";


export default function App(){

return (

<BrowserRouter>

<main
style={{
minHeight:"100vh",
padding:24,
paddingBottom:120
}}
>

<Routes>

<Route path="/" element={<Home/>}/>
<Route path="/cases" element={<Cases/>}/>
<Route path="/inventory" element={<Inventory/>}/>
<Route path="/upgrade" element={<Upgrade/>}/>
<Route path="/profile" element={<Profile/>}/>

</Routes>

</main>

<BottomNav/>

</BrowserRouter>

)

}
'@


Write-Host "✅ Sprint 1.2 complete"