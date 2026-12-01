import { Link } from "react-router";

const BLOCKBUSTER_POSTERS = [
    // Hàng 1: Siêu phẩm Khoa học viễn tưởng & Hành động
    "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg", // Dune: Part Two
    "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg", // Oppenheimer
    "https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg", // Deadpool & Wolverine
    "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", // Interstellar
    "https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg", // Avatar: The Way of Water
    "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg", // The Batman
    "https://image.tmdb.org/t/p/w500/z1p34vh7dEOnLDmyCrlUVLuoDzd.jpg", // Godzilla x Kong: The New Empire

    // Hàng 2: Bom tấn Phòng vé & Hành động đỉnh cao
    "https://image.tmdb.org/t/p/w500/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg", // John Wick: Chapter 4
    "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg", // Spider-Man: Across the Spider-Verse
    "https://image.tmdb.org/t/p/w500/r2J02Z2OpNTctfOSN1Ydgii51I3.jpg", // Guardians of the Galaxy Vol. 3
    "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg", // The Dark Knight
    "https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg", // Joker
    "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg", // Avengers: Endgame
    "https://image.tmdb.org/t/p/w500/62HCnUTziyWcpDaBO2i1DX17ljH.jpg", // Top Gun: Maverick

    // Hàng 3: Điện ảnh Hàn Quốc & Phim Nghệ thuật đình đám
    "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg", // Parasite (Ký Sinh Trùng)
    "https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg", // Inside Out 2
    "https://image.tmdb.org/t/p/w500/iADOJ8Zymht2JPMoy3R7xceZprc.jpg", // Furiosa: A Mad Max Saga
    "https://image.tmdb.org/t/p/w500/kDp1vUBnMpe8ak4rjgl3cLELqjU.jpg", // Kung Fu Panda 4
    "https://image.tmdb.org/t/p/w500/NNxYkU70HPurnNCSiCjYAmacwm.jpg", // Mission: Impossible - Dead Reckoning
    "https://image.tmdb.org/t/p/w500/fiVW06jE7z9YnO4trhaMEdclSiC.jpg", // Fast X
    "https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg", // Spider-Man: No Way Home

    // Hàng 4: Siêu phẩm Kinh điển & Hành động
    "https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg", // Fight Club
    "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg", // Inception
    "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg", // The Matrix
    "https://image.tmdb.org/t/p/w500/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg", // The Lord of the Rings
    "https://image.tmdb.org/t/p/w500/sF1U4EUQS8YHUYjNl3pMGNIQyr0.jpg", // Mad Max: Fury Road
    "https://image.tmdb.org/t/p/w500/A4j8S6moJS2zNtRR8oWF08gRnL5.jpg", // Five Nights at Freddy's
    "https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg", // Dune: Part One
];

export function AuthLayout({ children }) {
    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-zinc-950 text-white flex items-center justify-center lg:justify-end">
            {/* Logo góc trên trái */}
            <Link
                to="/"
                className="fixed top-6 left-8 z-30 flex items-center gap-1 text-3xl font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
            >
                <span>CINE</span>
                <span className="bg-emerald-500 text-black px-2 py-0.5 rounded-full text-2xl font-extrabold">
                    ON
                </span>
            </Link>

            {/* Bức tường 28 Poster bom tấn chiếu rạp */}
            <div className="pointer-events-none fixed -inset-24 z-0 grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-7 gap-3 -rotate-12 scale-110 opacity-95">
                {BLOCKBUSTER_POSTERS.map((src, index) => (
                    <div
                        key={index}
                        className="aspect-[3/4] rounded-xl overflow-hidden shadow-2xl bg-zinc-900 border border-white/5"
                    >
                        <img
                            src={src}
                            alt=""
                            className="w-full h-full object-cover brightness-105"
                            loading="lazy"
                        />
                    </div>
                ))}
            </div>

            {/* Lớp phủ Gradient chỉ tối nhẹ ở góc logo và phía sau Form bên phải */}
            <div className="pointer-events-none fixed inset-0 z-10 bg-gradient-to-r from-black/25 via-black/40 to-zinc-950/90" />
            <div className="pointer-events-none fixed top-0 left-0 w-72 h-40 z-10 bg-radial from-black/70 to-transparent" />

            {/* Khu vực chứa khung Form bên phải */}
            <div className="relative z-20 w-full max-w-[540px] px-4 sm:px-6 lg:mr-14 xl:mr-24 my-10">
                {children}
            </div>
        </div>
    );
}
