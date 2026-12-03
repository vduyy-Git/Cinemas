import { useState, useRef, useEffect } from "react";
import { Link } from "react-router";
import {
    Bot,
    Sparkles,
    X,
    Send,
    Loader2,
    Play,
    Film,
    RotateCcw,
} from "lucide-react";
import { aiApi, getAiErrorMessage } from "../../api/aiApi";

const SAMPLE_PROMPTS = [
    "Tìm phim hành tinh người xanh giống Avatar",
    "Phim hack não du hành thời gian giống Inception",
    "Phim hoạt hình tiên hiệp tu tiên hay nhất",
    "Phim zombie Hàn Quốc trên tàu hỏa",
];

const INITIAL_MESSAGE = {
    id: "welcome",
    role: "ai",
    text: "Chào bro! Quên tên phim hay muốn tìm phim theo gu? Mô tả sơ cốt truyện, nhân vật hoặc tên phim tương tự, tôi sẽ lục kho CineON giúp bạn ngay.",
    movies: [],
};

export function AiChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [messages, setMessages] = useState([INITIAL_MESSAGE]);

    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Tự động cuộn xuống tin nhắn mới nhất
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading, isOpen]);

    // Focus vào ô nhập khi mở khung chat
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 150);
        }
    }, [isOpen]);

    const handleSendMessage = async (customText) => {
        const text = (customText ?? input).trim();
        if (!text || isLoading) return;

        const userMsg = {
            id: `user-${Date.now()}`,
            role: "user",
            text,
        };

        setMessages((prev) => [...prev, userMsg]);
        if (!customText) setInput("");
        setIsLoading(true);

        try {
            const data = await aiApi.recommend(text);

            const aiMsg = {
                id: `ai-${Date.now()}`,
                role: "ai",
                text: data?.reply || "Dưới đây là những bộ phim phù hợp nhất tôi tìm được cho bạn:",
                movies: Array.isArray(data?.movies) ? data.movies : [],
            };

            setMessages((prev) => [...prev, aiMsg]);
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    id: `err-${Date.now()}`,
                    role: "ai",
                    text: getAiErrorMessage(error),
                    movies: [],
                    isError: true,
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetChat = () => {
        setMessages([INITIAL_MESSAGE]);
        setInput("");
    };

    return (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
            {/* KHUNG CHAT AI */}
            {isOpen && (
                <div className="mb-3 flex h-[540px] max-h-[82vh] w-[350px] sm:w-[400px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-zinc-950/95 shadow-2xl shadow-black/80 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-200">
                    {/* Header khung chat */}
                    <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-emerald-950/90 via-zinc-900 to-zinc-900 px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-zinc-950 shadow-md">
                                <Bot className="h-5 w-5" />
                                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-zinc-950 bg-emerald-400" />
                            </div>
                            <div>
                                <div className="flex items-center gap-1.5">
                                    <h3 className="text-sm font-bold text-white">CineON AI</h3>
                                    <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                        BETA
                                    </span>
                                </div>
                                <p className="text-[11px] text-zinc-400">Trợ lý tìm phim theo cốt truyện</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={handleResetChat}
                                title="Làm mới cuộc trò chuyện"
                                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
                            >
                                <RotateCcw className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                title="Thu gọn"
                                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Khu vực hiển thị tin nhắn */}
                    <div className="flex-1 space-y-4 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-zinc-800">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"
                                    }`}
                            >
                                {/* Bong bóng chat */}
                                <div
                                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${msg.role === "user"
                                            ? "rounded-br-sm bg-emerald-400 font-medium text-zinc-950"
                                            : msg.isError
                                                ? "rounded-bl-sm border border-red-500/30 bg-red-500/10 text-red-200"
                                                : "rounded-bl-sm border border-white/10 bg-zinc-900 text-zinc-200"
                                        }`}
                                >
                                    {msg.text}
                                </div>

                                {/* Danh sách Thẻ Phim AI gợi ý */}
                                {msg.movies && msg.movies.length > 0 && (
                                    <div className="mt-2.5 w-full space-y-2">
                                        {msg.movies.map((movie, idx) =>
                                            movie.available && movie.url ? (
                                                <Link
                                                    key={`${movie.slug}-${idx}`}
                                                    to={movie.url}
                                                    onClick={() => setIsOpen(false)}
                                                    className="group flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/90 p-2 transition hover:border-emerald-400/50 hover:bg-zinc-800/90"
                                                >
                                                    <img
                                                        src={movie.posterUrl || "/placeholder-movie.svg"}
                                                        alt={movie.title}
                                                        className="h-16 w-12 shrink-0 rounded-lg bg-zinc-800 object-cover"
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-1.5">
                                                            <h4 className="truncate text-xs font-bold text-white group-hover:text-emerald-300">
                                                                {movie.title}
                                                            </h4>
                                                            {movie.year > 0 && (
                                                                <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-300">
                                                                    {movie.year}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {movie.reason && (
                                                            <p className="mt-0.5 line-clamp-2 text-[11px] text-zinc-400">
                                                                {movie.reason}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-400 transition group-hover:bg-emerald-400 group-hover:text-zinc-950">
                                                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                                                    </span>
                                                </Link>
                                            ) : (
                                                <div
                                                    key={`unavail-${idx}`}
                                                    className="flex items-center gap-3 rounded-xl border border-white/5 bg-zinc-900/40 p-2.5 opacity-75"
                                                >
                                                    <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-zinc-500">
                                                        <Film className="h-4 w-4" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <h4 className="truncate text-xs font-semibold text-zinc-300">
                                                                {movie.title}
                                                            </h4>
                                                            <span className="shrink-0 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                                                                Chưa có trên web
                                                            </span>
                                                        </div>
                                                        {movie.reason && (
                                                            <p className="mt-0.5 line-clamp-2 text-[11px] text-zinc-500">
                                                                {movie.reason}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Gợi ý nhanh khi mới mở chat */}
                        {messages.length === 1 && !isLoading && (
                            <div className="pt-1">
                                <p className="mb-2 text-[11px] font-medium text-zinc-500">
                                    Gợi ý thử nhanh:
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {SAMPLE_PROMPTS.map((sample) => (
                                        <button
                                            key={sample}
                                            type="button"
                                            onClick={() => handleSendMessage(sample)}
                                            className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-left text-[11px] text-zinc-300 transition hover:border-emerald-400/50 hover:bg-emerald-400/10 hover:text-emerald-200 cursor-pointer"
                                        >
                                            {sample}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Trạng thái AI đang suy nghĩ */}
                        {isLoading && (
                            <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-300 w-fit">
                                <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                                <span>Đang tìm phim phù hợp...</span>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Form nhập tin nhắn */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSendMessage();
                        }}
                        className="flex items-center gap-2 border-t border-white/10 bg-zinc-900/80 p-3"
                    >
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={isLoading}
                            placeholder="Mô tả phim bạn muốn tìm..."
                            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 outline-none transition focus:border-emerald-400 disabled:opacity-50"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isLoading}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400 text-zinc-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                            title="Gửi"
                        >
                            <Send className="h-4 w-4" />
                        </button>
                    </form>
                </div>
            )}

            {/* NÚT BONG BÓNG NỔI GÓC DƯỚI PHẢI */}
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className="group relative flex items-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-3.5 text-sm font-extrabold text-zinc-950 shadow-xl shadow-emerald-500/25 transition-all duration-300 hover:scale-105 hover:shadow-emerald-400/40 cursor-pointer"
                title="Hỏi AI tìm phim"
            >
                {isOpen ? (
                    <X className="h-5 w-5" />
                ) : (
                    <>
                        <Sparkles className="h-5 w-5 animate-pulse" />
                        <span className="hidden sm:inline">Hỏi AI tìm phim</span>
                    </>
                )}
            </button>
        </div>
    );
}