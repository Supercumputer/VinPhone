import { useEffect, useState } from 'react'
import { Table, DatePicker, Modal, Checkbox, Button, Image, Input } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import statiscalApi from '../../../api/statiscalApi';

function LockedUserStatiscal() {

    const columns = [
        {
            title: 'Stt',
            dataIndex: 'stt',
            key: 'stt',
            render: (text, record, index) => index + 1,
        },
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
        },

        {
            title: 'Avatar',
            dataIndex: 'avatar',
            key: 'avatar',
            render: (avatar) => (
                <Image
                    src={avatar}
                    alt="avatar"
                    width={50} // Định kích thước hiển thị ban đầu
                    style={{ borderRadius: 8 }} // Tuỳ chỉnh CSS
                />
            ),
        },
        {
            title: 'Name',
            dataIndex: 'name',
            key: 'name',
            render: (text) => <a>{text}</a>
        },
        {
            title: 'Phone',
            dataIndex: 'phone',
            key: 'phone',
        },
        {
            title: 'Gender',
            dataIndex: 'gender',
            key: 'gender',
        },
        {
            title: 'Birthday',
            dataIndex: 'birthday',
            key: 'birthday',
        },
        {
            title: 'Active',
            dataIndex: 'active',
            key: 'active',
            render: (active) => active ? 'Active' : 'Inactive',
        }
    ];

    const [isModalOpen, setIsModalOpen] = useState(false);
    const defaultCheckedList = columns.map((item) => item.key);
    const [checkedList, setCheckedList] = useState(defaultCheckedList);
    const [filteredColumns, setFilteredColumns] = useState(columns);
    const [limit, setLimit] = useState(10);
    const [pagination, setPagination] = useState({
        total: 0,
        current: 1,
        pageSize: 10,
    });

    const [data, setData] = useState([]);

    useEffect(() => {
        setFilteredColumns(columns.filter(col => checkedList.includes(col.key)));
    }, [checkedList]);

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

    const options = columns.map(({ key, title }) => ({
        label: title,
        value: key,
    }));

    const callApiGetlockedUsers = async (limit, page = 1) => {
        try {

            // Gọi API, giả sử statiscalApi hỗ trợ query dưới dạng object
            const res = await statiscalApi.getLockUsers(limit, page);

            if (res && res.success) {
                setData(res.data.users);
                setPagination({
                    current: res.data.current_page,
                    pageSize: res.data.per_page,
                    total: res.data.total,
                });
            }

        } catch (error) {
            console.error('Failed to fetch data:', error);
        }
    };

    useEffect(() => {
        callApiGetlockedUsers(pagination.pageSize, pagination.current);
    }, [pagination.pageSize, pagination.current]);

    return (
        <>
            <div className="">

                <Button type="primary" className="mb-5" icon={<SettingOutlined />} onClick={showModal} />
                <Table
                    loading={false}
                    columns={filteredColumns}
                    dataSource={data?.map((user) => ({
                        ...user,
                        key: user.id, // Thêm key cho từng item
                    }))}
                    className="rounded-lg shadow-sm"
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showSizeChanger: true,
                        pageSizeOptions: ['5', '10', '20', '50'],
                        onChange: (page, pageSize) => {
                            setPagination({ current: page, pageSize }); // Cập nhật pageSize khi chọn
                        },
                    }}
                />

            </div>

            <Modal title="View columns" open={isModalOpen} onCancel={handleCancel} footer={null}>
                <Checkbox.Group
                    value={checkedList}
                    options={options}
                    onChange={(value) => { setCheckedList(value) }}
                    className='flex flex-col gap-5'
                />
            </Modal>
        </>
    )
}

export default LockedUserStatiscal
