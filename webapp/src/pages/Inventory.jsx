import {useGame} from "../store/game";

export default function Inventory(){

const items=useGame(s=>s.inventory);

return(
<>
<h1>
📦 Inventory
</h1>

{
items.map((x,i)=>
<div key={i}
style={{
padding:20,
margin:10,
background:"rgba(255,255,255,.12)",
borderRadius:20
}}
>

{x.icon} {x.name}

<br/>

{x.rarity}

</div>
)
}

</>
)

}
