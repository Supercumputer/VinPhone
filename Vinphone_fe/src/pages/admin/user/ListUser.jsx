import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Image, Col, Switch, Drawer, Form, Row, Upload, Tooltip, ConfigProvider } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { UploadOutlined, DownOutlined, SettingOutlined, FormOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { duplicateOutline } from 'ionicons/icons';
import { IonIcon } from '@ionic/react';
import userApi from '../../../api/userApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import RoleModal from "../../../components/admin/RoleModal";
import { useNavigate } from "react-router-dom";
import confirmAction from '../../../utils/showAlert';
import { ImageWithFallback } from '../../../components/admin';
import OTPInput from "../../../components/client/OPTInput";

const { Search } = Input;

function ListUser() {
    const [selectedUser, setSelectedUser] = useState(null);
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const navigate = useNavigate();
    const currentUser = JSON.parse(localStorage.getItem('user'));
    const isAdmin = currentUser?.roles?.some(role => role.name === 'admin');

    const showRoleModal = (user) => {
        setSelectedUser(user);
        setIsRoleModalOpen(true);
    };

    const closeRoleModal = () => {
        setIsRoleModalOpen(false);
        setSelectedUser(null);
    };

    const { t } = useTranslation("admin");

    const items = [
        {
            label: t("vch.deleteItem"),
            key: '1',
            icon: <DeleteOutlined />,
        }
    ];

    const columns = [
        {
            title: 'STT',
            dataIndex: 'stt',
            key: 'stt',
            render: (text, record, index) => index + 1,
        },
        {
            title: t("us.name"),
            dataIndex: 'name',
            key: 'name',
            render: (text) => <a>{text}</a>,
            sorter: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase())
        },
        {
            title: t("us.avatar"),
            dataIndex: 'avatar',
            key: 'avatar',
            render: (avatar) => (
                <ImageWithFallback src={avatar} alt="Image" width={50} style={{ borderRadius: 8 }} />
            ),
        },
        {
            title: t("us.email"),
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: t("us.phone"),
            dataIndex: 'phone',
            key: 'phone',
        },
        {
            title: t("vch.active"),
            dataIndex: 'active',
            key: 'active',
            render: (active, record) => {
                const isCurrentUser = currentUser?.id === record.id;
                const isAdminUser = record.roles?.some(role => role.name === 'admin');

                return (
                    <Tooltip
                        title={
                            !active
                                ? t("us.updateActive")
                                : isCurrentUser
                                    ? t("us.cannotDeactivateSelf")
                                    : isAdminUser
                                        ? t("us.cannotDeactivateAdmin")
                                        : t("us.updateActive")
                        }
                        placement="top"
                    >
                        <Switch
                            checked={active}
                            onChange={(checked) => handlerToggleActive(record, checked)}
                            disabled={isCurrentUser || isAdminUser}
                        />
                    </Tooltip>
                );
            }
        },
        {
            title: t("us.roles"),
            dataIndex: 'roles',
            key: 'roles',
            render: (roles) => {
                if (!roles || !Array.isArray(roles)) return "Không có vai trò";
                return roles
                    .map(role => role.display_name || role.name || "Vai trò không xác định")
                    .join(", ");
            },
        },
        {
            title: t("us.createdAt"),
            dataIndex: 'created_at',
            key: 'created_at',
            render: (text) => new Date(text).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
            sorter: true,
            hidden: true,
        },
        {
            title: t("vch.actions"),
            key: 'action',
            render: (_, record) => {
                const isTargetAccount = record.id === 1;
                const isAuthorized = currentUser.id === 1;
                const isRoleButtonDisabled = isTargetAccount;
                const isUpdateButtonDisabled = isTargetAccount && !isAuthorized;

                return (
                    <Space size="middle">
                        <Button
                            onClick={() => showRoleModal(record)}
                            disabled={isRoleButtonDisabled}
                        >
                            {t("vch.actionRoles")}
                        </Button>
                        <Button
                            color="cyan"
                            variant="solid"
                            icon={<EyeOutlined />}
                            onClick={() => navigate(`/admin/users/user-detail/${record.id}`)}
                        />
                        <Button
                            color="warning"
                            variant="solid"
                            icon={<FormOutlined />}
                            disabled={isUpdateButtonDisabled}
                            onClick={() => {
                                setEditData(record);
                                showDrawer();
                                form.setFieldsValue(record);
                                setImage(record.avatar);
                            }}
                        />
                    </Space>
                );
            },
        }
    ];

    const { pagination, setPagination } = usePagination(0, 10);
    const { data, loading: userLoading, error, fetchData } = useFetchData(userApi.getAll, [], setPagination);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: null });

    const handleTableChange = (pagination, filters, sorter) => {
        const newSortConfig = {
            key: sorter.field || null,
            direction: sorter.order === 'ascend' ? 'asc' : sorter.order === 'descend' ? 'desc' : null,
        };
        setSortConfig(newSortConfig);
        setPagination({ current: pagination.current, pageSize: pagination.pageSize });
    };

    const handlerDeleteMultiple = async (ids) => {
        try {
            if (ids.length === 0) {
                message.error('Vui lòng chọn ít nhất một mục để xóa!');
                return;
            }

            let res = await userApi.deleteMulti(ids.join(','));

            if (res && res.success) {
                message.success('Xóa thành công!');
            } else {
                message.error('Xóa thất bại!');
            }

            fetchData(pagination.current, pagination.pageSize);
        } catch (error) {
            message.error('Xóa thất bại!');
        }
    }

    const handleMenuClick = async (e) => {
        switch (e.key) {
            case '1':
                await handlerDeleteMultiple(selectedRowKeys);
                break;
            case '2':
                break;
            case '3':
                break;
        }
    };

    const menuProps = {
        items,
        onClick: handleMenuClick,
    };

    const [deactivateReason, setDeactivateReason] = useState('');
    const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
    const [currentRecord, setCurrentRecord] = useState(null);
    const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);
    const [deactivateError, setDeactivateError] = useState(false);
    const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
    const [otp, setOtp] = useState('');
    const [otpLoading, setOtpLoading] = useState(false);
    const [editData, setEditData] = useState(null);
    const [pendingUpdateData, setPendingUpdateData] = useState(null);

    const handlerToggleActive = async (record, active) => {
        const isCurrentUser = currentUser?.id === record.id;
        const isAdminUser = record.roles?.some(role => role.name === 'admin');

        if (!active) {
            if (isCurrentUser) {
                message.error("Bạn không thể tự khóa tài khoản của mình!");
                return;
            }
            if (isAdminUser) {
                message.error("Không thể khóa tài khoản Quản trị viên!");
                return;
            }
        }

        setCurrentRecord(record);
        if (!active) {
            setIsDeactivateModalOpen(true);
        } else {
            setIsUnlockModalOpen(true);
        }
    };

    const handleDeactivate = async () => {
        try {
            if (!deactivateReason) {
                setDeactivateError(true);
                return;
            }

            const res = await userApi.update(currentRecord.id, {
                active: false,
                deactivation_reason: deactivateReason
            });

            if (res?.success) {
                message.success('Khóa tài khoản thành công');
                fetchData(pagination.current, pagination.pageSize);
                setIsDeactivateModalOpen(false);
                setDeactivateReason('');
                setDeactivateError(false);
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Khóa thất bại do lỗi kết nối');
        }
    };

    const defaultCheckedList = columns
        .filter((item) => !item.hidden)
        .map((item) => item.key);

    const [open, setOpen] = useState(false);
    const [checkedList, setCheckedList] = useState(defaultCheckedList);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterName, setFilterName] = useState('name');
    const [form] = Form.useForm();
    const [avatarFile, setImageFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [avatar, setImage] = useState(null);
    const [fileList, setFileList] = useState([]);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [adminCount, setAdminCount] = useState(0);

    const phoneRegex = /^\+?[0-9\s-]{0,22}$/;

    const handleUploadChange = ({ fileList }) => {
        setFileList(fileList);

        if (fileList.length > 0 && fileList[0].originFileObj) {
            const file = fileList[0].originFileObj;
            setImageFile(file);

            const reader = new FileReader();
            reader.onload = (e) => {
                setImage(e.target.result);
            };
            reader.readAsDataURL(file);
        } else {
            setImage(null);
            setImageFile(null);
        }
    };

    const firstRender = useRef(true);

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

    const showDrawer = () => {
        setOpen(true);
    };

    const onClose = () => {
        setOpen(false);
        setEditData(null);
        form.resetFields();
        setImage(null);
        setImageFile(null);
        setFileList([]);
        setIsOtpModalOpen(false);
        setOtp('');
        setPendingUpdateData(null);
    };

    const options = columns.map(({ key, title }) => ({
        label: title,
        value: key,
    }));

    const newColumns = columns.map((item) => ({
        ...item,
        hidden: !checkedList.includes(item.key),
    }));

    useEffect(() => {
        fetchData(pagination.current, pagination.pageSize);
    }, []);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        let query = '';
        if (sortConfig.key) {
            query += `&sort_by=${sortConfig.key}&sort_direction=${sortConfig.direction}`;
        }
        fetchData(pagination.current, pagination.pageSize, query);
    }, [pagination.current, pagination.pageSize, sortConfig]);

    const handlerSearch = (value) => {
        let query = `&${filterName}=${value}`;
        if (sortConfig.key) {
            query += `&sort_by=${sortConfig.key}&sort_direction=${sortConfig.direction}`;
        }
        fetchData(pagination.current, pagination.pageSize, query);
    };

    const handleFinishFailed = (errorInfo) => {
        console.log("Validation Failed:", errorInfo);
    };

    const sendUpdateRequest = async (values) => {
        const formData = new FormData();
        formData.append("name", values.name);
        formData.append("email", values.email);
        formData.append("phone", values.phone);
        formData.append("gender", values.gender || "");
        formData.append("birthday", values.birthday || "");
        formData.append("active", values.active ? 1 : 0);

        if (values.password && (!editData || (editData && values.password !== ""))) {
            formData.append("password", values.password);
        }

        if (avatarFile instanceof File) {
            formData.append("avatar", avatarFile);
        }

        formData.append("_method", "PUT");
        const res = await userApi.updateFull(editData.id, formData);

        if (res && res.success) {
            message.success(res.message || 'Cập nhật thành công');
            form.resetFields();
            setImageFile(null);
            setFileList([]);
            fetchData(pagination.current, pagination.pageSize);
            onClose();
        } else {
            message.error(res.message || 'Cập nhật thất bại');
        }
    };

    const handleSubmit = async (values) => {
        setLoading(true);
        try {
            if (!editData) {
                // Tạo mới user
                const formData = new FormData();
                formData.append("name", values.name);
                formData.append("email", values.email);
                formData.append("phone", values.phone);
                formData.append("gender", values.gender || "");
                formData.append("birthday", values.birthday || "");
                formData.append("active", values.active ? 1 : 0);

                if (values.password) {
                    formData.append("password", values.password);
                }

                if (avatarFile instanceof File) {
                    formData.append("avatar", avatarFile);
                }

                const res = await userApi.create(formData);
                if (res && res.success) {
                    message.success(res.message || 'Tạo mới thành công');
                    form.resetFields();
                    setImageFile(null);
                    setFileList([]);
                    fetchData(pagination.current, pagination.pageSize);
                    onClose();
                } else {
                    message.error(res.message || 'Tạo mới thất bại');
                }
            } else {
                // Cập nhật user
                const isTargetAccount = editData.id === 1;
                const isAuthorized = currentUser.id === 1;

                if (isTargetAccount && !isAuthorized) {
                    message.error('Bạn không có quyền cập nhật tài khoản này!');
                    setLoading(false);
                    return;
                }

                await sendUpdateRequest(values);
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Thao tác thất bại');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
            message.error('Mã OTP phải là 6 chữ số');
            return;
        }

        setOtpLoading(true);
        try {
            const res = await userApi.verifyEmailChangeOtp(editData.id, { code: otp });
            if (res.success) {
                message.success(res.message || 'Xác thực OTP thành công');
                if (pendingUpdateData) {
                    await sendUpdateRequest(pendingUpdateData);
                }
            } else {
                message.error(res.message || 'Xác thực OTP thất bại');
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Xác thực OTP thất bại');
        } finally {
            setOtpLoading(false);
        }
    };

    const beforeUpload = (file) => {
        const isImage = file.type.startsWith("image/");
        if (!isImage) {
            message.error("Chỉ chấp nhận file ảnh!");
            return Upload.LIST_IGNORE;
        }
        return false;
    };

    const updateAdminCount = (users) => {
        const count = users?.filter(user =>
            user.roles?.some(role => role.name === 'admin')
        ).length || 0;
        setAdminCount(count);
    };

    useEffect(() => {
        if (data?.users) {
            updateAdminCount(data.users);
        }
    }, [data]);

    const updateUserRoles = async (userId, newRoles) => {
        await fetchData(pagination.current, pagination.pageSize);
        if (selectedUser && selectedUser.id === userId) {
            setSelectedUser({
                ...selectedUser,
                roles: newRoles
            });
        }
    };

    return (
        <ConfigProvider>
            <div className='bg-white p-5 dark:bg-[#2E3248]'>
                <h1 className='text-2xl font-semibold mb-5 dark:text-white'>{t('users.title')}</h1>
                <div className='flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white'>
                    <div className='flex gap-2'>
                        <Select
                            defaultValue={t("vch.filter")}
                            options={options.filter((item) => ['name', 'email', 'phone', 'active', 'roles'].includes(item.value))}
                            onChange={setFilterName}
                            className='w-[150px]'
                        />
                        <Search
                            placeholder={t("vch.filter")}
                            onSearch={(value) => handlerSearch(value)}
                            style={{ width: 200 }}
                        />
                    </div>
                    <div className='flex gap-2'>
                        <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
                        <Button type="primary"
                            onClick={() => {
                                setEditData(null);
                                form.resetFields();
                                showDrawer();
                            }}
                        >
                            <IonIcon icon={duplicateOutline} className="text-lg" />
                            {t("vch.create")}
                        </Button>
                    </div>
                </div>

                <Modal title={t("vch.viewColumns")} open={isModalOpen} onCancel={handleCancel} footer={null}>
                    <Checkbox.Group
                        value={checkedList}
                        options={options}
                        onChange={(value) => {
                            setCheckedList(value);
                        }}
                        className='flex flex-col gap-5'
                    />
                </Modal>

                <Modal
                    title="Xác nhận khóa tài khoản"
                    open={isDeactivateModalOpen}
                    onOk={handleDeactivate}
                    onCancel={() => setIsDeactivateModalOpen(false)}
                    okText="Khóa"
                    cancelText="Hủy"
                    destroyOnClose
                >
                    <div>
                        <p>{t("us.activeAccount")}</p>
                        <Select
                            style={{ width: '100%', marginTop: '10px' }}
                            onChange={(value) => {
                                setDeactivateReason(value);
                                setDeactivateError(false);
                            }}
                            value={deactivateReason}
                            allowClear
                            status={deactivateError ? "error" : ""}
                        >
                            <Select.Option value="spam">{t("us.spamContent")}</Select.Option>
                            <Select.Option value="inappropriate_language">{t("us.inappropriateLanguage")}</Select.Option>
                            <Select.Option value="policy_violation">{t("us.policyViolation")}</Select.Option>
                            <Select.Option value="other">{t("us.other")}</Select.Option>
                        </Select>
                        {deactivateError && (
                            <div style={{ color: '#ff4d4f', fontSize: 13, marginTop: 4 }}>
                                {t("us.suspensionActive")}
                            </div>
                        )}
                    </div>
                </Modal>

                <Modal
                    title={t("us.accountUnlock")}
                    open={isUnlockModalOpen}
                    onOk={async () => {
                        try {
                            await userApi.update(currentRecord.id, {
                                active: true,
                                deactivation_reason: null
                            });
                            message.success('Mở khóa thành công');
                            fetchData(pagination.current, pagination.pageSize);
                        } catch (error) {
                            message.error('Mở khóa thất bại: ' + (error.response?.data?.message || 'Lỗi hệ thống'));
                        }
                        setIsUnlockModalOpen(false);
                    }}
                    onCancel={() => setIsUnlockModalOpen(false)}
                    styles={{ body: { padding: '16px' } }}
                >
                    <p>{t("us.confirmUnlock")}</p>
                </Modal>

                <Modal
                    title="Xác thực OTP"
                    open={isOtpModalOpen}
                    onOk={handleVerifyOtp}
                    onCancel={() => {
                        setIsOtpModalOpen(false);
                        setOtp('');
                    }}
                    okText="Xác thực"
                    cancelText="Hủy"
                    destroyOnClose
                    confirmLoading={otpLoading}
                >
                    <div>
                        <p>Vui lòng nhập mã OTP 6 chữ số đã gửi đến email cũ của người dùng</p>
                        <OTPInput value={otp} onChange={setOtp} length={6} style={{ marginTop: 10 }} />
                    </div>
                </Modal>

                <Table
                    loading={userLoading}
                    rowSelection={{
                        type: 'checkbox',
                        onChange: (selectedRowKeys, selectedRows) => {
                            setSelectedRowKeys(selectedRowKeys);
                        }
                    }}
                    columns={newColumns}
                    dataSource={data.users?.map((user) => ({
                        ...user,
                        key: user.id,
                    }))}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showSizeChanger: true,
                        pageSizeOptions: ['5', '10', '20', '50'],
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
                        showQuickJumper: true,
                        onChange: (page, pageSize) => {
                            setPagination({ current: page, pageSize });
                        },
                    }}
                    onChange={handleTableChange}
                />

                <RoleModal
                    open={isRoleModalOpen}
                    onClose={closeRoleModal}
                    user={selectedUser}
                    updateUserRoles={updateUserRoles}
                    adminCount={adminCount}
                />

                <Drawer
                    title={`${editData ? t("us.update") : t("us.create")} ${t("us.account")}`}
                    width={600}
                    onClose={onClose}
                    open={open}
                    styles={{ body: { paddingBottom: 80 } }}
                >
                    <Form
                        layout="vertical"
                        form={form}
                        onFinish={handleSubmit}
                        onFinishFailed={handleFinishFailed}
                    >
                        <Row gutter={16}>
                            <Col span={24}>
                                <Form.Item
                                    name="name"
                                    label={t("us.yourName")}
                                    rules={[{ required: true, message: t("us.requiredYourName") }]}
                                >
                                    <Input placeholder={t("us.inputYourName")} />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                            <Col span={24}>
                                <Form.Item
                                    name="email"
                                    label={t("us.yourEmail")}
                                    rules={[{ required: true, message: t("us.requiredYourEmail") }]}
                                >
                                    <Input
                                        placeholder={t("us.inputYourEmail")}
                                    />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                            <Col span={24}>
                                <Form.Item
                                    name="phone"
                                    label={t("us.yourPhone")}
                                    rules={[
                                        { required: true, message: t("us.requiredPhone") },
                                        {
                                            pattern: phoneRegex,
                                            message: t("us.invalidPhoneFormat", {
                                                defaultValue: "Số điện thoại chỉ được chứa số, dấu +, khoảng trắng hoặc dấu -"
                                            }),
                                        },
                                        {
                                            max: 22,
                                            message: t("us.phoneMaxLength", {
                                                defaultValue: "Số điện thoại không được vượt quá 22 ký tự"
                                            }),
                                        }
                                    ]}
                                >
                                    <Input placeholder={t("us.inputPhone")} />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                            <Col span={24}>
                                <Form.Item
                                    name="password"
                                    label={t("us.password")}
                                    rules={[
                                        {
                                            required: !editData,
                                            message: t("us.requiredPassword")
                                        }
                                    ]}
                                >
                                    <Input.Password
                                        placeholder={editData ? t("us.resetPassword") : t("us.inputPassword")}
                                    />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                            <Col span={24}>
                                <Form.Item
                                    name="gender"
                                    label={t("us.gender")}
                                    initialValue={editData?.gender || ""}
                                >
                                    <Select
                                        placeholder="Chọn giới tính"
                                        allowClear
                                    >
                                        <Select.Option value="male">{t("us.male")}</Select.Option>
                                        <Select.Option value="female">{t("us.female")}</Select.Option>
                                        <Select.Option value="other">{t("us.other")}</Select.Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                            <Col span={24}>
                                <Form.Item
                                    name="birthday"
                                    label={t("us.birthday")}
                                >
                                    <Input type="date" placeholder="Ngày sinh" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item
                                    name="avatar"
                                    label={t("us.avatar")}
                                >
                                    <Upload
                                        listType="picture"
                                        beforeUpload={beforeUpload}
                                        maxCount={1}
                                        fileList={fileList}
                                        onChange={handleUploadChange}
                                    >
                                        <Button icon={<UploadOutlined />}>{t("sp.chonanh")}</Button>
                                    </Upload>
                                </Form.Item>
                                {(avatar && avatarFile === null) && <Image src={avatar} alt="Ảnh đại diện" width={150} className='mb-5' />}
                            </Col>
                            <Col span={12}>
                                <Form.Item
                                    name="active"
                                    label={t("us.active")}
                                    valuePropName="checked"
                                    initialValue={editData?.active || false}
                                >
                                    <Switch
                                        disabled={editData?.id === 1}
                                    />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            {t("vch.submit")}
                        </Button>
                    </Form>
                </Drawer>
            </div>
        </ConfigProvider>
    );
}

export default ListUser;