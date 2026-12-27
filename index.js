const http = require("http"); // Su dung thu vien HTTP de tao may chu
const API_KEY = process.env.API_KEY; // Lay ma bao mat tu Render
let trangThai = "CHUA_BAT_DAU"; // Trang thai thanh toan ban dau

const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://localhost"); // Phan tich duong dan yeu cau

    if (req.method === "GET" && url.pathname === "/bat-dau") {
        trangThai = "CHO_THANH_TOAN"; // Bat dau phien cho thanh toan
        res.end("SAN_SANG"); // Phan hoi APK da nhan yeu cau
        return;
    }

    if (req.method === "GET" && url.pathname === "/trang-thai") {
        res.end(trangThai); // Gui trang thai thanh toan hien tai ve APK
        return;
    }

    if (req.method === "POST" && url.pathname === "/webhook/sepay") {
        if (req.headers.authorization !== "Apikey " + API_KEY) {
            res.writeHead(401);
            res.end();
            return;
        }

        let body = ""; // Tao bien rong de luu du lieu giao dich
        req.on("data", (duLieu) => body += duLieu); // Nhan va noi du lieu vao body
        req.on("end", () => {
            const giaoDich = JSON.parse(body); // Chuyen JSON thanh doi tuong JavaScript
            const noiDung = String(giaoDich.content || "").toUpperCase(); // Lay noi dung chuyen khoan
            const soTien = Number(giaoDich.transferAmount); // Lay so tien giao dich
            const chuyenVao = String(giaoDich.transferType || "").toLowerCase() === "in"; // Kiem tra tien vao

            if (trangThai === "CHO_THANH_TOAN" && chuyenVao) {
                if (soTien === 10000 && noiDung.includes("SEVQR TRA10K")) {
                    trangThai = "THANH_CONG"; // Xac nhan thanh toan Tra
                }
                if (soTien === 15000 && noiDung.includes("SEVQR CAPHE15K")) {
                    trangThai = "THANH_CONG"; // Xac nhan thanh toan Ca phe
                }
            }

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end('{"success":true}'); // Phan hoi SePay da nhan webhook
        });
        return;
    }

    res.writeHead(404);
    res.end();
});

const PORT = process.env.PORT || 3000; // Lay cong Render cung cap
server.listen(PORT, "0.0.0.0"); // Khoi dong may chu
