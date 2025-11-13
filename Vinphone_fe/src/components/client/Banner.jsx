import React from 'react';

function Banner() {
    return (
        <div className="grid grid-cols-4 gap-4 mt-2 bg-white p-3 rounded-md">
            {/* Banner Chính */}
            <div className="col-span-3 rounded-md">
                <img src="https://cdn2.cellphones.com.vn/insecure/rs:fill:690:300/q:90/plain/https://dashboard.cellphones.com.vn/storage/home-Tet-oppo-reno13f.jpg" alt="" className='h-full w-full' />
            </div>
            {/* Banner Phụ */}
            <div className="flex flex-col gap-4">
                <div className="">
                    <img src="https://cdn2.cellphones.com.vn/insecure/rs:fill:690:300/q:10/plain/https://dashboard.cellphones.com.vn/storage/m55-right-banner-gia-9190.png" alt="" className='h-full w-full' />
                </div>
                <div className="">
                    <img src="https://cdn2.cellphones.com.vn/insecure/rs:fill:690:300/q:10/plain/https://dashboard.cellphones.com.vn/storage/udsv-right-laptop.jpg" alt="" className='h-full w-full' />
                </div>
                <div className="">
                    <img src="https://cdn2.cellphones.com.vn/insecure/rs:fill:690:300/q:90/plain/https://dashboard.cellphones.com.vn/storage/vivo-don-tet.jpg" alt="" className='h-full w-full' />
                </div>
            </div>
        </div>
    );
}

export default Banner;
