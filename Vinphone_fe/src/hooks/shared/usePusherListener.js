import { useEffect, useRef, useCallback } from 'react';
import { usePusher } from '../../context/PusherContext';

const usePusherListener = (fetchData, channelName, events = []) => {
  const pusher = usePusher();
  const channelRef = useRef(null);
  const fetchDataRef = useRef(fetchData);

  useEffect(() => {
    fetchDataRef.current = fetchData;
  }, [fetchData]);

  const handleEvent = useCallback(async (data) => {
    try {
      await fetchDataRef.current?.(data);
    } catch (error) {
      // console.error('❌ Lỗi khi gọi fetchData:', error);
    }
  }, []);

  const cleanupChannel = () => {
    if (channelRef.current) {
      if (import.meta.env.DEV) {
        // console.log(`🧹 Cleaning up kênh ${channelRef.current.name}`);
      }

      events.forEach((event) => {
        channelRef.current.unbind(event);
      });
      channelRef.current.unbind_all();

      try {
        pusher.unsubscribe(channelRef.current.name);
      } catch (error) {
        // console.warn('⚠️ Lỗi khi unsubscribe:', error.message);
      }

      channelRef.current = null;
    }
  };

  useEffect(() => {
    if (!pusher) {
      if (import.meta.env.DEV) {
        // console.warn('⏳ Pusher chưa sẵn sàng...');
      }
      return;
    }

    cleanupChannel(); // Cleanup nếu channel cũ đang tồn tại

    const channel = pusher.subscribe(channelName);
    channelRef.current = channel;

    channel.bind('pusher:subscription_succeeded', () => {
      if (import.meta.env.DEV) {
        // console.log(`✅ Đã kết nối kênh ${channelName}`);
      }
    });

    channel.bind('pusher:subscription_error', (status) => {
      // console.error(`❌ Lỗi kết nối kênh ${channelName}:`, status);
    });

    [...new Set(events)].forEach((event) => {
      if (typeof event === 'string') {
        channel.bind(event, handleEvent);

        if (import.meta.env.DEV) {
          // console.log(`📡 Đang lắng nghe sự kiện "${event}"`);
        }
      }
    });

    return () => {
      cleanupChannel();
    };
  }, [channelName, events, pusher, handleEvent]);

  // Cleanup khi unmount
  useEffect(() => {
    return () => {
      cleanupChannel();
    };
  }, []);
};

export default usePusherListener;
