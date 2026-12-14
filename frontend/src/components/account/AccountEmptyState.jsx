import { Link } from "react-router";
import { Film, Play } from "lucide-react";

export function AccountEmptyState({
    icon: Icon = Film,
    title,
    description,
    actionLabel = "Khám phá phim ngay",
    actionTo = "/",
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-14 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-400">
                <Icon className="h-7 w-7" />
            </div>
            <h3 className="text-base font-bold text-white">{title}</h3>
            <p className="mt-1.5 max-w-md text-sm text-zinc-400">{description}</p>
            <Link
                to={actionTo}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300"
            >
                <Play className="h-4 w-4 fill-current" />
                {actionLabel}
            </Link>
        </div>
    );
}
