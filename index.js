const http = require("http"); // Su dung thu vien HTTP de tao may chu
const API_KEY = process.env.API_KEY; // Lay ma bao mat tu Render
let sanPham = ""; // Luu mon khach da chon
let trangThai = "CHUA_BAT_DAU"; // Trang thai thanh toan ban dau

const server = http.createServer((req, res) => { // Tao may chu, nhan yeu cau va gui phan hoi
    const url = new URL(req.url, "http://localhost"); // Phan tich duong dan yeu cau

    if (req.method === "GET" && url.pathname === "/bat-dau") { // APK bao mon khach chon
        sanPham = url.searchParams.get("sanPham"); // Lay mon khach chon tu duong dan
        trangThai = "CHO_THANH_TOAN"; // Chuyen sang trang thai cho thanh toan
        res.end("SAN_SANG"); // Phan hoi APK da nhan yeu cau
        return; // Ket thuc xu ly yeu cau
    }

    if (req.method === "GET" && url.pathname === "/trang-thai") { // APK hoi trang thai thanh toan
        res.end(trangThai); // Gui trang thai thanh toan hien tai ve APK
        return; // Ket thuc xu ly yeu cau
    }

    if (req.method === "POST" && url.pathname === "/webhook/sepay") { // SePay gui thong tin giao dich
        if (req.headers.authorization !== "Apikey " + API_KEY) { // Kiem tra ma bao mat
            res.writeHead(401); // Tra ve ma loi 401 neu ma bao mat sai
            res.end(); // Ket thuc phan hoi
            return; // Dung xu ly yeu cau
        }

        let body = ""; // Tao bien rong de luu du lieu giao dich
        req.on("data", (duLieu) => body += duLieu); // Nhan du lieu va noi vao bien body
        req.on("end", () => { // Chay khi da nhan xong du lieu
            const giaoDich = JSON.parse(body); // Chuyen du lieu JSON thanh doi tuong JavaScript
            const noiDung = String(giaoDich.content || "").toUpperCase(); // Lay noi dung chuyen khoan va chuyen thanh chu hoa
            const soTien = Number(giaoDich.transferAmount); // Lay so tien giao dich
            const chuyenVao = String(giaoDich.transferType || "").toLowerCase() === "in"; // Kiem tra giao dich co phai tien vao

            if (trangThai === "CHO_THANH_TOAN" && chuyenVao) { // Chi kiem tra khi dang cho thanh toan va tien vao
                if (sanPham === "TRA" && soTien === 10000 && noiDung.includes("SEVQR TRA10K")) { // Doi chieu giao dich Tra 10k
                    trangThai = "THANH_CONG"; // Xac nhan thanh toan thanh cong
                }
                if (sanPham === "CAPHE" && soTien === 15000 && noiDung.includes("SEVQR CAPHE15K")) { // Doi chieu giao dich Ca phe 15k
                    trangThai = "THANH_CONG"; // Xac nhan thanh toan thanh cong
                }
            }

            res.writeHead(200, { "Content-Type": "application/json" }); // Phan hoi SePay bang JSON
            res.end('{"success":true}'); // Xac nhan da tiep nhan webhook
        });
        return; // Ket thuc xu ly yeu cau webhook
    }

    res.writeHead(404); // Tra ve ma loi 404 neu duong dan khong phu hop
    res.end(); // Ket thuc phan hoi
});
const PORT = process.env.PORT || 3000; // Lay cong Render cung cap, neu khong co thi dung cong 3000
server.listen(PORT, "0.0.0.0"); // Khoi dong may chu va cho phep ket noi tu ben ngoai
