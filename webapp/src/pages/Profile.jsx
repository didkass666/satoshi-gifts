import {useGame} from "../store/game";


export default function Profile(){

const {
level,
xp,
opened,
inventory
}=useGame();


return(

<div className="card">

<h1>
👤 Profile
</h1>


<h3>
Level: {level}
</h3>


<p>
XP: {xp}/500
</p>


<p>
Opened cases: {opened}
</p>


<p>
Gifts: {inventory.length}
</p>


</div>

)

}