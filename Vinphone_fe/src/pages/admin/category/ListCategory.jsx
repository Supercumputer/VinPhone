import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Image, Switch, Drawer, Form, Upload, Tag, Typography, Tooltip } from 'antd';
import { useEffect, useRef, useState,useMemo } from 'react';
import { DownOutlined, SettingOutlined, FormOutlined, DeleteOutlined, UploadOutlined, SortAscendingOutlined, SortDescendingOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { duplicateOutline } from 'ionicons/icons';
import { IonIcon } from '@ionic/react';
import categoryApi from '../../../api/categoryApi';
import brandApi from '../../../api/brandApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import ParentCategorySelect from './ParentCategorySelect';
import { capitalizeFirstLetter } from '../../../utils/formatText';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import confirmAction from '../../../utils/showAlert';
import { createStyles } from 'antd-style';
import usePusherListener from '../../../hooks/shared/usePusherListener';
const { Search } = Input;

const useStyle = createStyles(({ css, token }) => {
  const { antCls } = token;
  return {
    customTable: css`
      ${antCls}-table {
        ${antCls}-table-container {
          ${antCls}-table-body,
          ${antCls}-table-content {
            scrollbar-width: thin;
            scrollbar-color: #eaeaea transparent;
            scrollbar-gutter: stable;
          }
        }
      }
    `,
  };
});



function ListCategory() {
  const { t } = useTranslation('admin');
  const items = [
    {
      label: t("vch.deleteItem"),
      key: '1',
      icon: <DeleteOutlined />,
    },
  ];
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { styles } = useStyle();
  const [brands, setBrands] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [filterName, setFilterName] = useState('name');
  const [selectedParent, setSelectedParent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState('asc');
  const firstRender = useRef(true);

  const { pagination, setPagination } = usePagination(0, 10);
  const { data, loading: categoryLoading, fetchData } = useFetchData(categoryApi.getAll, [], setPagination);

  const goToCategoryPage = (path) => {
    navigate(`/admin/categories/${path}`);
  };
  console.log(data);
  const fetchBrands = async () => {
    try {
      const res = await brandApi.getAll();
      if (res?.success && Array.isArray(res.data?.brands)) {
        const validBrands = res.data.brands.map((brand) => ({
          value: brand.id,
          label: brand.name,
        }));
        setBrands(validBrands);
      } else {
        throw new Error('Dữ liệu thương hiệu không hợp lệ!');
      }
    } catch (error) {
      console.error('Lỗi khi lấy thương hiệu:', error);
      message.error('Không thể lấy danh sách thương hiệu!');
      setBrands([]);
    }
  };

  useEffect(() => {
    fetchBrands();
    fetchData(pagination.current, pagination.pageSize);
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    fetchData(pagination.current, pagination.pageSize);
  }, [pagination.current, pagination.pageSize]);

  const columns = [
    {
      title: 'STT',
      dataIndex: 'stt',
      key: 'stt',
      fixed: 'left',
      width: 50,
      render: (text, record, index) => index + 1,
    },
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 50,
      render: (id) => <Typography.Text>{id}</Typography.Text>,
    },
    {
      title: t("sp.dmcha"),
      dataIndex: 'parent.name',
      key: 'parent.name',
      width: 150,
      render: (parentName) => (
        <Typography.Text>{parentName || 'Không có danh mục cha'}</Typography.Text>
      ),
    },
    {
      title: t("vch.name"),
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text) => (
        <Typography.Text className="text-blue-500 font-medium line-clamp-2">
          {capitalizeFirstLetter(text)}
        </Typography.Text>
      ),
      sorter: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
    },
    {
      title: t("vch.image"),
      dataIndex: 'image',
      key: 'image',
      width: 100,
      render: (image) => (
        <Image src={image} alt="Hình ảnh danh mục" width={50} style={{ borderRadius: 8 }} />
      ),
    },
    {
      title: t("vch.description"),
      dataIndex: 'description',
      key: 'description',
      width: 300,
      render: (text) => <Typography.Text className="line-clamp-2">{text}</Typography.Text>,
    },
    {
      title: t("sidebar.brands"),
      dataIndex: 'brands',
      key: 'brands',
      width: 200,
      render: (brands) =>
        brands.map((brand) => (
          <Tag color="blue" key={brand.id}>
            {brand.name}
          </Tag>
        )),
    },
    {
      title: t("vch.active"),
      dataIndex: 'active',
      key: 'active',
      width: 100,
      render: (active, record) => (
        <Switch
          checked={active}
          onChange={async (checked) => {
            try {
              const res = await categoryApi.update(record.id, { active: checked ? 1 : 0 });
              if (res?.success) {
                message.success('Cập nhật trạng thái thành công!');
                fetchData(pagination.current, pagination.pageSize);
              } else {
                message.error('Không thể cập nhật trạng thái!');
              }
            } catch (error) {
              message.error('Không thể cập nhật trạng thái!');
            }
          }}
        />
      ),
    },
    {
      title: t("vch.action"),
      key: 'action',
      fixed: 'right',
      width: 150,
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
              form.setFieldsValue({
                ...record,
                parent_id: record.parent?.id || null,
                brands: record.brands?.map((brand) => brand.id) || [],
              });
              setImage(record.image);
              setSelectedBrands(record.brands?.map((brand) => brand.id) || []);
              setSelectedParent(record.parent?.id || null);
            }}
          />
        </Space>
      ),
    },
  ];

  const defaultCheckedList = columns.map((item) => item.key);
  const [checkedList, setCheckedList] = useState(
    JSON.parse(localStorage.getItem('checkedList'))?.listCategory || defaultCheckedList
  );

  const newColumns = columns.map((item) => ({
    ...item,
    hidden: !checkedList.includes(item.key),
  }));

  const categoriesEvent = useMemo(() => [
                  "categories.updated",
                  "categories.created",
                  "categories.deleted",
                  "categories.deletedByIds",
                  "categories.softDelete",
                  "categories.restore",
                  "categories.restoreByIds",
                  "categories.deleteByIds",
                  "categories.getTrashs"
              ], []);
              usePusherListener(fetchData, "categories", categoriesEvent);

  const options = columns.map(({ key, title }) => ({
    label: title,
    value: key,
  }));


  const handlerSearch = (value) => {
    fetchData(pagination.current, pagination.pageSize, `&${filterName}=${value}`);
  };


  const toggleSortOrder = () => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newOrder);
    if (sortField) {
      fetchData(pagination.current, pagination.pageSize, null, `${sortField}_${newOrder}`);
    }
  };

  const handlerDeleteSoft = async (id) => {
    await confirmAction({
      title: t("vch.areYouSure"),
      text:  t("vch.thisActionCannot"),
      confirmButtonText: t("vch.yesDelete"),
      onConfirm: async () => {
        try {
          const res = await categoryApi.deleteSoft(id);
          if (res?.success) {
            Swal.fire({
              title: t("vch.delete"),
              text: t("vch.hasBeenDelete"),
              icon: 'success',
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title:t("vch.error"),
              text: t("vch.wentWrong"),
              icon: 'error',
            });
          }
        } catch (error) {
          Swal.fire({
            title:t("vch.error"),
            text: t("vch.wentWrong"),
            icon: 'error',
          });
        }
      },
    });
  };

  const handlerDeleteMultiple = async (ids) => {
    if (ids.length === 0) {
      message.error(t("vch.tbDeleteAll"));
      return;
    }
    await confirmAction({
      title: t("vch.areYouSure"),
      text: t("vch.thisActionCannot"),
      confirmButtonText: t("vch.yesDelete"),
      onConfirm: async () => {
        try {
          const res = await categoryApi.deleteMulti(ids.join(','));
          if (res?.success) {
            Swal.fire({
              title: t("vch.delete"),
              text: t("vch.hasBeenDelete"),
              icon: 'success',
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title: t("vch.error"),
              text: t("vch.wentWrong"),
              icon: 'error',
            });
          }
        } catch (error) {
          Swal.fire({
            title: t("vch.error"),
            text: t("vch.wentWrong"),
            icon: 'error',
          });
        }
      },
    });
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
    setSelectedBrands([]);
    setSelectedParent(null);
  };

  const beforeUpload = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('Chỉ được phép tải lên tệp hình ảnh!');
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

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      const selectedBrands = Array.isArray(values.brands) ? values.brands : [];
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('description', values.description);
      formData.append('active', values.active ? 1 : 0);
      formData.append('parent_id', values.parent_id ?? '');

      if (imageFile instanceof File) {
        formData.append('image', imageFile);
      }

      if (editData) {
        if (selectedBrands.length === 0) {
          formData.append('clear_brands', '1');
        } else {
          selectedBrands.forEach((id) => {
            formData.append('brands[]', id);
          });
        }
        formData.append('_method', 'PUT');
        var response = await categoryApi.updateFull(editData.id, formData);
      } else {
        selectedBrands.forEach((id) => {
          formData.append('brands[]', id);
        });
        var response = await categoryApi.create(formData);
      }

      if (response?.success) {
        message.success(response.message || 'Thao tác thành công!');
        form.resetFields();
        setImageFile(null);
        setSelectedBrands([]);
        setFileList([]);
        setImage(null);
        fetchData(pagination.current, pagination.pageSize);
        onClose();
      } else {
        message.error(response.message || 'Đã xảy ra lỗi!');
      }
    } catch (error) {
      console.error('Lỗi khi gửi danh mục:', error);
      message.error(error.response?.data?.message || 'Không thể thực hiện thao tác');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDrawer = () => {
    form.resetFields();
    setSelectedParent(null);
    setSelectedBrands([]);
    setImage(null);
    setFileList([]);
    setEditData(null);
    setOpen(true);
  };

  return (
    <div className="bg-white p-5 dark:bg-[#2E3248]">
      <h1 className="text-2xl font-semibold mb-5 dark:text-white">{t('categories.title')}</h1>

      <div className="flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white">
        <div className="flex gap-3">
          <Dropdown menu={menuProps}>
            <Button>
              <Space>
              {t("vch.actions")}<DownOutlined />
              </Space>
            </Button>
          </Dropdown>
          <Select
            defaultValue={t("vch.filter")}
            options={options.filter((item) => ['name', 'description'].includes(item.value))}
            onChange={setFilterName}
            className="w-[150px]"
          />
          <Search
            placeholder={t("vch.inputSearch")}
            onSearch={handlerSearch}
            className="w-[200px]"
            allowClear
          />
          <Button type="primary" icon={<DeleteOutlined />} onClick={() => goToCategoryPage('trash')}>
          {t("vch.trashCan")}
          </Button>
        </div>
        <div className="flex gap-3">
          <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
          <Button type="primary" onClick={handleOpenDrawer}>
            <IonIcon icon={duplicateOutline} className="text-lg" /> {t("vch.create")}
          </Button>
        </div>
      </div>

      <Modal title={t("vch.viewColumns")}  open={isModalOpen} onCancel={handleCancel} footer={null}>
        <Checkbox.Group
          value={checkedList}
          options={options}
          onChange={(value) => {
            setCheckedList(value);
            let checkedList = JSON.parse(localStorage.getItem('checkedList')) || {};
            checkedList.listCategory = value;
            localStorage.setItem('checkedList', JSON.stringify(checkedList));
          }}
          className="grid grid-cols-2 gap-5"
        />
      </Modal>

      <Table
        className={styles.customTable}
        loading={categoryLoading}
        rowSelection={{
          type: 'checkbox',
          onChange: (selectedRowKeys) => {
            setSelectedRowKeys(selectedRowKeys);
          },
        }}
        columns={newColumns}
        dataSource={data.categories?.map((category) => ({
          ...category,
          key: category.id,
        }))}
        scroll={{ x: 'max-content' }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          pageSizeOptions: ['5', '10', '20', '50'], // Sửa: Thêm mảng tùy chọn kích thước trang
          showTotal: (total, range) => `${range[0]}-${range[1]} / ${total} mục`,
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
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="parent_id" label={t("sp.dmcha")}>
            <ParentCategorySelect
              value={selectedParent}
              onChange={(value) => {
                setSelectedParent(value);
                form.setFieldsValue({ parent_id: value });
              }}
              form={form}
              currentCategoryId={editData?.id}
            />
          </Form.Item>
          <Form.Item
            name="name"
            label={t("sp.tendm")}
            rules={[{ required: true, message: 'Vui lòng nhập tên danh mục' }]}
          >
            <Input placeholder={t("sp.nhaptendm")} />
          </Form.Item>
          <Form.Item
            name="description"
            label={t("vch.description")}
            rules={[{ required: true, message: 'Vui lòng nhập mô tả' }]}
          >
            <Input.TextArea rows={4} placeholder={t("vch.inputDescription")} />
          </Form.Item>
          <Form.Item
            name="image"
            label={t("vch.image")}
           
          >
            <Upload
              listType="picture"
              beforeUpload={beforeUpload}
              maxCount={1}
              fileList={fileList}
              onChange={handleUploadChange}
            >
              <Button icon={<UploadOutlined />}>{t("sp.tailen")}</Button>
            </Upload>
          </Form.Item>
          {image && (
            <Image src={image} alt="Hình ảnh danh mục" width={150} className="mb-5" />
          )}
          <Form.Item name="brands" label={t("sidebar.brands")} initialValue={[]}>
            <Select
              mode="multiple"
              allowClear
              placeholder={t("sp.chonbrand")}
              value={selectedBrands}
              onChange={(value) => {
                setSelectedBrands(value || []);
                form.setFieldsValue({ brands: value || [] });
              }}
              options={brands}
            />
          </Form.Item>
          <Form.Item
            name="active"
            label={t("vch.active")}
            valuePropName="checked"
            initialValue={false}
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

export default ListCategory;