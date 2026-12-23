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
