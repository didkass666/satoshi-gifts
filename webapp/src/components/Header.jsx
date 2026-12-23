import { Star } from "lucide-react";

export default function Header(){

return (
<header
style={{
display:"flex",
justifyContent:"space-between",
alignItems:"center",
marginBottom:30
}}
>

<h1>
Satoshi Gifts
</h1>

<div
style={{
background:"rgba(255,255,255,.08)",
padding:"10px 18px",
borderRadius:20,
display:"flex",
gap:8,
alignItems:"center"
}}
>

<Star size={18} color="#facc15"/>

12450

</div>

</header>
)

}
