/**
 * Anh Chổi, chép từ prototype/rungrinh.html. Gốc toạ độ: tâm đầu ở (0, 270).
 */
import { arm } from '../../../components/ui/art/chef';

const star = (x: number, y: number, q: number) =>
  `<path d="M${x} ${y - q}Q${x + q * 0.2} ${y - q * 0.2} ${x + q} ${y} ${x + q * 0.2} ${y + q * 0.2} ${x} ${y + q} ${x - q * 0.2} ${y + q * 0.2} ${x - q} ${y} ${x - q * 0.2} ${y - q * 0.2} ${x} ${y - q}Z" fill="#fff" stroke="none"/>`;

/** class "fire" là lửa dưới chân, chỉ hiện khi bay lên. */
export const broomGuyMarkup = `<g class="fire" visibility="hidden" stroke="none"><path d="M-44 612Q-62 690-25 760 10 690 -6 612Z" fill="#FF8A5C"/><path d="M6 612Q-10 690 25 760 62 690 44 612Z" fill="#FF8A5C"/><path d="M-36 612Q-44 660-25 706-6 660-14 612ZM14 612Q6 660 25 706 44 660 36 612Z" fill="#FFE08A"/></g>
<path d="M-50 480H50L46 602H8L0 528-8 602H-46Z" fill="#8FB4DA"/><path d="M-50 600H-6V616H-58Q-60 602-50 600ZM50 600H6V616H58Q60 602 50 600Z" fill="#fff"/>
<path d="M-22 320H22V360H-22Z" fill="#E9B08E"/><path d="M-60 500-64 408Q-60 356-24 344 0 366 24 344 60 356 64 408L60 500Z" fill="#A8D8B9"/><path d="M-36 420H36L50 500H-50Z" fill="#8FB4DA"/><path d="M-34 422-40 352M34 422 40 352" stroke="#6E95BE" stroke-width="10"/><circle cx="-34" cy="426" r="5" fill="#FFD166" stroke-width="3"/><circle cx="34" cy="426" r="5" fill="#FFD166" stroke-width="3"/>
<path d="M92 470 102 150" stroke-width="16"/><path d="M92 470 102 150" stroke="#D9A07A" stroke-width="7"/><path d="M86 152H120L136 74Q104 60 70 72Z" fill="#FFD166"/><path d="M90 136 88 84M103 138V80M115 136 119 84" stroke="#C98F2E" stroke-width="4"/><path d="M84 152H122V166H84Z" fill="#FF9CAE"/>
<path d="M-66 290Q-84 200 0 192T66 290Q64 318 46 320H-46Q-64 318-66 290Z" fill="#3A3140"/><circle cx="-63" cy="282" r="13" fill="#FBCBA8"/><circle cx="63" cy="282" r="13" fill="#FBCBA8"/><path d="M-60 258Q-62 344 0 346T60 258Q56 212 0 212T-60 258Z" fill="#FFD3B4"/>
<ellipse cx="-27" cy="268" rx="17" ry="20" fill="#3A2420" stroke="none"/><ellipse cx="27" cy="268" rx="17" ry="20" fill="#3A2420" stroke="none"/>${star(-24, 264, 12)}${star(30, 264, 12)}<path d="M-42 240Q-28 230-16 238M16 238Q28 230 42 240"/><g fill="#FF9CAE" stroke="none"><ellipse cx="-44" cy="298" rx="10" ry="6"/><ellipse cx="44" cy="298" rx="10" ry="6"/></g>
<path d="M-22 300Q0 290 22 300 27 336 0 338-27 336-22 300Z" fill="#B8485A"/><path d="M-13 327Q0 314 13 327 8 336 0 336-8 336-13 327Z" fill="#FF9CAE" stroke="none"/><path d="M-17 300Q0 294 17 300L15 306H-15Z" fill="#fff" stroke="none"/>
<path d="M-60 256Q-40 250-28 232-8 244 14 230 30 250 60 256 64 224 42 210H-42Q-64 224-60 256Z" fill="#3A3140"/><path d="M-68 236Q-70 176 0 174T68 236Q0 208-68 236Z" fill="#FFD166"/><path d="M-66 232Q-96 218-92 240-90 254-68 242M-70 240Q-92 254-78 268-66 264-64 246" fill="#FFD166"/><g fill="#fff" stroke="none"><circle cx="-34" cy="204" r="5"/><circle cx="0" cy="192" r="5"/><circle cx="34" cy="204" r="5"/></g>
${arm(-54, 384, -92, 318, 1, { sleeve: '#A8D8B9' })}${arm(54, 384, 97, 318, -1, { sleeve: '#A8D8B9' })}`;
