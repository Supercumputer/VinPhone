import { useState, useEffect } from "react";
import { Card, Row, Col, Select, DatePicker, message, Statistic } from "antd";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels"; // Import plugin
import { Pie, Bar } from "react-chartjs-2";
import dayjs from "dayjs";
import statiscalApi from "../../../api/statiscalApi";
import { ArrowUpOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "../../../utils/formatCurency";

// Đăng ký các thành phần của Chart.js
ChartJS.register(ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ChartDataLabels);

const { Option } = Select;
const { RangePicker } = DatePicker;

// Màu sắc cho biểu đồ
const COLORS = [
    "#FF6384", // Đỏ
    "#36A2EB", // Xanh dương
    "#FFCE56", // Vàng
    "#4BC0C0", // Xanh lam
    "#9966FF", // Tím
    "#FF9F40", // Cam
    "#C9CBDF", // Xám xanh
    "#E7E9ED", // Xám nhạt
    "#7CB342", // Xanh lá
    "#F06292", // Hồng
    "#BA68C8", // Tím nhạt
    "#4DD0E1", // Xanh ngọc
    "#FFD54F", // Vàng nhạt
    "#9575CD", // Tím đậm
    "#4DB6AC", // Xanh teal
];

// Hàm định dạng số lớn (ví dụ: 108876000 → 108.88M)
const formatLargeNumber = (num) => {
    if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(2) + "B";
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + "M";
    if (num >= 1_000) return (num / 1_000).toFixed(2) + "K";
    return num.toString();
};

function StatisticalOrder() {
     const { t } = useTranslation('admin');
    const [timeRange, setTimeRange] = useState("month");
    const [isChartLoading, setIsChartLoading] = useState(false);
    const [data, setData] = useState({
        totalOrders: 0,
        topRevenueOrders: [],
        ordersByStatus: [],
    });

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
                startDate = today
                    .subtract(weekday === 0 ? 6 : weekday - 1, "day")
                    .startOf("day");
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

    // Xử lý thay đổi phạm vi ngày tùy chỉnh
    const handleCustomRangeChange = (dates) => {
        if (dates) {
            updateDataBasedOnTime(dates[0], dates[1], "custom");
        }
    };

    // Cập nhật dữ liệu dựa trên thời gian chọn
    const updateDataBasedOnTime = async (
        startDate = dayjs().startOf("month"),
        endDate = dayjs().endOf("month"),
        timeRange = "month"
    ) => {
        setIsChartLoading(true);

        try {
            const from = startDate.format("YYYY-MM-DD");
            const to = endDate.format("YYYY-MM-DD");

            const res = await statiscalApi.statisticsOrders({
                params: { from, to, timeRange },
            });

            if (!res.success) return message.error("Lỗi khi tải dữ liệu thống kê");

            console.log("Dữ liệu thống kê:", res);

            setData({
                totalOrders: res.data.totalOrders,
                topRevenueOrders: res.data.topRevenueOrders,
                ordersByStatus: res.data.ordersByStatus,
            });
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu thống kê:", error);
            message.error("Lỗi khi tải dữ liệu thống kê");
        } finally {
            setIsChartLoading(false);
        }
    };

    // Tải dữ liệu ban đầu
    useEffect(() => {
        updateDataBasedOnTime();
    }, []);

    // Dữ liệu cho biểu đồ Top 5 đơn hàng có giá trị cao nhất (BarChart)
    const topRevenueOrdersChartData = {
        labels: data.topRevenueOrders.map((order) => `Đơn hàng #${order.id}`),
        datasets: [
            {
                label: t("tk.giatri"),
                data: data.topRevenueOrders.map((order) => order.total_revenue),
                backgroundColor: COLORS[0],
                borderColor: COLORS[0],
                borderWidth: 1,
                borderRadius: 5,
            },
        ],
    };

    const topRevenueOrdersOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "top",
                labels: {
                    font: {
                        size: 12,
                        family: "'Roboto', sans-serif",
                    },
                    color: COLORS[0],
                },
            },
            title: {
                display: true,
                text: t("da.top5dhcogtcn"),
                font: {
                    size: 16,
                    family: "'Roboto', sans-serif",
                    weight: "bold",
                },
                color: "#3f8900",
                padding: {
                    bottom: 20,
                },
            },
            tooltip: {
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                titleFont: {
                    size: 14,
                    family: "'Roboto', sans-serif",
                },
                bodyFont: {
                    size: 12,
                    family: "'Roboto', sans-serif",
                },
                callbacks: {
                    label: (context) => `${context.dataset.label}: ${formatCurrency(context.raw)}`,
                },
            },
            datalabels: {
                display: true,
                color: COLORS[0], // Màu đỏ cho số trên cột Bar
                font: {
                    size: 12,
                    family: "'Roboto', sans-serif",
                    weight: "bold",
                },
                formatter: (value) => (value === 0 ? "" : formatLargeNumber(value)),
                align: "top",
                anchor: "end",
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: t("tk.giatri"),
                    font: {
                        size: 12,
                        family: "'Roboto', sans-serif",
                    },
                    color: "#666",
                },
                ticks: {
                    font: {
                        size: 10,
                        family: "'Roboto', sans-serif",
                    },
                    color: "#666",
                    callback: (value) => formatLargeNumber(value),
                },
                grid: {
                    color: "rgba(0, 0, 0, 0.05)",
                },
            },
            x: {
                title: {
                    display: true,
                    text: t("sidebar.orders"),
                    font: {
                        size: 12,
                        family: "'Roboto', sans-serif",
                    },
                    color: "#666",
                },
                ticks: {
                    font: {
                        size: 10,
                        family: "'Roboto', sans-serif",
                    },
                    color: "#666",
                    maxRotation: 45,
                    minRotation: 45,
                    autoSkip: false,
                },
                grid: {
                    display: false,
                },
            },
        },
        animation: {
            duration: 1000,
            easing: "easeInOutQuart",
        },
    };

    // Dữ liệu cho biểu đồ Số lượng đơn hàng theo trạng thái (PieChart)
    const totalOrdersByStatus = data.ordersByStatus.reduce((sum, status) => sum + status.total_orders, 0);
    const ordersByStatusChartData = {
        labels: data.ordersByStatus.map((status) => status.status_name),
        datasets: [
            {
                label: t("tk.sldh"),
                data: data.ordersByStatus.map((status) => status.total_orders),
                backgroundColor: COLORS,
                borderColor: COLORS,
                borderWidth: 1,
            },
        ],
    };

    const ordersByStatusOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "right",
                labels: {
                    font: {
                        size: 12,
                        family: "'Roboto', sans-serif",
                    },
                    color: "#333",
                    boxWidth: 20,
                    padding: 15,
                },
            },
            title: {
                display: true,
                text: t("tk.theott"),
                font: {
                    size: 16,
                    family: "'Roboto', sans-serif",
                    weight: "bold",
                },
                color: "#3f8900",
                padding: {
                    bottom: 20,
                },
            },
            tooltip: {
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                titleFont: {
                    size: 14,
                    family: "'Roboto', sans-serif",
                },
                bodyFont: {
                    size: 12,
                    family: "'Roboto', sans-serif",
                },
                callbacks: {
                    label: (context) =>
                        `${context.label}: ${context.raw}` + t("us.orderHistory") + ` (${((context.raw / totalOrdersByStatus) * 100).toFixed(1)}%)`,
                },
            },
            datalabels: {
                display: true,
                color: "#fff", // Màu trắng cho số trên Pie
                font: {
                    size: 12,
                    family: "'Roboto', sans-serif",
                    weight: "bold",
                },
                formatter: (value, context) =>
                    value === 0 ? "" : `${((value / totalOrdersByStatus) * 100).toFixed(1)}%`,
                textAlign: "center",
            },
        },
        animation: {
            duration: 1000,
            easing: "easeInOutQuart",
        },
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold dark:text-white">
                    {t("tk.tkdonhang")}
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

            <Row gutter={[24, 24]}>
                <Col span={24}>
                    <Card
                        bordered={false}
                        loading={isChartLoading}
                        className="shadow-md hover:shadow-lg transition-shadow"
                    >
                        <Statistic
                            title={t("tk.tongsdh")}
                            value={data.totalOrders}
                            suffix={t("us.orderHistory")}
                            className="text-xl font-semibold"
                            valueStyle={{
                                color: "#3f8900",
                            }}
                            prefix={<ArrowUpOutlined />}
                        />
                    </Card>
                </Col>

                {/* Top 5 đơn hàng có giá trị cao nhất (BarChart) */}
                <Col span={12}>
                    <Card
                        bordered={false}
                        loading={isChartLoading}
                        className="shadow-md hover:shadow-lg transition-shadow"
                        headStyle={{
                            fontSize: "16px",
                            fontWeight: "bold",
                            color: "#1a3c34",
                            borderBottom: "1px solid #e8e8e8",
                        }}
                    >
                        <div style={{ height: "350px" }}>
                            <Bar data={topRevenueOrdersChartData} options={topRevenueOrdersOptions} />
                        </div>
                    </Card>
                </Col>

                {/* Số lượng đơn hàng theo trạng thái (PieChart) */}
                <Col span={12}>
                    <Card
                        bordered={false}

                        loading={isChartLoading}
                        className="shadow-md hover:shadow-lg transition-shadow"
                        headStyle={{
                            fontSize: "16px",
                            fontWeight: "bold",
                            color: "#1a3c34",
                            borderBottom: "1px solid #e8e8e8",
                        }}
                    >
                        <div style={{ height: "350px" }}>
                            <Pie data={ordersByStatusChartData} options={ordersByStatusOptions} />
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}

export default StatisticalOrder;