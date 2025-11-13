import { logoVinphone_3, logoVinphone_4 } from '../../../assets/images';
import ItemSidebar from './ItemSidebar';
import listSidebar from '../../../utils/sidebar';
import { useEffect, useState } from 'react';
import authApi from '../../../api/authApi';
import { useSelector } from 'react-redux';

function filterMenuByRoles(menu, allowedRoles) {
    return menu.reduce((acc, item) => {
        // Nếu có children thì lọc đệ quy
        const filteredChildren = item.children
            ? filterMenuByRoles(item.children, allowedRoles)
            : [];

        // Kiểm tra item hiện tại có hợp lệ không
        const isItemAllowed = allowedRoles.includes(item.role);

        // Nếu chính nó hợp lệ hoặc có con hợp lệ thì giữ lại
        if (isItemAllowed || filteredChildren.length > 0) {
            acc.push({
                ...item,
                children: filteredChildren.length > 0 ? filteredChildren : undefined
            });
        }

        return acc;
    }, []);
}

function Sidebar({ open }) {
   
    const { isAuthenticated, account } = useSelector((state) => state.auth);
    
    console.log('isAuthenticated', account?.permissions);

    // Lọc sidebar dựa trên vai trò
    const filteredSidebar = filterMenuByRoles(
        listSidebar,
        account?.permissions || []
    );

    return (
        <div
            className={`bg-[#FFFFFF] dark:bg-[#2E3248] h-screen transition-all duration-0 ease-in ${open ? 'w-80' : 'w-16'
                }`}
        >
            <div className="w-full h-16 p-3 mb-2">
                {open ? (
                    <img src={logoVinphone_3} alt="" className="h-full" />
                ) : (
                    <img src={logoVinphone_4} alt="" className="h-full" />
                )}
            </div>

            <div className="w-full flex flex-col overflow-y-auto h-[calc(100vh-4rem)]">
                {filteredSidebar.map((item, index) => (
                    <ItemSidebar key={index} item={item} open={open} />
                ))}
            </div>
        </div>
    );
}

export default Sidebar;