
const http = require("http");

const API_KEY = process.env.API_KEY;

let sanPham = "";
let trangThai = "CHUA_BAT_DAU";

const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");

    // Danh thuc Render
    if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("SAN_SANG");
    }

    // Bat dau luot mua
    else if (req.method === "GET" && url.pathname === "/bat-dau") {
        const sp = url.searchParams.get("sanPham");

        if (sp !== "TRA" && sp !== "CAPHE") {
            res.writeHead(400);
            res.end("SAN_PHAM_KHONG_HOP_LE");
            return;
        }

        sanPham = sp;
        trangThai = "CHO_THANH_TOAN";

        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("SAN_SANG");
    }

    // App APK kiem tra thanh toan
    else if (req.method === "GET" && url.pathname === "/trang-thai") {
        const sp = url.searchParams.get("sanPham");

        res.writeHead(200, { "Content-Type": "text/plain" });

        if (sp !== sanPham || sanPham === "") {
            res.end("CHUA_BAT_DAU");
        } else {
            res.end(trangThai);
        }
    }

    // Nhan webhook SePay
    else if (req.method === "POST" && url.pathname === "/webhook/sepay") {
        if (!API_KEY ||
            req.headers.authorization !== "Apikey " + API_KEY) {
            res.writeHead(401);
            res.end("Sai API Key");
            return;
        }

        let body = "";

        req.on("data", data => body += data);

        req.on("end", () => {
            try {
                const gd = JSON.parse(body);

                const noiDung = String(gd.content || "").toUpperCase();
                const soTien = Number(gd.transferAmount);
                const tienVao =
                    String(gd.transferType || "").toLowerCase() === "in";

                if (tienVao && trangThai === "CHO_THANH_TOAN") {
                    if (
                        sanPham === "TRA" &&
                        noiDung.includes("SEVQR TRA10K") &&
                        soTien === 10000
                    ) {
                        trangThai = "THANH_CONG";
                    }

                    else if (
                        sanPham === "CAPHE" &&
                        noiDung.includes("SEVQR CAPHE15K") &&
                        soTien === 15000
                    ) {
                        trangThai = "THANH_CONG";
                    }
                }

                res.writeHead(200, {
                    "Content-Type": "application/json"
                });
                res.end(JSON.stringify({ success: true }));

            } catch (err) {
                res.writeHead(400);
                res.end("Du lieu loi");
            }
        });
    }

    else {
        res.writeHead(404);
        res.end("Khong tim thay");
    }
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
    console.log("Render dang chay tai cong " + PORT);
});
