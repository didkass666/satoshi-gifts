Write-Host "🚀 Satoshi Gifts UI Sprint 1.1"

$src = ".\webapp\src"

New-Item -ItemType Directory -Force "$src\components" | Out-Null
New-Item -ItemType Directory -Force "$src\pages" | Out-Null


Set-Content "$src\components\Header.jsx" @'
import { Star } from "lucide-react";

export default function Header(){

return (
<header
style={{
display:"flex",
justifyContent:"space-between",
alignItems:"center",
marginBottom:30
}}
>

<h1>
Satoshi Gifts
</h1>

<div
style={{
background:"rgba(255,255,255,.08)",
padding:"10px 18px",
borderRadius:20,
display:"flex",
gap:8,
alignItems:"center"
}}
>

<Star size={18} color="#facc15"/>

12450

</div>

</header>
)

}
'@


Set-Content "$src\components\GiftCard.jsx" @'
import { motion } from "framer-motion";

export default function GiftCard({icon,title,price}){

return (

<motion.div

whileHover={{
scale:1.04
}}

style={{
background:"rgba(255,255,255,.07)",
border:"1px solid rgba(255,255,255,.1)",
borderRadius:28,
padding:22,
textAlign:"center"
}}

>

<div
style={{
fontSize:50
}}
>
{icon}
</div>


<h3>
{title}
</h3>


<p
style={{
color:"#c084fc"
}}
>
⭐ {price}
</p>


</motion.div>

)

}
'@


Set-Content "$src\pages\Home.jsx" @'
import Header from "../components/Header";
import GiftCard from "../components/GiftCard";


export default function Home(){

return (

<div
style={{
maxWidth:420,
margin:"auto"
}}
>

<Header/>


<div
style={{
background:"linear-gradient(135deg,#7c3aed,#ec4899)",
padding:30,
borderRadius:32,
marginBottom:30
}}
>

<h2>
🎁 Open Cases
</h2>

<p>
Discover rare digital gifts
</p>

</div>


<h2>
Popular
</h2>


<div
style={{
display:"grid",
gap:15,
marginTop:20
}}
>


<GiftCard
icon="🧸"
title="Cute Case"
price="399"
/>


<GiftCard
icon="💎"
title="Legendary"
price="999"
/>


<GiftCard
icon="🎄"
title="Holiday"
price="599"
/>


</div>


</div>

)

}
'@


Set-Content "$src\App.jsx" @'
import Home from "./pages/Home";

export default function App(){

return (

<main
style={{
minHeight:"100vh",
padding:24
}}
>

<Home/>

</main>

)

}
'@


Write-Host "✅ UI Sprint 1.1 complete"