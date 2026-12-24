import { NavLink } from "react-router-dom";
import {
    House,
    Gift,
    Package,
    User
} from "lucide-react";

import "./BottomNav.css";

export default function BottomNav() {

    return (

        <nav className="bottom-nav">

            <NavLink
                to="/"
                end
                className={({isActive}) =>
                    isActive ? "item active" : "item"
                }
            >

                <House size={22}/>

                <span>Home</span>

            </NavLink>

            <NavLink
                to="/cases"
                className={({isActive}) =>
                    isActive ? "item active" : "item"
                }
            >

                <Gift size={22}/>

                <span>Cases</span>

            </NavLink>

            <NavLink
                to="/inventory"
                className={({isActive}) =>
                    isActive ? "item active" : "item"
                }
            >

                <Package size={22}/>

                <span>Items</span>

            </NavLink>

            <NavLink
                to="/profile"
                className={({isActive}) =>
                    isActive ? "item active" : "item"
                }
            >

                <User size={22}/>

                <span>Profile</span>

            </NavLink>

        </nav>

    );

}