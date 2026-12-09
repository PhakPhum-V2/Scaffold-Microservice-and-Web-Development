# Act 3 — บันทึกผลการทดสอบระบบ Authentication และ Authorization

ชื่อเล่น: เฟรม เลขที่: `3`

## 1. สรุปผลการทดสอบ (Behavioral Test & Live HTTP Test)

| กรณีตรวจ | Cookie / Session | ผลที่คาด | ผลจริง | สถานะ |
| :--- | :--- | :---: | :---: | :---: |
| ไม่มี cookie | ไม่มี | `401 UNAUTHENTICATED` | `401 UNAUTHENTICATED` | ผ่าน |
| session ไม่รู้จัก | `demo_session=unknown` | `401 UNAUTHENTICATED` | `401 UNAUTHENTICATED` | ผ่าน |
| `buyer` ดูรายการสินค้า | `demo_session=week7-test-buyer` | `200` รายการสินค้า | `200` `NB-01` (`notebook`), `PN-02` (`pen`)  | ผ่าน |
| `buyer` ดู admin audit | `demo_session=week7-test-buyer` | `403 FORBIDDEN` | `403 FORBIDDEN` ไม่ส่งข้อมูล admin audit | ผ่าน |
| `admin` ดู admin audit | `demo_session=week7-test-admin` | `200` + `{"data":{"allowed":true}}` | `200` + `{"data":{"allowed":true}}` | ผ่าน |

---

## 2. หลักฐาน Output จริงจาก Terminal
### 2.1 bun test test/auth.test
```
bun test v1.3.14 (0d9b296a)

microservices\test\auth.test.ts:
✓ rejects a request without a session [9.25ms]
✓ rejects an unknown session [0.43ms]
✓ allows buyer resources but denies admin audit [0.87ms]
✓ allows the seeded admin session to access admin audit [0.15ms]

 4 pass
 0 fail
 10 expect() calls
Ran 4 tests across 1 file. [174.00ms]
```

### 2.2 bun run check
```
test\auth.test.ts:
✓ rejects a request without a session [10.81ms]
✓ rejects an unknown session [0.43ms]
✓ allows buyer products but denies admin audit [0.52ms]
✓ allows the seeded admin session to access admin audit [0.14ms]

test\catalog.test.ts:
✓ คืน fixture ทั้งหมดเมื่อไม่ส่ง available [10.58ms]
✓ กรอง available=true [0.41ms]
✓ กรอง available=false [0.15ms]
✓ ปฏิเสธ available=yes ด้วย error body ตามข้อเสนอ [0.36ms]

test\health.test.ts:
✓ health route > returns the validated health response [1.06ms]

test\products.test.ts:
✓ Products CRUD API > ไม่มีข้อมูล → ได้ array ว่าง และอ่าน B02, A01 → ได้เรียง A01, B02 [439.18ms]
✓ Products CRUD API > เพิ่มข้อมูลถูกต้อง → ได้ 201 และอ่านข้อมูลที่เพิ่มกลับได้ [343.82ms]
✓ Products CRUD API > อ่าน id ที่ไม่มี → ได้ 404 [200.91ms]
✓ Products CRUD API > เพิ่ม code (sku) ซ้ำ → ได้ 409 และไม่เพิ่มแถวใหม่ [355.16ms]
✓ Products CRUD API > เพิ่ม code (sku) ว่างหรือมีแต่ช่องว่าง → ได้ 422 และไม่เพิ่มแถว [244.44ms]
✓ Products CRUD API > แก้ไขข้อมูลและลบข้อมูลที่มีอยู่ → ผลและข้อมูลตรง contract [677.38ms]
✓ rollback เมื่อเพิ่ม code ซ้ำ [3.09ms]

test\week2-product.test.ts:
✓ quantity 1 [0.08ms]
✓ quantity 2 [0.03ms]
✓ quantity 5 [0.02ms]
✓ zero quantity [0.05ms]
✓ quantity above five [0.03ms]
✓ fractional quantity [0.04ms]
✓ unavailable product [0.03ms]
✓ product remains unchanged [0.04ms]
✓ unavailable pen product [0.03ms]

src\db\schema.test.ts:
✓ ข้อมูลถูกต้องบันทึกสำเร็จและ isActive เริ่มต้นเป็น true [5.41ms]
✓ code ซ้ำถูกปฏิเสธด้วย UNIQUE [2.48ms]
✓ name เป็น NULL ถูกปฏิเสธด้วย NOT NULL [1.90ms]
✓ id เป็น NULL ถูกปฏิเสธด้วย NOT NULL [1.88ms]

 29 pass
 0 fail
 68 expect() calls
Ran 29 tests across 6 files. [2.53s]
```
### curl 2.3
```
# 1. ไม่มี cookie -> 401 UNAUTHENTICATED
HTTP/1.1 401 Unauthorized
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 16:15:34 GMT
Content-Length: 36

{"error":{"code":"UNAUTHENTICATED"}}
```
```
# 2. buyer ดูสินค้า -> 200 OK
curl.exe -i -H "Cookie: demo_session=week7-test-buyer" http://     localhost:3000/api/v1/week7/demo/products
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 16:27:39 GMT
Content-Length: 107

{"data":[{"id":"prod-201","code":"NB-01","name":"notebook"},{"id":"prod-202","code":"PN-02","name":"pen"}]}
 ```
 ```
# 3. buyer ยิง admin audit -> 403 FORBIDDEN
curl.exe -i -H "Cookie: demo_session=week7-test-buyer" http:/localhost:3000/api/v1/week7/demo/admin/audit
HTTP/1.1 403 Forbidden
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 16:31:00 GMT
Content-Length: 30

{"error":{"code":"FORBIDDEN"}}
 ```
  ```
# 4. admin ยิง admin audit -> 200 OK
 curl.exe -i -H "Cookie: demo_session=week7-test-admin" http://localhost:3000/api/v1/week7/demo/admin/audit
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 16:32:46 GMT
Content-Length: 25

{"data":{"allowed":true}}
PS H:\Code\Vscode\Scaffold-Microservice-and-Web-Development-1\microservices>
 ```

**สิ่งที่ทำและเช็กจริง:**
  * ตอนเริ่มยิงคำขอ ตัวระบบจะอ่านค่าจาก cookie session ก่อนเพื่อดูว่าคนเรียกเป็นใคร ถ้าไม่ได้แนบ cookie มาหรือค่าที่ส่งมาไม่ตรงกับ session ที่มีอยู่ จะโดนตีกลับเป็น `401` ทันที
  * พอยืนยันตัวตนผ่านแล้ว ถ้าเรียกดูฝั่งสินค้า (`/api/v1/week7/demo/products`) ทั้ง `buyer` กับ `admin` จะเข้าดูได้ปกติ แต่ถ้าเรียก `/api/v1/week7/demo/admin/audit` จะเปิดให้เฉพาะ `admin` เท่านั้น พอเป็น `buyer` กดเข้าไปจะได้ `403` และไม่มีข้อมูล audit โผล่ออกมา
  * รันเทสต์ในเครื่องทั้ง `bun test` และ `bun run check` แล้วเขียวผ่านหมด หลังจากนั้นลองเปิดเซิร์ฟเวอร์จริงแล้วไล่ยิงด้วย `curl` บน PowerShell เพื่อดูว่าตอนรันเปิดพอร์ตจริงทำงานตรงกันไหม ซึ่งผลลัพธ์ออกมาก็ผ่านครบทุกเคสตามที่ตั้งไว้
