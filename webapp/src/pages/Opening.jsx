import {motion} from "framer-motion";
import {useGame} from "../store/game";


export default function Opening(){

const opening = useGame(s=>s.opening);
const reward = useGame(s=>s.reward);


return (

<div
style={{
textAlign:"center",
paddingTop:80
}}
>

<motion.div

animate={{
rotate: opening ? 360 : 0,
scale: opening ? 1.3 : 1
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
Открываем...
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