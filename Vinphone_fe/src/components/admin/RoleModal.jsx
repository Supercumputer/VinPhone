import { useEffect, useState } from "react";
import { Modal, message, Radio } from "antd";
import userApi from "../../api/userApi";
import roleApi from "../../api/roleApi";

function RoleModal({ open, onClose, user, updateUserRoles, adminCount }) {
    const [roles, setRoles] = useState([]);
    const [selectedRoles, setSelectedRoles] = useState(null); // Single value, not array
    const [loading, setLoading] = useState(false);
    const [isCurrentUserAdmin, setIsCurrentUserAdmin] = useState(false);
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);

    const getAllRoles = async () => {
        try {
            const response = await roleApi.getAll();
            if (response.data?.roles) {
                setRoles(response.data?.roles);
            } else {
                message.error("Failed to load roles!");
            }
        } catch (error) {
            console.error("Error fetching roles:", error);
            message.error("Failed to load roles!");
        }
    };

    useEffect(() => {
        getAllRoles();
    }, []);

    useEffect(() => {
        if (user && user.id) {
            userApi.getRoles(user.id)
                .then((res) => {
                    if (res && Array.isArray(res.roles) && res.roles.length > 0) {
                        const userRole = res.roles[0]?.id; // Take the first role
                        setSelectedRoles(userRole || null);
                        setIsCurrentUserAdmin(
                            roles.find(r => r.id === userRole)?.name === 'admin'
                        );
                        setIsSuperAdmin(user.id === 1);
                    }
                })
                .catch((err) => {
                    console.error("Error fetching user roles:", err);
                    message.error("Failed to load user roles!");
                });
        }
    }, [user, roles]);

    const handleSave = async () => {
        setLoading(true);

        try {
            const rolesToUpdate = selectedRoles ? [selectedRoles] : [];
            const res = await userApi.updateRoles(user.id, rolesToUpdate);
            if (res && res.success) {
                message.success(res.message || "Roles updated successfully!");
                const updatedUserRoles = await userApi.getRoles(user.id);
                if (updatedUserRoles && Array.isArray(updatedUserRoles.roles)) {
                    updateUserRoles(user.id, updatedUserRoles.roles);
                }
                onClose();
            } else {
                message.error(res?.message || "Failed to update roles!");
            }
        } catch (error) {
            console.error("Error updating roles:", error);
            message.error("Failed to update roles!");
        } finally {
            setLoading(false);
        }
    };

    const adminRole = roles.find(role => role.name === 'admin');
    const isAdminSelected = selectedRoles === adminRole?.id;
    const minAdminRequired = adminCount <= 1 && isCurrentUserAdmin;
    const maxAdminReached = adminCount >= 2 && !isCurrentUserAdmin;

    return (
        <Modal
            title={`Phân vai trò cho ${user?.name}`}
            open={open}
            onOk={handleSave}
            onCancel={onClose}
            okText="Lưu"
            cancelText="Hủy"
            confirmLoading={loading}
        >
            <Radio.Group
                options={roles
                    .filter(role => role.name !== 'admin') // Loại bỏ vai trò admin
                    .map((role) => {
                        const isAdminRole = role.name === 'admin';
                        let disabled = false;
                        let extraText = '';

                        if (isAdminRole) {
                            if (isSuperAdmin) {
                                disabled = true;
                                extraText = '';
                            } else if (isCurrentUserAdmin) {
                                disabled = adminCount <= 1 && isAdminSelected;
                                extraText = disabled ? ' (Tối thiểu 1 tài khoản Quản trị viên)' : '';
                            } else {
                                disabled = adminCount >= 2;
                                extraText = disabled ? ' (Tối đa 2 tài khoản Quản trị viên)' : '';
                            }
                        }

                        return {
                            label: (
                                <span style={{ fontSize: "16px" }}>
                                    {role.display_name}
                                    {extraText && (
                                        <span style={{ color: 'red', marginLeft: '4px' }}>
                                            {extraText}
                                        </span>
                                    )}
                                </span>
                            ),
                            value: role.id,
                            disabled: disabled && isAdminRole
                        };
                    })}
                value={selectedRoles}
                onChange={(e) => {
                    const newValue = e.target.value;
                    if (adminRole && !isSuperAdmin && isCurrentUserAdmin && adminCount <= 1 && newValue !== adminRole.id) {
                        message.warning('Cần tối thiểu 1 tài khoản admin');
                        return;
                    }
                    setSelectedRoles(newValue);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            />
        </Modal>
    );
}

export default RoleModal;