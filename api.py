"""Small shared API for the Amory quiz leaderboard and public reviews.

Run with Python 3.10+: AMORY_ADMIN_TOKEN=... python api.py
The database is stored in AMORY_DB_PATH (defaults to ./amory.sqlite3).
"""

from __future__ import annotations

import json
import os
import secrets
import sqlite3
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
from uuid import uuid4


ROOT = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("AMORY_DB_PATH", os.path.join(ROOT, "amory.sqlite3"))
ADMIN_TOKEN = os.environ.get("AMORY_ADMIN_TOKEN", "")
ALLOWED_ORIGIN = os.environ.get("AMORY_ALLOWED_ORIGIN", "*")
HOST = os.environ.get("AMORY_API_HOST", "127.0.0.1")
PORT = int(os.environ.get("AMORY_API_PORT", os.environ.get("PORT", "8000")))


def connect_db() -> sqlite3.Connection:
    db = sqlite3.connect(DB_PATH)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db


def initialize_db() -> None:
    with connect_db() as db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS leaderboard (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
                completed_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS leaderboard_score_idx
                ON leaderboard(score DESC, completed_at DESC);

            CREATE TABLE IF NOT EXISTS reviews (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
                emotion TEXT,
                comment TEXT NOT NULL CHECK (length(trim(comment)) BETWEEN 1 AND 500),
                created_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS reviews_created_idx
                ON reviews(created_at DESC);

            CREATE TABLE IF NOT EXISTS usage_sessions (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                started_at INTEGER NOT NULL,
                last_active_at INTEGER NOT NULL,
                duration_ms INTEGER NOT NULL CHECK (duration_ms >= 0),
                is_visible INTEGER NOT NULL DEFAULT 0
            );
            CREATE INDEX IF NOT EXISTS usage_sessions_recent_idx
                ON usage_sessions(last_active_at DESC);
        """)


class ApiHandler(BaseHTTPRequestHandler):
    server_version = "AmoryAPI/1.0"

    def log_message(self, _format: str, *_args: object) -> None:
        return

    def _headers(self, status: int = 200) -> None:
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Admin-Token")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()

    def _json(self, status: int, payload: object) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self._headers(status)
        self.wfile.write(body)

    def _body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length > 8192:
            raise ValueError("Dữ liệu gửi lên quá lớn.")
        payload = json.loads(self.rfile.read(length) or b"{}")
        if not isinstance(payload, dict):
            raise ValueError("Dữ liệu gửi lên không hợp lệ.")
        return payload

    def do_OPTIONS(self) -> None:
        self._headers(204)

    def do_GET(self) -> None:
        path = urlparse(self.path).path
        with connect_db() as db:
            if path == "/api/leaderboard":
                rows = db.execute(
                    "SELECT id, name, score, completed_at AS completedAt "
                    "FROM leaderboard ORDER BY score DESC, completed_at DESC LIMIT 100"
                ).fetchall()
                return self._json(200, [dict(row) for row in rows])
            if path == "/api/reviews":
                rows = db.execute(
                    "SELECT id, name, rating, emotion, comment, created_at AS createdAt "
                    "FROM reviews ORDER BY created_at DESC LIMIT 500"
                ).fetchall()
                return self._json(200, [{**dict(row), "isVisible": bool(row["isVisible"])} for row in rows])
            if path == "/api/usage":
                supplied_token = self.headers.get("X-Admin-Token", "")
                if not ADMIN_TOKEN or not secrets.compare_digest(supplied_token, ADMIN_TOKEN):
                    return self._json(403, {"error": "Cần mã quản trị API để xem thống kê phiên học."})
                rows = db.execute(
                    "SELECT id, name, started_at AS startedAt, last_active_at AS lastActiveAt, "
                    "duration_ms AS durationMs, is_visible AS isVisible "
                    "FROM usage_sessions ORDER BY last_active_at DESC LIMIT 5000"
                ).fetchall()
                return self._json(200, [dict(row) for row in rows])
            if path == "/api/health":
                return self._json(200, {"ok": True})
        self._json(404, {"error": "Không tìm thấy API."})

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        try:
            payload = self._body()
            now = int(datetime.now(timezone.utc).timestamp() * 1000)
            with connect_db() as db:
                if path == "/api/leaderboard":
                    name = str(payload.get("name", "")).strip()[:24] or "Người dùng ẩn danh"
                    score = payload.get("score")
                    completed_at = payload.get("completedAt", now)
                    if isinstance(score, bool) or not isinstance(score, int) or not 0 <= score <= 100:
                        return self._json(400, {"error": "Điểm phải từ 0 đến 100."})
                    db.execute(
                        "INSERT INTO leaderboard (id, name, score, completed_at) VALUES (?, ?, ?, ?)",
                        (str(uuid4()), name, score, int(completed_at)),
                    )
                    return self._json(201, {"ok": True})

                if path == "/api/reviews":
                    name = str(payload.get("name", "")).strip()[:24] or "Người dùng ẩn danh"
                    comment = str(payload.get("comment", "")).strip()[:500]
                    rating = payload.get("rating")
                    emotion = payload.get("emotion")
                    if isinstance(rating, bool) or not isinstance(rating, int) or not 1 <= rating <= 5:
                        return self._json(400, {"error": "Số sao phải từ 1 đến 5."})
                    if not comment:
                        return self._json(400, {"error": "Bình luận không được để trống."})
                    if emotion not in (None, "love", "happy", "neutral", "sad", "angry"):
                        emotion = None
                    db.execute(
                        "INSERT INTO reviews (id, name, rating, emotion, comment, created_at) "
                        "VALUES (?, ?, ?, ?, ?, ?)",
                        (str(uuid4()), name, rating, emotion, comment, now),
                    )
                    return self._json(201, {"ok": True})

                if path == "/api/usage":
                    session_id = str(payload.get("id", ""))[:80]
                    name = str(payload.get("name", "")).strip()[:24] or "Người dùng ẩn danh"
                    started_at = payload.get("startedAt")
                    last_active_at = payload.get("lastActiveAt", now)
                    duration_ms = payload.get("durationMs")
                    is_visible = payload.get("isVisible") is True
                    if (not session_id or isinstance(started_at, bool) or not isinstance(started_at, int)
                            or isinstance(last_active_at, bool) or not isinstance(last_active_at, int)
                            or isinstance(duration_ms, bool) or not isinstance(duration_ms, int)
                            or duration_ms < 0 or started_at > now + 300000 or last_active_at > now + 300000):
                        return self._json(400, {"error": "Thông tin phiên học không hợp lệ."})
                    db.execute(
                        "INSERT INTO usage_sessions (id, name, started_at, last_active_at, duration_ms, is_visible) "
                        "VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET "
                        "name=excluded.name, "
                        "is_visible=CASE WHEN excluded.last_active_at >= usage_sessions.last_active_at "
                        "THEN excluded.is_visible ELSE usage_sessions.is_visible END, "
                        "last_active_at=MAX(usage_sessions.last_active_at, excluded.last_active_at), "
                        "duration_ms=MAX(usage_sessions.duration_ms, excluded.duration_ms)",
                        (session_id, name, started_at, last_active_at, duration_ms, int(is_visible)),
                    )
                    return self._json(200, {"ok": True})
        except (ValueError, TypeError, json.JSONDecodeError) as error:
            return self._json(400, {"error": str(error) or "Dữ liệu gửi lên không hợp lệ."})
        self._json(404, {"error": "Không tìm thấy API."})

    def do_DELETE(self) -> None:
        path = urlparse(self.path).path
        parts = path.strip("/").split("/")
        if len(parts) != 3 or parts[:2] != ["api", "reviews"]:
            return self._json(404, {"error": "Không tìm thấy API."})
        supplied_token = self.headers.get("X-Admin-Token", "")
        if not ADMIN_TOKEN or not secrets.compare_digest(supplied_token, ADMIN_TOKEN):
            return self._json(403, {"error": "Không có quyền xóa bình luận."})
        with connect_db() as db:
            cursor = db.execute("DELETE FROM reviews WHERE id = ?", (parts[2],))
        if cursor.rowcount == 0:
            return self._json(404, {"error": "Không tìm thấy bình luận."})
        self._json(200, {"ok": True})


if __name__ == "__main__":
    if not ADMIN_TOKEN:
        raise SystemExit("Hãy đặt biến môi trường AMORY_ADMIN_TOKEN trước khi chạy API.")
    initialize_db()
    print(f"Amory API đang chạy tại http://{HOST}:{PORT}")
    ThreadingHTTPServer((HOST, PORT), ApiHandler).serve_forever()
