import { expect, expectNoSideScroll, PEOPLE, test } from './helpers';

test('luồng 3: A đề xuất món, B thấy thông báo, mở và duyệt, món có trong danh sách', async ({
  openAs,
}, { project }) => {
  const dishName = `Gỏi cuốn ${project.name}`;
  const an = await openAs(PEOPLE.an, '#/de-xuat');
  await an.getByRole('button', { name: 'Đề xuất món' }).click();
  const form = an.getByRole('dialog');
  await form.getByLabel('Tên món').fill(dishName);
  await form.getByLabel('Loại món').selectOption('rau');
  await form.getByLabel('Tên nguyên liệu').fill('bánh tráng');
  await form.getByRole('button', { name: 'Gửi đề xuất' }).click();
  await expect(an.getByRole('heading', { name: 'Đã gửi đề xuất' })).toBeVisible();
  await an.getByRole('dialog').getByRole('button', { name: 'Đóng' }).last().click();

  // Mail đi qua Edge Function (MAIL_DRY_RUN) và trạng thái hiện cho người gửi.
  await an.goto('#/thong-bao');
  await an.getByRole('button', { name: 'Mail mình gửi' }).click();
  await expect(an.getByRole('listitem').filter({ hasText: dishName })).toContainText('Đã gửi mail');

  const binh = await openAs(PEOPLE.binh, '#/lich');
  await binh.getByRole('link', { name: /Thông báo, \d+ chưa đọc/ }).click();
  await binh.getByRole('link', { name: new RegExp(`đề xuất món "${dishName}"`) }).click();
  await expect(binh.getByRole('heading', { level: 1, name: dishName })).toBeVisible();
  await expect(binh.getByText('bánh tráng')).toBeVisible();
  await expectNoSideScroll(binh);
  await binh.getByRole('button', { name: 'Duyệt', exact: true }).click();
  await expect(binh.getByText('Đã duyệt và thêm')).toBeVisible();
  await binh.getByRole('link', { name: 'Món ăn' }).click();
  await binh.getByLabel('Tìm món hoặc nguyên liệu').fill(dishName);
  await expect(binh.getByRole('link', { name: dishName })).toBeVisible();

  // Dòng thời gian bên người gửi có đủ ba bước.
  await an.goto('#/de-xuat');
  await an.getByRole('button', { name: 'Mình đã gửi' }).click();
  await an.getByRole('link', { name: new RegExp(dishName) }).click();
  for (const step of ['Đã gửi', 'Đã xem', 'Đã duyệt và thêm']) {
    await expect(an.getByRole('listitem').filter({ hasText: step })).toBeVisible();
  }
});

test('DX-03: đề xuất thực đơn trùng buổi, người duyệt chọn mới rồi thực đơn vào lịch', async ({
  openAs,
}, { project }) => {
  const [monday, tuesday] =
    project.name === 'desktop' ? ['2030-05-06', 'Thứ Ba, 07/05'] : ['2030-05-13', 'Thứ Ba, 14/05'];
  const an = await openAs(PEOPLE.an, `#/lich?tuan=${monday}`);
  const pick = async (dish: string) => {
    await an
      .getByRole('region', { name: tuesday, exact: true })
      .getByRole('button', { name: /(Thêm|Đổi) Tối/ })
      .click();
    const remove = an.getByRole('button', { name: /^Bỏ món/ });
    if (await remove.count()) await remove.click();
    await an.getByRole('button', { name: '+ Thêm món' }).click();
    await an.getByRole('button', { name: dish }).click();
    await an.getByRole('button', { name: 'Xong' }).click();
  };
  await pick('Canh bí đỏ');
  await an.getByRole('button', { name: 'Lưu thực đơn' }).click();
  await an.getByRole('button', { name: 'Gửi mail cho người còn lại' }).click();
  await expect(an.getByText('Mình đã báo cho người còn lại rồi nha.')).toBeVisible();
  await an.getByRole('dialog').getByRole('button', { name: 'Đóng' }).last().click();

  await pick('Thịt kho trứng');
  await an.getByRole('button', { name: 'Đề xuất thay vì lưu' }).click();
  await expect(an.getByRole('heading', { name: 'Đã gửi đề xuất' })).toBeVisible();

  const binh = await openAs(PEOPLE.binh, '#/de-xuat');
  await binh
    .getByRole('link', { name: /^Thực đơn/ })
    .first()
    .click();
  await binh.getByRole('button', { name: 'Duyệt', exact: true }).click();
  await binh.getByRole('radio', { name: /Lấy mới/ }).check();
  await binh.getByRole('dialog').getByRole('button', { name: 'Duyệt', exact: true }).click();
  await expect(binh.getByText('Đã duyệt và thêm')).toBeVisible();
  await binh.goto(`#/lich?tuan=${monday}`);
  const day = binh.getByRole('region', { name: tuesday, exact: true });
  await expect(day.getByRole('link', { name: 'Thịt kho trứng' })).toBeVisible();
  await expect(day.getByRole('link', { name: 'Canh bí đỏ' })).toHaveCount(0);
});

test('F6: gửi danh sách cần mua, người nhận tick đủ thì thành đã mua', async ({ openAs }, {
  project,
}) => {
  const item = `Giấy bếp ${project.name}`;
  const an = await openAs(PEOPLE.an, '#/can-mua');
  await an.getByRole('button', { name: 'Tạo danh sách' }).click();
  await an.getByLabel('Tên', { exact: true }).fill(item);
  await an.getByLabel('Số lượng').fill('2');
  await an.getByRole('button', { name: 'Gửi 1 thứ' }).click();
  await expect(an.getByRole('checkbox', { name: new RegExp(item) })).toBeDisabled();

  const binh = await openAs(PEOPLE.binh, '#/thong-bao');
  await binh
    .getByRole('link', { name: /gửi danh sách cần mua/ })
    .first()
    .click();
  // Ô tick đổi sau khi DB trả lời nên không dùng check().
  await binh.getByRole('checkbox', { name: new RegExp(item) }).click();
  await expect(binh.getByRole('checkbox', { name: new RegExp(item) })).toBeChecked();
  await expect(binh.getByRole('listitem').filter({ hasText: 'Đã mua' })).toBeVisible();
});
