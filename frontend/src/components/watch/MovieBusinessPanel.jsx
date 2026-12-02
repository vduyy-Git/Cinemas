import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { MessageCircle, Heart, Star, Flag, Send, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { accountApi, getApiErrorMessage } from "../../api/accountApi";
import { useAuth } from "../../context/AuthContext";

function CommentItem({ comment, movieSlug, episodeSlug, level = 0 }) {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [replyOpen, setReplyOpen] = useState(false);
    const [replyText, setReplyText] = useState("");
    const repliesKey = ["comment-replies", comment.id];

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
        mutationFn: () => liked.data
            ? accountApi.commentLikes.unlike(comment.id)
            : accountApi.commentLikes.like(comment.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["comment-likes", comment.id] });
            queryClient.invalidateQueries({ queryKey: ["comment-liked-by-me", comment.id, user?.id] });
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const addReply = useMutation({
        mutationFn: () => accountApi.comments.create(movieSlug, {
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
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });

    const canReply = level < 2;
    const author = comment.displayName || comment.username || "Thành viên";

    return (
        <article className={`rounded-xl border border-white/10 bg-zinc-950/55 p-4 ${level ? "ml-4 sm:ml-8" : ""}`}>
            <div className="flex items-start gap-3">
                {comment.avatarUrl
                    ? <img src={comment.avatarUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
                    : <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-sm font-bold text-emerald-300">{author.slice(0, 1).toUpperCase()}</div>}
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-semibold">{author}</span>
                        <time className="text-xs text-zinc-500">{new Date(comment.createdAt).toLocaleString("vi-VN")}</time>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-300">{comment.content}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                        <button disabled={!user || toggleLike.isPending} onClick={() => toggleLike.mutate()}
                            title={user ? "Thích hoặc bỏ thích bình luận" : "Đăng nhập để thích bình luận"}
                            className={`inline-flex items-center gap-1.5 text-xs transition disabled:cursor-not-allowed disabled:opacity-50 ${liked.data ? "text-pink-300" : "text-zinc-400 hover:text-pink-300"}`}>
                            <Heart className={`h-4 w-4 ${liked.data ? "fill-current" : ""}`} />
                            {likes.data ?? 0}
                        </button>
                        {canReply && <button onClick={() => setReplyOpen((value) => !value)} className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-emerald-300">
                            <MessageCircle className="h-4 w-4" />{replyOpen ? "Ẩn trả lời" : "Trả lời"}
                        </button>}
                        {user?.id === comment.userId && <button onClick={() => removeComment.mutate()} className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-red-300">
                            <Trash2 className="h-3.5 w-3.5" />Xóa
                        </button>}
                    </div>
                </div>
            </div>

            {replyOpen && (
                <div className="mt-4 space-y-3">
                    {user ? (
                        <form onSubmit={(event) => { event.preventDefault(); if (replyText.trim()) addReply.mutate(); }} className="flex gap-2">
                            <input value={replyText} onChange={(event) => setReplyText(event.target.value)} maxLength={2000}
                                placeholder={`Trả lời ${author}...`} className="min-w-0 flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-emerald-400" />
                            <button disabled={!replyText.trim() || addReply.isPending} className="rounded-lg bg-emerald-400 px-3 text-zinc-950 disabled:opacity-50" aria-label="Gửi trả lời">
                                <Send className="h-4 w-4" />
                            </button>
                        </form>
                    ) : <Link to="/login" className="text-xs text-emerald-300">Đăng nhập để trả lời</Link>}

                    {replies.isLoading && <p className="text-xs text-zinc-500">Đang tải trả lời...</p>}
                    {(replies.data?.content || []).map((item) => (
                        <CommentItem key={item.id} comment={item} movieSlug={movieSlug}
                            episodeSlug={item.episodeSlug || episodeSlug} level={level + 1} />
                    ))}
                </div>
            )}
        </article>
    );
}

export function MovieBusinessPanel({ movie, currentEpisode }) {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const movieSlug = movie.slug;
    const episodeSlug = currentEpisode?.slug || null;
    const [score, setScore] = useState(0);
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
            toast.success("Đã lưu đánh giá.");
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
    });
    const favoriteMovie = useMutation({
        mutationFn: () => isFavorite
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
        mutationFn: () => accountApi.comments.create(movieSlug, {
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
        mutationFn: () => accountApi.reports.create({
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

    return (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-10">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
                <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-bold">Đánh giá và bình luận</h2>
                            <p className="mt-1 text-sm text-zinc-400">Chia sẻ nhận xét về {movie.name || movieSlug}.</p>
                        </div>
                        <button disabled={!user || favoriteMovie.isPending} onClick={() => favoriteMovie.mutate()}
                            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-zinc-200 hover:border-pink-300/50 hover:text-pink-200 disabled:opacity-50">
                            {isFavorite ? "♥ Đã yêu thích" : "♡ Thêm yêu thích"}
                        </button>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl bg-zinc-950/70 p-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <Star className="h-5 w-5 fill-amber-300 text-amber-300" />
                                <span className="text-lg font-bold">{rating.data?.averageScore?.toFixed(1) || "0.0"}</span>
                                <span className="text-xs text-zinc-500">({rating.data?.ratingCount || 0} lượt)</span>
                            </div>
                            <p className="mt-1 text-xs text-zinc-500">Đánh giá của bạn</p>
                        </div>
                        <div className="flex items-center gap-1" role="group" aria-label="Chọn điểm từ 1 đến 10">
                            {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => (
                                <button key={value} disabled={!user || rateMovie.isPending} onClick={() => setScore(value)}
                                    className={`grid h-8 w-8 place-items-center rounded-md text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${score === value ? "bg-amber-300 text-zinc-950" : "bg-white/5 text-zinc-400 hover:bg-amber-300/20 hover:text-amber-200"}`}>
                                    {value}
                                </button>
                            ))}
                        </div>
                        <button disabled={!user || !score || rateMovie.isPending} onClick={() => rateMovie.mutate()}
                            className="rounded-lg bg-amber-300 px-4 py-2 text-xs font-bold text-zinc-950 disabled:opacity-40">
                            {rateMovie.isPending ? "Đang lưu..." : "Gửi điểm"}
                        </button>
                        {!user && <Link to="/login" className="text-xs text-emerald-300">Đăng nhập để đánh giá</Link>}
                    </div>

                    <div className="mt-6">
                        {user ? (
                            <form onSubmit={(event) => { event.preventDefault(); if (commentText.trim()) createComment.mutate(); }} className="space-y-3">
                                <textarea value={commentText} onChange={(event) => setCommentText(event.target.value)} maxLength={2000} rows={3}
                                    placeholder="Viết bình luận của bạn..." className="w-full resize-y rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-emerald-400" />
                                <div className="flex justify-end">
                                    <button disabled={!commentText.trim() || createComment.isPending} className="inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-bold text-zinc-950 disabled:opacity-50">
                                        <Send className="h-4 w-4" />Gửi bình luận
                                    </button>
                                </div>
                            </form>
                        ) : <p className="rounded-xl bg-zinc-950/60 p-4 text-sm text-zinc-400"><Link to="/login" className="text-emerald-300 hover:text-emerald-200">Đăng nhập</Link> để bình luận.</p>}
                    </div>

                    <div className="mt-7 space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold">Bình luận</h3>
                            <span className="text-xs text-zinc-500">{comments.data?.totalElements ?? 0}</span>
                        </div>
                        {comments.isLoading && <div className="flex items-center gap-2 text-sm text-zinc-500"><Loader2 className="h-4 w-4 animate-spin" />Đang tải bình luận...</div>}
                        {comments.error && <p className="text-sm text-red-300">{getApiErrorMessage(comments.error, "Không tải được bình luận.")}</p>}
                        {!comments.isLoading && (comments.data?.content || []).length === 0 && <p className="text-sm text-zinc-500">Chưa có bình luận nào. Hãy bắt đầu cuộc trò chuyện.</p>}
                        {(comments.data?.content || []).map((comment) => (
                            <CommentItem key={comment.id} comment={comment} movieSlug={movieSlug} episodeSlug={episodeSlug} />
                        ))}
                    </div>
                </div>

                <aside className="space-y-4">
                    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
                        <div className="flex items-center gap-2 font-semibold"><Flag className="h-4 w-4 text-amber-300" />Báo lỗi phim</div>
                        <p className="mt-2 text-sm text-zinc-400">Báo khi phim hoặc tập đang xem có vấn đề.</p>
                        {!user ? <Link to="/login" className="mt-4 inline-block text-sm text-emerald-300">Đăng nhập để báo lỗi</Link> : (
                            <>
                                <button onClick={() => setReportOpen((value) => !value)} className="mt-4 rounded-lg border border-white/10 px-4 py-2 text-sm hover:border-amber-300/50 hover:text-amber-200">
                                    {reportOpen ? "Đóng" : "Gửi báo lỗi"}
                                </button>
                                {reportOpen && <form onSubmit={(event) => { event.preventDefault(); if (reportReason.trim()) createReport.mutate(); }} className="mt-4 space-y-3">
                                    <textarea value={reportReason} onChange={(event) => setReportReason(event.target.value)} maxLength={1000} rows={4}
                                        placeholder="Mô tả lỗi (ví dụ: sai tập, link không phát...)" className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-amber-300" />
                                    <button disabled={!reportReason.trim() || createReport.isPending} className="rounded-lg bg-amber-300 px-4 py-2 text-sm font-bold text-zinc-950 disabled:opacity-50">Gửi báo lỗi</button>
                                </form>}
                            </>
                        )}
                    </div>
                    {currentEpisode && (
                        <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 text-sm text-zinc-400">
                            Đang xem: <span className="font-medium text-zinc-200">{currentEpisode.name || "Phim lẻ"}</span>
                        </div>
                    )}
                </aside>
            </div>
        </section>
    );
}
