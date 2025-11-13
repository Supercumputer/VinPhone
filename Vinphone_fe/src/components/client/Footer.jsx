import { logoVinphone_2 } from "../../assets/images";

const Footer = () => {
  return (
    <footer className="w-full h-full bg-black text-white py-8">
      <div className="max-w-[1200px] mx-auto px-4 ">
        <div className="flex gap-2 items-center border-b-2">
          <div>
            <img
              src={logoVinphone_2}
              alt="Vinphone Logo"
              className="h-12 mb-2"
            />
          </div>
          <p className="text-base font-medium">
            Vinphone hân hạnh được phục vụ bạn!
          </p>
        </div>
        <div className=" flex justify-between  py-4 gap-4">
          <div className="w-1/4">
            <h2 className="text-lg font-semibold">KẾT NÓI VỚI VINPHONE</h2>
            <div className="flex space-x-4 mt-2">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/1/1b/Facebook_icon.svg"
                alt="Facebook"
                className="h-8 rounded-md"
              />

              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTw2AHEa003m1a2SgHiCuL3NHMzcLkkQsUEVA&s"
                alt="Twitter"
                className="h-8 rounded-md"
              />

              <img
                src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png"
                alt="Instagram"
                className="h-8 rounded-md"
              />

              <img
                src="https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png"
                alt="LinkedIn"
                className="h-8 rounded-md"
              />
            </div>
            <div className="flex flex-col gap-2 mt-4">
              <div className="text-base font-semibold">Tổng đài miễn phí</div>
              <div className="text-sm">
                <p>Tư vấn mua hàng (miễn phí)</p>
                <p className="font-semibold">1800.6601 (Nhánh 1)</p>
              </div>
              <div className="text-sm">
                <p>Góp ý, khiếu nại</p>
                <p className="font-semibold">1800.6616 (8h00 - 22h00)</p>
              </div>
              <div className="text-sm">
                <p>Hỗ trợ kỹ thuật</p>
                <p className="font-semibold">Gặp chuyên gia ngay!</p>
              </div>
            </div>
          </div>

          <div className="w-1/4">
            <h1 className="mb-2 text-lg font-semibold">VỀ CHÚNG TÔI</h1>
            <div className="flex flex-col gap-2 mt-2 text-sm">
              <p>Giới thiệu về Vinphone</p>
              <p>Quy chế hoạt động</p>
              <p>Dự án doanh nghiệp</p>
              <p>Tin tức khuyến mãi</p>
              <p>Giới thiệu máy đổi trả</p>
              <p>Tra cứu hóa đơn điện tử</p>
              <p>Tra cứu bảo hành</p>
              <p>Câu hỏi thường gặp</p>
            </div>
          </div>

          <div className="w-1/4">
            <h1 className="mb-2 text-lg font-semibold">CHÍNH SÁCH</h1>
            <div className="flex flex-col gap-2 mt-2 text-sm">
              <p>Chính sách bảo hành</p>
              <p>Chính sách đổi trả</p>
              <p>Chính sách bảo mật</p>
              <p>Chính sách trả góp</p>
              <p>Chính sách khui hộp sản phẩm</p>
              <p>Chính sách giao hàng và lắp đặt</p>
              <p>Chính sách thu thập và xử lý dữ liệu cá nhân</p>
            </div>
          </div>

          <div className="w-1/4">
            <h1 className="mb-2 text-lg font-bold">HỖ TRỢ THANH TOÁN</h1>
            <div className="flex gap-2 mb-3">
              <img
                src="https://images.seeklogo.com/logo-png/8/2/master-card-logo-png_seeklogo-89117.png"
                alt=""
                className="w-10 bg-white rounded-md "
              />
              <img
                src="https://banner2.cleanpng.com/20180604/gra/aa9na3zzj.webp"
                alt=""
                className="w-10 bg-white rounded-md "
              />
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8H-_-qAYkAhj5xnn22LxEr_uRDrxY7FuhMg&s"
                alt=""
                className="w-10 bg-white rounded-md "
              />
              <img
                src="https://play-lh.googleusercontent.com/woYAzPCG1I8Z8HXCsdH3diL7oly0N8uth_1g6k7R_9Gu7lbxrsYeriEXLecRG2E9rP0"
                alt=""
                className="w-10 bg-white rounded-md "
              />
            </div>
            <h1 className="mb-2 text-lg font-bold">VẬN CHUYỂN</h1>
            <div className="flex gap-2">
              <img
                src="https://cdn.prod.website-files.com/5fb85f26f126ce08d792d2d9/62d66b7d17aecd331c7e192c_Before_kime%402x-100.jpg"
                alt=""
                className="h-12 w-auto bg-white rounded-md "
              />
              <img
                src="https://cdn.prod.website-files.com/5fb85f26f126ce08d792d2d9/666eced1b6a37c18bd005528_607cdb2f875a62174a2ac9e3_After_GHN.jpg"
                alt=""
                className="h-12 w-auto bg-white rounded-md "
              />
            </div>
            <div className="mt-2">
              <h1 className="mb-2 text-lg font-bold">CHỨNG NHẬN</h1>
              <div className="flex gap-2">
                <img src="https://cdn2.fptshop.com.vn/svg/da_thong_bao_bo_cong_thuong_icon_64785fb3f7.svg?w=180&q=100" alt="" />
                <img src="https://cdn2.fptshop.com.vn/svg/san_pham_dich_vu_hang_dau_viet_nam_icon_282a9ba4f7.svg?w=128&q=100" alt="" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-2 text-center text-white text-sm">
          © 2025 Vinphone. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
