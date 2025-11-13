import { useEffect, useState } from "react";
import { Modal, Checkbox, message } from "antd";
import roleApi from "../../api/roleApi";
// import roleApi from "../../api/roleApi";
import permissionApi from "../../api/permissionApi";

function PermissionModal({ visible, onClose, role, updateRolePermissions }) {

    const [permissions, setPermissions] = useState([]); // Danh sách permission từ hệ thống
    const [selectedPermissions, setSelectedPermissions] = useState([]); // Vai trò đã chọn của role

    useEffect(() => {
        if (role) {
            // Lấy danh sách tất cả các permission
            permissionApi.getAll().then(res => {
                setPermissions(res.data.permissions);
            });
            // Lấy danh sách permission mà role đang có
            roleApi.getPermissions(role.id)
                .then(res => {

                    if (Array.isArray(res?.data?.permissions)) {
                        console.log("Valid Permissions Array:", res.data.permissions);
                        setSelectedPermissions(res.data.permissions.map(permission => permission.id));
                    } else {
                        console.warn("Permissions is undefined or not an array, setting empty array.");
                        setSelectedPermissions([]);
                    }
                })
                .catch(err => {
                    console.error("Error fetching role permissions:", err);
                });

        }
    }, [role]);



    const handleSave = () => {
        roleApi.updatePermissions(role.id, selectedPermissions)
            .then(() => {
                message.success("Permissions updated successfully!");

                // Gọi hàm updateRolePermissions từ ListRole.jsx để cập nhật ngay UI
                updateRolePermissions(role.id, permissions.filter(permission => selectedPermissions.includes(permission.id)));

                onClose(); // Đóng modal sau khi lưu
            })
            .catch(() => message.error("Failed to update permissions!"));
    };



    return (
        <Modal
            title={`Manage Permissions for ${role?.name}`}
            open={visible}
            onOk={handleSave}
            onCancel={onClose}
            okText="Save"
            cancelText="Cancel"
        >
            <Checkbox.Group
                options={permissions.map(permission => ({ label: permission.name, value: permission.id }))}
                value={selectedPermissions}
                onChange={setSelectedPermissions}
            />
        </Modal>
    );
}

export default PermissionModal;
