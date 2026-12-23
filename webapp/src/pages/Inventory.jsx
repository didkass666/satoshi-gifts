import {useGameStore} from "../game/gameStore";


export default function Inventory(){

const items=useGameStore(
s=>s.inventory
)


return(

<div>

<h1>
📦 Inventory
</h1>


{
items.length===0
?
<p>No gifts yet</p>

:

items.map((item,i)=>(

<div
key={i}
style={{
background:"rgba(255,255,255,.1)",
padding:15,
margin:10,
borderRadius:20
}}
>

{item.icon}

<b>
{item.name}
</b>

<br/>

{item.rarity}

</div>

))

}


</div>

)

}
