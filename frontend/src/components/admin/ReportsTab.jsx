import { Link } from "react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { getAdminErrorMessage } from "../../api/adminApi";
import { REPORT_STATUSES } from "../../constants/admin";

export function ReportsTab({ tab, reportsState }) {
    const {
        reports,
        reportFilter,
        setReportFilter,
        filteredReports,
        updateReport,
        deleteComment,
        banComment,
    } = reportsState;

    return (
        <section className="mt-6 rounded-3xl border border-white/10 bg-zinc-900/50 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                    <h2 className="text-lg font-bold">
                        {tab === "comment-reports"
                            ? "Danh sách báo cáo bình luận"
                            : "Danh sách báo lỗi phim"}
                    </h2>
                    <p className="text-xs text-zinc-400">
                        {tab === "comment-reports"
                            ? "Kiểm tra bình luận bị báo cáo và xử lý người bình luận"
                            : "Kiểm tra tập phim hỏng và cập nhật trạng thái xử lý"}
                    </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {[{ value: "all", label: "Tất cả" }, ...REPORT_STATUSES].map((status) => (
                        <button
                            key={status.value}
                            onClick={() => setReportFilter(status.value)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${reportFilter === status.value
                                ? "bg-white text-zinc-950"
                                : "bg-zinc-950/80 text-zinc-400 hover:text-white"
                                }`}
                        >
                            {status.label}
                        </button>
                    ))}
                </div>
            </div>

            {reports.isLoading ? (
                <div className="flex items-center gap-2 py-12 text-sm text-zinc-400">
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                    <span>Đang tải danh sách báo lỗi...</span>
                </div>
            ) : reports.error ? (
                <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                    {getAdminErrorMessage(reports.error)}
                </p>
            ) : (
                <div className="mt-5 space-y-3">
                    {filteredReports.map((report) => {
                        const currentStatus =
                            REPORT_STATUSES.find((status) => status.value === report.status)
                            || REPORT_STATUSES[0];

                        return (
                            <article
                                key={report.id}
                                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-950/70 p-4 transition hover:border-white/20 sm:flex-row sm:items-center"
                            >
                                <div className="min-w-0 space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Link
                                            to={`/movies/${report.movieSlug}`}
                                            className="font-bold text-white hover:text-emerald-400"
                                        >
                                            {report.movieSlug}
                                        </Link>
                                        {report.episodeSlug && (
                                            <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium text-zinc-300">
                                                Tập: {report.episodeSlug}
                                            </span>
                                        )}
                                        <span
                                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${currentStatus.color}`}
                                        >
                                            {currentStatus.label}
                                        </span>
                                    </div>
                                    <p className="whitespace-pre-wrap text-sm text-zinc-300">{report.reason}</p>
                                    {report.commentId && (
                                        <div className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-3">
                                            <p className="text-xs font-bold text-rose-300">
                                                Bình luận của {report.commentAuthorName || "Thành viên"}
                                            </p>
                                            <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-200">
                                                {report.commentContent}
                                            </p>
                                        </div>
                                    )}
                                    <p className="text-xs text-zinc-500">
                                        ID: #{report.id} ·{" "}
                                        {report.createdAt
                                            ? new Date(report.createdAt).toLocaleString("vi-VN")
                                            : ""}
                                    </p>
                                </div>

                                <div className="flex w-full flex-col gap-2 sm:w-44">
                                    {report.commentId && (
                                        <>
                                            <button
                                                disabled={deleteComment.isPending}
                                                onClick={() => deleteComment.mutate(report.commentId)}
                                                className="rounded-xl border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs font-bold text-red-300 transition hover:bg-red-400/20 disabled:opacity-50 cursor-pointer"
                                            >
                                                Xóa bình luận
                                            </button>
                                            <button
                                                disabled={banComment.isPending}
                                                onClick={() => banComment.mutate(report.id)}
                                                className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-400/20 disabled:opacity-50 cursor-pointer"
                                            >
                                                Chặn bình luận
                                            </button>
                                        </>
                                    )}
                                    <select
                                        value={report.status}
                                        disabled={updateReport.isPending}
                                        onChange={(event) =>
                                            updateReport.mutate({
                                                id: report.id,
                                                status: event.target.value,
                                            })
                                        }
                                        className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400 cursor-pointer"
                                    >
                                        {REPORT_STATUSES.map((status) => (
                                            <option key={status.value} value={status.value}>
                                                {status.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </article>
                        );
                    })}

                    {filteredReports.length === 0 && (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-14 text-center">
                            <CheckCircle2 className="h-9 w-9 text-emerald-400/70" />
                            <p className="mt-2.5 text-sm font-medium text-zinc-300">
                                Không có báo lỗi nào trong mục này
                            </p>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}
