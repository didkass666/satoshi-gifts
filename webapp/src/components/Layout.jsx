import BottomNav from "./BottomNav";

export default function Layout({children}){

return(
<>
<main
style={{
maxWidth:430,
margin:"auto",
padding:20,
paddingBottom:110
}}
>
{children}
</main>

<BottomNav/>

</>
)

}
