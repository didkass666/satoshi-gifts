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
