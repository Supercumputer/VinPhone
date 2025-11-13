import { GoogleGenerativeAI } from "@google/generative-ai";
import axios from "axios";

// Hàm làm sạch và chuẩn hóa dữ liệu trả về
function cleanJsonResponse(text) {
  // Loại bỏ ký tự markdown như ```json hoặc ``` nếu có
  let cleanedText = text.replace(/```json|```/g, "").trim();

  // Thử parse thành JSON
  try {
    const parsed = JSON.parse(cleanedText);
    // Kiểm tra nếu là mảng
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return null; // Không phải mảng
  } catch (error) {
    // Nếu parse thất bại, thử xử lý văn bản thô thành mảng
    const lines = cleanedText
      .split("\n")
      .map((line) => line.replace(/^-|\*|\d+\./g, "").trim()) // Loại bỏ ký tự danh sách
      .filter((line) => line.length > 0);
    return lines.length > 0 ? lines : null;
  }
}

// Hàm tạo mô tả sản phẩm hoặc các tag liên quan
async function generateProductOutput({ apiKey, model, prompt, action, descriptionType }) {
  try {
    let productPrompt;

    console.log("descriptionType", apiKey, model, prompt, action, descriptionType);

    if (descriptionType === "short") {
      productPrompt = `Bạn là chuyên gia tiếp thị. Dựa trên thông tin sau, hãy viết một mô tả sản phẩm ngắn gọn, hấp dẫn, dưới 50 từ: ${prompt}. Tập trung vào tính năng chính và lợi ích nổi bật.`;
    } else if (descriptionType === "tags") {
      productPrompt = `Dựa trên tên sản phẩm sau: "${prompt}", hãy tạo một danh sách 5 đến 10 từ khóa (tags) liên quan giúp sản phẩm dễ dàng được tìm kiếm trên các nền tảng thương mại điện tử. Trả về kết quả dưới dạng JSON array, ví dụ: ["tag1", "tag2", "tag3"].`;
    } else if (descriptionType === "compare") {

      // Tạo prompt cho so sánh
      const productDetails = prompt.map((p, index) => {
        // Xác định giá hợp lý
        let price = p.price || "Không có thông tin";
        let promotion = p.sale_percent ? `Giảm ${p.sale_percent}%` : "Không có khuyến mãi";

        if (p.type === "variable" && p.product_variants.length > 0) {
          const variantPrices = p.product_variants.map(v => ({
            price: parseFloat(v.price),
            salePrice: v.salePrice ? parseFloat(v.salePrice) : null,
            salePercent: v.salePercent
          }));
          const minPrice = Math.min(...variantPrices.map(v => v.salePrice || v.price));
          price = `${minPrice.toLocaleString()} VND`;
          promotion = variantPrices.find(v => v.salePercent) ? `Giảm tối đa ${Math.max(...variantPrices.map(v => v.salePercent))}%` : "Không có khuyến mãi";
        } else if (p.sale_price && parseFloat(p.sale_price) < parseFloat(p.price) * 0.1) {
          // Nếu sale_price thấp bất thường (<10% giá gốc), ưu tiên giá gốc
          price = `${parseFloat(p.price).toLocaleString()} VND`;
        } else if (p.sale_price) {
          price = `${parseFloat(p.sale_price).toLocaleString()} VND`;
        }

        return `Sản phẩm ${index + 1}: ${p.name}
- Thông số kỹ thuật: ${p.specifications.length > 0 ? p.specifications.map(s => `${s.name}: ${s.value}`).join(", ") : "Không có thông tin"}
- Giá: ${price}
- Khuyến mãi: ${promotion}`;
      }).join("\n\n");

      productPrompt = `Bạn là chuyên gia đánh giá sản phẩm. Dựa trên thông tin sau:\n${productDetails}\n\nHãy đưa ra kết luận ngắn gọn (dưới 100 từ) về sản phẩm tốt nhất và lý do, dựa trên thông số kỹ thuật, giá, và khuyến mãi. Chỉ trả về kết luận, không đưa ra so sánh chi tiết hay ưu/nhược điểm.`;
    } else {
      return { success: false, message: "Loại mô tả không hợp lệ. Chỉ hỗ trợ 'short' hoặc 'tags'." };
    }

    let resultText;

    if (action === "Gemini") {
      const genAI = new GoogleGenerativeAI(apiKey);
      const modelGemini = genAI.getGenerativeModel({ model });

      const result = await modelGemini.generateContent(productPrompt);
      const response = await result.response;

      if (!response) {
        return { success: false, message: "Không nhận được phản hồi từ mô hình" };
      }
      resultText = response.text();
    } else if (action === "GPT") {
      const response = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        {
          model: model || "gpt-3.5-turbo",
          messages: [
            { role: "system", content: "Bạn là một chuyên gia tiếp thị sản phẩm." },
            { role: "user", content: productPrompt },
          ],
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
        }
      );

      if (!response.data.choices || response.data.choices.length === 0) {
        return { success: false, message: "Không nhận được phản hồi từ mô hình" };
      }

      resultText = response.data.choices[0].message.content.trim();
    } else {
      return { success: false, message: "Hành động không được hỗ trợ" };
    }

    console.log("resultText", resultText);

    // Xử lý dữ liệu trả về
    let data;
    if (descriptionType === "tags") {
      const parsedData = cleanJsonResponse(resultText);
      if (!parsedData) {
        return { success: false, message: "Không thể phân tích tags thành JSON array hợp lệ" };
      }
      data = parsedData;
    } else {
      data = resultText;
    }

    return {
      success: true,
      type: descriptionType,
      message: "success",
      data,
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// Hàm chính xử lý yêu cầu
export const handlerAI = async ({ action, apiKey, prompt, model, descriptionType }) => {
  if (!prompt || prompt.trim().length === 0) {
    return { success: false, message: "Prompt không được để trống" };
  }

  if (!["short", "tags", "compare"].includes(descriptionType)) {
    return { success: false, message: "Vui lòng chọn descriptionType là 'short' hoặc 'tags'" };
  }

  if (descriptionType === "compare" && typeof prompt === "string") {
    try {
      prompt = JSON.parse(prompt);
    } catch (e) {
      return { success: false, message: "Prompt không hợp lệ cho so sánh, cần là một mảng JSON." };
    }
  }

  return await generateProductOutput({
    action,
    apiKey,
    model,
    prompt,
    descriptionType,
  });
};