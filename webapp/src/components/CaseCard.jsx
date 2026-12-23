import {useGameStore} from "../game/gameStore";
import {randomGift} from "../game/gifts";
import {useState} from "react";


export default function CaseCard(){

const open=useGameStore(s=>s.openCase)

const [text,setText]=useState("")


function handle(){

const gift=randomGift()

open(500,gift)

setText(
"🎉 "+gift.icon+" "+gift.name
)

}


return(

<div
style={{
background:"rgba(255,255,255,.1)",
padding:30,
borderRadius:30,
textAlign:"center"
}}
>


<h2>
🎁 Premium Case
</h2>

<p>
Price: ⭐500
</p>


<button

onClick={handle}

style={{
padding:15,
borderRadius:20,
border:0,
cursor:"pointer"
}}

>

OPEN

</button>


<h3>
{text}
</h3>


</div>

)

}
