import { useEffect, useState } from 'react';
import userApi from '../../../api/userApi';
import voucherApi from '../../../api/voucherApi';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { Spin, Card, Descriptions, Table, Tabs, Image, Tag, Space, Button, Modal, Form, Select, message, Input } from 'antd';
import { UserOutlined, ShoppingOutlined, GiftOutlined } from '@ant-design/icons';
import { usePagination } from "../../../hooks/shared";
import { ImageWithFallback } from '../../../components/admin';

const DetailUser = () => {
    const { id } = useParams();
    const { t } = useTranslation('admin');
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [vouchers, setVouchers] = useState([]);
    const { pagination, setPagination } = usePagination(1, 10);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const [sending, setSending] = useState(false);

    const fetchUserData = async () => {
        try {
            setLoading(true);
            const response = await userApi.getById(id);
            if (response.success) {
                setUser(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch user:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUserOrders = async () => {
        try {
            setOrdersLoading(true);
            const response = await userApi.getUserOrders(id, {
                page: pagination.current,
                per_page: pagination.pageSize
            });
            if (response.success && response.data?.orders) {
                const transformedOrders = response.data.orders.map(order => ({
                    id: order.id,
                    created_at: order.created_at,
                    total_amount: order.final_price,
                    status_id: order.status[0]?.id || 0,
                    tracking_number: order.tracking_number
                }));
                setOrders(transformedOrders);
                setPagination(prev => ({
                    ...prev,
                    total: response.data.total,
                    current: response.data.current_page
                }));
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
        } finally {
            setOrdersLoading(false);
        }
    };

    const fetchVouchers = async () => {
        try {
            const response = await voucherApi.getAll();

            if (response.success && response.data && Array.isArray(response.data.vouchers)) {
                setVouchers(response.data.vouchers); // Lấy mảng từ response.data.vouchers
            } else {
                setVouchers([]);
                console.warn("API did not return an array for vouchers:", response.data);
            }
        } catch (error) {
            console.error('Error fetching vouchers:', error);
            setVouchers([]);
        }
    };

    useEffect(() => {
        fetchUserData();
        fetchVouchers();
    }, [id]);

    useEffect(() => {
        fetchUserOrders();
    }, [pagination.current, pagination.pageSize]);

    const statusConfig = {
        1: { name: "Chờ xác nhận", color: "orange" },
        2: { name: "Đã xác nhận", color: "blue" },
        3: { name: "Đang giao hàng", color: "purple" },
        4: { name: "Đã giao hàng", color: "green" },
        5: { name: "Hủy", color: "red" },
        6: { name: "Hoàn thành", color: "cyan" },
        7: { name: "Hoàn trả", color: "gray" },
    };

    const orderColumns = [
        {
            title: t("order.db"),
            dataIndex: 'tracking_number',
            key: 'tracking_number',
        },
        {
            title: t("order.dh"),
            dataIndex: 'created_at',
            key: 'created_at',
            render: (date) => new Date(date).toLocaleDateString(),
        },
        {
            title: t("order.tt"),
            dataIndex: 'total_amount',
            key: 'total_amount',
            render: (amount) => `${parseFloat(amount).toLocaleString()} VND`,
        },
        {
            title: t("order.th"),
            dataIndex: 'status_id',
            key: 'status',
            render: (statusId) => {
                const config = statusConfig[statusId] || { name: "Không xác định", color: "gray" };
                return <Tag color={config.color}>{config.name}</Tag>;
            },
        },
        {
            title: t("vch.action"),
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button
                        type="link"
                        onClick={() => window.open(`/admin/orders/${record.id}`, '_blank')}
                    >
                        {t("order.orderDetail")}
                    </Button>
                </Space>
            ),
        },
    ];

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleOk = async () => {
        try {
            setSending(true);
            const values = await form.validateFields();
            const response = await voucherApi.sendVoucher(id, {
                voucherId: values.voucherId,
                note: values.note || "", // Gửi note, nếu không có thì gửi chuỗi rỗng
            });
            if (response.success) {
                message.success('Voucher đã được gửi thành công!');
                setIsModalVisible(false);
                form.resetFields();
            } else {
                message.error('Gửi voucher thất bại. Vui lòng thử lại.');
            }
        } catch (error) {
            console.error('Error sending voucher:', error);
            message.error('Có lỗi xảy ra khi gửi voucher.');
        } finally {
            setSending(false);
        }
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        form.resetFields();
    };

    const items = [
        {
            key: '1',
            label: (
                <span>
                    <UserOutlined />
                    {t('us.informationAccount')}
                </span>
            ),
            children: (
                <Card>
                    <Descriptions title={t("us.informationBasic")} bordered column={1}>
                        <Descriptions.Item label={t("us.avatar")}>
                            <ImageWithFallback
                                src={user?.avatar}
                                alt="User Avatar"
                                width={50}
                                style={{ borderRadius: 8 }}
                            />
                        </Descriptions.Item>
                        <Descriptions.Item label={t("account.hoTen")}>{user?.name}</Descriptions.Item>
                        <Descriptions.Item label={t("us.email")}>{user?.email}</Descriptions.Item>
                        <Descriptions.Item label={t("us.phone")}>{user?.phone || t("account.notUpdate")}</Descriptions.Item>
                        <Descriptions.Item label={t("us.gender")}>
                            {user?.gender === 'male' ? t("us.male") : user?.gender === 'female' ? t("us.female") : t("account.notUpdate")}
                        </Descriptions.Item>
                        <Descriptions.Item label={t("us.birthday")}>
                            {user?.birthday ? new Date(user.birthday).toLocaleDateString() : t("account.notUpdate")}
                        </Descriptions.Item>
                        <Descriptions.Item label={t("us.status")}>
                            <Tag color={user?.active ? 'green' : 'red'}>
                                {user?.active ? t("us.active") : t("us.inactive")}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label={t("us.createdAt")}>
                            {new Date(user?.created_at).toLocaleString()}
                        </Descriptions.Item>
                    </Descriptions>
                    <Descriptions title={t("us.roles")} bordered column={1} style={{ marginTop: 20 }}>
                        <Descriptions.Item label={t("us.roles")}>
                            {user?.roles?.length > 0 ? (
                                <div>
                                    {user.roles.map(role => (
                                        <Tag key={role.id} color="blue">
                                            {role.display_name || role.name}
                                        </Tag>
                                    ))}
                                </div>
                            ) : t("us.noRole")}
                        </Descriptions.Item>
                    </Descriptions>
                </Card>
            ),
        },
        {
            key: '2',
            label: (
                <span>
                    <ShoppingOutlined />
                    {t('us.orderHistory')} ({pagination.total || 0})
                </span>
            ),
            children: (
                <Table
                    columns={orderColumns}
                    dataSource={orders}
                    rowKey="id"
                    loading={ordersLoading}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showSizeChanger: true,
                        pageSizeOptions: ['10', '20', '50'],
                        onChange: (page, pageSize) => {
                            setPagination(prev => ({
                                ...prev,
                                current: page,
                                pageSize: pageSize
                            }));
                        }
                    }}
                />
            )
        },
    ];

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <Spin size="large" />
            </div>
        );
    }

    if (!user) {
        return <div>{t("us.userNotFound")}</div>;
    }

    return (
        <div className="bg-white p-5 dark:bg-[#2E3248]">
            <div className="flex justify-between items-center mb-5">
                <h1 className="text-2xl font-semibold dark:text-white">
                    {t("account.accountDetail")}: {user.name}
                </h1>
                <Button type="primary" icon={<GiftOutlined />} onClick={showModal}>
                    {t("us.sendVoucher")}
                </Button>
            </div>

            <Tabs defaultActiveKey="1" items={items} />

            <Modal
                title={t("us.sendVoucherTitle")}
                open={isModalVisible}
                onOk={handleOk}
                onCancel={handleCancel}
                confirmLoading={sending}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        name="voucherId"
                        label={t("us.selectVoucher")}
                        rules={[{ required: true, message: t("us.requiredVoucher") }]}
                    >
                        <Select placeholder={t("us.selectVoucher")}>
                            {Array.isArray(vouchers) && vouchers.length > 0 ? (
                                vouchers
                                    .filter(voucher => voucher.id !== null && voucher.id !== undefined)
                                    .map(voucher => (
                                        <Select.Option key={voucher.id} value={voucher.id}>
                                            {voucher.code || "N/A"} - {t("us.discount")}: {voucher.discount_value || "0"} {voucher.discount_type === "fixed" ? "VND" : "%"}
                                        </Select.Option>
                                    ))
                            ) : (
                                <Select.Option disabled>{t("us.notFoundVoucher")}</Select.Option>
                            )}
                        </Select>
                    </Form.Item>
                    <Form.Item
                        name="note"
                        label={t("us.note")}
                        rules={[{ required: false }]} // Không bắt buộc, có thể thêm rules nếu cần
                    >
                        <Input.TextArea
                            placeholder={t("us.enterNote")}
                            rows={4}
                        />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default DetailUser;