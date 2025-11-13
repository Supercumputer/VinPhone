import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Image, Col, Switch, Drawer, Form, Row, Upload, DatePicker, Tooltip } from 'antd';
import { useEffect, useRef, useState, useMemo } from 'react';
import { DownloadOutlined, UploadOutlined, DownOutlined, UserOutlined, SettingOutlined, FormOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { duplicateOutline } from 'ionicons/icons';
import { IonIcon } from '@ionic/react';
import bannerApi from '../../../api/bannerApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import dayjs from 'dayjs';
import { ImageWithFallback } from '../../../components/admin';
import { useNavigate } from 'react-router-dom';
import usePusherListener from '../../../hooks/shared/usePusherListener';
const { Search } = Input;

function ListBanner() {
    const navigate = useNavigate();
    const { t } = useTranslation('admin');

    const items = [
        {
            label: t("vch.deleteItem"),
            key: '1',
            icon: <DeleteOutlined />,
        },
    ];

    const positionOptions = [
        { label: t("sp.bannerdt"), value: "banner_header" },
        { label: t("sp.bannerctc"), value: "banner_home_main" },
        { label: t("sp.bannertctc"), value: "banner_home_top" },
        { label: t("sp.bannergtc"), value: "banner_home_middle" },
        { label: t("sp.bannerdctc"), value: "banner_home_bottom" },
        { label: t("sp.bannerctch"), value: "banner_shop_main" },
        { label: t("sp.bannerbttc"), value: "banner_home_left" },
        { label: t("sp.bannerbptc"), value: "banner_home_right" },
        { label: t("sp.bannerpgtc"), value: "banner_home_popup" },
        { label: t("sp.bannerct"), value: "banner_footer" },
    ];

    const columns = [
        {
            title: 'STT',
            dataIndex: 'stt',
            key: 'stt',
            render: (text, record, index) => index + 1,
        },
        {
            title: t("sp.title"),
            dataIndex: 'title',
            key: 'title',
            render: (text) => (text ? text : 'Không có'),
        },
        {
            title: t('vch.image'),
            dataIndex: 'image',
            key: 'image',
            render: (image) => <ImageWithFallback src={image} alt="Brand Image" width={60} />,
        },
        {
            title: t('vch.link'),
            dataIndex: 'link',
            key: 'link',
            ellipsis: true,
            render: (text) => {
                const shortened =
                    text.length > 40 ? `${text.substring(0, 20)}...${text.substring(text.length - 10)}` : text;
                return (
                    <span title={text} style={{ wordBreak: 'break-word' }}>
                        {shortened}
                    </span>
                );
            },
        },
        {
            title: t("sp.vitri"),
            dataIndex: 'position',
            key: 'position',
            render: (position) => {
                const option = positionOptions.find((opt) => opt.value === position);
                return option ? option.label : position;
            },
        },
        {
            title: t("sp.douutien"),
            dataIndex: 'priority',
            key: 'priority',
        },
        {
            title: t("vch.startDate"),
            dataIndex: 'start_date',
            key: 'start_date',
        },
        {
            title: t("vch.endDate"),
            dataIndex: 'end_date',
            key: 'end_date',
        },
        {
            title: t("vch.active"),
            dataIndex: 'active',
            key: 'active',
            render: (active, record) => (
                <Switch
                    checked={active}
                    onChange={(active) => handlerToggleActive(record.id, active, record.start_date, record.end_date)}
                />
            ),
        },
        {
            title: t('vch.action'),
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button
                        color="danger"
                        variant="solid"
                        icon={<DeleteOutlined />}
                        onClick={() => handlerDeleteSoft(record.id)}
                    />
                    <Button
                        color="warning"
                        variant="solid"
                        icon={<FormOutlined />}
                        onClick={() => {
                            setEditData(record);
                            showDrawer();
                            form.setFieldsValue(record);
                            setImage(record.image);
                        }}
                    />
                </Space>
            ),
        },
    ];

    const { pagination, setPagination } = usePagination(0, 10);
    const { data, loading: bannerLoading, error, fetchData } = useFetchData(bannerApi.getAll, [], setPagination);
    const [bannerData, setBannerData] = useState({ banners: [] });
    const [open, setOpen] = useState(false);
    const [checkedList, setCheckedList] = useState(
        JSON.parse(localStorage.getItem('checkedList'))?.listBanner || columns.map((item) => item.key)
    );
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterName, setFilterName] = useState('name');
    const [filterPosition, setFilterPosition] = useState(null);
    const [selectValue, setSelectValue] = useState(null);
    const [form] = Form.useForm();
    const [imageFile, setImageFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [editData, setEditData] = useState(null);
    const [image, setImage] = useState(null);
    const [fileList, setFileList] = useState([]);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const firstRender = useRef(true);

    const bannerEvents = useMemo(
        () => [
            'banners.updated',
            'banners.created',
            'banners.deleted',
            'banners.deletedByIds',
            'banners.softDelete',
            'banners.restore',
            'banners.restoreByIds',
            'banners.deleteByIds',
            'banners.getTrashs',
        ],
        []
    );
    usePusherListener(fetchData, 'banners', bannerEvents);

    const handlerDeleteSoft = async (id) => {
        try {
            Swal.fire({
                title: 'Are you sure?',
                text: "You won't be able to revert this!",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Yes, delete it!',
            }).then(async (result) => {
                if (result.isConfirmed) {
                    let res = await bannerApi.deleteSoft(id);
                    if (res && res.success) {
                        message.success('Deleted successfully!');
                    } else {
                        message.error('Failed to delete!');
                    }
                    fetchData(pagination.current, pagination.pageSize);
                }
            });
        } catch (error) {
            message.error('Failed to delete!');
        }
    };

    const handlerDeleteMultiple = async (ids) => {
        try {
            if (ids.length === 0) {
                message.error('Please select at least one item to delete!');
                return;
            }
            let res = await bannerApi.deleteMulti(ids.join(','));
            if (res && res.success) {
                message.success('Deleted successfully!');
            } else {
                message.error('Failed to delete!');
            }
            fetchData(pagination.current, pagination.pageSize);
        } catch (error) {
            message.error('Failed to delete!');
        }
    };

    const handleMenuClick = async (e) => {
        switch (e.key) {
            case '1':
                await handlerDeleteMultiple(selectedRowKeys);
                break;
            default:
                break;
        }
    };

    const menuProps = {
        items,
        onClick: handleMenuClick,
    };

    const handlerToggleActive = async (id, active, currentStartDate, currentEndDate) => {
        try {
            const activeValue = active ? '1' : '0';
            const currentDate = new Date().toISOString().split('T')[0];

            if (!currentEndDate) {
                let res = await bannerApi.update(id, { active: activeValue });
                if (res && res.success) {
                    message.success('Cập nhật thành công!');
                    setBannerData((prev) => ({
                        ...prev,
                        banners: prev.banners.map((banner) =>
                            banner.id === id ? { ...banner, active: activeValue === '1' } : banner
                        ),
                    }));
                } else {
                    message.error('Cập nhật thất bại!');
                }
                return;
            }

            if (
                (new Date(currentStartDate) < new Date(currentDate) &&
                    new Date(currentEndDate) >= new Date(currentDate)) ||
                (activeValue === '0' && new Date(currentEndDate) >= new Date(currentDate))
            ) {
                // Trường hợp hợp lệ
            } else if (activeValue === '1') {
                if (
                    !currentStartDate ||
                    new Date(currentStartDate) < new Date(currentDate) ||
                    !currentEndDate ||
                    new Date(currentEndDate) < new Date(currentDate)
                ) {
                    message.error('Bạn cần sửa lại ngày bắt đầu và ngày kết thúc trước khi bật banner!');
                    return;
                }
            } else if (activeValue === '0' && new Date(currentEndDate) < new Date(currentDate)) {
                message.error('Không thể tắt banner khi ngày kết thúc đã qua!');
                return;
            }

            let res = await bannerApi.update(id, { active: activeValue });
            if (res && res.success) {
                message.success('Cập nhật thành công!');
                setBannerData((prev) => ({
                    ...prev,
                    banners: prev.banners.map((banner) =>
                        banner.id === id ? { ...banner, active: activeValue === '1' } : banner
                    ),
                }));
            } else {
                message.error('Cập nhật thất bại!');
            }
        } catch (error) {
            console.error('Lỗi cập nhật:', error);
            message.error('Cập nhật thất bại!');
        }
    };

    const handleUploadChange = ({ fileList }) => {
        setFileList(fileList);
        if (fileList.length > 0 && fileList[0].originFileObj) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setImage(e.target.result);
            };
            reader.readAsDataURL(fileList[0].originFileObj);
        } else {
            setImage(null);
        }
    };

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
        fetchData(pagination.current, pagination.pageSize);
    }, [pagination.current, pagination.pageSize]);

    // Chỉ cập nhật bannerData khi data thay đổi, nhưng tránh cập nhật không cần thiết khi đang tạo mới/chỉnh sửa
    useEffect(() => {
        setBannerData(data);
    }, [data]);

    const handlerSearch = (value) => {
        let query = `&${filterName}=${value}`;
        if (filterPosition) {
            query += `&position=${filterPosition}`;
        }
        fetchData(pagination.current, pagination.pageSize, query);
    };

    const handleFinishFailed = (errorInfo) => {
        console.log('Validation Failed:', errorInfo);
    };

    const handleSubmit = async (values) => {
        if (!imageFile && !editData) {
            message.error('Please upload an image before submitting');
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('title', values.title || '');
            formData.append('link', values.link);
            formData.append('position', values.position);
            formData.append('priority', values.priority);
            formData.append('start_date', dayjs(values.start_date).format('YYYY-MM-DD'));
            formData.append('active', values.active ? 1 : 0);
            if (values.end_date) {
                formData.append('end_date', dayjs(values.end_date).format('YYYY-MM-DD'));
            }
            if (imageFile instanceof File) {
                formData.append('image', imageFile);
            }

            let res;
            if (editData) {
                formData.append('_method', 'PUT');
                res = await bannerApi.updateFull(editData.id, formData);
            } else {
                res = await bannerApi.create(formData);
            }

            if (res && res.success) {
                message.success(res.message);
                form.resetFields();
                setImageFile(null);
                setFileList([]);

                // Cập nhật bannerData ngay lập tức để tránh nhấp nháy
                if (editData) {
                    // Cập nhật banner đã chỉnh sửa
                    setBannerData((prev) => ({
                        ...prev,
                        banners: prev.banners.map((banner) =>
                            banner.id === editData.id ? { ...banner, ...res.data } : banner
                        ).filter(b => filterPosition ? b.position === filterPosition : true),
                    }));
                } else if (res.data) {
                    // Thêm banner mới vào danh sách nếu phù hợp với bộ lọc
                    if (!filterPosition || res.data.position === filterPosition) {
                        setBannerData((prev) => ({
                            ...prev,
                            banners: [res.data, ...prev.banners],
                        }));
                    }
                }

                // Gọi fetchData để đồng bộ với server, nhưng không làm mất dữ liệu hiện tại
                let query = '';
                if (filterPosition) {
                    query = `&position=${filterPosition}`;
                }
                fetchData(pagination.current, pagination.pageSize, query);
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

    const beforeUpload = (file) => {
        const isImage = file.type.startsWith('image/');
        if (!isImage) {
            message.error('Only image files are allowed!');
            return false;
        }
        setImageFile(file);
        return false;
    };

    const goToBannerPage = (path) => {
        navigate(`/admin/banners/${path}`);
    };

    return (
        <div className="bg-white p-5 dark:bg-[#2E3248]">
            <h1 className="text-2xl font-semibold mb-5 dark:text-white">{t('banners.title')}</h1>
            <div className="flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white">
                <div className="flex gap-2">
                    <Dropdown menu={menuProps}>
                        <Button>
                            <Space>
                                {t("vch.actions")}
                                <DownOutlined />
                            </Space>
                        </Button>
                    </Dropdown>
                    <Space.Compact>
                        <Select
                            defaultValue={t("vch.filter")}
                            options={options.filter((item) => ['link', 'active'].includes(item.value))}
                            onChange={(value) => setFilterName(value)}
                            className="w-[150px]"
                        />
                        <Search
                            placeholder={t("vch.inputSearch")}
                            onSearch={(value) => handlerSearch(value)}
                            style={{ width: 200 }}
                        />
                    </Space.Compact>
                    <Button type="primary" icon={<DeleteOutlined />} onClick={() => goToBannerPage('trash')}>
                        {t("vch.trashCan")}
                    </Button>
                </div>
                <div className="flex gap-2">
                    <Select
                        placeholder={t("sp.loctheovt")}
                        allowClear
                        style={{ width: 300 }}
                        options={positionOptions}
                        value={selectValue}
                        onChange={(value) => {
                            setSelectValue(value);
                            setFilterPosition(value);
                            fetchData(pagination.current, pagination.pageSize, value ? `&position=${value}` : '');
                        }}
                    />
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
                        checkedList.listBanner = value;
                        localStorage.setItem('checkedList', JSON.stringify(checkedList));
                    }}
                    className="grid grid-cols-2 gap-5"
                />
            </Modal>

            <Table
                loading={bannerLoading}
                rowSelection={{
                    type: 'checkbox',
                    onChange: (selectedRowKeys, selectedRows) => {
                        setSelectedRowKeys(selectedRowKeys);
                    },
                }}
                columns={newColumns}
                dataSource={bannerData.banners?.map((banner) => ({
                    ...banner,
                    key: banner.id,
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
            />

            <Drawer
                title={`${editData ? t("vch.edit") : t("vch.create")}`}
                width={600}
                onClose={onClose}
                open={open}
                styles={{ body: { paddingBottom: 80 } }}
            >
                <Form
                    layout="vertical"
                    onFinish={handleSubmit}
                    onFinishFailed={handleFinishFailed}
                    form={form}
                    initialValues={{ active: false }}
                >
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="image"
                                label={t("vch.image")}
                                rules={[{ required: true, message: 'Please upload an image' }]}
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
                            {image && imageFile === null && (
                                <Image src={image} alt="Banner Image" width={150} className="mb-5" />
                            )}
                        </Col>
                    </Row>
                    <Form.Item name="title" label={t("vch.title")}>
                        <Input placeholder={t("sp.nhaptitle")} />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={24}>
                            <Form.Item
                                name="link"
                                label={t("vch.link")}
                                rules={[{ required: true, message: 'Please enter link' }]}
                            >
                                <Input.TextArea rows={2} placeholder={t("bn.inputLink")} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={24}>
                            <Form.Item
                                name="position"
                                label={t("sp.vitri")}
                                rules={[{ required: true, message: 'Chọn vị trí!' }]}
                            >
                                <Select options={positionOptions} placeholder={t("sp.chonvitri")} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={24}>
                            <Form.Item
                                name="priority"
                                label={t("sp.douutien")}
                                rules={[
                                    ({ getFieldValue }) => ({
                                        validator(_, value) {
                                            if (value === undefined || value === null) {
                                                return Promise.reject('Vui lòng nhập độ ưu tiên!');
                                            }
                                            if (!Number.isInteger(Number(value)) || Number(value) < 1) {
                                                return Promise.reject('Độ ưu tiên phải là số nguyên ≥ 1!');
                                            }
                                            return Promise.resolve();
                                        },
                                    }),
                                ]}
                            >
                                <Input type="number" min={1} placeholder={t("sp.nhapso")} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item
                        name="start_date"
                        label={t("vch.startDate")}
                        rules={[
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value) return Promise.reject('Chọn ngày bắt đầu!');
                                    const isValid = dayjs(value, 'YYYY-MM-DD', true).isValid();
                                    if (!isValid) return Promise.reject('Định dạng ngày không hợp lệ!');
                                    const selectedDate = dayjs(value);
                                    if (selectedDate.isBefore(dayjs(), 'day')) {
                                        return Promise.reject(
                                            'Ngày bắt đầu không được nhỏ hơn ngày hiện tại!'
                                        );
                                    }
                                    return Promise.resolve();
                                },
                            }),
                        ]}
                    >
                        <Input type="date" placeholder="YYYY-MM-DD" />
                    </Form.Item>
                    <Form.Item
                        name="end_date"
                        label={t("vch.endDate")}
                        dependencies={['start_date']}
                        rules={[
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value) return Promise.resolve();
                                    const isValid = dayjs(value, 'YYYY-MM-DD', true).isValid();
                                    if (!isValid) return Promise.reject('Định dạng ngày không hợp lệ!');
                                    const startDate = getFieldValue('start_date');
                                    if (startDate && dayjs(value).isBefore(dayjs(startDate))) {
                                        return Promise.reject('Ngày kết thúc phải lớn hơn ngày bắt đầu!');
                                    }
                                    return Promise.resolve();
                                },
                            }),
                        ]}
                    >
                        <Input type="date" placeholder="YYYY-MM-DD" />
                    </Form.Item>
                    <Form.Item name="active" label={t("vch.active")} valuePropName="checked">
                        <Switch />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading}>
                        {t("vch.submit")}
                    </Button>
                </Form>
            </Drawer>
        </div>
    );
}

export default ListBanner;