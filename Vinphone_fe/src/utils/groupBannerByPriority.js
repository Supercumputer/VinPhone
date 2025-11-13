export const groupBannersByPriority = (banners) => {
    const grouped = {};

    // Nhóm các banner theo priority
    banners?.forEach(banner => {
        if (!grouped[banner.priority]) {
            grouped[banner.priority] = [];
        }
        grouped[banner.priority].push(banner);
    });

    // Chuyển object thành mảng và sắp xếp theo priority tăng dần
    return Object.keys(grouped)
        .sort((a, b) => a - b) // Sắp xếp theo priority tăng dần
        .map(priority => grouped[priority]);
};

