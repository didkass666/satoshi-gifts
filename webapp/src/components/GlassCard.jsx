import {motion} from "framer-motion";

export default function GlassCard({children}){

return(

<motion.div

className="card"

initial={{opacity:0,y:20}}

animate={{opacity:1,y:0}}

transition={{duration:.4}}

>

{children}

</motion.div>

)

}
