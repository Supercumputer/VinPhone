import React, { useEffect, useState } from 'react';
import { Button, Modal, message, Table, Tag, Space } from 'antd';
import { EditOutlined, DeleteOutlined, StarFilled } from '@ant-design/icons';
import addressApi from '../../../api/addressApi';
import AddressForm from './AddressForm';

const AddressList = ({isCheckoutMode = false, onSelectAddress = () => { }, onFormSubmitStart = () => { }, onFormSubmitEnd = () => { }, }) => {
    const [addresses, setAddresses] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 5,
    });

    // Fetch danh sách địa chỉ
    const fetchAddresses = async () => {
        try {
            const response = await addressApi.getAll();
            setAddresses(response.data || []);
        } catch (error) {
            message.error('Lỗi khi tải danh sách địa chỉ');
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, []);

    // Xử lý xóa địa chỉ
    const handleDelete = async (addressId) => {
        try {
            await addressApi.delete(addressId);
            message.success('Xóa địa chỉ thành công');
            fetchAddresses();
        } catch (error) {
            message.error('Xóa địa chỉ thất bại');
        }
    };

    // Đặt địa chỉ mặc định
    const setDefaultAddress = async (addressId) => {
        try {
            await addressApi.setDefault(addressId);
            message.success('Đặt địa chỉ mặc định thành công');
            fetchAddresses();
        } catch (error) {
            message.error('Thao tác thất bại');
            console.log(error);
        }
    };

    // Mở modal thêm/chỉnh sửa
    const showModal = (address = null) => {
        if (address) {
            const safeAddress = {
                ...address,
                province_id: address.province_id?.toString() || "",
                district_id: address.district_id?.toString() || "",
                ward_id: address.ward_id?.toString() || "",
            };
            setEditingAddress(safeAddress);
        } else {
            setEditingAddress(null);
        }
        setIsModalVisible(true);
    };

    // Đóng modal
    const handleCancel = () => {
        setIsModalVisible(false);
        setEditingAddress(null);
    };

    // Xử lý sau khi submit form
    const handleFormSubmit = async (newAddress) => {
        await fetchAddresses();
        if (isCheckoutMode && newAddress) {
            onSelectAddress(newAddress);
        }
        handleCancel();
        onFormSubmitEnd(); // Gọi khi hoàn tất submit
    };

    // Cấu hình cột cho bảng
    const columns = [
        {
            title: 'Người nhận',
            dataIndex: 'receiver_name',
            key: 'receiver_name',
            render: (text, record) => (
                <div>
                    <div className="font-medium">{text || "N/A"}</div>
                    <div className="text-gray-500">{record.receiver_phone || "N/A"}</div>
                </div>
            ),
        },
        {
            title: 'Địa chỉ',
            dataIndex: 'full_address',
            key: 'full_address',
            render: (text) => <span>{text || "N/A"}</span>,
        },
        {
            title: 'Trạng thái',
            key: 'is_default',
            dataIndex: 'is_default',
            render: (_, record) => (
                record.is_default ? (
                    <Tag icon={<StarFilled />} color="gold">
                        Mặc định
                    </Tag>
                ) : null
            ),
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => showModal(record)}
                        className="text-blue-500 hover:text-blue-700"
                    />

                    {!record.is_default && (
                        <>
                            <Button
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => handleDelete(record.id)}
                                className="hover:text-red-700"
                            />
                            <Button
                                type="link"
                                onClick={() => setDefaultAddress(record.id)}
                                className="text-green-600 hover:text-green-800"
                            >
                                Đặt mặc định
                            </Button>
                        </>
                    )}

                    {isCheckoutMode && (
                        <Button
                            type="primary"
                            size="small"
                            onClick={() => onSelectAddress(record)}
                        >
                            Chọn
                        </Button>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-base font-semibold">Địa chỉ của tôi</h2>
                <Button type="primary" onClick={() => showModal()}>
                    Thêm địa chỉ mới
                </Button>
            </div>

            {addresses.length === 0 ? (
                <div className="empty-address text-center py-8">
                    <p className="text-gray-500">Không có địa chỉ nào</p>
                </div>
            ) : (
                <Table
                    columns={columns}
                    dataSource={addresses}
                    rowKey="id"
                    pagination={{
                        ...pagination,
                        showSizeChanger: true,
                        pageSizeOptions: ['5', '10', '20'],
                        showTotal: (total) => `Tổng ${total} địa chỉ`,
                    }}
                    onChange={(pagination) => setPagination(pagination)}
                    className="shadow-sm"
                />
            )}

            <Modal
                title={editingAddress ? 'Chỉnh sửa địa chỉ' : 'Thêm địa chỉ mới'}
                open={isModalVisible}
                onCancel={handleCancel}
                footer={null}
                destroyOnClose
            // width={800}
            >
                <AddressForm
                    initialValues={editingAddress}
                    onSuccess={handleFormSubmit}
                    onCancel={handleCancel}
                    onSubmitStart={onFormSubmitStart} // Truyền callback
                    onSubmitEnd={onFormSubmitEnd} // Truyền callback
                />
            </Modal>
        </div>
    );
};

export default AddressList;