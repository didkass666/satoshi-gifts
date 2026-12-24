import { useNavigate } from "react-router-dom";
import { useGame } from "../store/game";
import { cases } from "../data/cases";
import CaseCard from "../components/CaseCard";
import "./Home.css";

export default function Home() {

    const navigate = useNavigate();

    const balance = useGame(s => s.balance);

    const inventory = useGame(s => s.inventory);

    const opened = useGame(s => s.opened);

    return (

        <div className="home">

            <div className="header">

                <h1>Satoshi Gifts</h1>

                <div className="balance">

                    ⭐ {balance}

                </div>

            </div>

            <div className="stats">

                <div>

                    <span>Opened</span>

                    <h2>{opened}</h2>

                </div>

                <div>

                    <span>NFT</span>

                    <h2>{inventory.length}</h2>

                </div>

            </div>

            <h2 className="title">

                Cases

            </h2>

            <div className="cases">

                {

                    cases.map(c=>(

                        <CaseCard

                            key={c.id}

                            id={c.id}

                            title={c.name}

                            price={c.price}

                            color={c.color}

                            onOpen={()=>navigate(`/opening/${c.id}`)}

                        />

                    ))

                }

            </div>

        </div>

    );

}