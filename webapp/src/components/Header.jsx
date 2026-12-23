import {Star} from "lucide-react";
import {useUserStore} from "../store/userStore";

export default function Header(){

const stars=useUserStore(s=>s.stars)

return(
<div
style={{
display:"flex",
justifyContent:"space-between",
alignItems:"center",
marginBottom:25
}}
>

<h1>
Satoshi Gifts
</h1>

<div
style={{
background:"rgba(255,255,255,.12)",
padding:"10px 16px",
borderRadius:20
}}
>
<Star size={16}/> {stars}
</div>

</div>
)

}
