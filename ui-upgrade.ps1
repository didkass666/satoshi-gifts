$src="./webapp/src"


# GLOBAL STYLE
@'
*{
box-sizing:border-box;
}

body{
margin:0;
background:
linear-gradient(
180deg,
#12001f,
#050008
);

color:white;
font-family:Inter,Arial;
}


.card{

background:
rgba(255,255,255,.08);

border:
1px solid rgba(255,255,255,.12);

backdrop-filter:
blur(20px);

border-radius:28px;

padding:20px;

box-shadow:
0 20px 60px rgba(0,0,0,.4);

}


button{

background:
linear-gradient(
135deg,
#a855f7,
#ec4899
);

border:0;

color:white;

padding:15px 25px;

border-radius:20px;

font-weight:700;

}

'@ | Set-Content "$src/styles/global.css"



# GLASS CARD

@'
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
'@ | Set-Content "$src/components/GlassCard.jsx"



# HOME

@'
import GlassCard from "../components/GlassCard";


export default function Home(){

return(

<>

<h1>
Satoshi Gifts
</h1>


<GlassCard>

<h2>
🎁 Daily Case
</h2>

<p>
Open exclusive gifts
</p>


<button>
Open
</button>


</GlassCard>


<h2>
Popular
</h2>


<div
style={{
display:"grid",
gridTemplateColumns:"1fr 1fr",
gap:15
}}
>


<GlassCard>
💎
<br/>
Diamond
</GlassCard>


<GlassCard>
🧸
<br/>
Cute
</GlassCard>


</div>


</>

)

}
'@ | Set-Content "$src/pages/Home.jsx"



# PROFILE

@'
import GlassCard from "../components/GlassCard";


export default function Profile(){

return(

<>

<h1>
👤 Profile
</h1>


<GlassCard>

<h2>
Satoshi Collector
</h2>


<p>
Level 5
</p>


<div>

XP

</div>


<div
style={{
height:12,
background:"#222",
borderRadius:20
}}
>

<div
style={{
width:"70%",
height:"100%",
background:"#a855f7",
borderRadius:20
}}
/>


</div>


<br/>

<p>
Opened: 42
</p>

<p>
Legendary: 3
</p>


</GlassCard>


</>

)

}
'@ | Set-Content "$src/pages/Profile.jsx"



Write-Host "UI upgraded"