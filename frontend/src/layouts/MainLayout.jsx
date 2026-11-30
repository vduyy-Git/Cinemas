import { Navbar } from "../components/common/Navbar.jsx";

export function MainLayout({ children }) {
    return (
        <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
        </div>
    );
}