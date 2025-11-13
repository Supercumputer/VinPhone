import React from 'react';
import SlideBanner from './SlideBanner';
import { groupBannersByPriority } from '../../../utils/groupBannerByPriority';

function BannerExtra({ banners }) {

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
    }

    let data = groupBannersByPriority(banners);

    let isTitle = banners?.filter(item => item?.title && item?.title !== 'null').length > 0;

    switch (check) {
        case 'banner1':
            return (
                <div className="bg-white p-3 rounded-md">
                    <h3 className={`text-2xl font-medium mb-2 text-nowrap ${isTitle ? 'block' : 'hidden'}`}>
                        {banners
                            .filter(item => item.title && item.title !== 'null')
                            .map(item => `${item.title}`).join(' | ')
                        }
                    </h3>
                    <div className="w-full gap-4 bg-white rounded-md">
                        <SlideBanner banners={data[0]} />
                    </div>
                </div>
            );

        case 'banner2':
            return (
                <div className="bg-white p-3 rounded-md">
                    <h3 className={`text-2xl font-medium text-nowrap mb-2 ${isTitle ? 'block' : 'hidden'}`}>
                        {banners
                            .filter(item => item.title && item.title !== 'null')
                            .map(item => `${item.title}`).join(' | ')
                        }
                    </h3>
                    <div className="grid grid-cols-4 gap-4 bg-white rounded-md">
                        <div className="col-span-2 rounded-md overflow-hidden">
                            <SlideBanner banners={data[0]} />
                        </div>
                        <div className="col-span-2 rounded-md overflow-hidden">
                            <SlideBanner banners={data[1]} />
                        </div>
                    </div>
                </div>
            );

        case 'banner3':
            return (
                <div className="bg-white p-3 rounded-md">

                    <h3 className={`text-2xl font-medium mb-2 text-nowrap ${isTitle ? 'block' : 'hidden'}`}>
                        {banners
                            .filter(item => item.title && item.title !== 'null')
                            .map(item => `${item.title}`).join(' | ')
                        }
                    </h3>

                    <div className='flex gap-4'>
                        <div className="rounded-md flex-1 overflow-hidden">
                            <SlideBanner banners={data[0]} />
                        </div>
                        <div className="rounded-md flex-1 overflow-hidden">
                            <SlideBanner banners={data[1]} />
                        </div>
                        <div className="rounded-md flex-1 overflow-hidden">
                            <SlideBanner banners={data[2]} />
                        </div>
                    </div>
                </div>
            );

    }
}

export default BannerExtra
