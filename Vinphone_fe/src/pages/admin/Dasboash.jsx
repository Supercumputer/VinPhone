import React, { useEffect, useState } from "react";
import { Layout, Card, DatePicker, Select, Table, Typography, Image, Skeleton } from "antd";
import dayjs from "dayjs";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Legend } from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels"; // Import plugin
import statiscalApi from "../../api/statiscalApi";
import { capitalizeFirstLetter } from "../../utils/formatText";
import { ImageWithFallback } from "../../components/admin";
import { formatCurrency, formatPercent } from "../../utils/formatCurency";
import { UserAddOutlined, ShoppingCartOutlined, DollarOutlined, BoxPlotOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

// Register all necessary components of chart.js
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    Tooltip,
    Legend,
    ChartDataLabels // Register plugin
);

const { Content } = Layout;
const { RangePicker } = DatePicker;
const { Option } = Select;

// Hàm định dạng số lớn (ví dụ: 108876000 → 108.88M)
const formatLargeNumber = (num) => {
    if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(2) + "B";
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + "M";
    if (num >= 1_000) return (num / 1_000).toFixed(2) + "K";
    return num.toString();
};

const Dashboard = () => {
    const { t } = useTranslation('admin');
    const [timeRange, setTimeRange] = useState("month");
    const [data, setData] = useState({
        totalNewUsers: 0,
        totalSales: 0,
        totalNewOrders: 0,
        totalSold: 0,
        topSoldProducts: [],
        topNewUsers: [],
        topOrders: [],
    });
    const [isChartLoading, setIsChartLoading] = useState(true);
    const [listData, setListData] = useState({});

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

    const handleCustomRangeChange = (dates) => {
        if (dates) {
            updateDataBasedOnTime(dates[0], dates[1], "custom");
        }
    };

    const updateDataBasedOnTime = async (
        startDate = dayjs().startOf("month"),
        endDate = dayjs().endOf("month"),
        timeRange = "month"
    ) => {
        setIsChartLoading(true);

        try {
            const from = startDate.format("YYYY-MM-DD");
            const to = endDate.format("YYYY-MM-DD");

            const [statisticalRes, dashboardRes] = await Promise.all([
                statiscalApi.getStatisticsByTimeRange({ params: { from, to, timeRange } }),
                statiscalApi.dashboardStatistics({ params: { from, to } }),
            ]);

            if (dashboardRes?.success) {
                setData(dashboardRes.data);
            }

            if (statisticalRes) {
                setListData({
                    labels: statisticalRes.labels,
                    datasets: [
                        {
                            label: "Doanh thu",
                            data: statisticalRes?.data?.revenue,
                            backgroundColor: "#4CAF50",
                            borderColor: "#4CAF50",
                            borderWidth: 1,
                            type: "bar",
                        },
                        {
                            label: "Số đơn hàng mới",
                            data: statisticalRes?.data?.newOrders,
                            backgroundColor: "#FF6384",
                            borderColor: "#FF6384",
                            borderWidth: 2,
                            type: "line",
                            fill: false,
                            yAxisID: "y1", // Gán trục Y phụ cho Line
                        },
                    ],
                });
            }
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu thống kê:", error);
        } finally {
            setIsChartLoading(false);
        }
    };

    useEffect(() => {
        updateDataBasedOnTime();
    }, []);

    // Cấu hình tùy chọn cho biểu đồ
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "top",
                labels: {
                    font: { size: 12, family: "'Roboto', sans-serif" },
                    color: "#333",
                },
            },
            title: {
                display: true,
                text: t("da.thongkedtdh"),
                font: { size: 18, family: "'Roboto', sans-serif", weight: "bold" },
                color: "#4CAF50",
                padding: { bottom: 20 },
            },
            tooltip: {
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                titleFont: { size: 14, family: "'Roboto', sans-serif" },
                bodyFont: { size: 12, family: "'Roboto', sans-serif" },
                callbacks: {
                    label: (context) => {
                        const dataset = context.dataset;
                        const value = context.raw;
                        if (dataset.label === "Doanh thu") {
                            return `${dataset.label}: ${formatCurrency(value)}`;
                        }
                        return `${dataset.label}: ${value}`;
                    },
                },
            },
            datalabels: {
                display: true,
                color: (context) => {
                    return context.dataset.label === "Doanh thu" ? "#4CAF50" : "#FF6384";
                },
                font: {
                    size: 12,
                    family: "'Roboto', sans-serif",
                    weight: "bold",
                },
                formatter: (value, context) => {
                    if (value === 0) return ""; // Không hiển thị nếu giá trị là 0
                    if (context.dataset.label === "Doanh thu") {
                        return formatLargeNumber(value);
                    }
                    return value.toString();
                },
                align: "top",
                anchor: "end",
            },
        },
        scales: {
            x: {
                title: {
                    display: true,
                    text: t("da.ngay"),
                    font: { size: 12, family: "'Roboto', sans-serif" },
                    color: "#666",
                },
                ticks: {
                    font: { size: 10, family: "'Roboto', sans-serif" },
                    color: "#666",
                    maxRotation: 45,
                    minRotation: 45,
                },
                grid: { display: false },
            },
            y: {
                title: {
                    display: true,
                    text: t("da.dtvnd"),
                    font: { size: 12, family: "'Roboto', sans-serif" },
                    color: "#666",
                },
                ticks: {
                    font: { size: 10, family: "'Roboto', sans-serif" },
                    color: "#666",
                    callback: (value) => formatLargeNumber(value),
                },
                grid: { color: "rgba(0, 0, 0, 0.05)" },
            },
            y1: {
                position: "right",
                title: {
                    display: true,
                    text: t("da.sodonhang"),
                    font: { size: 12, family: "'Roboto', sans-serif" },
                    color: "#666",
                },
                ticks: {
                    font: { size: 10, family: "'Roboto', sans-serif" },
                    color: "#666",
                },
                grid: { display: false },
            },
        },
        animation: {
            duration: 1000,
            easing: "easeInOutQuart",
        },
    };

    return (
        <Content >
            <div className="flex justify-between items-center mb-6">
                <h2 className="font-semibold text-2xl" >
                    {t("sidebar.dashboard")}
                </h2>
                <div className="flex space-x-4">
                    <Select
                        value={timeRange}
                        onChange={handleTimeChange}
                        style={{ width: 120 }}
                        className="custom-select"
                    >
                        <Option value="day">{t("da.homnay")}</Option>
                        <Option value="week">{t("da.tuannay")}</Option>
                        <Option value="month">{t("da.thangnay")}</Option>
                        <Option value="year">{t("da.namnay")}</Option>
                        <Option value="custom">{t("da.tuychon")}</Option>
                    </Select>
                    {timeRange === "custom" && (
                        <RangePicker onChange={handleCustomRangeChange} className="custom-range-picker" />
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <Card
                    className="shadow-md hover:shadow-lg transition-shadow"
                    title={t("da.usernew")}
                    extra={<UserAddOutlined style={{ fontSize: 30, color: "#1890ff" }} />}
                >
                    <p className="text-xl font-bold" >
                        {data.totalNewUsers}
                    </p>
                </Card>
                <Card
                    className="shadow-md hover:shadow-lg transition-shadow"
                    title={t("da.doanhthu")}
                    extra={<DollarOutlined style={{ fontSize: 30, color: "#52c41a" }} />}
                >
                    <p className="text-xl font-bold" >
                        {formatCurrency(data.totalSales) || 0}
                    </p>
                </Card>
                <Card
                    className="shadow-md hover:shadow-lg transition-shadow"
                    title={t("da.sodonhm")}
                    extra={<ShoppingCartOutlined style={{ fontSize: 30, color: "#ff4d4f" }} />}
                >
                    <p className="text-xl font-bold" >
                        {data.totalNewOrders || 0}
                    </p>
                </Card>
                <Card
                    className="shadow-md hover:shadow-lg transition-shadow"
                    title={t("da.tongsospdb")}
                    extra={<BoxPlotOutlined style={{ fontSize: 30, color: "#faad14" }} />}
                >
                    <p className="text-xl font-bold" >
                        {data.totalSold || 0}
                    </p>
                </Card>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                <Card className="shadow-md flex-1" style={{ borderRadius: "12px" }}>
                    {/* <h3 className="text-lg font-semibold mb-4" style={{ color: "#1a3c34" }}>
                        Thống kê doanh thu và số đơn hàng đã giao hoặc đã hoàn thành
                    </h3> */}
                    {isChartLoading ? (
                        <div className="h-[300px] flex items-center justify-center">
                            <Skeleton active paragraph={{ rows: 6 }} />
                        </div>
                    ) : (
                        listData?.labels?.length > 0 && (
                            <div style={{ height: "400px" }}>
                                <Bar data={listData} options={chartOptions} />
                            </div>
                        )
                    )}
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
                <div className="col-span-4 flex flex-col gap-6">
                    <Card className="shadow-md" style={{ borderRadius: "12px" }}>
                        <h3 className="text-lg font-semibold mb-4" >
                            {t("da.top5spbc")}
                        </h3>
                        <Table
                            dataSource={data.topSoldProducts}
                            columns={[
                                {
                                    title: "ID",
                                    dataIndex: "product_id",
                                    key: "product_id",
                                    render: (text) => <Typography.Text className="text-gray-500">{text}</Typography.Text>,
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
                                    title: t("da.tensp"),
                                    dataIndex: "product_name",
                                    key: "product_name",
                                    width: 300,
                                    render: (text, data) => (
                                        <div>
                                            <Typography.Text className="text-blue-500 font-medium">{text}</Typography.Text>
                                            <Typography.Text className=" font-medium">{` ${data.variant_name ? `(${data.variant_name})` : ""}`}</Typography.Text>
                                        </div>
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
                                            {active ? "Đang hoạt động" : "Ngừng hoạt động"}
                                        </span>
                                    ),
                                },
                                {
                                    title: t("vch.createdAt"),
                                    dataIndex: "created_at",
                                    key: "created_at",
                                    render: (text) => (
                                        <Typography.Text className="text-gray-500">
                                            {dayjs(text).format("DD/MM/YYYY")}
                                        </Typography.Text>
                                    ),
                                },
                                {
                                    title: t("da.slban"),
                                    dataIndex: "total_quantity",
                                    key: "total_quantity",
                                },
                            ]}
                            pagination={false}
                            className="custom-table"
                        />
                    </Card>
                    <Card className="shadow-md" style={{ borderRadius: "12px" }}>
                        <h3 className="text-lg font-semibold mb-4" >
                            {t("da.top5dhcogtcn")}
                        </h3>
                        <Table
                            dataSource={data.topOrders}
                            columns={[
                                {
                                    title: "ID",
                                    dataIndex: "id",
                                    key: "id",
                                    width: 100,
                                    render: (text) => <Typography.Text className="text-gray-500">{text}</Typography.Text>,
                                },
                                {
                                    title: t("da.nguoinhan"),
                                    dataIndex: "name",
                                    key: "name",
                                    width: 300,
                                    render: (text, record) => (
                                        <div>
                                            <Typography.Text className="text-blue-500 font-medium block">
                                                {record?.user_name}
                                            </Typography.Text>
                                            <Typography.Text className="text-gray-500 block">
                                                {record?.user_phone}
                                            </Typography.Text>
                                            <Typography.Text className="text-gray-500 block">
                                                {record?.user_address}
                                            </Typography.Text>
                                        </div>
                                    ),
                                },
                                {
                                    title: t("da.hinhthuctt"),
                                    dataIndex: "payment_method",
                                    key: "payment_method",
                                    render: (text) => (
                                        <Typography.Text className="text-gray-500">
                                            {capitalizeFirstLetter(text) == 'Cod' ? <span className="text-green-500 font-medium">Thanh toán khi nhận hàng</span> : <span className="text-green-500 font-medium">Thanh toán VNPay</span>}
                                        </Typography.Text>
                                    ),
                                },
                                {
                                    title: t("da.giamgia"),
                                    dataIndex: "voucher_code",
                                    key: "voucher_code",
                                    render: (voucher, record) => (
                                        <span
                                            className={`text-sm font-medium`}
                                        >
                                            {record.voucher_code ? (
                                                <div>
                                                    <Typography.Text className="font-medium block">
                                                        {record?.voucher_code}
                                                    </Typography.Text>
                                                    <Typography.Text className="block">
                                                        {record?.voucher_type}
                                                    </Typography.Text>
                                                    <Typography.Text className="block">
                                                        {record?.voucher_type === 'percent' ? formatPercent(record?.voucher_value) : formatCurrency(record?.voucher_value)}
                                                    </Typography.Text>
                                                </div>
                                            ) : (
                                                <p>{t("da.koco")}</p>
                                            )}
                                        </span>
                                    ),
                                },
                                {
                                    title: t("vch.createdAt"),
                                    dataIndex: "created_at",
                                    key: "created_at",
                                    render: (text) => (
                                        <Typography.Text className="text-gray-500">
                                            {dayjs(text).format("DD/MM/YYYY")}
                                        </Typography.Text>
                                    ),
                                },
                                {
                                    title: t("da.tonggt"),
                                    dataIndex: "final_price",
                                    key: "final_price",
                                    render: (text) => (
                                        <Typography.Text className="text-red-500 font-medium">
                                            {formatCurrency(text)}
                                        </Typography.Text>
                                    ),
                                },
                            ]}
                            pagination={false}
                            className="custom-table"
                        />
                    </Card>
                </div>

            </div>

        </Content>
    );
};

export default Dashboard;