import {BrowserRouter,Routes,Route} from "react-router-dom";

import Layout from "./components/Layout";

import Home from "./pages/Home";
import Cases from "./pages/Cases";
import Inventory from "./pages/Inventory";
import Profile from "./pages/Profile";

import "./styles/global.css";


export default function App(){

return(

<BrowserRouter>

<Layout>

<Routes>

<Route path="/" element={<Home/>}/>
<Route path="/cases" element={<Cases/>}/>
<Route path="/inventory" element={<Inventory/>}/>
<Route path="/profile" element={<Profile/>}/>

</Routes>

</Layout>

</BrowserRouter>

)

}
