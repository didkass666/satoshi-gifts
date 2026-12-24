import {useNavigate} from "react-router-dom";
import GlassCard from "./GlassCard";


export default function CaseCard(){

const navigate=useNavigate();


return(

<GlassCard>

<h2>
🎁 Premium Case
</h2>

<p>
⭐ 500
</p>


<button
onClick={()=>navigate("/opening")}
>
OPEN CASE
</button>


</GlassCard>

)

}