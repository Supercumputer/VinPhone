import { useEffect, useState } from 'react'
import { Table, DatePicker, Modal, Checkbox, Button, Image, Input } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import statiscalApi from '../../../api/statiscalApi';


function OrderCompletedStatiscal({ status }) {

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
            title: 'Total',
            dataIndex: 'total',
            key: 'total',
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
    const [from, setFrom] = useState(null);
    const [to, setTo] = useState(null);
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

    const callApiGetNewUsers = async (from = null, to = null, status = null, limit) => {
        try {
            // Dùng object để chứa tham số API thay vì nối chuỗi query
            const params = {};

            if (from) params.from = from;
            if (to) params.to = to;
            if (status) params.status = status;
            if (limit !== null && limit !== undefined) params.limit = limit;

            // Gọi API, giả sử statiscalApi hỗ trợ query dưới dạng object
            const res = await statiscalApi.orderStatus({ params });

            if (res && res.success) {
                setData(res.data);
            }

        } catch (error) {
            console.error('Failed to fetch data:', error);
        }
    };

    useEffect(() => {
        callApiGetNewUsers(from, to, status, limit);

        return () => { }
    }, [status]);

    const handlerFilter = () => {
        callApiGetNewUsers(from, to, status, limit);
    }

    return (
        <>
            <div className="">

                <div className='flex gap-4 mb-4 items-center'>
                    <div className="flex gap-4">
                        <DatePicker onChange={(date, dateString) => setFrom(dateString)} className="border rounded-md p-1" />
                        <DatePicker onChange={(date, dateString) => setTo(dateString)} className="border rounded-md p-1" />
                    </div>
                    <Input placeholder="Basic usage" value={limit} onChange={(e) => setLimit(Number(e.target.value))} className='w-10' />
                    <Button type="primary" onClick={handlerFilter}>Lọc</Button>
                    <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
                </div>

                <Table
                    loading={false}
                    columns={filteredColumns}
                    dataSource={data?.map((user) => ({
                        ...user,
                        key: user.id, // Thêm key cho từng item
                    }))}
                    className="rounded-lg shadow-sm"
                    pagination={false}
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

export default OrderCompletedStatiscal
