import {BrowserRouter,Routes,Route,NavLink} from "react-router-dom";

import Home from "./pages/Home";
import Cases from "./pages/Cases";
import Inventory from "./pages/Inventory";
import Profile from "./pages/Profile";
import Opening from "./pages/Opening";

import "./styles/global.css";


export default function App(){

return(

<BrowserRouter>

<main style={{
maxWidth:430,
margin:"auto",
padding:20,
paddingBottom:100
}}>

<Routes>

<Route path="/" element={<Home/>}/>
<Route path="/opening" element={<Opening/>}/>
<Route path="/cases" element={<Cases/>}/>
<Route path="/inventory" element={<Inventory/>}/>
<Route path="/profile" element={<Profile/>}/>

</Routes>


<nav style={{
position:"fixed",
bottom:20,
left:"50%",
transform:"translateX(-50%)",
background:"rgba(255,255,255,.15)",
padding:20,
borderRadius:30
}}>

<NavLink to="/">🏠</NavLink>{" "}
<NavLink to="/cases">🎁</NavLink>{" "}
<NavLink to="/inventory">📦</NavLink>{" "}
<NavLink to="/profile">👤</NavLink>

</nav>


</main>

</BrowserRouter>

)

}
