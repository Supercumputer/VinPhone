import { createContext, useContext, useEffect, useRef } from 'react';
import Pusher from 'pusher-js';

// Tạo context
const PusherContext = createContext(null);

// Provider để kết nối Pusher ở cấp độ ứng dụng
export const PusherProvider = ({ children }) => {
    const pusherInstance = useRef(null);

    useEffect(() => {
        // 1. Kiểm tra biến môi trường
        const PUSHER_KEY = import.meta.env.VITE_PUSHER_KEY;
        const PUSHER_CLUSTER = import.meta.env.VITE_PUSHER_CLUSTER;

        if (!PUSHER_KEY || !PUSHER_CLUSTER) {
            console.error('Thiếu biến môi trường VITE_PUSHER_KEY hoặc VITE_PUSHER_CLUSTER. Vui lòng kiểm tra file .env.');
            return;
        }

        // 2. Khởi tạo kết nối Pusher
        if (!pusherInstance.current) {
            pusherInstance.current = new Pusher(PUSHER_KEY, {
                cluster: PUSHER_CLUSTER,
                forceTLS: true,
                enabledTransports: ['ws', 'wss'],
                disableStats: true,
                activityTimeout: 120000,
                pongTimeout: 30000,
                unavailableTimeout: 10000,
                clientTimeout: 5000,
            });

            // Log trạng thái kết nối (chỉ trong môi trường development)
            if (import.meta.env.DEV) {
                pusherInstance.current.connection.bind('state_change', ({ previous, current }) => {
                    // console.log(`🔄 Trạng thái kết nối Pusher: ${previous} → ${current}`);
                });

                pusherInstance.current.connection.bind('error', (error) => {
                    // console.error('Lỗi kết nối Pusher:', error);
                });

                pusherInstance.current.connection.bind('connected', () => {
                    // console.log('Pusher đã reconnect thành công!');
                });
            }
        }

        // 3. Cleanup khi ứng dụng unmount
        return () => {
            if (pusherInstance.current) {
                if (import.meta.env.DEV) {
                    // console.log('🛑 Ngắt kết nối Pusher hoàn toàn');
                }
                pusherInstance.current.disconnect();
                pusherInstance.current = null;
            }
        };
    }, []);

    return (
        <PusherContext.Provider value={pusherInstance.current}>
            {children}
        </PusherContext.Provider>
    );
};

// Hook để lấy Pusher instance từ context
export const usePusher = () => {
    const pusher = useContext(PusherContext);
    // if (!pusher) {
    //     throw new Error('usePusher phải được sử dụng bên trong PusherProvider');
    // }
    return pusher;
};