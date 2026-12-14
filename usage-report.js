const USAGE_STATS_KEY = "amory-dsa-usage-v1";
const ACTIVE_SESSION_WINDOW_MS = 30000;
const usageVisitCount = document.querySelector("#usage-visit-count");
const usageActiveTime = document.querySelector("#usage-active-time");
const usageActiveSessions = document.querySelector("#usage-active-sessions");
const usageReportStatus = document.querySelector("#usage-report-status");
const usageExportButton = document.querySelector("#usage-export-csv");
const usageExportStatus = document.querySelector("#usage-export-status");
const usageSessionList = document.querySelector("#usage-session-list");
const usageSessionEmpty = document.querySelector("#usage-session-empty");
const usageAdminTokenInput = document.querySelector("#usage-admin-token");
const usageLoadButton = document.querySelector("#usage-load-report");
const apiUrl = String(window.AMORY_API_URL || "").replace(/\/$/, "");
let reportData = { sessions: [], reviews: [], leaderboard: [], shared: false };

function formatUsageDuration(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainder = seconds % 60;
    if (hours) return `${hours} giờ ${minutes} phút`;
    if (minutes) return `${minutes} phút ${remainder} giây`;
    return `${remainder} giây`;
}

function loadLocalUsage() {
    try {
        const data = JSON.parse(localStorage.getItem(USAGE_STATS_KEY) || "{}");
        return Array.isArray(data.sessions) ? data.sessions : [];
    } catch (error) {
        return [];
    }
}

function sessionIsActive(session, now) {
    return session.isVisible === true && now >= session.lastActiveAt && now - session.lastActiveAt <= ACTIVE_SESSION_WINDOW_MS;
}

function renderReport() {
    const now = Date.now();
    const active = reportData.sessions.filter((session) => sessionIsActive(session, now));
    const totalMs = reportData.sessions.reduce((sum, session) =>
        sum + Number(session.durationMs || 0) + (sessionIsActive(session, now) ? now - session.lastActiveAt : 0), 0);
    usageVisitCount.textContent = reportData.sessions.length.toLocaleString("vi-VN");
    usageActiveTime.textContent = formatUsageDuration(totalMs);
    usageActiveSessions.textContent = active.length.toLocaleString("vi-VN");
    usageReportStatus.textContent = reportData.shared
        ? "Dữ liệu dùng chung trên máy chủ; tự tải lại mỗi 30 giây. Tên lấy từ tên hiển thị, nếu trống sẽ ghi ẩn danh."
        : "Chưa kết nối API dùng chung. Đây chỉ là dữ liệu trên trình duyệt này; cấu hình API để xem khách từ thiết bị khác.";

    usageSessionList.replaceChildren();
    reportData.sessions.slice().sort((a, b) => b.startedAt - a.startedAt).slice(0, 100).forEach((session, index) => {
        const activeNow = sessionIsActive(session, now);
        const row = document.createElement("tr");
        [String(index + 1), session.name || "Người dùng ẩn danh", new Date(session.startedAt).toLocaleString("vi-VN"),
            activeNow ? "Đang hoạt động" : "Không hoạt động",
            formatUsageDuration(Number(session.durationMs || 0) + (activeNow ? now - session.lastActiveAt : 0))]
            .forEach((value, column) => {
                const cell = document.createElement("td");
                cell.textContent = value;
                if (column === 3) cell.className = `usage-session-state ${activeNow ? "is-active" : "is-idle"}`;
                row.append(cell);
            });
        usageSessionList.append(row);
    });
    usageSessionEmpty.hidden = reportData.sessions.length > 0;
}

async function refreshReport() {
    if (!apiUrl) {
        reportData.sessions = loadLocalUsage();
        renderReport();
        return;
    }
    const adminToken = usageAdminTokenInput.value;
    if (!adminToken) {
        usageReportStatus.textContent = "Nhập mã quản trị API để xem danh sách phiên học dùng chung.";
        return;
    }
    try {
        const responses = await Promise.all(["/api/usage", "/api/reviews", "/api/leaderboard"].map(async (path) => {
            const headers = path === "/api/usage" ? { "X-Admin-Token": adminToken } : {};
            const response = await fetch(`${apiUrl}${path}`, { cache: "no-store", headers });
            if (!response.ok) throw new Error("Không tải được dữ liệu thống kê từ máy chủ.");
            return response.json();
        }));
        reportData = { sessions: responses[0], reviews: responses[1], leaderboard: responses[2], shared: true };
        renderReport();
    } catch (error) {
        usageReportStatus.textContent = `Không tải được thống kê dùng chung: ${error.message}`;
        usageReportStatus.classList.add("is-warning");
    }
}

function exportUsageStats() {
    const escapeCsv = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const rows = [["loai", "ten_nguoi_dung", "thoi_diem_utc", "binh_luan", "danh_gia", "thoi_gian_hoc_giay", "diem", "thu_hang", "trang_thai"]];
    reportData.sessions.forEach((session) => rows.push([
        "phien_hoc", session.name || "Người dùng ẩn danh", new Date(session.startedAt).toISOString(), "", "",
        (Number(session.durationMs || 0) / 1000).toFixed(1), "", "", sessionIsActive(session, Date.now()) ? "dang_hoat_dong" : "khong_hoat_dong"
    ]));
    reportData.reviews.forEach((review) => rows.push([
        "binh_luan", review.name || "Người dùng ẩn danh", new Date(review.createdAt).toISOString(), review.comment, review.rating, "", "", "", ""
    ]));
    reportData.leaderboard.forEach((entry, index) => rows.push([
        "xep_hang", entry.name || "Người dùng ẩn danh", new Date(entry.completedAt).toISOString(), "", "", "", entry.score, index + 1, ""
    ]));
    const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `thong-ke-hoc-tap-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    usageExportStatus.textContent = reportData.shared
        ? "Đã tải CSV gồm phiên học, bình luận và thứ hạng hiện có trên máy chủ."
        : "Đã tải CSV; dữ liệu bình luận và thứ hạng dùng chung cần cấu hình API.";
}

usageExportButton.addEventListener("click", exportUsageStats);
usageLoadButton?.addEventListener("click", refreshReport);
refreshReport();
window.setInterval(refreshReport, 30000);
window.addEventListener("storage", (event) => {
    if (event.key === USAGE_STATS_KEY && !apiUrl) refreshReport();
});
