import {useGame} from "../store/game";

export default function Header(){

const stars=useGame(s=>s.stars);

return(
<div style={{
display:"flex",
justifyContent:"space-between",
marginBottom:20
}}>

<h2>
Satoshi Gifts
</h2>

<div>
⭐ {stars}
</div>

</div>
)

}
