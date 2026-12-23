import {rollGift} from "../data/gifts";
import {useGame} from "../store/game";


export default function CaseCard(){

const open=useGame(s=>s.open);


function click(){

const gift=rollGift();

open(gift);

}


return(

<div style={{
background:"rgba(255,255,255,.12)",
padding:30,
borderRadius:30,
textAlign:"center"
}}>

<h2>
🎁 Premium Case
</h2>

<p>
Cost ⭐500
</p>

<button
onClick={click}
style={{
padding:15,
borderRadius:20,
border:0
}}
>
OPEN
</button>


</div>

)

}
