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
