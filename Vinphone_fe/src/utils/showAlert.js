import Swal from 'sweetalert2';
import { message } from 'antd'; // Nếu bạn dùng Ant Design

const confirmAction = async ({
    title = "Are you sure?",
    text = "You won't be able to revert this!",
    icon = "warning",
    confirmButtonText = "Yes, do it!",
    cancelButtonText = "Cancel",
    confirmColor = "#3085d6",
    cancelColor = "#d33",
    onConfirm = async () => { },
    onCancel = () => { }
}) => {
    try {
        const result = await Swal.fire({
            title,
            text,
            icon,
            showCancelButton: true,
            confirmButtonColor: confirmColor,
            cancelButtonColor: cancelColor,
            confirmButtonText,
            cancelButtonText
        });

        if (result.isConfirmed) {
            try {
                await onConfirm(); // Gọi hàm xử lý khi xác nhận
            } catch (error) {
                console.error("Error in onConfirm:", error);
                message.error("Something went wrong!");
            }
        } else {
            onCancel(); // Gọi khi người dùng bấm Cancel
        }
    } catch (error) {
        console.error("Error in confirmAction:", error);
        message.error("An unexpected error occurred!");
    }
};

export default confirmAction;
