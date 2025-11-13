import { useEffect, useState } from 'react'
import { Header } from '../../components/admin'
import Sidebar from '../../components/admin/Sidebar/Sidebar'
import { Outlet } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';

function DefaultLayout() {
    // Lấy chế độ dark/light từ localStorage
    const savedTheme = localStorage.getItem('darkMode') || 'light';
    const [darkLight, setDarkLight] = useState(savedTheme);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        localStorage.setItem('darkMode', darkLight);
    }, [darkLight]);

    return (
        <ConfigProvider
            theme={{
                algorithm: darkLight === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
                token: darkLight === 'dark'
                    ? {
                        colorBgContainer: '#2E3248',
                        colorText: '#fff',
                        colorBorder: '#fff',
                        colorBgBase: '#25293C',
                        colorBgItem: '#2E3248',
                    }
                    : {},
            }}
        >
            <div className={`flex w-screen h-screen overflow-hidden ${darkLight}`}>
                <Sidebar open={open} />

                <div className={`w-full ${darkLight === 'dark' ? 'dark:bg-[#25293C]' : 'bg-[#F8F7FA]'} overflow-auto`}>
                    <Header setOpen={setOpen} open={open} setDarkLight={setDarkLight} darkLight={darkLight} />
                    <div className="p-5">
                        <Outlet />
                    </div>
                </div>
            </div>
        </ConfigProvider>
    );
}

export default DefaultLayout;
