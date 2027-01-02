import { expect, expectNoSideScroll, PEOPLE, signIn, test } from './helpers';

// Mỗi khung hình dùng một tuần riêng để không đụng dữ liệu của nhau.
const WEEKS = {
  mobile: { monday: '2027-03-08', tuesday: 'Thứ Ba, 09/03' },
  desktop: { monday: '2027-03-15', tuesday: 'Thứ Ba, 16/03' },
};

test('luồng 1 và 2: thêm món, lưu thực đơn trưa, tạo lại thì chọn giữa cũ và mới', async ({
  page,
}, { project }) => {
  const week = project.name === 'desktop' ? WEEKS.desktop : WEEKS.mobile;
  const dishName = `Canh khoai ${project.name}`;

  await page.goto(`#/lich?tuan=${week.monday}`);
  await signIn(page, PEOPLE.an);

  // Thêm món
  await page.getByRole('link', { name: 'Món ăn' }).click();
  await page.getByRole('button', { name: 'Thêm món' }).click();
  const form = page.getByRole('dialog');
  await form.getByRole('button', { name: 'Lưu món' }).click();
  await expect(form.getByText('Cần ít nhất 1 nguyên liệu.')).toBeVisible();
  await form.getByLabel('Tên món').fill(dishName);
  await form.getByLabel('Loại món').selectOption('canh');
  await form.getByLabel('Tên nguyên liệu').fill('khoai mỡ');
  await form.getByLabel('Số lượng').fill('0,5');
  await form.getByLabel('Đơn vị').fill('kg');
  await form.getByRole('button', { name: 'Lưu món' }).click();
  await expect(form).toBeHidden();
  await page.getByLabel('Tìm món hoặc nguyên liệu').fill(dishName);
  await page.getByRole('link', { name: dishName }).click();
  await expect(page.getByText('0,5 kg')).toBeVisible();

  // Thực đơn trưa
  await page.goto(`#/lich?tuan=${week.monday}`);
  const day = page.getByRole('region', { name: week.tuesday, exact: true });
  await day.getByRole('button', { name: /Thêm Trưa/ }).click();
  await expect(page.getByRole('button', { name: 'Lưu thực đơn' })).toBeDisabled();
  await page.getByRole('button', { name: '+ Thêm món' }).click();
  await page.getByRole('dialog', { name: 'Chọn món' }).getByLabel('Tìm món').fill(dishName);
  await page.getByRole('button', { name: dishName }).click();
  await page.getByRole('button', { name: 'Xong' }).click();
  await expect(page.getByText(/còn thiếu món mặn, rau/)).toBeVisible();
  await page.getByRole('button', { name: 'Lưu thực đơn' }).click();
  await expect(page.getByText('Mình đã xếp 1 bữa vào lịch.')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Đóng' }).last().click();
  await expect(day.getByRole('link', { name: dishName })).toBeVisible();

  // Tạo lại cùng buổi với món khác: phải chọn
  await day.getByRole('button', { name: /Đổi Trưa/ }).click();
  await page.getByRole('button', { name: `Bỏ món ${dishName}` }).click();
  await page.getByRole('button', { name: '+ Thêm món' }).click();
  await page.getByRole('button', { name: 'Canh bí đỏ' }).click();
  await page.getByRole('button', { name: 'Xong' }).click();
  await page.getByRole('button', { name: 'Lưu thực đơn' }).click();
  await expect(page.getByRole('heading', { name: 'Trùng thực đơn đã có' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Lưu thực đơn' })).toBeDisabled();
  await page.getByRole('radio', { name: /Lấy mới/ }).check();
  await page.getByRole('button', { name: 'Lưu thực đơn' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Đóng' }).last().click();
  await expect(day.getByRole('link', { name: 'Canh bí đỏ' })).toBeVisible();
  await expect(day.getByRole('link', { name: dishName })).toHaveCount(0);
});

test('random cả tuần có Special rồi lưu', async ({ page }, { project }) => {
  const monday = project.name === 'desktop' ? '2027-04-05' : '2027-04-12';
  await page.goto(`#/lich?tuan=${monday}`);
  await signIn(page, PEOPLE.binh);
  await page.getByRole('button', { name: 'Random tuần' }).click();
  await page.getByLabel(/Có món Special/).check();
  await page.getByRole('button', { name: 'Random', exact: true }).click();
  // 5 ngày thường x 3 buổi, cuối tuần mỗi ngày một buổi cả ngày.
  await expect(page.getByRole('dialog').getByRole('region')).toHaveCount(17);
  await page.getByRole('button', { name: 'Lưu thực đơn' }).click();
  await expect(page.getByText('Mình đã xếp 17 bữa vào lịch.')).toBeVisible();
});

test('ngày lễ và xuất dữ liệu', async ({ page }, { project }) => {
  const year = project.name === 'desktop' ? '2031' : '2032';
  await page.goto('#/ngay-le');
  await signIn(page, PEOPLE.an);
  await page.getByRole('button', { name: 'Dán nhiều ngày' }).click();
  await page
    .getByLabel(/Mỗi dòng một ngày/)
    .fill(`${year}-01-01 Tết Dương lịch\n${year}-09-02 Quốc khánh`);
  await page.getByRole('button', { name: 'Nhập', exact: true }).click();
  await expect(page.getByText('Đã thêm 2 ngày.')).toBeVisible();
  await page.keyboard.press('Escape');

  await page.goto('#/them');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Xuất dữ liệu' }).click();
  expect((await download).suggestedFilename()).toMatch(/^wishdishes-\d{4}-\d{2}-\d{2}\.json$/);
});

test('không cuộn ngang ở 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('#/dang-nhap');
  await expectNoSideScroll(page);
  await signIn(page, PEOPLE.an);
  for (const path of [
    'lich',
    'mon-an',
    'rung-rinh',
    'de-xuat',
    'can-mua',
    'thong-bao',
    'them',
    'ngay-le',
    'dashboard',
  ]) {
    await page.goto(`#/${path}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expectNoSideScroll(page);
  }
});
