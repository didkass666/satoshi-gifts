import { useGame } from "../store/game";
import "./Header.css";
import "../styles/glass.css";

export default function Header() {

    const balance = useGame(s => s.balance);

    return (

        <header className="header">

            <div className="header-left">

                <div className="avatar">

                    ₿

                </div>

                <div>

                    <h2 className="gradient-text">

                    Satoshi Gifts

                    </h2>

                    <span>Telegram Mini App</span>

                </div>

            </div>

            <div className="balance">

                ⭐ {balance}

            </div>

        </header>

    );

}