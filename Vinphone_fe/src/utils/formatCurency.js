export const formatCurrency = (amount) => {
    if (isNaN(amount) || amount === null) return "0 đ";

    // Kiểm tra nếu là số nguyên thì không hiển thị phần thập phân
    const isInteger = Number(amount) === parseInt(amount, 10);

    // Dùng chuẩn en-US để có dấu `.` cho phần thập phân
    let formatted = new Intl.NumberFormat("en-US", {
        minimumFractionDigits: isInteger ? 0 : 2,
        maximumFractionDigits: 2
    }).format(amount);

    // Chuyển dấu `,` (phân cách hàng nghìn) thành `.`
    formatted = formatted.replace(/,/g, ".");

    return `${formatted} đ`;
};

export const disCountPrice = (price, sale_price, sale_percent) => {
    if (sale_price) {
        return parseFloat(sale_price);
    } else if (sale_percent) {
        return parseFloat(price) - (parseFloat(price) * sale_percent / 100);
    } else {
        return parseFloat(price);
    }
};

export function formatPercent(percent) {
    return `${Math.floor(percent)}%`;
}