import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Image, Col, Switch, Drawer, Form, Row, Upload } from 'antd';
import { useEffect, useRef, useState,useMemo } from 'react';
import { DownloadOutlined, UploadOutlined, DownOutlined, UserOutlined, SettingOutlined, FormOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { duplicateOutline } from 'ionicons/icons'
import { IonIcon } from '@ionic/react';
import brandApi from '../../../api/brandApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import { ImageWithFallback } from '../../../components/admin';
import Pusher from 'pusher-js';
import { useNavigate } from 'react-router-dom';
import usePusherListener from '../../../hooks/shared/usePusherListener';

const { Search } = Input;


function ListBrand() {
    
    const { t } = useTranslation('admin');

    const items = [
        {
            label:t("vch.deleteItem"),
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
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
        },
        {
            title:t("vch.image"),
            dataIndex: "image",
            key: "image",
            align: "center",
            render: (image) => (
                <ImageWithFallback src={image} alt="Brand Image" width={60} />
            ),
        },
        {
            title: t("sidebar.brands"),
            dataIndex: 'name',
            key: 'name',
            width: 150,
            render: (text) => <b style={{ color: "#1890ff" }}>{text}</b>,
            sorter: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
        },

        {
            title: t("vch.description"),
            dataIndex: 'description',
            key: 'description',
        },
        {
            title: t("vch.createdAt"),
            dataIndex: 'created_at',
            key: 'created_at',
        },
        {
            title: t("vch.active"),
            dataIndex: 'active',
            key: 'active',
            width: 100,
            render: (active, record) => <Switch checked={active} onChange={(active) => handlerToggleActive(record.id, active)} />
        },
        {
            title: t("vch.action"),
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button color="danger" variant="solid" icon={<DeleteOutlined />} onClick={() => handlerDeleteSoft(record.id)}></Button>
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

    const { data, loading: brandLoading, error, fetchData } = useFetchData(brandApi.getAll, [], setPagination);

    const handlerDeleteSoft = async (id) => {
        try {

            Swal.fire({
                title:  t("vch.areYouSure"),
                text: t("vch.thisActionCannot"),
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText:  t("vch.yesDelete")
            }).then(async (result) => {
                if (result.isConfirmed) {

                    let res = await brandApi.deleteSoft(id);

                    if (res && res.success) {
                        message.success(t("vch.hasBeenDelete"));
                    } else {
                        message.error(t("vch.wentWrong"));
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
            message.error(t("vch.wentWrong"));
        }
    }

    const handlerDeleteMultiple = async (ids) => {
        try {

            if (ids.length === 0) {
                message.error(t("vch.tbDeleteAll"));
                return;
            }

            let res = await brandApi.deleteMulti(ids.join(','));

            if (res && res.success) {
                message.success(t("vch.hasBeenDelete"));
            } else {
                message.error(t("vch.wentWrong"));
            }

            fetchData(pagination.current, pagination.pageSize);

        } catch (error) {
            message.error(t("vch.wentWrong"));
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

    const handlerToggleActive = async (id, active) => {
        try {

            let res = await brandApi.update(id, { active: active ? 1 : 0 });

            if (res && res.success) {
                message.success('Updated successfully!');
            } else {
                message.error('Failed to update!');
            }

            fetchData(pagination.current, pagination.pageSize);

        } catch (error) {
            message.error('Failed to update!');
        }
    }

    const defaultCheckedList = columns.map((item) => item.key);

    const [open, setOpen] = useState(false);
    const [checkedList, setCheckedList] = useState(JSON.parse(localStorage.getItem('checkedList'))?.listBrand || defaultCheckedList);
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
        setEditData(null);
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

   
    
    
    
    
    // Cách sử dụng
    const brandEvents = useMemo(() => [
        "brands.updated",
        "brands.created",
        "brands.deleted",
        "brands.deletedByIds",
        "brands.softDelete",
        "brands.restore",
        "brands.restoreByIds",
        "brands.deleteByIds",
        "brands.getTrashs"
    ], []);
    
    usePusherListener(fetchData, "brands", brandEvents);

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
        if (!imageFile && !editData) {
            message.error("Please upload an image before submitting");
            return;
        }

        setLoading(true);

        try {
            // Chuẩn bị formData để gửi ảnh
            const formData = new FormData();
            formData.append("name", values.name);
            formData.append("description", values.description);
            formData.append("active", values.active ? 1 : 0); // Chuyển sang dạng số

            // ✅ Chỉ thêm ảnh vào nếu có `imageFile`
            if (imageFile instanceof File) {
                formData.append("image", imageFile);
            }

            let res

            if (editData) {
                formData.append("_method", "PUT"); // Ghi đè phương thức PUT
                res = await brandApi.updateFull(editData.id, formData);
            } else {
                res = await brandApi.create(formData);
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
            if (error.response.data.errors) {
                Object.keys(error.response.data.errors).forEach((item) => {
                    message.error(error.response.data.errors[item]);
                })
            } else {
                message.error(error.message);
            }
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

    const navigate = useNavigate();

    const goToBrandPage = (path) => {
        navigate(`/admin/brands/${path}`); // Điều hướng đến trang sản phẩm
    };

    return (
        <div className='bg-white p-5 dark:bg-[#2E3248]'>
            <h1 className='text-2xl font-semibold mb-5 dark:text-white'>{t('brands.title')}</h1>
            <div className='flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white'>
                <div className='flex gap-2'>
                    <Dropdown menu={menuProps}>
                        <Button>
                            <Space>
                            {t("vch.actions")}
                                <DownOutlined />
                            </Space>
                        </Button>
                    </Dropdown>

                    <Space.Compact>
                        <Select defaultValue={t("vch.filter")} options={options.filter((item) => ['name', 'description', 'active'].includes(item.value))} onChange={(value) => setFilterName(value)} className='w-[150px]' />
                        <Search
                            placeholder={t("vch.inputSearch")}
                            onSearch={(value) => handlerSearch(value)}
                            style={{
                                width: 200,
                            }}
                        />
                    </Space.Compact>

                    <Button type="primary" icon={<DeleteOutlined />} onClick={() => goToBrandPage('trash')}>
                    {t("vch.trashCan")}
                    </Button>

                </div>
                <div className='flex gap-2'>
                    <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
                    <Button type="primary" onClick={showDrawer}>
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
                        let checkedList = JSON.parse(localStorage.getItem('checkedList')) || {};
                        checkedList.listBrand = value;
                        localStorage.setItem('checkedList', JSON.stringify(checkedList));
                    }}
                    className='flex flex-col gap-5'
                />
            </Modal>

            <Table
                loading={brandLoading}
                rowSelection={{
                    type: 'checkbox',
                    onChange: (selectedRowKeys, selectedRows) => {
                        setSelectedRowKeys(selectedRowKeys);
                    }
                }}
                columns={newColumns}
                dataSource={data.brands?.map((brand) => ({
                    ...brand,
                    key: brand.id, // Thêm key cho từng item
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
                        setPagination({ current: page, pageSize }); // Cập nhật pageSize khi chọn
                    },
                }}
            />

            <Drawer
                title={`${editData ? t("vch.edit") : t("vch.create")} `}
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
                                label= {t("sp.tenthuonghieu")}
                                rules={[{ required: true, message: "Please enter brand name" }]}
                            >
                                <Input placeholder={t("sp.nhaptenth")} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={24}>
                            <Form.Item
                                name="description"
                                label={t("vch.description")}
                                rules={[{ required: true, message: "Please enter description" }]}
                            >
                                <Input.TextArea rows={4} placeholder={t("vch.inputDescription")} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="image"
                                label={t("vch.image")}
                                rules={[{ required: true, message: "Please upload an image" }]}
                            >
                                <Upload
                                    listType="picture"
                                    beforeUpload={beforeUpload} // Kiểm tra file trước khi upload
                                    maxCount={1}
                                    fileList={fileList} // Quản lý fileList đúng cách
                                    onChange={handleUploadChange} // Cập nhật ảnh khi chọn
                                >
                                    <Button icon={<UploadOutlined />}>{t("sp.tailen")}</Button>
                                </Upload>
                            </Form.Item>
                            {(image && imageFile === null) && <ImageWithFallback src={image} alt="Brand Image" width={150} className='mb-5' />}
                        </Col>

                        <Col span={12}>
                            <Form.Item
                                name="active"
                                label={t("vch.active")}
                                valuePropName="checked"
                                initialValue={false} // Giá trị mặc định là false
                            >
                                <Switch />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Button type="primary" htmlType="submit" loading={loading}>
                    {t("vch.submit")}
                    </Button>
                </Form>
            </Drawer>
        </div>
    )
}

export default ListBrand
