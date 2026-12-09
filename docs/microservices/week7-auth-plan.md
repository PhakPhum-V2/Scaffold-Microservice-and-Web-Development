# Week 7 Authentication Plan

- สถานะ: PROPOSED — local teaching fixture only

## ตารางออกแบบกรณี Session และสิทธิ์

| Endpoint | Cookie / Session | ผู้ใช้ / Role | Status ที่คาด | Response Body ที่คาด | ข้อมูลที่ห้ามคืน | เหตุผล |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /api/v1/week7/demo/products` | ไม่มี cookie | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า | ไม่มีหลักฐานยืนยันตัวตน |
| `GET /api/v1/week7/demo/products` | `unknown` | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า | ค้นหา session ในระบบไม่พบ |
| `GET /api/v1/week7/demo/products` | `week7-test-buyer` | `buyer-01` / `buyer` | `200` | `{"data":[{"id":"res-301","code":"HUB-LAN-01","name":"Gigabit Ethernet Hub"},{"id":"res-302","code":"PWR-PD-65","name":"65W GaN Charger"}]}` | ข้อมูล admin audit | ยืนยันตัวตนผ่านและมีสิทธิ์ดูรายการ |
| `GET /api/v1/week7/demo/products` | `week7-test-admin` | `admin-01` / `admin` | `200` | `{"data":[{"id":"res-301","code":"HUB-LAN-01","name":"Gigabit Ethernet Hub"},{"id":"res-302","code":"PWR-PD-65","name":"65W GaN Charger"}]}` | ข้อมูล admin audit | ยืนยันตัวตนผ่านและมีสิทธิ์ดูรายการ |
| `GET /api/v1/week7/demo/admin/audit` | ไม่มี cookie | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ไม่มีหลักฐานยืนยันตัวตน |
| `GET /api/v1/week7/demo/admin/audit` | `unknown` | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ค้นหา session ในระบบไม่พบ |
| `GET /api/v1/week7/demo/admin/audit` | `week7-test-buyer` | `buyer-01` / `buyer` | `403` | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit | ทราบตัวตนแล้วแต่บทบาทไม่มีสิทธิ์ |
| `GET /api/v1/week7/demo/admin/audit` | `week7-test-admin` | `admin-01` / `admin` | `200` | `{"data":{"allowed":true}}` | ข้อมูลอื่นนอกขอบเขต | ยืนยันตัวตนผ่านและมีสิทธิ์ระดับ admin |

## คำอธิบายรายบุคคล

เวลาส่งคำขอเข้ามา ระบบจะเช็กทีละขั้นคือ **รู้จักตัวตนไหม** แล้วค่อยดูว่า **มีสิทธิ์เข้าถึงไหม**

* **กรณีไม่มี session หรือส่ง session มั่วมา**: ระบบยังไม่รู้ว่าคนส่งคำขอเป็นใคร เลยปัดตกทันทีด้วย `401` (`UNAUTHENTICATED`)
* **กรณี `buyer` ที่ล็อกอินถูกต้อง**: ระบบเช็ก cookie แล้วรู้ว่าคนนี้คือ `buyer` (ผ่านด่านยืนยันตัวตนแล้ว) เลยเปิดดูรายการสินค้าได้ปกติ (`200`) แต่พอกดเข้ามาดูหน้าของแอดมิน (`/admin/audit`) ระบบเช็กสิทธิ์ต่อแล้วพบว่า `buyer` ไม่มีสิทธิ์เข้าหน้านี้ เลยบล็อกด้วย `403` (`FORBIDDEN`) และไม่ส่งข้อมูลของแอดมินออกไปครับ[cite: 1]