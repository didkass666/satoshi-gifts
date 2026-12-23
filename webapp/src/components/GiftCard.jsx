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
