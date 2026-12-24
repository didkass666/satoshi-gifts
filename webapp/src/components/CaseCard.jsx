import { motion } from "framer-motion";
import "./CaseCard.css";

const rarityText = {
    basic: "Common rewards",
    rare: "Rare rewards",
    epic: "Epic rewards",
    premium: "Legendary chance",
    collector: "Guaranteed NFT"
};

export default function CaseCard({
    title,
    price,
    color = "#3B82F6",
    id,
    onOpen
}) {

    const text =
        rarityText[id?.toLowerCase()] || "Random rewards";

    return (

        <motion.div

            className="case-card"

            whileHover={{
                scale: 1.02,
                y: -3
            }}

            whileTap={{
                scale: .98
            }}

        >

            <div
                className="case-glow"
                style={{
                    background: color
                }}
            />

            <div className="case-top">

                <h2>

                    {title}

                </h2>

                <div
                    className="price"

                    style={{
                        color
                    }}

                >

                    ⭐ {price}

                </div>

            </div>

            <div className="line"/>

            <p>

                {text}

            </p>

            <button

                onClick={onOpen}

                style={{
                    background: color
                }}

            >

                OPEN CASE

            </button>

        </motion.div>

    );

}