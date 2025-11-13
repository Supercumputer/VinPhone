import React from 'react';
import SlideBanner from './SlideBanner';
import { groupBannersByPriority } from '../../../utils/groupBannerByPriority';

function BannerMain({ banners }) {

    if (!banners || banners.length === 0) return null;

    let check = null;

    const uniquePriorities = new Set(banners?.map(banner => banner.priority));
    const countPriorityTypes = uniquePriorities.size;

    if (countPriorityTypes === 1) {
        check = 'banner1';
    } else if (countPriorityTypes === 2) {
        check = 'banner2';
    } else if (countPriorityTypes === 3) {
        check = 'banner3';
    } else {
        check = 'banner4';
    }

    let data = groupBannersByPriority(banners);

    switch (check) {
        case 'banner1':
            return (
                <div className="w-full gap-4 mt-2 flex-1 bg-white p-3 rounded-md h-80">
                    <SlideBanner banners={data[0]} />
                </div>
            );

        case 'banner2':
            return (
                <div className="grid grid-cols-4 gap-4 mt-2 bg-white p-3 rounded-md">
                    <div className="col-span-2 flex-1 rounded-md overflow-hidden">
                        <SlideBanner banners={data[0]} />
                    </div>
                    <div className="col-span-2 flex-1 rounded-md overflow-hidden">
                        <SlideBanner banners={data[1]} />
                    </div>
                </div>
            );

        case 'banner3':
            return (
                <div className="grid grid-cols-4 gap-4 mt-2 bg-white p-3 rounded-md">
                    {/* Banner Chính */}
                    <div className="col-span-3 flex-1 rounded-md overflow-hidden">
                        <SlideBanner banners={data[0]} />
                    </div>
                    {/* Banner Phụ */}
                    <div className="col-span-1 flex flex-col gap-4">
                        <div className="h-32 rounded-md flex-1 overflow-hidden">
                            <SlideBanner banners={data[1]} />
                        </div>
                        <div className="h-32 rounded-md flex-1 overflow-hidden">
                            <SlideBanner banners={data[2]} />
                        </div>
                    </div>
                </div>
            );

        case 'banner4':
            return (
                <div className="grid grid-cols-4 gap-4 mt-2 bg-white p-3 rounded-md">
                    {/* Banner Chính */}
                    <div className="col-span-3 rounded-md flex-1 overflow-hidden">
                        <SlideBanner banners={data[0]} />
                    </div>
                    {/* Banner Phụ */}
                    <div className="flex flex-col gap-4">
                        <div className="h-32 rounded-md flex-1 overflow-hidden">
                            <SlideBanner banners={data[1]} />
                        </div>
                        <div className="h-32 rounded-md flex-1 overflow-hidden">
                            <SlideBanner banners={data[2]} />
                        </div>
                        <div className="h-32 rounded-md flex-1 overflow-hidden">
                            <SlideBanner banners={data[3]} />
                        </div>
                    </div>
                </div>
            );
        default:
            return null;
    }
}

export default BannerMain;
