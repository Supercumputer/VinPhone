import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { IonIcon } from "@ionic/react";
import {
    chevronUpOutline,
    chevronDownOutline,
} from "ionicons/icons";
import { useTranslation } from "react-i18next";

function ItemSidebar({ item, open }) {
    const [openDown, setOpenDown] = useState(false);
    const { t } = useTranslation("admin");
    const location = useLocation(); // Lấy đường dẫn hiện tại

    // Kiểm tra nếu đường dẫn hiện tại khớp với đường dẫn của item hoặc bất kỳ mục con nào
    const isActive =
        location.pathname === item.path ||
        (item.children &&
            item.children.some((child) => location.pathname.startsWith(child.path)));

    return (
        <div className="cursor-pointer mb-1 mx-2">
            <NavLink
                to={item.path}
                className={`text-[#000] dark:hover:text-[#fff] hover:bg-[#f3f3f3] font-semibold rounded-md text-md py-1 flex items-center ${open ? "justify-between" : "justify-center"
                    } ${isActive
                        ? "bg-[#f3f3f3] dark:bg-[#1E68D0] dark:hover:bg-[#1E68D0] dark:text-[#fff]"
                        : "dark:text-[#8E93AD] dark:hover:bg-[#34384E]"
                    }`}
                onClick={() => setOpenDown(!openDown)}
            >
                <div className="flex items-center">
                    <IonIcon icon={item.icon} className="p-2 text-[20px]" />
                    {open && <span>{t(`sidebar.${item.title}`)}</span>}
                </div>

                {item?.children && open && (
                    <div>
                        {openDown ? (
                            <IonIcon icon={chevronDownOutline} size="small" className="px-2" />
                        ) : (
                            <IonIcon icon={chevronUpOutline} size="small" className="px-2" />
                        )}
                    </div>
                )}
            </NavLink>

            {item?.children && open && (
                <div
                    className={`text-[#000] dark:text-[#8E93AD] ml-3 overflow-hidden font-medium text-md flex flex-col transition-all duration-300 ease-in-out ${openDown ? "my-1" : ""
                        }`}
                    style={{ height: openDown ? `${item.children.length * 43}px` : 0 }}
                >
                    {item.children.map((child, index) => (
                        <NavLink
                            to={child.path}
                            key={index}
                            className={({ isActive }) =>
                                `py-1 mb-1 w-full rounded-md hover:bg-[#f3f3f3] flex items-center ${isActive
                                    ? "bg-[#f3f3f3] dark:bg-[#1E68D0] dark:hover:bg-[#1E68D0] dark:text-[#fff]"
                                    : "dark:text-[#8E93AD] dark:hover:text-[#fff] dark:hover:bg-[#34384E]"
                                }`
                            }
                        >
                            <IonIcon icon={child.icon} className="p-2" />
                            <span>{t(`sidebar.${child.title}`)}</span>
                        </NavLink>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ItemSidebar;
