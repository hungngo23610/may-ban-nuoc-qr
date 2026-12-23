const http = require("http");
const API_KEY = process.env.API_KEY;
let SanPham = "";
let trangThai = "CHUA_BAT_DAU";
const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (req.method === "GET" && url.pathname === "/bat-dau") {
        SanPham = url.searchParams.get("SanPham");
        trangThai = "CHO_THANH_TOAN";
        res.end("SAN_SANG");
        return;
    }
    if (req.method === "GET" && url.pathname === "/trang-thai") {
        res.end(trangThai);
        return;
    }
    if (req.method === "POST" && url.pathname === "/webhook/sepay") {
        if (req.headers.authorization !== "Apikey " + API_KEY) {
            res.writeHead(401);
            res.end();
            return;
        }
        let body = "";
        req.on("data", (duLieu) => body += duLieu);
        req.on("end", () => {
            const giaoDich = JSON.parse(body);
            const noiDung = String(giaoDich.content || "").toUpperCase();
            const soTien = Number(giaoDich.transferAmount);
            const chuyenVao = String(giaoDich.transferType || "").toLowerCase() === "in";
            if (trangThai === "CHO_THANH_TOAN" && chuyenVao) {
                if (SanPham === "TRA" && soTien === 10000 && noiDung.includes("SEVQR TRA10K")) {
                    trangThai = "THANH_CONG";
                }
                if (SanPham === "CAPHE" && soTien === 15000 && noiDung.includes("SEVQR CAPHE15K")) {
                    trangThai = "THANH_CONG";
                }
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end('{"success":true}');
        });
        return;
    }
    res.writeHead(404);
    res.end();
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0");
