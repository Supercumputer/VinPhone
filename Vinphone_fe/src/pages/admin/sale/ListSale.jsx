
import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Image, Col, Switch, Drawer, Form, Row, Upload, DatePicker } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { DownloadOutlined, UploadOutlined, DownOutlined, UserOutlined, SettingOutlined, FormOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { duplicateOutline } from 'ionicons/icons';
import { IonIcon } from '@ionic/react';
import saleApi from '../../../api/saleApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import dayjs from "dayjs";
import { ImageWithFallback } from '../../../components/admin';
import { useNavigate } from 'react-router-dom';

const { Search } = Input;


function ListSale() {
    const navigate = useNavigate();
    const { t } = useTranslation('admin');
    const items = [
        {
            label: t("vch.deleteItem"),
            key: '1',
            icon: <DeleteOutlined />,
        }
    ];
    
    const [open, setOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterName, setFilterName] = useState('name');
    const [form] = Form.useForm();
    const [imageFile, setImageFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [editData, setEditData] = useState(null);
    const [image, setImage] = useState(null);
    const [fileList, setFileList] = useState([]);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const { pagination, setPagination } = usePagination(0, 10);
    const { data, loading: saleLoading, error, fetchData } = useFetchData(saleApi.getAll, [], setPagination);
    const firstRender = useRef(true);

    const goToProductPage = (path) => {
        navigate(`/admin/sales/${path}`); // Điều hướng đến trang sản phẩm
    };


    const goToSaleDetailPage = (id) => {
        console.log("Navigating to:", `/admin/sales/${id}`);
        navigate(`/admin/sales/${id}`);
    };

    const columns = [
        {
            title: 'Stt',
            dataIndex: 'stt',
            key: 'stt',
            render: (text, record, index) => index + 1,
        },
        {
            title: t("vch.name"),
            dataIndex: 'name',
            key: 'name',
            width: 200,
            render: (text) => text ? text : 'Không có',
        },
        {
            title: t("vch.description"),
            dataIndex: 'description',
            key: 'description',
        },
        {
            title: t("vch.startDate"),
            dataIndex: "start_time",
            key: "start_time",
            render: (text) => text ? dayjs(text).format("YYYY-MM-DD HH:mm:ss") : 'N/A',
        },
        {
            title: t("vch.endDate"),
            dataIndex: "end_time",
            key: "end_time",
            render: (text) => text ? dayjs(text).format("YYYY-MM-DD HH:mm:ss") : 'N/A',
        },
        {
            title: t("vch.active"),
            dataIndex: "active",
            key: "active",
            render: (active, record) => (
                <Switch
                    checked={!!active}
                    onChange={(active) => handlerToggleActive(record.id, active, record.start_time, record.end_time)}
                />
            ),
        },
        {
            title: t("vch.action"),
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
                        color="cyan" 
                        variant="solid" 
                        icon={<EyeOutlined />} 
                        onClick={() => goToSaleDetailPage(record.id)} >
                    </Button>
                    
                    <Button
                        color="warning"
                        variant="solid"
                        icon={<FormOutlined />}
                        onClick={() => {
                            console.log("Editing record:", record);
                            // Chuẩn hóa dữ liệu trước khi set vào form
                            const formData = {
                                ...record,
                                start_time: record.start_time ? dayjs(record.start_time) : null,
                                end_time: record.end_time ? dayjs(record.end_time) : null,
                                active: record.active, // Chuyển 1/0 thành true/false
                            };
                            setEditData(record);
                            setImage(record.image || null);
                            form.setFieldsValue(formData);
                            setFileList(record.image ? [{ uid: '-1', name: 'image', status: 'done', url: record.image }] : []);
                            showDrawer();
                        }}
                    />
                </Space>
            ),
        },
    ];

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
                    let res = await saleApi.deleteSoft(id);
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
            let res = await saleApi.deleteMulti(ids.join(','));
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
            const activeValue = active ? "1" : "0"; // Chuyển boolean thành chuỗi
            const currentDateTime = new Date(); // Lấy ngày + giờ hiện tại
    
            // Chuẩn hóa định dạng thời gian (GMT+7)
            const parseDate = (dateStr) => {
                if (!dateStr) return null;
                // Không thêm "Z", xử lý thời gian local (GMT+7)
                const parsed = new Date(dateStr);
                return isNaN(parsed.getTime()) ? null : parsed;
            };
    
            const start = parseDate(currentStartDate);
            const end = parseDate(currentEndDate);
    
            // Kiểm tra định dạng thời gian hợp lệ
            if (!start || !end) {
                message.error("Định dạng ngày bắt đầu hoặc kết thúc không hợp lệ!");
                return;
            }
    
            // Log để debug
            console.log({
                id,
                activeValue,
                start: start.toISOString(),
                end: end.toISOString(),
                currentDateTime: currentDateTime.toISOString()
            });
    
            // Kiểm tra nếu cố bật sale
            if (activeValue === "1") {
                // Kiểm tra thời gian kết thúc
                if (end < currentDateTime) {
                    console.log(`Sale ${id} đã hết hạn`);
                    message.error("Chương trình Sale đã kết thúc! Vui lòng xem lại thời gian.");
                    return;
                }
    
                // Kiểm tra thời gian hợp lệ
                if (start <= currentDateTime && end >= currentDateTime) {
                    // Kiểm tra trùng lặp
                    console.log(`Sale ${id}: Kiểm tra trùng lặp`);
                    const activeSales = await saleApi.getAllsaleActive();
                    const hasOverlap = activeSales?.data?.some(sale => {
                        if (sale.id === id) return false;
                        const saleStart = parseDate(sale.start_time);
                        const saleEnd = parseDate(sale.end_time);
    
                        if (!saleStart || !saleEnd) {
                            console.warn(`Sale ${sale.id} có định dạng ngày không hợp lệ`);
                            return false;
                        }
    
                        return (start <= saleEnd && end >= saleStart);
                    });
    
                    if (hasOverlap) {
                        message.error("Đã có một chương trình sale đang chạy trong khoảng thời gian này!");
                        return;
                    }
                } else if (start > currentDateTime) {
                    console.log(`Sale ${id}: Chưa bắt đầu, cho phép bật`);
                    // Sale chưa bắt đầu, cho phép bật
                } else {
                    message.error("Bạn cần sửa lại ngày bắt đầu và kết thúc trước khi bật Sale!");
                    return;
                }
            }
    
            // Kiểm tra khi tắt sale
            if (activeValue === "0") {
                if (end < currentDateTime) {
                    console.log(`Sale ${id}: Không thể tắt vì đã hết hạn`);
                    message.error("Không thể tắt Sale khi ngày và giờ kết thúc đã qua!");
                    return;
                }
            }
    
            // Gửi request cập nhật
            console.log(`Sale ${id}: Gửi request cập nhật, activeValue=${activeValue}`);
            let res = await saleApi.update(id, { active: activeValue });
            console.log(`Sale ${id}: API Response`, res);
    
            if (res && res.success) {
                message.success("Cập nhật thành công!");
            } else {
                message.error("Cập nhật thất bại! Vui lòng kiểm tra lại.");
            }
            fetchData(pagination.current, pagination.pageSize);
        } catch (error) {
            console.error(`Lỗi cập nhật sale ${id}:`, error);
            if (error.response) {
                message.error(`Cập nhật thất bại: ${error.response.data.message || "Lỗi không xác định"}`);
            } else {
                message.error("Cập nhật thất bại! Vui lòng thử lại.");
            }
        }
    };



    const defaultCheckedList = columns.map((item) => item.key);
    const [checkedList, setCheckedList] = useState(JSON.parse(localStorage.getItem('checkedList'))?.listSale || defaultCheckedList);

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
        setFileList([]);
        setEditData(null);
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

    const handlerSearch = (value) => {
        fetchData(pagination.current, pagination.pageSize, `&${filterName}=${value}`);
    };

    const handleFinishFailed = (errorInfo) => {
        console.log("Validation Failed:", errorInfo);
    };

    const handleSubmit = async (values) => {
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("name", values.name);
            formData.append("description", values.description);
            formData.append("start_time", dayjs(values.start_time).format("YYYY-MM-DD HH:mm:ss"));
            formData.append("end_time", dayjs(values.end_time).format("YYYY-MM-DD HH:mm:ss"));
            formData.append("active", values.active ? 1 : 0);

            // if (imageFile instanceof File) {
            //     formData.append("image", imageFile);
            // }

            console.log("Dữ liệu gửi đi:", [...formData.entries()]);
            let res;

            if (editData) {
                formData.append("_method", "PUT");
                res = await saleApi.updateFull(editData.id, formData);
            } else {
                res = await saleApi.create(formData);
            }

            if (res && res.success) {
                message.success(res.message);
                form.resetFields();
                setImageFile(null);
                setFileList([]);
                fetchData(pagination.current, pagination.pageSize);
            } else {
                message.error(res.message || "Thao tác thất bại!");
            }
        } catch (error) {
            console.error("Submit error:", error);
            message.error(error.message || "Thao tác thất bại!");
        } finally {
            setLoading(false);
            onClose();
        }
    };

    const beforeUpload = (file) => {
        const isImage = file.type.startsWith("image/");
        if (!isImage) {
            message.error("Only image files are allowed!");
            return false;
        }
        setImageFile(file);
        return false;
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



    const goToSaleSalePage = (path) => {
        navigate(`/admin/sales/${path}`);
    };

    // const goToSaleDetailPage = (id) => {
    //     console.log("Navigating to:", `/admin/sales/${id}`);
    //     navigate(`/admin/sales/${id}`);
    // };

    return (
        <div className='bg-white p-5 dark:bg-[#2E3248]'>
            <h1 className='text-2xl font-semibold mb-5 dark:text-white'>{t('sales.title')}</h1>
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
                        <Select
                            defaultValue={t("vch.filter")}
                            options={options.filter((item) => ['name', 'description'].includes(item.value))}
                            onChange={(value) => setFilterName(value)}
                            className='w-[150px]'
                        />
                        <Search
                            placeholder={t("vch.inputSearch")}
                            onSearch={(value) => handlerSearch(value)}
                            style={{ width: 200 }}
                        />
                    </Space.Compact>
                 
                    
                    <Button type="primary" icon={<DeleteOutlined />} onClick={() =>  goToSaleSalePage('trash')}>
                        {t("vch.trashCan")}
                    </Button>
                </div>
                <div className='flex gap-2'>
                    <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
                    <Button type="primary" onClick={() => { form.resetFields(); showDrawer(); }}>
                        <IonIcon icon={duplicateOutline} className="text-lg" />
                        {t("vch.create")}
                    </Button>
                 
                </div>
            </div>
            <Modal
                title={t("vch.viewColumns")}
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
            >
                <Checkbox.Group
                    value={checkedList}
                    options={options}
                    onChange={(value) => {
                        setCheckedList(value);
                        let checkedList = JSON.parse(localStorage.getItem('checkedList')) || {};
                        checkedList.listSale = value;
                        localStorage.setItem('checkedList', JSON.stringify(checkedList));
                    }}
                    className='grid grid-cols-2 gap-5'
                />
            </Modal>
            <Table
                loading={saleLoading}
                rowSelection={{
                    type: 'checkbox',
                    onChange: (selectedRowKeys, selectedRows) => {
                        setSelectedRowKeys(selectedRowKeys);
                    }
                }}
                columns={newColumns}
                dataSource={data.sales?.map((sale) => ({
                    ...sale,
                    key: sale.id,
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
                styles={{
                    body: {
                        paddingBottom: 80,
                    },
                }}
            >
                <Form
                    layout="vertical"
                    onFinish={handleSubmit}
                    onFinishFailed={handleFinishFailed}
                    form={form}
                    initialValues={{ active: false }}
                >
                    <Form.Item
                        name="name"
                        label={t("vch.name")}
                        rules={[{ required: true, message: "Please enter name" }]}
                    >
                        <Input placeholder="Enter Name" />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={24}>
                            <Form.Item
                                name="description"
                                label={t("vch.description")}
                                rules={[{ required: true, message: "Please enter description" }]}
                            >
                                <Input.TextArea rows= {4} placeholder="Enter description" />
                            </Form.Item>
                        </Col>
                    </Row>
                    {/* <Form.Item
                        name="start_time"
                        label="Thời gian bắt đầu"
                        rules={[
                            ({ getFieldValue }) => ({
                                async validator(_, value) {
                                    if (!value) {
                                        return Promise.reject(new Error("Chọn thời gian bắt đầu!"));
                                    }
                                    const isValid = dayjs(value).isValid();
                                    if (!isValid) {
                                        return Promise.reject(new Error("Định dạng thời gian không hợp lệ!"));
                                    }
                                    if (dayjs(value).isBefore(dayjs())) {
                                        return Promise.reject(new Error("Thời gian bắt đầu không được nhỏ hơn thời gian hiện tại!"));
                                    }
                                    try {
                                        const res = await saleApi.getAllsaleActive();
                                        const allSales = Array.isArray(res) ? res : res?.data || [];
                                        const currentSaleId = getFieldValue("id") || null;
                                        const activeSales = allSales.filter(sale => Number(sale.active) === 1 && (!currentSaleId || sale.id !== currentSaleId));
                                        if (activeSales.length === 0) {
                                            return Promise.resolve();
                                        }
                                        const inputStartTime = dayjs(value);
                                        const inputEndTime = getFieldValue("end_time");
                                        if (!inputEndTime || !dayjs(inputEndTime).isValid() || dayjs(inputEndTime).isSameOrBefore(inputStartTime)) {
                                            return Promise.resolve();
                                        }
                                        const conflict = activeSales.some(sale => {
                                            const saleStartTime = dayjs(sale.start_time);
                                            const saleEndTime = dayjs(sale.end_time);
                                            const isOverlapping =
                                                (inputStartTime.isSame(saleStartTime) || inputStartTime.isAfter(saleStartTime)) &&
                                                (inputStartTime.isSame(saleEndTime) || inputStartTime.isBefore(saleEndTime)) ||
                                                (dayjs(inputEndTime).isSame(saleStartTime) || dayjs(inputEndTime).isAfter(saleStartTime)) &&
                                                (dayjs(inputEndTime).isSame(saleEndTime) || dayjs(inputEndTime).isBefore(saleEndTime)) ||
                                                (inputStartTime.isSameOrBefore(saleStartTime) && dayjs(inputEndTime).isSameOrAfter(saleEndTime)) ||
                                                (saleStartTime.isSameOrBefore(inputStartTime) && saleEndTime.isSameOrAfter(dayjs(inputEndTime)));
                                            return isOverlapping;
                                        });
                                        if (conflict) {
                                            return Promise.reject(new Error("Khoảng thời gian này trùng với một chương trình sale đang hoạt động!"));
                                        }
                                        return Promise.resolve();
                                    } catch (err) {
                                        console.error("Lỗi kiểm tra trùng lặp:", err);
                                        return Promise.reject(new Error("Lỗi kiểm tra trùng lặp, vui lòng thử lại."));
                                    }
                                },
                            }),
                        ]}
                    >
                        <DatePicker
                            showTime
                            format="YYYY-MM-DD HH:mm:ss"
                            placeholder="Chọn thời gian bắt đầu"
                        />
                    </Form.Item> */}
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                            name="start_time"
                            label={t("vch.startDate")}
                            rules={[
                                ({ getFieldValue }) => ({
                                async validator(_, value) {
                                    if (!value) {
                                    return Promise.reject(new Error("Chọn thời gian bắt đầu!"));
                                    }

                                    const isValid = dayjs(value).isValid();
                                    if (!isValid) {
                                    return Promise.reject(new Error("Định dạng thời gian không hợp lệ!"));
                                    }

                                    if (dayjs(value).isBefore(dayjs())) {
                                    return Promise.reject(new Error("Thời gian bắt đầu không được nhỏ hơn thời gian hiện tại!"));
                                    }

                                    try {
                                    const res = await saleApi.getAllsaleActive();
                                    const allSales = Array.isArray(res) ? res : res?.data || [];
                                    const currentSaleId = getFieldValue("id") || null;

                                    const activeSales = allSales.filter(sale =>
                                        Number(sale.active) === 1 && (!currentSaleId || sale.id !== currentSaleId)
                                    );

                                    const conflict = activeSales.some(sale => {
                                        const inputTime = dayjs(value);
                                        const startTime = dayjs(sale.start_time);
                                        const endTime = dayjs(sale.end_time);

                                        return (
                                        (inputTime.isSame(startTime) || inputTime.isAfter(startTime)) &&
                                        (inputTime.isSame(endTime) || inputTime.isBefore(endTime))
                                        );
                                    });

                                    if (conflict) {
                                        return Promise.reject(new Error("Thời gian bắt đầu nằm trong khoảng của chương trình sale đang hoạt động!"));
                                    }

                                    return Promise.resolve();
                                    } catch (err) {
                                    if (err.response?.data?.message) {
                                        return Promise.reject(new Error(`Lỗi từ API: ${err.response.data.message}`));
                                    }
                                    return Promise.reject(new Error("Lỗi kiểm tra trùng lặp, vui lòng thử lại."));
                                    }
                                },
                                }),
                            ]}
                            >
                            <DatePicker
                                showTime
                                format="YYYY-MM-DD HH:mm:ss"
                                placeholder={t("vch.chontgbatdau")}
                            />
                            </Form.Item>
                        </Col>

                        <Col span={12}>
                            <Form.Item
                            name="end_time"
                            label={t("vch.endDate")}
                            dependencies={["start_time"]}
                            rules={[
                                ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value) {
                                    return Promise.reject("Vui lòng nhập ngày kết thúc!");
                                    }

                                    const isValid = dayjs(value, "YYYY-MM-DD HH:mm:ss", true).isValid();
                                    if (!isValid) return Promise.reject("Định dạng ngày không hợp lệ!");

                                    const startDate = getFieldValue("start_time");
                                    if (startDate && dayjs(value).isBefore(dayjs(startDate))) {
                                    return Promise.reject("Ngày kết thúc phải lớn hơn ngày bắt đầu!");
                                    }

                                    return Promise.resolve();
                                },
                                }),
                            ]}
                            >
                            <DatePicker
                                showTime
                                format="YYYY-MM-DD HH:mm:ss"
                                placeholder={t("vch.chontgketthuc")}
                            />
                            </Form.Item>
                        </Col>
                        </Row>

                    <Form.Item
                        name="active"
                        label={t("vch.active")}
                        valuePropName="checked"
                    >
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

export default ListSale;
