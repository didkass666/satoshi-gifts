import { useLocation } from "react-router-dom";
import Header from "./Header";
import BottomNav from "./BottomNav";

export default function Layout({ children }) {

    const location = useLocation();

    // На странице открытия кейса — полноэкранный режим без шапки,
    // чтобы рулетка была самой верхней на экране
    const isOpening = location.pathname.startsWith("/opening");

    if (isOpening) {
        return (
            <>
                <main className="layout-full">
                    {children}
                </main>
                <BottomNav />
            </>
        );
    }

    return (
        <>
            <Header />
            <main className="layout-main">
                {children}
            </main>
            <BottomNav />
        </>
    );
}
