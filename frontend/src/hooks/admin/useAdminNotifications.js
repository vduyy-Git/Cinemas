import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminApi, getAdminErrorMessage } from "../../api/adminApi";
import { EMPTY_NOTICE } from "../../constants/admin";

export function useAdminNotifications() {
    const [notice, setNotice] = useState(EMPTY_NOTICE);
    const queryClient = useQueryClient();

    const sendNotification = useMutation({
        mutationFn: () =>
            adminApi.notifications.send({
                title: notice.title.trim(),
                body: notice.body.trim(),
                link: notice.link.trim() || null,
                movieSlug: notice.movieSlug?.trim() || null,
            }),
        onSuccess: () => {
            setNotice({ ...EMPTY_NOTICE, movieSlug: "" });
            queryClient.invalidateQueries({ queryKey: ["pinned-notifications"] });
            toast.success("Đã đăng thông báo lên đầu bình luận!");
        },
        onError: (error) => toast.error(getAdminErrorMessage(error)),
    });

    return {
        notice,
        setNotice,
        sendNotification,
    };
}
