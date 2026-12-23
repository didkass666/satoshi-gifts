Write-Host "🚀 Satoshi Gifts setup"

$src = ".\webapp\src"

if (!(Test-Path ".\webapp")) {
    Write-Host "webapp not found"
    exit
}

# folders
New-Item -ItemType Directory -Force "$src\shared\styles" | Out-Null
New-Item -ItemType Directory -Force "$src\app" | Out-Null
New-Item -ItemType Directory -Force "$src\pages" | Out-Null
New-Item -ItemType Directory -Force "$src\widgets" | Out-Null


# index.css
Set-Content "$src\index.css" @"
html,
body,
#root {
    width:100%;
    min-height:100%;
    margin:0;
}
"@


# theme.css
Set-Content "$src\shared\styles\theme.css" @"
:root {
    --bg:#07050f;
    --card:rgba(255,255,255,.06);
    --border:rgba(255,255,255,.12);
    --purple:#a855f7;
    --text:white;
}

body {
    background:
    radial-gradient(
        circle at top,
        rgba(168,85,247,.35),
        transparent 35%
    ),
    var(--bg);

    color:var(--text);
    font-family:Inter,system-ui,sans-serif;
}
"@


# main.jsx
Set-Content "$src\main.jsx" @"
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import "./index.css";
import "./shared/styles/theme.css";


createRoot(
document.getElementById("root")
).render(
<StrictMode>
<App/>
</StrictMode>
);
"@


# App.jsx
Set-Content "$src\App.jsx" @"
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";


export default function App(){

return (

<motion.main
initial={{opacity:0}}
animate={{opacity:1}}

style={{
minHeight:"100vh",
padding:"24px"
}}
>

<div
style={{
maxWidth:420,
margin:"auto",
padding:30,
borderRadius:32,
background:"var(--card)",
border:"1px solid var(--border)",
backdropFilter:"blur(20px)"
}}
>

<Sparkles
size={42}
color="#a855f7"
/>

<h1>
SATOSHI GIFTS
</h1>

<p>
Digital gifts ecosystem
</p>

<h2>
⭐ 12 540
</h2>

</div>

</motion.main>

)

}
"@


Write-Host "Installing packages..."

cd webapp

npm install react-router-dom framer-motion lucide-react zustand

Write-Host "✅ DONE"
Write-Host "Run: npm run dev"