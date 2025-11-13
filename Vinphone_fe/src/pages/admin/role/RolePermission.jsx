import { useState, useEffect } from "react";
import { Table, Checkbox, Button, message, notification, Modal, Input, Form } from "antd";
import roleApi from "../../../api/roleApi";
import permissionApi from "../../../api/permissionApi";
import { useTranslation } from "react-i18next";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { usePagination, useFetchData } from "../../../hooks/shared";

function RolePermission() {
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [rolePermissions, setRolePermissions] = useState({});
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentPermission, setCurrentPermission] = useState(null);
    const [currentRole, setCurrentRole] = useState(null);
    const [isRoleMode, setIsRoleMode] = useState(false);
    const { t } = useTranslation();
    const [form] = Form.useForm();

    useEffect(() => {
        fetchPermissions();
        fetchRoles();
    }, []);

    async function fetchPermissions() {
        try {
            const response = await permissionApi.getAll();
            if (!response.data?.permissions || !Array.isArray(response.data.permissions)) {
                throw new Error("Invalid response format");
            }
            setPermissions(response.data.permissions);
        } catch (error) {
            console.error("🚨 Lỗi khi tải permissions:", error);
            message.error("Không thể tải dữ liệu phân quyền");
        }
    }

    async function fetchRoles() {
        try {
            const rolesData = await roleApi.getAll();
            const rolesArray = Array.isArray(rolesData.data.roles) ? rolesData.data.roles : [];
            setRoles(rolesArray);
            const rolePerms = {};
            for (const role of rolesArray) {
                rolePerms[role.id] = Array.isArray(role.permissions)
                    ? role.permissions.map(p => p.id)
                    : [];
            }
            setRolePermissions(rolePerms);
        } catch (error) {
            console.error("🚨 Lỗi khi tải roles!", error);
            message.error("Lỗi khi tải roles!");
        }
    }

    function handlePermissionChange(roleId, permissionId) {
        setRolePermissions(prevState => {
            const updatedPermissions = prevState[roleId]?.includes(permissionId)
                ? prevState[roleId].filter(id => id !== permissionId)
                : [...(prevState[roleId] || []), permissionId];
            return { ...prevState, [roleId]: updatedPermissions };
        });
    }

    async function handleSave() {
        setLoading(true);
        try {
            await Promise.all(
                roles.map(role => roleApi.updatePermissions(role.id, rolePermissions[role.id] || []))
            );
            notification.success({
                message: "Cập nhật quyền cho vai trò thành công!",
                placement: "top",
                duration: 1.5,
            });
        } catch (error) {
            notification.error({
                message: "Cập nhật quyền cho vai trò thất bại!",
                placement: "top",
                duration: 1.5,
            });
        }
        setLoading(false);
    }

    const isAdminRole = (role) => {
        return role?.name?.toLowerCase() === 'admin' || role?.id === 1;
    };

    function showModal(data = null) {
        if (data && isAdminRole(data)) {
            message.warning('Không thể chỉnh sửa vai trò Admin!');
            return;
        }
        setIsEditMode(!!data);
        setIsRoleMode(true);
        setCurrentRole(data);
        form.setFieldsValue(data || { name: "", display_name: "" });
        setIsModalOpen(true);
    }

    function handleCancel() {
        setIsModalOpen(false);
        setCurrentPermission(null);
        setCurrentRole(null);
        setIsRoleMode(false);
        form.resetFields();
    }

    async function handleDelete(id, isRole = true) {
        const role = roles.find(r => r.id === id);
        if (isRole && isAdminRole(role)) {
            message.warning('Không thể xóa vai trò Admin!');
            return;
        }
        try {
            if (isRole) {
                await roleApi.delete(id);
                message.success('Xóa vai trò thành công!');
                fetchRoles();
            }
        } catch (error) {
            message.error('Xóa vai trò thất bại: ' + error.message);
        }
    }

    async function handleSubmit(values) {
        try {
            if (isEditMode) {
                // Trong chế độ chỉnh sửa, giữ nguyên giá trị name hiện tại
                await roleApi.update(currentRole.id, {
                    ...values,
                    name: currentRole.name, // Gửi lại name gốc để không thay đổi
                });
            } else {
                await roleApi.create(values);
            }
            message.success(isEditMode ? 'Cập nhật vai trò thành công!' : 'Thêm mới vai trò thành công!');
            fetchRoles();
            handleCancel();
        } catch (error) {
            console.error("Error:", error);
            message.error('Có lỗi xảy ra: ' + error.message);
        }
    }

    const disabledPermissionNames = ['manage-users'];
    const hiddenRoleNames = ['user'];

    const columns = [
        {
            title: "STT",
            dataIndex: "key",
            key: "key",
            render: (text, record, index) => index + 1,
        },
        {
            title: <div style={{ width: "100%" }}>Quyền hạn / Vai trò</div>,
            dataIndex: "display_name",
            key: "display_name",
            render: (text, record) => (
                <div className="permission-row">
                    <span className="permission-name font-medium">{text}</span>
                </div>
            )
        },
        ...roles
            .filter(role => !hiddenRoleNames.includes(role.name.toLowerCase()))
            .map(role => ({
                title: (
                    <div className="role-header">
                        <span className="role-name">{role.display_name}</span>
                        {!isAdminRole(role) && (
                            <div className="vertical-action-icons">
                                <EditOutlined
                                    onClick={() => showModal(role)}
                                    className="action-icon"
                                />
                                <DeleteOutlined
                                    onClick={() => handleDelete(role.id, true)}
                                    className="action-icon delete-icon"
                                />
                            </div>
                        )}
                    </div>
                ),
                key: role.id,
                align: "center",
                render: (_, record) => record.type === 'permission' && (
                    <Checkbox
                        checked={rolePermissions[role.id]?.includes(record.id)}
                        onChange={() => !isAdminRole(role) && handlePermissionChange(role.id, record.id)}
                        disabled={isAdminRole(role)}
                        title={disabledPermissionNames.includes(record.name) ? "Quyền này không thể chỉnh sửa" : ""}
                    />
                )
            }))
    ];

    const dataSource = [
        ...permissions.map(p => ({
            key: `perm-${p.id}`,
            id: p.id,
            display_name: p.display_name,
            name: p.name,
            type: 'permission',
        })),
    ];

    return (
        <div className='bg-white dark:bg-[#2E3248] p-5'>
            <h1 className='text-2xl font-semibold mb-5 dark:text-white'>{t('Quản lý phân quyền')}</h1>

            <div className="action-buttons" style={{ marginBottom: 11 }}>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => showModal(null, true)}
                >
                    Thêm Vai trò
                </Button>
            </div>

            <Table
                columns={columns}
                dataSource={dataSource}
                loading={loading}
                rowKey="key"
                pagination={false}
            />
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
                <Button type="primary" onClick={handleSave} loading={loading}>Lưu thay đổi</Button>
            </div>

            <Modal
                title={isEditMode ? 'Cập nhật Vai trò' : 'Thêm Vai trò'}
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
            >
                <Form form={form} onFinish={handleSubmit} layout="vertical">
                    <Form.Item
                        name="name"
                        label="Tên vai trò"
                        rules={isEditMode ? [] : [{ required: true, message: 'Vui lòng nhập tên vai trò!' }]}
                    >
                        <Input disabled={isEditMode} />
                    </Form.Item>

                    <Form.Item
                        name="display_name"
                        label="Tên hiển thị"
                        rules={[{ required: true, message: 'Vui lòng nhập tên hiển thị!' }]}
                    >
                        <Input />
                    </Form.Item>

                    <Button type="primary" htmlType="submit">
                        {isEditMode ? "Cập nhật" : "Thêm mới"}
                    </Button>
                </Form>
            </Modal>
        </div>
    );
}

export default RolePermission;