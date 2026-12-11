import { expect, test } from '@playwright/test';

test.describe('Week 6 Resource List (/week6)', () => {
  test('1. success: โหลดข้อมูลสำเร็จและแสดงสินค้า 3 รายการ', async ({ page }) => {
    await page.route('**/week6/resources.json', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 'r-001', code: 'E-USB-C', name: 'USB-C Adapter', isActive: true },
          { id: 'r-002', code: 'E-HDMI', name: 'HDMI Cable', isActive: true },
          { id: 'r-003', code: 'E-OLD', name: 'Legacy Charger', isActive: false }
        ])
      });
    });

    await page.goto('/week6');
    await page.getByRole('button', { name: 'โหลดรายการ' }).click();

    await expect(page.getByText(/USB-C Adapter/)).toBeVisible();
    await expect(page.getByText(/HDMI Cable/)).toBeVisible();
    await expect(page.getByText(/Legacy Charger/)).toBeVisible();
  });

  test('2. empty: โหลดสำเร็จแต่เป็นรายการว่าง แสดง "ไม่พบรายการ"', async ({ page }) => {
    await page.route('**/week6/resources.json', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([])
      });
    });

    await page.goto('/week6');
    await page.getByRole('button', { name: 'โหลดรายการ' }).click();

    await expect(page.getByText('ไม่พบรายการ')).toBeVisible();
  });

  test('3. HTTP 404: แสดงข้อความแจ้งเตือนสถานะ 404', async ({ page }) => {
    await page.route('**/week6/resources.json', async (route) => {
      await route.fulfill({ status: 404, body: 'Not Found' });
    });

    await page.goto('/week6');
    await page.getByRole('button', { name: 'โหลดรายการ' }).click();

    await expect(page.getByText(/404/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'ลองอีกครั้ง' })).toBeVisible();
  });

  test('4. network failure: แจ้งว่าเชื่อมต่อไม่ได้ (ไม่ระบุว่าเป็น 404)', async ({ page }) => {
    await page.route('**/week6/resources.json', async (route) => {
      await route.abort('failed');
    });

    await page.goto('/week6');
    await page.getByRole('button', { name: 'โหลดรายการ' }).click();

    await expect(page.getByText(/เชื่อมต่อไม่ได้|ไม่สามารถเชื่อมต่อ/)).toBeVisible();
    await expect(page.getByText(/404/)).toHaveCount(0);
  });

  test('5. invalid data: ข้อมูลผิดรูปแบบ (isActive เป็น "yes") ต้องแจ้งเตือนและไม่แสดงรายการ', async ({ page }) => {
    await page.route('**/week6/resources.json', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 'r-001', code: 'E-USB-C', name: 'USB-C Adapter', isActive: 'yes' }
        ])
      });
    });

    await page.goto('/week6');
    await page.getByRole('button', { name: 'โหลดรายการ' }).click();

    await expect(page.getByText(/ข้อมูล.*ไม่ถูกต้อง/)).toBeVisible();
    await expect(page.getByText(/USB-C Adapter/)).toHaveCount(0);
  });
});