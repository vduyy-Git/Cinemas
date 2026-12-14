import { BannerForm } from "./BannerForm";
import { BannerList } from "./BannerList";
import { BannerPreview } from "./BannerPreview";

export function BannersTab({ bannersState }) {
    const {
        banners,
        bannerForm,
        setBannerForm,
        editingBannerId,
        isFillingDetail,
        sortedBanners,
        saveBanner,
        removeBanner,
        handleSelectKkMovie,
        startCreatingBanner,
        startEditingBanner,
        cancelEditingBanner,
    } = bannersState;

    return (
        <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
            <BannerList
                banners={banners}
                sortedBanners={sortedBanners}
                editingBannerId={editingBannerId}
                startCreatingBanner={startCreatingBanner}
                startEditingBanner={startEditingBanner}
                removeBanner={removeBanner}
            />

            <div className="space-y-4">
                <BannerForm
                    bannerForm={bannerForm}
                    setBannerForm={setBannerForm}
                    editingBannerId={editingBannerId}
                    isFillingDetail={isFillingDetail}
                    handleSelectKkMovie={handleSelectKkMovie}
                    saveBanner={saveBanner}
                    cancelEditingBanner={cancelEditingBanner}
                />
                <BannerPreview bannerForm={bannerForm} />
            </div>
        </section>
    );
}
