import { useState, useEffect } from "react";
import { Card, Row, Col, Select, DatePicker, message, Empty, Button, Table, Typography, Image, Modal, Form, InputNumber, App } from "antd";
import { ArrowDownOutlined, ArrowUpOutlined, BoxPlotOutlined, ShoppingCartOutlined, DollarOutlined, PlusOutlined } from "@ant-design/icons";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale, LineElement, PointElement } from "chart.js";
import { Pie, Bar, Line } from "react-chartjs-2";
import dayjs from "dayjs";
import statiscalApi from "../../../api/statiscalApi";
import saleApi from "../../../api/saleApi";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { ImageWithFallback } from "../../../components/admin";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "../../../utils/formatCurency";

// Đăng ký các thành phần Chart.js
ChartJS.register(ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale, LineElement, PointElement, ChartDataLabels);

const { Option } = Select;
const { RangePicker } = DatePicker;

// Màu sắc cho biểu đồ
const COLORS = [
  "#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF",
  "#FF9F40", "#C9CBDF", "#E7E9ED", "#7CB342", "#F06292",
  "#BA68C8", "#4DD0E1", "#FFD54F", "#9575CD", "#4DB6AC",
];

// Rút ngắn tên sản phẩm kèm biến thể
const shortenProductName = (name, variant = "", maxLength = 20) => {
  const fullName = variant ? `${name} (${variant})` : name;
  if (fullName.length <= maxLength) return fullName;
  return fullName.substring(0, maxLength - 3) + "...";
};

function StatisticalProduct() {
  const { t } = useTranslation('admin');
  const [timeRange, setTimeRange] = useState("month");
  const [isChartLoading, setIsChartLoading] = useState(false);
  const [inventoryFilter, setInventoryFilter] = useState("all");
  const [inventoryData, setInventoryData] = useState([]);
  const [sales, setSales] = useState([]);
  const [openSaleModal, setOpenSaleModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [form] = Form.useForm();

  const [data, setData] = useState({
    totalSold: 0,
    topSoldProducts: [],
    soldByCategory: [],
    topRevenueProducts: [],
    inventoryStatus: [],
    totalReturnedItems: 0,
    returnRate: 0,
  });

  // Lấy danh sách chương trình sale đang hoạt động
  const fetchSales = async () => {
    try {
      const res = await saleApi.getAllsaleActive();
      if (res.status === "success" && Array.isArray(res.data)) {
        setSales(res.data);
      } else {
        setSales([]);
        message.error(res.message || "Không có chương trình sale đang hoạt động");
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách chương trình sale:", error);
      message.error("Lỗi khi tải danh sách chương trình sale");
    }
  };

  // Lấy dữ liệu tồn kho từ API
  const fetchInventoryData = async (status = null) => {
    try {
      let inventory = [];
      if (status === "all") {
        const statuses = ["Sắp hết hàng", "Còn ít hàng", "Còn nhiều hàng"];
        const responses = await Promise.all(
          statuses.map(s => statiscalApi.getInventoryStatus(s))
        );
        responses.forEach(res => {
          if (res.success) {
            inventory = [...inventory, ...res.data];
          }
        });
      } else {
        const res = await statiscalApi.getInventoryStatus(status);
        if (res.success) {
          inventory = res.data;
        } else {
          message.error(res.message || "Lỗi khi tải dữ liệu tồn kho");
          return;
        }
      }
      if (status === "Còn nhiều hàng") {
        inventory = inventory.sort((a, b) => b.stock - a.stock);
      }
      setInventoryData(inventory);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu tồn kho:", error);
      message.error("Lỗi khi tải dữ liệu tồn kho");
    }
  };

  // Xử lý thêm sản phẩm vào sale
  const handleAddToSale = async (values) => {
    if (!selectedRecord) {
      message.error("Không xác định được sản phẩm!");
      return;
    }

    if (!selectedRecord.active) {
      message.error("Sản phẩm đã bị vô hiệu hóa, không thể thêm vào chương trình sale!");
      return;
    }

    if (!selectedRecord.product_id) {
      message.error("ID sản phẩm không hợp lệ!");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("product_id", selectedRecord.product_id);
      formData.append("discount_type", values.discount_type);
      formData.append("discount_value", values.discount_value);
      if (selectedRecord.variant_id) {
        formData.append("product_variant_id", selectedRecord.variant_id);
      }

      console.log("Dữ liệu gửi lên:", {
        sale_id: values.sale_id,
        product_id: selectedRecord.product_id,
        product_variant_id: selectedRecord.variant_id,
        discount_type: values.discount_type,
        discount_value: values.discount_value,
      });

      const res = await saleApi.addProductToSale(values.sale_id, formData);
      console.log("Phản hồi từ API:", res);

      if (res.success) {
        message.success("Thêm sản phẩm vào chương trình sale thành công!");
        form.resetFields();
        setOpenSaleModal(false);
        fetchInventoryData(inventoryFilter);
      } else {
        message.error(res.message || "Dữ liệu gửi lên không hợp lệ. Vui lòng kiểm tra lại!");
      }
    } catch (error) {
      console.error("Lỗi khi thêm sản phẩm vào sale:", error);
      message.error(error.response?.data?.message || "Lỗi hệ thống khi thêm sản phẩm vào sale");
    }
  };

  // Mở Modal thêm sale
  const showSaleModal = (record) => {
    setSelectedRecord(record);
    setOpenSaleModal(true);
  };

  // Đóng Modal
  const closeSaleModal = () => {
    setOpenSaleModal(false);
    setSelectedRecord(null);
    form.resetFields();
  };

  // Xử lý thay đổi khoảng thời gian
  const handleTimeChange = (value) => {
    setTimeRange(value);
    let startDate, endDate, timeRange;

    switch (value) {
      case "day":
        startDate = dayjs().startOf("day");
        endDate = dayjs().endOf("day");
        timeRange = "day";
        break;
      case "week":
        const today = dayjs();
        const weekday = today.day();
        startDate = today.subtract(weekday === 0 ? 6 : weekday - 1, "day").startOf("day");
        endDate = startDate.add(6, "day").endOf("day");
        timeRange = "week";
        break;
      case "month":
        startDate = dayjs().startOf("month");
        endDate = dayjs().endOf("month");
        timeRange = "month";
        break;
      case "year":
        startDate = dayjs().startOf("year");
        endDate = dayjs().endOf("year");
        timeRange = "year";
        break;
      case "custom":
        timeRange = "custom";
        return;
      default:
        return;
    }

    updateDataBasedOnTime(startDate, endDate, timeRange);
  };

  // Xử lý khoảng thời gian tùy chỉnh
  const handleCustomRangeChange = (dates) => {
    if (dates) {
      updateDataBasedOnTime(dates[0], dates[1], "custom");
    }
  };

  // Lấy dữ liệu thống kê từ API
  const updateDataBasedOnTime = async (
    startDate = dayjs().startOf("month"),
    endDate = dayjs().endOf("month"),
    timeRange = "month"
  ) => {
    setIsChartLoading(true);

    try {
      const from = startDate.format("YYYY-MM-DD");
      const to = endDate.format("YYYY-MM-DD");

      const res = await statiscalApi.statisticsProducts({
        params: { from, to, timeRange },
      });

      if (!res.success) return message.error("Lỗi khi tải dữ liệu thống kê");

      setData({
        totalSold: res.data.totalSold || 0,
        topSoldProducts: res.data.topSoldProducts || [],
        soldByCategory: res.data.soldByCategory || [],
        topRevenueProducts: res.data.topRevenueProducts || [],
        inventoryStatus: res.data.inventoryStatus || [],
        totalReturnedItems: res.data.totalReturnedItems || 0,
        returnRate: res.data.returnRate || 0,
      });

      await Promise.all([
        fetchInventoryData("all"),
        fetchSales(),
      ]);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu thống kê:", error);
      message.error("Lỗi khi tải dữ liệu thống kê");
    } finally {
      setIsChartLoading(false);
    }
  };

  // Xử lý thay đổi bộ lọc
  const handleFilterChange = (status) => {
    setInventoryFilter(status);
    fetchInventoryData(status);
  };

  // Lấy dữ liệu ban đầu
  useEffect(() => {
    updateDataBasedOnTime();
  }, []);

  // Dữ liệu và tùy chọn cho các biểu đồ
  const topSoldProductsChartData = {
    labels: data.topSoldProducts.map((product) =>
      shortenProductName(product.product_name, product.variant_name)
    ),
    datasets: [
      {
        label: t("tk.slban"),
        data: data.topSoldProducts.map((product) => parseInt(product.total_quantity) || 0),
        backgroundColor: COLORS[0],
        borderColor: COLORS[0],
        borderWidth: 1,
      },
    ],
  };

  const topSoldProductsOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top", labels: { font: { size: 12 } } },
      title: { display: true, text: t("tk.top5bc"), font: { size: 14 } },
      tooltip: {
        callbacks: {
          title: (context) => data.topSoldProducts[context[0].dataIndex]?.product_name + (data.topSoldProducts[context[0].dataIndex]?.variant_name ? ` (${data.topSoldProducts[context[0].dataIndex]?.variant_name})` : "") || "",
          label: (context) => `${context.dataset.label}: ${context.raw} ` + t("sp.spham"),
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: t("tk.slban"), font: { size: 12 } },
        ticks: { font: { size: 10 } },
      },
      x: {
        title: { display: true, text: t("sp.spham"), font: { size: 12 } },
        ticks: {
          font: { size: 10 },
          maxRotation: 45,
          minRotation: 45,
          autoSkip: false,
        },
      },
    },
  };

  const soldByCategoryChartData = {
    labels: data.soldByCategory.map((category) => category.category_name || t("tk.koxd")),
    datasets: [
      {
        label: t("tk.slban"),
        data: data.soldByCategory.map((category) => parseInt(category.total_quantity) || 0),
        backgroundColor: COLORS,
        borderColor: COLORS,
        borderWidth: 1,
      },
    ],
  };

  const soldByCategoryOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "right", labels: { font: { size: 12 } } },
      title: { display: true, text: t("tk.theodm"), font: { size: 14 } },
      tooltip: {
        callbacks: {
          label: (context) => `${context.label}: ${context.raw}` + t("sp.spham"),
        },
      },
      datalabels: {
        formatter: (value, context) => {
          const total = context.dataset.data.reduce((sum, val) => sum + val, 0);
          const percentage = ((value / total) * 100).toFixed(1);
          return total > 0 ? `${percentage}%` : "";
        },
        color: "#fff",
        font: { weight: "bold", size: 12 },
      },
    },
  };

  const topRevenueProductsChartData = {
    labels: data.topRevenueProducts.map((product) =>
      shortenProductName(product.product_name, product.variant_name)
    ),
    datasets: [
      {
        label: t("da.dtvnd"),
        data: data.topRevenueProducts.map((product) => parseFloat(product.total_revenue) || 0),
        borderColor: COLORS[2],
        backgroundColor: COLORS[2],
        fill: false,
        tension: 0.3,
      },
    ],
  };

  const topRevenueProductsOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top", labels: { font: { size: 12 } } },
      title: { display: true, text: t("tk.top5dt"), font: { size: 14 } },
      tooltip: {
        callbacks: {
          title: (context) => data.topRevenueProducts[context[0].dataIndex]?.product_name + (data.topRevenueProducts[context[0].dataIndex]?.variant_name ? ` (${data.topRevenueProducts[context[0].dataIndex]?.variant_name})` : "") || "",
          label: (context) =>
            `${context.dataset.label}: ${formatCurrency(context.raw)}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: t("da.dtvnd"), font: { size: 12 } },
        ticks: {
          font: { size: 10 },
          callback: (value) => formatCurrency(value),
        },
      },
      x: {
        title: { display: true, text: t("sp.spham"), font: { size: 12 } },
        ticks: {
          font: { size: 10 },
          maxRotation: 45,
          minRotation: 45,
          autoSkip: false,
        },
      },
    },
  };

  const inventoryStatusChartData = {
    labels: data.inventoryStatus.map((item) => item.status || t("tk.koxd")),
    datasets: [
      {
        label: t("tk.slsp"),
        data: data.inventoryStatus.map((item) => parseInt(item.count) || 0),
        backgroundColor: COLORS,
        borderColor: COLORS,
        borderWidth: 1,
      },
    ],
  };

  const inventoryStatusOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "right", labels: { font: { size: 12 } } },
      title: { display: true, text: t("tk.tonkho"), font: { size: 14 } },
      tooltip: {
        callbacks: {
          label: (context) => {
            const total = data.inventoryStatus.reduce((sum, item) => sum + parseInt(item.count || 0), 0);
            return `${context.label}: ${context.raw}` + " " +  t("sp.spham") + " " + `(${total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0}%)`;
          },
        },
      },
      datalabels: {
        formatter: (value, context) => {
          const total = context.dataset.data.reduce((sum, val) => sum + val, 0);
          const percentage = ((value / total) * 100).toFixed(1);
          return total > 0 ? `${percentage}%` : "";
        },
        color: "#fff",
        font: { weight: "bold", size: 12 },
      },
    },
  };

  // Hàm render biểu đồ hoặc trạng thái rỗng
  const renderChart = (chartData, options, ChartComponent, height = "300px") => {
    if (!chartData.labels || chartData.labels.length === 0) {
      return (
        <div style={{ height, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Empty description={t("tk.kocodl")} />
        </div>
      );
    }
    return <ChartComponent data={chartData} options={options} />;
  };

  // Cột cho bảng tồn kho
  const inventoryColumns = [
    {
      title: "ID",
      dataIndex: "product_id",
      key: "product_id",
      render: (text) => <Typography.Text className="text-gray-500">{text || "N/A"}</Typography.Text>,
    },
    {
      title: t("vch.image"),
      dataIndex: "img_path",
      key: "img_path",
      render: (img) => (
        <ImageWithFallback src={img} alt="product image" width={50} style={{ borderRadius: 8 }} />
      ),
    },
    {
      title: t("sp.tensp"),
      dataIndex: "product_name",
      key: "product_name",
      width: 300,
      render: (text, record) => (
        <div>
          <Typography.Text className="text-blue-500 font-medium">{text || "Không rõ"}</Typography.Text>
          {record.variant_name && (
            <Typography.Text className="font-medium">{` (${record.variant_name})`}</Typography.Text>
          )}
        </div>
      ),
    },
    {
      title: t("sp.sl"),
      dataIndex: "stock",
      key: "stock",
      render: (text) => <Typography.Text>{text || 0}</Typography.Text>,
    },
    {
      title: t("vch.price"),
      dataIndex: "price",
      key: "price",
      render: (text) => (
        <Typography.Text className="text-red-500 font-medium">{formatCurrency(text || 0)}</Typography.Text>
      ),
    },
    {
      title: t("vch.active"),
      dataIndex: "active",
      key: "active",
      render: (active) => (
        <span
          className={`text-sm font-medium ${active ? "text-green-500" : "text-red-500"}`}
        >
          {active ? t("da.danghd"): t("da.ngunghd")}
        </span>
      ),
    },
    {
      title: t("tk.themsale"),
      key: "sale",
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<PlusOutlined />}
          onClick={() => showSaleModal(record)}
        >
          {t("tk.themsale")}
        </Button>
      ),
    },
  ];

  return (
    <App>
      <div className="">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold dark:text-white">
            {t("tk.tksp")}
          </h2>
          <div className="flex space-x-4">
            <Select value={timeRange} onChange={handleTimeChange} style={{ width: 120 }} className="custom-select">
              <Option value="day">{t("da.homnay")}</Option>
              <Option value="week">{t("da.tuannay")}</Option>
              <Option value="month">{t("da.thangnay")}</Option>
              <Option value="year">{t("da.namnay")}</Option>
              <Option value="custom">{t("da.tuychon")}</Option>
            </Select>
            {timeRange === "custom" && (
              <RangePicker onChange={handleCustomRangeChange} format="YYYY-MM-DD" className="custom-range-picker" />
            )}
          </div>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Card
              className="shadow-md hover:shadow-lg transition-shadow "
              title={t("da.tongsospdb")}
              extra={<BoxPlotOutlined style={{ fontSize: 30, color: "#faad14" }} />}
            >
              <p className="text-xl font-bold dark:text-white">
                {data.totalSold || 0}
              </p>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Card
              className="shadow-md hover:shadow-lg transition-shadow"
              title={t("tk.sospbht")}
              extra={<ShoppingCartOutlined style={{ fontSize: 30, color: "#ff4d4f" }} />}
            >
              <p className="text-xl font-bold dark:text-white" >
                {data.totalReturnedItems || 0}
              </p>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Card
              className="shadow-md hover:shadow-lg transition-shadow"
              title={t("tk.tyleht")}
              extra={<DollarOutlined style={{ fontSize: 30, color: "#52c41a" }} />}
            >
              <p className="text-xl font-bold dark:text-white" >
                {data.returnRate.toFixed(2)}%
              </p>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card
              className="shadow-md"
              title={t("tk.top5bc")}
              loading={isChartLoading}
              style={{ borderRadius: "12px", height: "400px" }}
            >
              <div style={{ height: "300px" }}>
                {renderChart(topSoldProductsChartData, topSoldProductsOptions, Bar)}
              </div>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card
              className="shadow-md"
              title={t("tk.slbtheodm")}
              loading={isChartLoading}
              style={{ borderRadius: "12px", height: "400px" }}
            >
              <div style={{ height: "300px" }}>
                {renderChart(soldByCategoryChartData, soldByCategoryOptions, Pie)}
              </div>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card
              className="shadow-md"
              title={t("tk.top5dt")}
              loading={isChartLoading}
              style={{ borderRadius: "12px", height: "400px" }}
            >
              <div style={{ height: "300px" }}>
                {renderChart(topRevenueProductsChartData, topRevenueProductsOptions, Line)}
              </div>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card
              className="shadow-md"
              title={t("tk.tonkho")}
              loading={isChartLoading}
              style={{ borderRadius: "12px", height: "400px" }}
            >
              <div style={{ height: "300px" }}>
                {renderChart(inventoryStatusChartData, inventoryStatusOptions, Pie)}
              </div>
            </Card>
          </Col>
        </Row>

        <div className="mt-6">
          <Card className="shadow-md" style={{ borderRadius: "12px" }}>
            <h3 className="text-lg font-semibold mb-4" style={{ color: "#1a3c34" }}>
            {t("tk.dssptonkho")}
            </h3>
            <div className="flex space-x-2 mb-4">
              <Button
                type={inventoryFilter === "all" ? "primary" : "default"}
                onClick={() => handleFilterChange("all")}
              >
                {t("tk.all")}
              </Button>
              <Button
                type={inventoryFilter === "Sắp hết hàng" ? "primary" : "default"}
                onClick={() => handleFilterChange("Sắp hết hàng")}
              >
                {t("tk.saphh")}
              </Button>
              <Button
                type={inventoryFilter === "Còn ít hàng" ? "primary" : "default"}
                onClick={() => handleFilterChange("Còn ít hàng")}
              >
                {t("tk.conih")}
              </Button>
              <Button
                type={inventoryFilter === "Còn nhiều hàng" ? "primary" : "default"}
                onClick={() => handleFilterChange("Còn nhiều hàng")}
              >
                {t("tk.connh")}
              </Button>
            </div>
            <Table
              dataSource={inventoryData}
              columns={inventoryColumns}
              rowKey={(record) => `${record.product_id}-${record.variant_id || ""}`}
              pagination={{ pageSize: 5 }}
              loading={isChartLoading}
              className="custom-table"
              locale={{ emptyText: "Không có sản phẩm nào" }}
            />
          </Card>
        </div>

        <Modal
          title={<span className="text-lg font-semibold">{t("tk.themspvs")}</span>}
          open={openSaleModal}
          onCancel={closeSaleModal}
          footer={null}
          width={450}
          styles={{
            body: {
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
            },
          }}
        >
          <div className="w-full">
            <Typography.Text className="block text-gray-500 text-sm mb-4">
              {t("tk.ctsvack")}
            </Typography.Text>
            <Form
              layout="vertical"
              form={form}
              onFinish={handleAddToSale}
              onFinishFailed={(errorInfo) => console.log("Validation Failed:", errorInfo)}
            >
              <Form.Item
                name="sale_id"
                label={<span className="font-medium text-gray-700">{t("tk.choncts")}</span>}
                rules={[{ required: true, message: "Vui lòng chọn chương trình sale" }]}
              >
                <Select
                  placeholder={t("tk.choncts")}
                  className="rounded-md hover:border-blue-400 focus:border-blue-500 transition-all"
                >
                  {Array.isArray(sales) && sales.length > 0 ? (
                    sales.map(sale => (
                      <Option key={sale.id} value={sale.id}>
                        {sale.name} ({dayjs(sale.start_time).format("DD/MM/YYYY")} - {sale.end_time ? dayjs(sale.end_time).format("DD/MM/YYYY") : "N/A"})
                      </Option>
                    ))
                  ) : (
                    <Option disabled>{t("tk.kococts")}</Option>
                  )}
                </Select>
              </Form.Item>
              <Form.Item
                name="discount_type"
                label={<span className="font-medium text-gray-700">{t("vch.discountType")}</span>}
                rules={[{ required: true, message: "Vui lòng chọn loại giảm giá" }]}
              >
                <Select
                  placeholder={t("sp.chonloaigg")}
                  className="rounded-md hover:border-blue-400 focus:border-blue-500 transition-all"
                >
                  <Option value="percent">{t("tk.giamtpt")}</Option>
                  <Option value="fixed">{t("tk.giamtstcd")}</Option>
                </Select>
              </Form.Item>
              <Form.Item
                name="discount_value"
                label={<span className="font-medium text-gray-700">{t("vch.amount")}</span>}
                rules={[
                  { required: true, message: "Vui lòng nhập giá trị giảm giá" },
                  { type: "number", message: "Giá trị phải là số" },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (getFieldValue("discount_type") === "percent") {
                        if (value >= 0 && value <= 100) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error("Phần trăm giảm giá phải từ 0-100"));
                      }
                      if (value >= 0) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error("Giá trị giảm không được âm"));
                    },
                  }),
                ]}
              >
                <InputNumber
                  style={{ width: "100%" }}
                  placeholder={t("vch.inputDiscountValue")}
                  min={0}
                  max={form.getFieldValue("discount_type") === "percent" ? 100 : undefined}
                  className="rounded-md hover:border-blue-400 focus:border-blue-500 transition-all"
                />
              </Form.Item>
              <Form.Item className="text-center">
                <div className="flex justify-center gap-4">
                  <Button
                    type="default"
                    onClick={closeSaleModal}
                    className="rounded-md border-gray-300 text-gray-600 hover:bg-gray-100 hover:text-gray-800 transition-all"
                  >
                    {t("tk.huy")}
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    className="rounded-md bg-blue-600 hover:bg-blue-700 transition-all"
                  >
                    {t("tk.themvs")}
                  </Button>
                </div>
              </Form.Item>
            </Form>
          </div>
        </Modal>
      </div>
    </App>
  );
}

export default StatisticalProduct;