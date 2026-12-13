import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import {
    MessageCircle,
    Star,
    Flag,
    Send,
    Trash2,
    Loader2,
    Megaphone,
    ThumbsUp,
    Heart,
    Crown,
    Ellipsis,
} from "lucide-react";
import { toast } from "sonner";
import { accountApi, getApiErrorMessage } from "../../api/accountApi";
import { useAuth } from "../../context/AuthContext";
import { adminApi } from "../../api/adminApi";

const RATING_LABELS = {
    1: "1/10 · Rất tệ",
    2: "2/10 · Quá chán",
    3: "3/10 · Kém",
    4: "4/10 · Dưới trung bình",
    5: "5/10 · Tạm được",
    6: "6/10 · Khá ổn",
    7: "7/10 · Đáng xem",
    8: "8/10 · Rất hay",
    9: "9/10 · Xuất sắc",
    10: "10/10 · Siêu phẩm",
};

const COMMENT_REPORT_REASONS = [
    "Spam / Quảng cáo",
    "Ngôn từ tục tĩu / Xúc phạm",
    "Tiết lộ nội dung phim",
    "Thông tin sai lệch / Gây hiểu nhầm",
    "Khác",
];

function formatRelativeTime(dateString) {
    if (!dateString) return "";
    const diffSec = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
    if (diffSec < 60) return "Vừa xong";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} phút trước`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} giờ trước`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 30) return `${diffDay} ngày trước`;
    const diffMonth = Math.floor(diffDay / 30);
    if (diffMonth < 12) return `${diffMonth} tháng trước`;
    return `${Math.floor(diffMonth / 12)} năm trước`;
}

function CommentItem({ comment, movieSlug, episodeSlug, level = 0, currentUserId, currentUserRole }) {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [replyOpen, setReplyOpen] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [reportOpen, setReportOpen] = useState(false);
    const [reportReason, setReportReason] = useState("");
    const [staffMenuOpen, setStaffMenuOpen] = useState(false);
    const repliesKey = ["comment-replies", comment.id];

    // Nhận diện bình luận từ Admin (từ API trả về hoặc chính user admin đang đăng nhập)
    const isAdminComment =
        comment.role === "admin" ||
        comment.userRole === "admin" ||
        comment.isAdmin === true ||
        (currentUserRole === "admin" && comment.userId === currentUserId);

    const isModComment =
        !isAdminComment && (comment.role === "moderator" || comment.userRole === "moderator");

    const likes = useQuery({
        queryKey: ["comment-likes", comment.id],
        queryFn: () => accountApi.commentLikes.count(comment.id),
    });
    const liked = useQuery({
        queryKey: ["comment-liked-by-me", comment.id, user?.id],
        queryFn: () => accountApi.commentLikes.isLiked(comment.id),
        enabled: Boolean(user),
    });
    const replies = useQuery({
        queryKey: repliesKey,
        queryFn: () => accountApi.comments.replies(comment.id),
        enabled: replyOpen,
    });

    const toggleLike = useMutation({
        mutationFn: () =>
            liked.data
                ? accountApi.commentLikes.unlike(comment.id)
                : accountApi.commentLikes.like(comment.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["comment-likes", comment.id] });
            queryClient.invalidateQueries({ queryKey: ["comment-liked-by-me", comment.id, user?.id] });
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const addReply = useMutation({
        mutationFn: () =>
            accountApi.comments.create(movieSlug, {
                episodeSlug,
                parentId: comment.id,
                content: replyText.trim(),
            }),
        onSuccess: () => {
            setReplyText("");
            queryClient.invalidateQueries({ queryKey: repliesKey });
            queryClient.invalidateQueries({ queryKey: ["movie-comments", movieSlug, episodeSlug] });
            toast.success("Đã gửi trả lời.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const removeComment = useMutation({
        mutationFn: () => accountApi.comments.remove(comment.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["movie-comments", movieSlug, episodeSlug] });
            queryClient.invalidateQueries({ queryKey: repliesKey });
            toast.success("Đã xóa bình luận.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const banCommentAuthor = useMutation({
        mutationFn: () => adminApi.comments.banUser(comment.id),
        onSuccess: () => {
            setStaffMenuOpen(false);
            queryClient.invalidateQueries({ queryKey: ["movie-comments", movieSlug, episodeSlug] });
            queryClient.invalidateQueries({ queryKey: repliesKey });
            toast.success("Đã chặn người này bình luận.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const createCommentReport = useMutation({
        mutationFn: () =>
            accountApi.reports.create({
                movieSlug,
                episodeSlug,
                commentId: comment.id,
                reason: reportReason,
            }),
        onSuccess: () => {
            setReportReason("");
            setReportOpen(false);
            toast.success("Đã gửi báo cáo bình luận.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const canReply = level < 2;
    const isStaff = currentUserRole === "admin" || currentUserRole === "moderator";
    const author = comment.displayName || comment.username || "Thành viên";
    const replyCount = replies.data?.totalElements ?? comment.replyCount ?? 0;

    return (
        <div className={level ? "ml-5 sm:ml-10" : ""}>
            <article
                className={`rounded-2xl border p-4 transition ${isAdminComment && level === 0
                    ? "border-rose-500/45 bg-gradient-to-r from-rose-950/35 via-zinc-950/90 to-zinc-950/80 shadow-[0_0_25px_rgba(244,63,94,0.12)]"
                    : "border-white/10 bg-zinc-950/65 hover:border-white/15"
                    }`}
            >
                <div className="flex items-start gap-3.5">
                    {/* Avatar */}
                    {comment.avatarUrl ? (
                        <img
                            src={comment.avatarUrl}
                            alt={author}
                            className={`h-10 w-10 shrink-0 rounded-full object-cover ${isAdminComment ? "ring-2 ring-rose-500" : "ring-1 ring-white/15"
                                }`}
                        />
                    ) : (
                        <div
                            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-extrabold ${isAdminComment
                                ? "bg-rose-500/20 text-rose-300 ring-2 ring-rose-500"
                                : "bg-emerald-400/15 text-emerald-300"
                                }`}
                        >
                            {author.slice(0, 1).toUpperCase()}
                        </div>
                    )}

                    <div className="min-w-0 flex-1">
                        {/* Dòng thông báo ghim của Admin */}
                        {isAdminComment && level === 0 && (
                            <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-rose-400">
                                <Megaphone className="h-3.5 w-3.5" />
                                <span>Tin quan trọng</span>
                            </div>
                        )}

                        {/* Tên người dùng + Huy hiệu + Thời gian */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`text-sm font-bold ${isAdminComment ? "text-sky-300" : "text-sky-400"
                                    }`}
                            >
                                {author}
                            </span>

                            {isAdminComment && (
                                <span className="inline-flex items-center gap-1 rounded bg-rose-500 px-2 py-0.5 text-[11px] font-extrabold text-white shadow-sm">
                                    <Crown className="h-3 w-3 fill-current" />
                                    Admin
                                </span>
                            )}

                            {isModComment && (
                                <span className="rounded bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold text-amber-300 border border-amber-400/30">
                                    Mod
                                </span>
                            )}

                            {comment.episodeSlug && !isAdminComment && (
                                <span className="rounded bg-rose-500/85 px-2 py-0.5 text-[11px] font-bold text-white">
                                    {comment.episodeSlug}
                                </span>
                            )}

                            <time
                                title={new Date(comment.createdAt).toLocaleString("vi-VN")}
                                className="text-xs text-zinc-500"
                            >
                                {formatRelativeTime(comment.createdAt)}
                            </time>
                        </div>

                        {/* Nội dung bình luận */}
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-200">
                            {comment.content}
                        </p>

                        {/* Thanh tương tác Thích / Trả lời / Xóa */}
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                            <button
                                disabled={!user || toggleLike.isPending}
                                onClick={() => toggleLike.mutate()}
                                title={user ? "Thích bình luận" : "Đăng nhập để thích"}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${liked.data
                                    ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/40"
                                    : "bg-white/5 text-zinc-300 hover:bg-white/10"
                                    }`}
                            >
                                <ThumbsUp className={`h-3.5 w-3.5 ${liked.data ? "fill-current" : ""}`} />
                                <span>{likes.data ?? 0}</span>
                            </button>

                            {canReply && !isAdminComment && (
                                <button
                                    onClick={() => setReplyOpen((v) => !v)}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-zinc-400 transition hover:bg-white/10 hover:text-emerald-300 cursor-pointer"
                                >
                                    <MessageCircle className="h-3.5 w-3.5" />
                                    <span>{replyOpen ? "Ẩn trả lời" : "Trả lời"}</span>
                                </button>
                            )}

                            {user?.id === comment.userId && (
                                <button
                                    onClick={() => removeComment.mutate()}
                                    className="inline-flex items-center gap-1 text-xs text-zinc-500 transition hover:text-red-400 cursor-pointer"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span>Xóa</span>
                                </button>
                            )}

                            {isStaff && (
                                <div className="relative">
                                    <button
                                        onClick={() => setStaffMenuOpen((v) => !v)}
                                        className="inline-flex items-center rounded-full p-1 text-zinc-500 transition hover:bg-white/10 hover:text-zinc-200 cursor-pointer"
                                        aria-label="Tùy chọn kiểm duyệt"
                                    >
                                        <Ellipsis className="h-4 w-4" />
                                    </button>
                                    {staffMenuOpen && (
                                        <div className="absolute left-0 top-7 z-20 min-w-40 rounded-xl border border-white/10 bg-zinc-900 p-1.5 shadow-xl">
                                            <button
                                                disabled={banCommentAuthor.isPending}
                                                onClick={() => banCommentAuthor.mutate()}
                                                className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-amber-300 transition hover:bg-amber-400/10 disabled:opacity-50 cursor-pointer"
                                            >
                                                Chặn người dùng
                                            </button>
                                            <button
                                                disabled={removeComment.isPending}
                                                onClick={() => removeComment.mutate()}
                                                className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:opacity-50 cursor-pointer"
                                            >
                                                Xóa bình luận
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {user && user.id !== comment.userId && !isStaff && (
                                <button
                                    onClick={() => setReportOpen((v) => !v)}
                                    className="inline-flex items-center gap-1 text-xs text-zinc-500 transition hover:text-amber-300 cursor-pointer"
                                >
                                    <Flag className="h-3.5 w-3.5" />
                                    <span>{reportOpen ? "Đóng" : "Báo cáo"}</span>
                                </button>
                            )}
                        </div>

                        {reportOpen && (
                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    if (reportReason) createCommentReport.mutate();
                                }}
                                className="mt-3 flex flex-col gap-2 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 sm:flex-row"
                            >
                                <select
                                    value={reportReason}
                                    onChange={(event) => setReportReason(event.target.value)}
                                    className="min-w-0 flex-1 rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-300"
                                >
                                    <option value="">Chọn lý do báo cáo</option>
                                    {COMMENT_REPORT_REASONS.map((reason) => (
                                        <option key={reason} value={reason}>
                                            {reason}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    disabled={!reportReason || createCommentReport.isPending}
                                    className="rounded-lg bg-amber-300 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-200 disabled:opacity-50 cursor-pointer"
                                >
                                    Gửi báo cáo
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </article>

            {/* Nút mở danh sách trả lời nổi bật (giống kiểu pill đỏ dưới comment Admin) */}
            {canReply && isAdminComment && level === 0 && (
                <div className="mt-2.5 ml-2">
                    <button
                        onClick={() => setReplyOpen((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-950/30 px-3.5 py-1 text-xs font-bold text-rose-400 transition hover:bg-rose-500/20 cursor-pointer"
                    >
                        <MessageCircle className="h-3.5 w-3.5 fill-current" />
                        <span>
                            {replyOpen
                                ? "Thu gọn trả lời"
                                : replyCount > 0
                                    ? `${replyCount} trả lời`
                                    : "Trả lời thông báo"}
                        </span>
                    </button>
                </div>
            )}

            {/* Khung danh sách & nhập phản hồi */}
            {replyOpen && (
                <div className="mt-3 space-y-3 border-l-2 border-white/10 pl-3 sm:pl-5">
                    {user ? (
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                if (replyText.trim()) addReply.mutate();
                            }}
                            className="flex gap-2"
                        >
                            <input
                                value={replyText}
                                onChange={(event) => setReplyText(event.target.value)}
                                maxLength={2000}
                                placeholder={`Trả lời ${author}...`}
                                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-400"
                            />
                            <button
                                disabled={!replyText.trim() || addReply.isPending}
                                className="rounded-xl bg-emerald-400 px-3.5 text-zinc-950 transition hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
                                aria-label="Gửi trả lời"
                            >
                                <Send className="h-4 w-4" />
                            </button>
                        </form>
                    ) : (
                        <Link to="/login" className="inline-block text-xs text-emerald-300 hover:underline">
                            Đăng nhập để trả lời
                        </Link>
                    )}

                    {replies.isLoading && <p className="text-xs text-zinc-500">Đang tải trả lời...</p>}
                    {(replies.data?.content || []).map((item) => (
                        <CommentItem
                            key={item.id}
                            comment={item}
                            movieSlug={movieSlug}
                            episodeSlug={item.episodeSlug || episodeSlug}
                            level={level + 1}
                            currentUserId={currentUserId}
                            currentUserRole={currentUserRole}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export function MovieBusinessPanel({ movie, currentEpisode }) {
    const { user, role } = useAuth();
    const queryClient = useQueryClient();
    const movieSlug = movie.slug;
    const episodeSlug = currentEpisode?.slug || null;

    const [score, setScore] = useState(0);
    const [hoverScore, setHoverScore] = useState(0);
    const [commentText, setCommentText] = useState("");
    const [reportOpen, setReportOpen] = useState(false);
    const [reportReason, setReportReason] = useState("");

    const rating = useQuery({
        queryKey: ["movie-rating", movieSlug],
        queryFn: () => accountApi.ratings.get(movieSlug),
    });
    const commentsKey = ["movie-comments", movieSlug, episodeSlug];
    const comments = useQuery({
        queryKey: commentsKey,
        queryFn: () => accountApi.comments.list(movieSlug, { episodeSlug }),
    });
    const favorites = useQuery({
        queryKey: ["account-favorites"],
        queryFn: accountApi.favorites.list,
        enabled: Boolean(user),
    });
    const isFavorite = favorites.data?.some((item) => item.movieSlug === movieSlug) ?? false;

    const rateMovie = useMutation({
        mutationFn: () => accountApi.ratings.save(movieSlug, score),
        onSuccess: (data) => {
            queryClient.setQueryData(["movie-rating", movieSlug], data);
            queryClient.invalidateQueries({ queryKey: ["top-rated-movies"] });
            toast.success(`Đã gửi đánh giá ${score}/10 sao!`);
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const favoriteMovie = useMutation({
        mutationFn: () =>
            isFavorite
                ? accountApi.favorites.remove(movieSlug)
                : accountApi.favorites.add(movieSlug, {
                    movieTitle: movie.name || movie.origin_name || movieSlug,
                    posterUrl: movie.poster_url || movie.thumb_url || null,
                    releaseYear: Number(movie.year) || null,
                }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["account-favorites"] });
            toast.success(isFavorite ? "Đã bỏ yêu thích." : "Đã thêm vào yêu thích.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const createComment = useMutation({
        mutationFn: () =>
            accountApi.comments.create(movieSlug, {
                episodeSlug,
                parentId: null,
                content: commentText.trim(),
            }),
        onSuccess: () => {
            setCommentText("");
            queryClient.invalidateQueries({ queryKey: commentsKey });
            toast.success("Đã gửi bình luận.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const createReport = useMutation({
        mutationFn: () =>
            accountApi.reports.create({
                movieSlug,
                episodeSlug,
                commentId: null,
                reason: reportReason.trim(),
            }),
        onSuccess: () => {
            setReportReason("");
            setReportOpen(false);
            toast.success("Đã gửi báo lỗi.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    // Ghim toàn bộ bình luận của Admin lên đầu danh sách
    const rawComments = comments.data?.content || [];
    const sortedComments = [...rawComments].sort((a, b) => {
        const aIsAdmin =
            a.role === "admin" ||
            a.userRole === "admin" ||
            a.isAdmin === true ||
            (role === "admin" && a.userId === user?.id);
        const bIsAdmin =
            b.role === "admin" ||
            b.userRole === "admin" ||
            b.isAdmin === true ||
            (role === "admin" && b.userId === user?.id);

        if (aIsAdmin && !bIsAdmin) return -1;
        if (!aIsAdmin && bIsAdmin) return 1;
        return 0;
    });

    const pinnedNotices = useQuery({
        queryKey: ["pinned-notifications", movieSlug],
        queryFn: () => adminApi.notifications.listPublic(movieSlug),
        staleTime: 60_000,
    });

    const activeStarValue = hoverScore || score;

    return (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-10">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
                {/* CỘT TRÁI: ĐÁNH GIÁ & BÌNH LUẬN */}
                <div className="rounded-3xl border border-white/10 bg-zinc-900/60 p-5 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-bold">Đánh giá &amp; Bình luận</h2>
                            <p className="mt-0.5 text-sm text-zinc-400">
                                Chia sẻ cảm nhận của bạn về {movie.name || movieSlug}
                            </p>
                        </div>
                        <button
                            disabled={!user || favoriteMovie.isPending}
                            onClick={() => favoriteMovie.mutate()}
                            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition cursor-pointer disabled:opacity-50 ${isFavorite
                                ? "border-pink-500/40 bg-pink-500/15 text-pink-300"
                                : "border-white/10 bg-white/5 text-zinc-200 hover:border-pink-400/50 hover:text-pink-200"
                                }`}
                        >
                            <Heart className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} />
                            <span>{isFavorite ? "Đã yêu thích" : "Thêm yêu thích"}</span>
                        </button>
                    </div>

                    {/* KHỐI ĐÁNH GIÁ 10 NGÔI SAO */}
                    <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-950/80 p-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3.5">
                            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-400/15 text-amber-300">
                                <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
                            </div>
                            <div>
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-2xl font-extrabold text-white">
                                        {rating.data?.averageScore?.toFixed(1) || "0.0"}
                                    </span>
                                    <span className="text-xs text-zinc-500">
                                        / 10 ({rating.data?.ratingCount || 0} lượt)
                                    </span>
                                </div>
                                <p className="text-xs font-medium text-amber-300/90">
                                    {activeStarValue > 0
                                        ? RATING_LABELS[activeStarValue]
                                        : "Di chuột chọn số sao đánh giá"}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {/* Dãy 10 ngôi sao hover */}
                            <div
                                className="flex items-center gap-0.5"
                                onMouseLeave={() => setHoverScore(0)}
                                role="group"
                                aria-label="Đánh giá từ 1 đến 10 sao"
                            >
                                {Array.from({ length: 10 }, (_, idx) => {
                                    const starNumber = idx + 1;
                                    const isFilled = starNumber <= activeStarValue;
                                    return (
                                        <button
                                            key={starNumber}
                                            type="button"
                                            disabled={!user || rateMovie.isPending}
                                            onMouseEnter={() => setHoverScore(starNumber)}
                                            onClick={() => setScore(starNumber)}
                                            title={`${starNumber} sao`}
                                            className="p-0.5 transition-transform hover:scale-125 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                                        >
                                            <Star
                                                className={`h-6 w-6 transition-colors ${isFilled
                                                    ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]"
                                                    : "text-zinc-600 hover:text-amber-300"
                                                    }`}
                                            />
                                        </button>
                                    );
                                })}
                            </div>

                            {user ? (
                                <button
                                    disabled={!score || rateMovie.isPending}
                                    onClick={() => rateMovie.mutate()}
                                    className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-40 cursor-pointer"
                                >
                                    {rateMovie.isPending ? "Đang gửi..." : "Gửi đánh giá"}
                                </button>
                            ) : (
                                <Link
                                    to="/login"
                                    className="text-xs font-semibold text-emerald-300 hover:underline"
                                >
                                    Đăng nhập để đánh giá
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* KHUNG NHẬP BÌNH LUẬN MỚI */}
                    <div className="mt-6">
                        {user ? (
                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    if (commentText.trim()) createComment.mutate();
                                }}
                                className="space-y-3"
                            >
                                <textarea
                                    value={commentText}
                                    onChange={(event) => setCommentText(event.target.value)}
                                    maxLength={2000}
                                    rows={3}
                                    placeholder={
                                        role === "admin"
                                            ? "Viết thông báo quan trọng (sẽ tự động ghim lên đầu)..."
                                            : "Viết bình luận của bạn..."
                                    }
                                    className="w-full resize-y rounded-2xl border border-white/10 bg-zinc-950 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-400"
                                />
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-zinc-500">{commentText.length}/2000</span>
                                    <button
                                        disabled={!commentText.trim() || createComment.isPending}
                                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-extrabold text-zinc-950 transition hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
                                    >
                                        <Send className="h-4 w-4" />
                                        <span>
                                            {role === "admin" ? "Đăng tin" : "Gửi bình luận"}
                                        </span>
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="rounded-2xl border border-rose-500/25 bg-rose-950/20 p-4 text-center text-sm text-zinc-300">
                                <Link to="/login" className="font-bold text-rose-400 hover:underline">
                                    Đăng nhập
                                </Link>{" "}
                                để tham gia bình luận
                            </div>
                        )}
                    </div>

                    {/* DANH SÁCH BÌNH LUẬN */}
                    <div className="mt-7 space-y-4">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <h3 className="font-bold text-white">Bình luận từ khán giả</h3>
                            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-zinc-300">
                                {comments.data?.totalElements ?? 0}
                            </span>
                        </div>

                        {comments.isLoading && (
                            <div className="flex items-center gap-2 py-6 text-sm text-zinc-500">
                                <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                                <span>Đang tải bình luận...</span>
                            </div>
                        )}
                        {comments.error && (
                            <p className="text-sm text-red-300">
                                {getApiErrorMessage(comments.error, "Không tải được bình luận.")}
                            </p>
                        )}
                        {!comments.isLoading && sortedComments.length === 0 && (
                            <p className="py-6 text-center text-sm text-zinc-500">
                                Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ cảm nhận!
                            </p>
                        )}



                        <div className="space-y-4">
                            {/* 1. Thông báo chung từ Admin luôn nằm đầu tiên */}
                            {(pinnedNotices.data || []).map((item) => (
                                <article
                                    key={`notice-${item.id}`}
                                    className="rounded-2xl border border-rose-500/45 bg-gradient-to-r from-rose-950/35 via-zinc-950/90 to-zinc-950/80 p-4 shadow-[0_0_25px_rgba(244,63,94,0.12)]"
                                >
                                    <div className="flex items-start gap-3.5">
                                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rose-500/20 text-rose-300 ring-2 ring-rose-500">
                                            <Megaphone className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="inline-flex items-center gap-1 rounded bg-rose-500 px-2 py-0.5 text-[11px] font-extrabold text-white">
                                                    <Crown className="h-3 w-3 fill-current" />
                                                    Admin
                                                </span>
                                                <span className="text-xs font-bold text-rose-400">{item.title}</span>
                                                <time className="text-xs text-zinc-500">
                                                    {formatRelativeTime(item.createdAt)}
                                                </time>
                                            </div>
                                            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
                                                {item.body}
                                            </p>
                                            {item.link && (
                                                <a
                                                    href={item.link}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="mt-2 inline-block text-xs font-semibold text-sky-400 hover:underline"
                                                >
                                                    Xem chi tiết →
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            ))}

                            {sortedComments.map((comment) => (
                                <CommentItem
                                    key={comment.id}
                                    comment={comment}
                                    movieSlug={movieSlug}
                                    episodeSlug={episodeSlug}
                                    currentUserId={user?.id}
                                    currentUserRole={role}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* {
                role === "user" &&  */}
                {/* CỘT PHẢI: BÁO LỖI PHIM */}
                <aside className="space-y-4">
                    <div className="rounded-3xl border border-white/10 bg-zinc-900/60 p-5">
                        <div className="flex items-center gap-2 font-bold text-white">
                            <Flag className="h-4 w-4 text-amber-300" />
                            <span>Báo lỗi phim</span>
                        </div>
                        <p className="mt-2 text-sm text-zinc-400">
                            Báo ngay cho Admin khi tập phim bị lỗi âm thanh, phụ đề hoặc không phát được.
                        </p>
                        {!user ? (
                            <Link
                                to="/login"
                                className="mt-4 inline-block text-sm font-semibold text-emerald-300 hover:underline"
                            >
                                Đăng nhập để báo lỗi
                            </Link>
                        ) : (
                            <>
                                <button
                                    onClick={() => setReportOpen((v) => !v)}
                                    className="mt-4 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-amber-300/50 hover:text-amber-200 cursor-pointer"
                                >
                                    {reportOpen ? "Đóng biểu mẫu" : "Gửi báo lỗi"}
                                </button>
                                {reportOpen && (
                                    <form
                                        onSubmit={(event) => {
                                            event.preventDefault();
                                            if (reportReason.trim()) createReport.mutate();
                                        }}
                                        className="mt-4 space-y-3"
                                    >
                                        <textarea
                                            value={reportReason}
                                            onChange={(event) => setReportReason(event.target.value)}
                                            maxLength={1000}
                                            rows={4}
                                            placeholder="Mô tả lỗi (ví dụ: sai tập, link không phát...)"
                                            className="w-full rounded-xl border border-white/10 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-300"
                                        />
                                        <button
                                            disabled={!reportReason.trim() || createReport.isPending}
                                            className="w-full rounded-xl bg-amber-300 px-4 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-200 disabled:opacity-50 cursor-pointer"
                                        >
                                            Xác nhận gửi báo lỗi
                                        </button>
                                    </form>
                                )}
                            </>
                        )}
                    </div>

                    {currentEpisode && (
                        <div className="rounded-3xl border border-white/10 bg-zinc-900/60 p-5 text-sm text-zinc-400">
                            Đang xem:{" "}
                            <span className="font-semibold text-emerald-300">
                                {currentEpisode.name || "Phim lẻ"}
                            </span>
                        </div>
                    )}
                </aside>

            </div>
        </section>
    );
}