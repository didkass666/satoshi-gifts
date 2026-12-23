import Header from "../components/Header";
import GiftCard from "../components/GiftCard";


export default function Home(){

return (

<div
style={{
maxWidth:420,
margin:"auto"
}}
>

<Header/>


<div
style={{
background:"linear-gradient(135deg,#7c3aed,#ec4899)",
padding:30,
borderRadius:32,
marginBottom:30
}}
>

<h2>
🎁 Open Cases
</h2>

<p>
Discover rare digital gifts
</p>

</div>


<h2>
Popular
</h2>


<div
style={{
display:"grid",
gap:15,
marginTop:20
}}
>


<GiftCard
icon="🧸"
title="Cute Case"
price="399"
/>


<GiftCard
icon="💎"
title="Legendary"
price="999"
/>


<GiftCard
icon="🎄"
title="Holiday"
price="599"
/>


</div>


</div>

)

}
