import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Image, Col, Switch, Drawer, Form, Row, Upload, List } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { DownloadOutlined, UploadOutlined, DownOutlined, UserOutlined, SettingOutlined, FormOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { duplicateOutline } from 'ionicons/icons'
import { IonIcon } from '@ionic/react';
import statusApi from '../../../api/statusApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

const { Search } = Input;

const items = [
    {
        label: 'Delete item selected',
        key: '1',
        icon: <UserOutlined />,
    }
];

function ListStatus() {

    const navigate = useNavigate();
    const { t } = useTranslation('admin');
        const goToProductPage = (path) => {
            navigate(`/admin/statuses/${path}`); // Điều hướng đến trang sản phẩm
        };

    const columns = [
        {
            title: 'STT',
            dataIndex: 'stt',
            key: 'stt',
            render: (text, record, index) => index + 1,
        },
        // {
        //     title: 'ID',
        //     dataIndex: 'id',
        //     key: 'id',
        // },
        {
            title: t("vch.name"),
            dataIndex: 'name',
            key: 'name',
            render: (text) => <a>{text}</a>,
            sorter: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase())
        },
      
        {
            title: t("vch.description"),
            dataIndex: 'descriptions',
            key: 'descriptions',
        },
       
        {
            title: t("vch.action"),
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    {/* <Button color="danger" variant="solid" icon={<DeleteOutlined />} onClick={() => handlerDeleteSoft(record.id)}></Button> */}
                    <Button color="warning" variant="solid" icon={<FormOutlined />} onClick={() => {
                        setEditData(record);
                        showDrawer();
                        form.setFieldsValue(record);
                        setImage(record.image);
                    }}></Button>
                </Space>
            ),
        },
    ];

    const { pagination, setPagination } = usePagination(0, 10);

    const { data, loading: statusLoading, error, fetchData } = useFetchData(statusApi.getAll, [], setPagination);

    // console.log("Dữ liệu từ API:", data);


    const handlerDeleteSoft = async (id) => {
        try {

            Swal.fire({
                title: "Are you sure?",
                text: "You won't be able to revert this!",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Yes, delete it!"
            }).then(async (result) => {
                if (result.isConfirmed) {

                    let res = await statusApi.deleteSoft(id);

                    if (res && res.success) {
                        message.success('Deleted successfully!');
                    } else {
                        message.error('Failed to delete!');
                    }

                    fetchData(pagination.current, pagination.pageSize);

                    // Swal.fire({
                    //     title: "Deleted!",
                    //     text: "Your file has been deleted.",
                    //     icon: "success"
                    // });
                }
            });

        } catch (error) {
            message.error('Failed to delete!');
        } 
    }

    const handlerDeleteMultiple = async (ids) => {
        try {

            if (ids.length === 0) {
                message.error('Please select at least one item to delete!');
                return;
            }

            let res = await statusApi.deleteMulti(ids.join(','));

            if (res && res.success) {
                message.success('Deleted successfully!');
            } else {
                message.error('Failed to delete!');
            }

            fetchData(pagination.current, pagination.pageSize);

        } catch (error) {
            message.error('Failed to delete!');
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
        }

    };

    const menuProps = {
        items,
        onClick: handleMenuClick,
    };

    // const handlerToggleActive = async (id, active) => {
    //     try {

    //         let res = await brandApi.update(id, { active: active ? 1 : 0 });

    //         if (res && res.success) {
    //             message.success('Updated successfully!');
    //         } else {
    //             message.error('Failed to update!');
    //         }

    //         fetchData(pagination.current, pagination.pageSize);

    //     } catch (error) {
    //         message.error('Failed to update!');
    //     }
    // }

    const defaultCheckedList = columns.map((item) => item.key);

    
    const [open, setOpen] = useState(false);
    const [checkedList, setCheckedList] = useState(defaultCheckedList);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterName, setFilterName] = useState('name');
    const [form] = Form.useForm();
    const [imageFile, setImageFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [editData, setEditData] = useState(null);
    const [image, setImage] = useState(null);
    const [fileList, setFileList] = useState([]);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);

    const handleUploadChange = ({ fileList }) => {
        setFileList(fileList); // Cập nhật danh sách file

        if (fileList.length > 0 && fileList[0].originFileObj) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setImage(e.target.result); // Hiển thị ảnh preview
            };
            reader.readAsDataURL(fileList[0].originFileObj);
        } else {
            setImage(null);
        }
    };

    const firstRender = useRef(true); // Dùng để chặn lần render đầu tiên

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
        form.resetFields();
        setImage(null);
        setImageFile(null);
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
            firstRender.current = false; // Chặn lần render đầu tiên
            return;
        }

        fetchData(pagination.current, pagination.pageSize);
    }, [pagination.current, pagination.pageSize]);

    const handlerSearch = (value) => {
        fetchData(pagination.current, pagination.pageSize, `&${filterName}=${value}`);
    }

    // Xử lý khi submit thất bại
    const handleFinishFailed = (errorInfo) => {
        console.log("Validation Failed:", errorInfo);
    };

    // Xử lý submit form
    const handleSubmit = async (values) => {

        // Kiểm tra nếu chưa có ảnh
        // if (!imageFile && !editData) {
        //     message.error("Please upload an image before submitting");
        //     return;
        // }

        setLoading(true);

        try {
            // Chuẩn bị formData để gửi ảnh
            const formData = new FormData();
            formData.append("name", values.name);
            formData.append("descriptions", values.descriptions);
            // formData.append("active", values.active ? 1 : 0); // Chuyển sang dạng số

            // ✅ Chỉ thêm ảnh vào nếu có `imageFile`
            // if (imageFile instanceof File) {
            //     formData.append("image", imageFile);
            // }

            let res

            if (editData) {
                formData.append("_method", "PUT"); // Ghi đè phương thức PUT
                res = await statusApi.updateFull(editData.id, formData);
            } else {
                res = await statusApi.create(formData);
            }

            if (res && res.success) {
                message.success(res.message);
                form.resetFields();
                setImageFile(null);
                fetchData(pagination.current, pagination.pageSize);
            } else {
                message.error(res.message);
            }

        } catch (error) {
            message.error(error.message);
        } finally {
            setLoading(false);
            onClose();
        }
    };

    // Kiểm tra file upload
    const beforeUpload = (file) => {
        const isImage = file.type.startsWith("image/");
        if (!isImage) {
            message.error("Only image files are allowed!");
            return false;
        }
        setImageFile(file);
        return false; // Ngăn upload tự động
    };

    return (
        <div className='bg-white p-5 dark:bg-[#2E3248]'>
            <h1 className='text-2xl font-semibold mb-5 dark:text-white'>{t("sidebar.statuses")}</h1>
            {/* <div className='flex justify-between mb-5'>
                <div className='flex gap-2'>
                    <Dropdown menu={menuProps}>
                        <Button>
                            <Space>
                                Actions
                                <DownOutlined />
                            </Space>
                        </Button>
                    </Dropdown>

                    <Space.Compact>
                        <Select defaultValue="Filter" options={options.filter((item) => ['name', 'descriptions'].includes(item.value))} onChange={(value) => setFilterName(value)} className='w-[150px]' />
                        <Search
                            placeholder="input search text"
                            onSearch={(value) => handlerSearch(value)}
                            style={{
                                width: 200,
                            }}
                        />
                    </Space.Compact>

                    <Button type="primary" icon={<DeleteOutlined />} onClick={() => goToProductPage('trash')}>
                        Thùng rác
                    </Button>

                </div>
                <div className='flex gap-2'>
                    <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
                    <Button type="primary" onClick={showDrawer}>
                        <IonIcon icon={duplicateOutline} className="text-lg" />
                        Create
                    </Button>
                    
                </div>
            </div> */}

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
         
            <Table
                loading={statusLoading}
                rowSelection={{
                    type: 'checkbox',
                    onChange: (selectedRowKeys, selectedRows) => {
                        setSelectedRowKeys(selectedRowKeys);
                    }
                }}
                columns={newColumns}
                dataSource={data.statuses?.map((status) => ({
                    ...status,
                    key: status.id, // Thêm key cho từng item
                }))}
                pagination={false}
            />

            <Drawer
                title={`${editData ? t("vch.edit") : t("vch.create")}`}
                width={600}
                onClose={onClose}
                open={open}
                styles={{
                    body: {
                        paddingBottom: 80,
                    },
                }}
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
                                label={t("vch.name")}
                                rules={[{ required: true, message: "Please enter status name" }]}
                            >
                                <Input placeholder={t("vch.name")} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={24}>
                            <Form.Item
                                name="descriptions"
                                label={t("vch.description")}
                                rules={[{ required: true, message: "Please enter description" }]}
                            >
                                <Input.TextArea rows={4} placeholder={t("vch.description")} />
                            </Form.Item>
                        </Col>
                    </Row>

                    {/* <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="image"
                                label="Brand Image"
                                rules={[{ required: true, message: "Please upload an image" }]}
                            >
                                <Upload
                                    listType="picture"
                                    beforeUpload={beforeUpload} // Kiểm tra file trước khi upload
                                    maxCount={1}
                                    fileList={fileList} // Quản lý fileList đúng cách
                                    onChange={handleUploadChange} // Cập nhật ảnh khi chọn
                                >
                                    <Button icon={<UploadOutlined />}>Click to Upload</Button>
                                </Upload>
                            </Form.Item>
                            {(image && imageFile === null) && <Image src={image} alt="Brand Image" width={150} className='mb-5' />}
                        </Col>

                        <Col span={12}>
                            <Form.Item
                                name="active"
                                label="Active"
                                valuePropName="checked"
                                initialValue={false} // Giá trị mặc định là false
                            >
                                <Switch />
                            </Form.Item>
                        </Col>
                    </Row> */}

                    <Button type="primary" htmlType="submit" loading={loading}>
                       {t("vch.submit")}
                    </Button>
                </Form>
            </Drawer>
        </div>
    )
}

export default  ListStatus
