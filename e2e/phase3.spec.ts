import { expect, expectNoSideScroll, PEOPLE, test } from './helpers';

// seed.sql đặt bộ đếm của Bình ở 19 nên lần roll đầu chắc chắn là Special.
test('luồng 4 và 5: roll 1 món, bỏ qua, lưu thực đơn từ thẻ, rồi roll tới hết mắt', async ({
  openAs,
}) => {
  const page = await openAs(PEOPLE.binh, '#/rung-rinh');
  const rollOne = page.getByRole('button', { name: /Roll 1 món/ });
  const rollFive = page.getByRole('button', { name: /Roll 5 món/ });
  const summary = page.getByRole('heading', { name: 'Mẻ này có gì?' });
  await expect(page.getByText('Món tiếp theo chắc chắn là Special!')).toBeVisible();

  await rollOne.click();
  await page.getByRole('button', { name: 'Bỏ qua' }).click();
  await expect(summary).toBeVisible();
  const sheet = page.locator('section').filter({ has: summary });
  await expect(sheet.getByText('Bảo hiểm 20 món')).toBeVisible();
  await sheet.getByRole('button', { name: 'Tạo thực đơn' }).first().click();
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await page.getByRole('button', { name: 'Lưu thực đơn' }).click();
  await expect(page.getByText('Mình đã xếp 1 bữa vào lịch.')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Đóng' }).last().click();
  await page.getByRole('button', { name: 'Về bếp' }).click();

  for (const left of ['2/5 mắt', '0/5 mắt']) {
    await rollFive.click();
    await page.getByRole('button', { name: 'Bỏ qua' }).click();
    await expect(summary).toBeVisible();
    await page.getByRole('button', { name: 'Về bếp' }).click();
    await expect(page.getByText(left)).toBeVisible();
  }
  await expect(rollOne).toBeDisabled();
  await expect(rollFive).toBeDisabled();
  await expect(page.getByText('Mai có lượt mới nha.')).toBeVisible();

  // Tải lại vẫn thấy các thẻ đã quay, ít nhất 11 thẻ.
  await page.reload();
  const today = page.getByRole('region', { name: 'Hôm nay đã quay' });
  await expect(today.getByRole('listitem').nth(10)).toBeVisible();
  await expectNoSideScroll(page);
});

test('hoạt ảnh tự chạy tới lúc món hiện ra, chạm hai lần thì tới tổng kết', async ({ openAs }) => {
  const page = await openAs(PEOPLE.an, '#/rung-rinh');
  await page.getByRole('button', { name: /Roll 1 món/ }).click();
  const reveal = page.getByRole('button', { name: /chạm để xem tổng kết/ });
  await expect(reveal).toBeVisible({ timeout: 15_000 });
  await reveal.click();
  await expect(page.getByRole('heading', { name: 'Mẻ này có gì?' })).toBeVisible();
});

test('F3: dán JSON từ AI, chọn món rồi gửi đề xuất', async ({ openAs }, { project }) => {
  const name = `Canh AI ${project.name}`;
  const page = await openAs(PEOPLE.an, '#/de-xuat');
  await page.getByRole('button', { name: 'Dán từ AI' }).click();
  const answer = page.getByLabel('Câu trả lời của AI');
  await answer.fill('{"dishes":[{"name":"Canh","category":"sup","ingredients":[{"name":"me"}]}]}');
  await page.getByRole('button', { name: 'Đọc món' }).click();
  await expect(page.getByRole('alert')).toContainText('Món 1, loại món');

  const dish = { category: 'canh', ingredients: [{ name: 'me', quantity: 0.5, unit: 'kg' }] };
  const dishes = [
    { ...dish, name: 'Món khác' },
    { ...dish, name },
  ];
  await answer.fill(`Đây nhé:\n\`\`\`json\n${JSON.stringify({ dishes })}\n\`\`\``);
  await page.getByRole('button', { name: 'Đọc món' }).click();
  await page.getByRole('button', { name }).click();
  await expect(page.getByLabel('Số lượng')).toHaveValue('0,5');
  await page.getByRole('button', { name: 'Gửi đề xuất' }).click();
  await expect(page.getByRole('heading', { name: 'Đã gửi đề xuất' })).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Đóng' }).last().click();
  await expect(page.getByRole('button', { name: new RegExp(name) })).toBeDisabled();
});

test('F7: Dashboard đổi kỳ và hiện đủ các mục', async ({ openAs }) => {
  const page = await openAs(PEOPLE.an, '#/dashboard');
  await page.getByRole('button', { name: 'Năm nay' }).click();
  for (const name of ['Số món theo loại', 'Món ít dùng nhất', 'Rung rinh theo bậc']) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
  }
  await expect(
    page.getByRole('region', { name: 'Món ít dùng nhất' }).getByRole('listitem'),
  ).toHaveCount(10);
  await expectNoSideScroll(page);
});
