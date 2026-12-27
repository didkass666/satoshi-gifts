import {BrowserRouter,Routes,Route} from "react-router-dom";

import Layout from "./components/Layout";

import Home from "./pages/Home";
import Cases from "./pages/Cases";
import Upgrade from "./pages/Upgrade";
import Inventory from "./pages/Inventory";
import Profile from "./pages/Profile";
import Opening from "./pages/Opening";

import "./styles/global.css";


export default function App(){

return(

<BrowserRouter>

<Layout>

<Routes>

<Route path="/" element={<Home/>}/>
<Route path="/cases" element={<Cases/>}/>
<Route path="/upgrade" element={<Upgrade/>}/>
<Route path="/inventory" element={<Inventory/>}/>
<Route path="/profile" element={<Profile/>}/>
<Route path="/opening" element={<Opening/>}/>

</Routes>

</Layout>

</BrowserRouter>

)

}