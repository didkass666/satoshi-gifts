import {
BrowserRouter,
Routes,
Route
} from "react-router-dom";

import Home from "./pages/Home";
import Cases from "./pages/Cases";
import Inventory from "./pages/Inventory";
import Upgrade from "./pages/Upgrade";
import Profile from "./pages/Profile";

import BottomNav from "./widgets/BottomNav";


export default function App(){

return (

<BrowserRouter>

<main
style={{
minHeight:"100vh",
padding:24,
paddingBottom:120
}}
>

<Routes>

<Route path="/" element={<Home/>}/>
<Route path="/cases" element={<Cases/>}/>
<Route path="/inventory" element={<Inventory/>}/>
<Route path="/upgrade" element={<Upgrade/>}/>
<Route path="/profile" element={<Profile/>}/>

</Routes>

</main>

<BottomNav/>

</BrowserRouter>

)

}
