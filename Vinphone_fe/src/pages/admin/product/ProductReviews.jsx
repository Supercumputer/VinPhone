import { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Select,
  DatePicker,
  Button,
  Rate,
  Input,
  Spin,
  Tag,
  Empty,
  Checkbox,
  Modal,
  Typography,
  Tooltip,
  Pagination,
} from 'antd';
import { Link } from 'react-router-dom';
import { EyeOutlined, SearchOutlined, SettingOutlined, ReloadOutlined } from '@ant-design/icons';
import { debounce } from 'lodash';
import productApi from '../../../api/productApi';
import { ImageWithFallback } from '../../../components/admin';
import { createStyles } from 'antd-style';
import { useTranslation } from 'react-i18next';

const { RangePicker } = DatePicker;
const { Option } = Select;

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
    actionBar: css`
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
      .dark & {
        background: #25293c;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      }
    `,
    filterGroup: css`
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      align-items: center;
    `,
    actionGroup: css`
      display: flex;
      gap: 12px;
      align-items: center;
    `,
  };
});

const ProductReviews = () => {
  const { t } = useTranslation("admin");

  const { styles } = useStyle();
  const [data, setData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [maxRating, setMaxRating] = useState(null);
  const [dateFilter, setDateFilter] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [checkedList, setCheckedList] = useState([]);

  const columns = [
    {
      title: 'STT',
      dataIndex: 'index',
      key: 'index',
      fixed: 'left',
      width: 50,
      render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
    },
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 50,
      render: (id) => <Typography.Text>{id}</Typography.Text>,
    },
    {
      title: t("vch.image"),
      dataIndex: 'img_path',
      key: 'img_path',
      width: 80,
      render: (image) => <ImageWithFallback src={image} alt="Hình ảnh sản phẩm" width={50} style={{ borderRadius: 8 }} />,
    },
    {
      title: t("vch.name"),
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text) => (
        <Typography.Text className="text-blue-500 font-medium line-clamp-2">{text}</Typography.Text>
      ),
    },
    {
      title: t("sp.danhgiatb"),
      dataIndex: 'reviews_avg_rating',
      key: 'reviews_avg_rating',
      width: 200,
      render: (rating, record) => (
        <>
          <Rate disabled value={rating} />
          <Tag color="blue">{rating?.toFixed(1) || 0} ★ ({record.reviews_count || 0} đánh giá)</Tag>
        </>
      ),
    },
    {
      title: t("sp.soluotdg"),
      dataIndex: 'reviews_count',
      key: 'reviews_count',
      width: 120,
      render: (count) => <Tag color="green">{count || 0} lượt</Tag>,
    },
    {
      title: t("vch.createdAt"),
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (date) => (date ? new Date(date).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '-'),
    },
    {
      title: t("vch.action"),
      key: 'action',
      fixed: 'right',
      width: 100,
      render: (_, record) => (
        <Link to={`/admin/products/reviews/${record.id}`}>
          <Button type="primary" icon={<EyeOutlined />} />
        </Link>
      ),
    },
  ];

  const defaultCheckedList = columns.map((item) => item.key);
  useEffect(() => {
    setCheckedList(JSON.parse(localStorage.getItem('checkedList'))?.listProductReviews || defaultCheckedList);
  }, []);

  const newColumns = columns.map((item) => ({
    ...item,
    hidden: !checkedList.includes(item.key),
  }));

  const options = columns.map(({ key, title }) => ({
    label: title,
    value: key,
  }));

  // Debounce search term
  useEffect(() => {
    const handler = debounce(() => setDebouncedSearchTerm(searchTerm), 500);
    handler();
    return () => handler.cancel();
  }, [searchTerm]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const filters = {
        name: debouncedSearchTerm || '',
        max_rating: maxRating ?? null,
        start_date: dateFilter && Array.isArray(dateFilter) && dateFilter.length === 2 ? dateFilter[0].format('YYYY-MM-DD') : null,
        end_date: dateFilter && Array.isArray(dateFilter) && dateFilter.length === 2 ? dateFilter[1].format('YYYY-MM-DD') : null,
      };

      const response = await productApi.getProductReviews(currentPage, pageSize, filters);
      if (response?.success && Array.isArray(response.data)) {
        setData(response.data);
        setTotalItems(response.total || 0);
      } else {
        throw new Error('Dữ liệu API không hợp lệ!');
      }
    } catch (error) {
      console.error('🚨 Lỗi khi tải dữ liệu đánh giá sản phẩm:', error);
      setData([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearchTerm, maxRating, dateFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (totalItems > 0 && currentPage > Math.ceil(totalItems / pageSize)) {
      setCurrentPage(1);
    }
  }, [totalItems, pageSize]);

  const resetFilters = () => {
    setSearchTerm('');
    setDebouncedSearchTerm('');
    setMaxRating(null);
    setDateFilter([]);
    setCurrentPage(1);
  };

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="w-full mx-auto p-6 bg-white dark:bg-[#2E3248] shadow-md rounded-lg">
      <h1 className="text-2xl font-semibold mb-4 dark:text-white">{t("sidebar.product-reviews")}</h1>

      <div className={styles.actionBar}>
        <div className={styles.filterGroup}>
          <Tooltip title={t("sp.timkiemtheotensp")}>
            <Input
              placeholder={t("sp.timkiemsp")}
              className="w-72"
              prefix={<SearchOutlined />}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              allowClear
            />
          </Tooltip>
          <Tooltip title={t("sp.loctheosaotb")}>
            <Select
              placeholder={t("sp.loctheoss")}
              className="w-64"
              onChange={(value) => {
                setMaxRating(value || null);
                setCurrentPage(1);
              }}
              value={maxRating}
              allowClear
            >
              <Option value={5}>⭐⭐⭐⭐⭐ 5 sao</Option>
              <Option value={4}>⭐⭐⭐⭐ 4 sao</Option>
              <Option value={3}>⭐⭐⭐ 3 sao</Option>
              <Option value={2}>⭐⭐ 2 sao</Option>
              <Option value={1}>⭐ 1 sao</Option>
            </Select>
          </Tooltip>
          <Tooltip title={t("sp.loctheoktgt")}>
            <RangePicker
              onChange={(dates) => {
                setDateFilter(dates || []);
                setCurrentPage(1);
              }}
              format="DD/MM/YYYY"
              value={dateFilter}
              placeholder={[t("sp.tungay"), t("sp.denngay")]}
              className="w-64"
            />
          </Tooltip>
        </div>
        <div className={styles.actionGroup}>
          <Tooltip title={t("sp.lammoibl")}>
          </Tooltip>
          <Tooltip title={t("sp.cauhinhcotht")}>
            <Button
              type="primary"
              icon={<SettingOutlined />}
              onClick={showModal}
            />
          </Tooltip>
        </div>
      </div>

      <Modal title={t("vch.viewColumns")} open={isModalOpen} onCancel={handleCancel} footer={null}>
        <Checkbox.Group
          value={checkedList}
          options={options}
          onChange={(value) => {
            setCheckedList(value);
            let checkedList = JSON.parse(localStorage.getItem('checkedList')) || {};
            checkedList.listProductReviews = value;
            localStorage.setItem('checkedList', JSON.stringify(checkedList));
          }}
          className="grid grid-cols-2 gap-5"
        />
      </Modal>

      {loading ? (
        <div className="flex justify-center">
          <Spin size="large" />
        </div>
      ) : data.length === 0 ? (
        <Empty description={t("sp.kocodulieu")} />
      ) : (
        <>
          <Table
            className={styles.customTable}
            dataSource={data}
            columns={newColumns}
            pagination={false}
            rowKey="id"
            scroll={{ x: 'max-content' }}
          />
          <div className="flex justify-end mt-6">
            <Pagination
              current={currentPage}
              total={totalItems}
              pageSize={pageSize}
              onChange={setCurrentPage}
              showSizeChanger
              pageSizeOptions={['5', '10', '20', '50']}
              onShowSizeChange={(_, size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
              showTotal={(total, range) => `${range[0]}-${range[1]} / ${total} mục`}
              showQuickJumper
            />
          </div>
        </>
      )}
    </div>
  );
};

export default ProductReviews;