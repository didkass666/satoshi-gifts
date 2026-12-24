import {motion} from "framer-motion";
import {useEffect,useState} from "react";


const gifts=[
"🎁",
"🧸",
"⭐",
"💎",
"🎀",
"🐻",
"👑"
];


export default function Opening(){

const [done,setDone]=useState(false);


useEffect(()=>{

setTimeout(()=>{

setDone(true);

},3500);


},[]);



return(

<div style={{
textAlign:"center",
overflow:"hidden"
}}>


<h1>
🎁 Opening Case
</h1>


<div
style={{
position:"relative",
height:100,
overflow:"hidden",
borderRadius:30,
background:"rgba(255,255,255,.1)"
}}
>


<motion.div

initial={{
x:0
}}

animate={{
x:-900
}}

transition={{
duration:3.5,
ease:"easeOut"
}}

style={{

display:"flex",
gap:30,
fontSize:60,
padding:20,
width:2000

}}

>


{
Array(5)
.fill(gifts)
.flat()
.map((g,i)=>(

<div key={i}>
{g}
</div>

))
}


</motion.div>


<div style={{
position:"absolute",
left:"50%",
top:0,
height:"100%",
width:3,
background:"white"
}}/>


</div>


{

done &&

<h2>

💎 YOU WON

</h2>

}


</div>

)

}