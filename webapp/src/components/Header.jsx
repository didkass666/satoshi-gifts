import {useGame} from "../store/game";


export default function Header(){

const stars=useGame(s=>s.stars);


return(

<div>

<h1>
Satoshi Gifts
</h1>


<div className="card">

⭐ {stars}

</div>


</div>

)

}