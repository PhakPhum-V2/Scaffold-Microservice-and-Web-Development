# Product API v1 — mini-ecommerce (ร้านขายไก่)

สถานะ: PROPOSED
ขอบเขต: จัดการรายการสินค้า โดยใช้ Product สำหรับร้านขายไก่ตาม CRUD plan

## Product

```json
{
  "id": "p001",
  "code": "CHK-001",
  "name": "ไก่สด",
  "satang": 12900,
  "available": true
}
```

- `id` เป็น string ที่ server สร้าง
- `code` ต้องไม่ซ้ำ และ `code` กับ `name` ต้องไม่ว่างหลัง `trim()`
- `satang` เป็นราคาสินค้าหน่วยสตางค์ (เช่น `12900` คือ `129.00` บาท)
- `available` เป็นสถานะพร้อมขายของสินค้า

## Error response

```json
{
  "error": {
    "code": "CODE_ALREADY_EXISTS",
    "message": "Code already exists"
  }
}
```

ตัวอย่าง error code: `NOT_FOUND`, `CODE_ALREADY_EXISTS`, `VALIDATION_ERROR`

## GET /api/v1/products

- **Request:** ไม่ต้องส่ง body
- **Response 200:**

```json
{
  "data": [
    {
      "id": "p001",
      "code": "CHK-001",
      "name": "ไก่สด",
      "satang": 12900,
      "available": true
    }
  ]
}
```

- **Acceptance criteria:**
  - เมื่อมีข้อมูล ให้คืนรายการเรียง `code` จากน้อยไปมาก (เช่น `CHK-001` มาก่อน `CHK-002`)
  - เมื่อไม่มีข้อมูล ให้ตอบ `200` พร้อม `{"data": []}`

## GET /api/v1/products/:id

- **Request ตัวอย่าง:** `GET /api/v1/products/p001`
- **Response 200:**

```json
{
  "data": {
    "id": "p001",
    "code": "CHK-001",
    "name": "ไก่สด",
    "satang": 12900,
    "available": true
  }
}
```

- **Acceptance criteria:**
  - เมื่อพบ `id` ให้ตอบ `200` พร้อมข้อมูลสินค้าที่ตรงกัน
  - เมื่อไม่พบ `id` ให้ตอบ `404` พร้อม `error.code` เป็น `NOT_FOUND`

## POST /api/v1/products

- **Request body:**

```json
{
  "code": "CHK-001",
  "name": "ไก่สด",
  "satang": 12900
}
```

- **Response 201:**

```json
{
  "data": {
    "id": "p001",
    "code": "CHK-001",
    "name": "ไก่สด",
    "satang": 12900,
    "available": true
  }
}
```

- **Acceptance criteria:**
  - เมื่อข้อมูลถูกต้อง ให้สร้าง 1 รายการ ตอบ `201` และ server กำหนด `id` และตั้ง `available` เป็น `true`
  - เมื่อ `code` หรือ `name` ว่างหลัง `trim()` ให้ตอบ `422` พร้อม `error.code` เป็น `VALIDATION_ERROR` และไม่เพิ่มรายการ
  - เมื่อ `code` ซ้ำ ให้ตอบ `409` พร้อม `error.code` เป็น `CODE_ALREADY_EXISTS` และไม่เพิ่มรายการ

## PUT /api/v1/products/:id

- **Request ตัวอย่าง:** `PUT /api/v1/products/p001`
- **Request body:**

```json
{
  "code": "CHK-001",
  "name": "ไก่สดหั่นชิ้น",
  "satang": 13500,
  "available": true
}
```

- **Response 200:**

```json
{
  "data": {
    "id": "p001",
    "code": "CHK-001",
    "name": "ไก่สดหั่นชิ้น",
    "satang": 13500,
    "available": true
  }
}
```

- **Acceptance criteria:**
  - เมื่อพบ `id` และข้อมูลถูกต้อง ให้แทนค่า `code`, `name`, `satang` และ `available` แล้วตอบ `200` พร้อมข้อมูลหลังแก้ไข
  - เมื่อไม่พบ `id` ให้ตอบ `404` พร้อม `error.code` เป็น `NOT_FOUND`
  - เมื่อ `code` ซ้ำกับรายการอื่น ให้ตอบ `409` พร้อม `error.code` เป็น `CODE_ALREADY_EXISTS`
  - เมื่อข้อมูลไม่ถูกต้อง (เช่น `code` หรือ `name` ว่างหลัง `trim()`) ให้ตอบ `422` พร้อม `error.code` เป็น `VALIDATION_ERROR`

## DELETE /api/v1/products/:id

- **Request ตัวอย่าง:** `DELETE /api/v1/products/p001`
- **Response 200:**

```json
{
  "data": {
    "id": "p001",
    "deleted": true
  }
}
```

- **Acceptance criteria:**
  - เมื่อพบ `id` ให้ลบรายการและตอบ `200` พร้อม `id` และ `deleted: true`
  - เมื่อไม่พบ `id` ให้ตอบ `404` พร้อม `error.code` เป็น `NOT_FOUND`