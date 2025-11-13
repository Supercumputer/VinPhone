import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom';
import { CloseOutlined } from '@ant-design/icons';
function BannerPopup({ banner }) {

    const [show, setShow] = useState(false);
    const location = useLocation();
    const handlerDisable = () => {
        setShow(false);
    }

    let indexBanner = Math.floor(Math.random() * banner.length);

    useEffect(() => {
        let showBanner = sessionStorage.getItem('showBanner');

        if (!showBanner && location.pathname === '/') {
            setShow(true);
            sessionStorage.setItem('showBanner', 'true');
        }
    }, [])

    if (!show) {
        return null;
    }

    return (
        <div
            className='absolute left-0 top-0 bottom-0 right-0 bg-[rgba(0,0,0,0.6)] z-50 flex h-screen justify-center items-center'
            onClick={handlerDisable}
        >
            <div className='relative'>
                <img src={banner[indexBanner].image_url} alt="" className='h-[600px] shadow-sm' />
                <CloseOutlined className='absolute top-3 right-3 z-50 text-2xl cursor-pointer text-[#fff]' />
            </div>
        </div>
    )
}

export default BannerPopup
