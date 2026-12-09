# Week 7 Authentication Demo Contract

Status: PROPOSED — local teaching fixture only

## 1.Endpoint `GET /api/v1/week7/demo/products`

| Cookie / Session | ผู้ใช้ / Role | Status ที่คาด | Response Body ที่คาด | ข้อมูลที่ห้ามคืน |
| :--- | :--- | :--- | :--- | :--- |
| ไม่ส่ง cookie | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้าหรือข้อมูลภายใน |
| ค่าไม่รู้จัก (`unknown`) | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้าหรือข้อมูลภายใน |
| session ที่ใช้งานได้ | `buyer` | `200` | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit |
| session ที่ใช้งานได้ | `admin` | `200` | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit จาก route นี้ |

## 2.Endpoint `GET /api/v1/week7/demo/admin/audit`

| Cookie / Session | ผู้ใช้ / Role | Status ที่คาด | Response Body ที่คาด | ข้อมูลที่ห้ามคืน |
| :--- | :--- | :--- | :--- | :--- |
| ไม่ส่ง cookie | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit หรือรายละเอียดสิทธิ์ |
| ค่าไม่รู้จัก (`unknown`) | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit หรือรายละเอียดสิทธิ์ |
| session ที่ใช้งานได้ | `buyer` | `403` | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit ใด ๆ |
| session ที่ใช้งานได้ | `admin` | `200` | `{"data":{"allowed":true}}` | ข้อมูลอื่นที่อยู่นอกขอบเขตเดโม |
