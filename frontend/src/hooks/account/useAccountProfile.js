import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { accountApi, getApiErrorMessage } from "../../api/accountApi";

export function useAccountProfile({ email }) {
    const [displayNameOverride, setDisplayNameOverride] = useState(null);
    const [avatarUrlOverride, setAvatarUrlOverride] = useState(null);
    const [avatarBroken, setAvatarBroken] = useState(false);
    const queryClient = useQueryClient();

    const profile = useQuery({
        queryKey: ["account-profile"],
        queryFn: accountApi.profile.get,
    });

    const displayName =
        displayNameOverride ?? profile.data?.displayName ?? "";
    const avatarUrl =
        avatarUrlOverride ?? profile.data?.avatarUrl ?? "";

    const updateProfile = useMutation({
        mutationFn: () => accountApi.profile.update({ displayName, avatarUrl }),
        onSuccess: (data) => {
            queryClient.setQueryData(["account-profile"], data);
            setDisplayNameOverride(data?.displayName || "");
            setAvatarUrlOverride(data?.avatarUrl || "");
            setAvatarBroken(false);
            toast.success("Đã cập nhật hồ sơ.");
        },
        onError: (error) =>
            toast.error(getApiErrorMessage(error, "Không thể cập nhật hồ sơ.")),
    });

    const currentName =
        profile.data?.displayName ||
        displayName ||
        email?.split("@")[0] ||
        "Thành viên";

    return {
        profile,
        displayName,
        setDisplayName: setDisplayNameOverride,
        avatarUrl,
        setAvatarUrl: setAvatarUrlOverride,
        avatarBroken,
        setAvatarBroken,
        updateProfile,
        currentName,
        initialLetter: currentName.slice(0, 1).toUpperCase(),
    };
}
