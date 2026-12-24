$src="./webapp/src"

@'
import {BrowserRouter,Routes,Route} from "react-router-dom";

import Home from "./pages/Home";
import Cases from "./pages/Cases";
import Inventory from "./pages/Inventory";
import Profile from "./pages/Profile";

import "./styles/global.css";


export default function App(){

return (

<BrowserRouter>

<main style={{
maxWidth:430,
margin:"auto",
padding:20
}}>

<Routes>

<Route path="/" element={<Home/>}/>
<Route path="/cases" element={<Cases/>}/>
<Route path="/inventory" element={<Inventory/>}/>
<Route path="/profile" element={<Profile/>}/>

</Routes>

</main>

</BrowserRouter>

)

}
'@ | Set-Content "$src\App.jsx"

Write-Host "APP UPDATED"