import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";


export default function App(){

return (

<motion.main
initial={{opacity:0}}
animate={{opacity:1}}

style={{
minHeight:"100vh",
padding:"24px"
}}
>

<div
style={{
maxWidth:420,
margin:"auto",
padding:30,
borderRadius:32,
background:"var(--card)",
border:"1px solid var(--border)",
backdropFilter:"blur(20px)"
}}
>

<Sparkles
size={42}
color="#a855f7"
/>

<h1>
SATOSHI GIFTS
</h1>

<p>
Digital gifts ecosystem
</p>

<h2>
⭐ 12 540
</h2>

</div>

</motion.main>

)

}
