import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminApi, getAdminErrorMessage } from "../../api/adminApi";

export function useAdminReports({ tab, enabled }) {
    const [reportFilter, setReportFilter] = useState("all");
    const queryClient = useQueryClient();

    const reports = useQuery({
        queryKey: ["admin-reports"],
        queryFn: () => adminApi.reports.list({ size: 50 }),
        enabled,
    });

    const updateReport = useMutation({
        mutationFn: ({ id, status }) => adminApi.reports.updateStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
            toast.success("Đã cập nhật trạng thái báo lỗi.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    const deleteComment = useMutation({
        mutationFn: adminApi.comments.remove,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
            queryClient.invalidateQueries({ queryKey: ["movie-comments"] });
            queryClient.invalidateQueries({ queryKey: ["comment-replies"] });
            toast.success("Đã xóa bình luận.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    const banComment = useMutation({
        mutationFn: adminApi.reports.banComment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
            queryClient.invalidateQueries({ queryKey: ["movie-comments"] });
            toast.success("Đã chặn người này bình luận.");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    const allReports = reports.data?.content || [];
    const movieReports = allReports.filter((report) => !report.commentId);
    const commentReports = allReports.filter((report) => report.commentId);
    const activeReports = tab === "comment-reports" ? commentReports : movieReports;
    const filteredReports =
        reportFilter === "all"
            ? activeReports
            : activeReports.filter((report) => report.status === reportFilter);

    return {
        reports,
        reportFilter,
        setReportFilter,
        filteredReports,
        movieReports,
        commentReports,
        pendingMovieReportsCount: movieReports.filter((report) => report.status === "pending").length,
        pendingCommentReportsCount: commentReports.filter((report) => report.status === "pending").length,
        updateReport,
        deleteComment,
        banComment,
    };
}
