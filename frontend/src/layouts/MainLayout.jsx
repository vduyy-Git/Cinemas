import { Navbar } from "../components/common/Navbar";
import { Footer } from "../components/common/Footer";
import { AiChatWidget } from "../components/common/AiChatWidget";

export function MainLayout({ children }) {
    return (
        <div className="min-h-screen flex flex-col bg-zinc-950 text-white">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <AiChatWidget />
        </div>
    );
}