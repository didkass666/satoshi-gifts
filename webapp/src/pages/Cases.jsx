import { useNavigate } from "react-router-dom";
import { CASES } from "../data/cases";
import { caseOutcomes } from "../store/game";

export default function Cases(){

const navigate = useNavigate();

return(

<div style={{padding:24,color:"white"}}>

<h1>Cases</h1>

{CASES.map(c=>(

<div key={c.id} className="card" style={{marginBottom:16}}>

<h2>{c.name}</h2>

<p>⭐ {c.price === 0 ? "FREE" : c.price}</p>

<button onClick={()=>navigate(`/opening?case=${c.id}`)}>
Open
</button>

</div>

))}

</div>

);

}
