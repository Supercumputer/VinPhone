import React from 'react';
import { Modal } from 'antd';

const Popup = ({ isOpen, title, content, isShowFooter = true, onOk, onCancel }) => {
    return (
        <Modal
            title={title}
            open={isOpen}
            onOk={onOk}
            onCancel={onCancel}
            footer={isShowFooter ? undefined : null} // Ẩn footer nếu cần
        >
            {content}
        </Modal>
    );
};

export default Popup;
