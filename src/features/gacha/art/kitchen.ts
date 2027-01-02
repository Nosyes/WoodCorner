/**
 * Cảnh bếp, chép từ prototype/rungrinh.html (chuẩn hình vẽ).
 * Mã màu trong thư mục art/ là một phần của hình, không phải màu giao diện.
 * Các phần có id được useCookingLoop cử động.
 */
import { CHEF_BODY } from '../../../components/ui/art/chef';
import { dishMarkup } from '../../../components/ui/art/dishes';
import { broomGuyMarkup } from './broomGuy';

export const SCENE_VIEW_BOX = '0 0 1600 660';

const INK = 'stroke="#5A3E36" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const MEAT = `<g ${INK}><rect x="40" y="60" width="120" height="84" rx="22" fill="#E0788A"/><path d="M50 92H150M52 118H148" stroke="#FFD9D0" stroke-width="10"/></g>`;
const HERB = `<g ${INK}><path transform="translate(95 170) scale(5)" d="M0 0Q-20 -8 -12 -24 4 -20 0 0 4 -22 20 -18 18 -2 0 0Z" fill="#8CCBA0" stroke-width="1.2"/></g>`;
/** Nguyên liệu bay vào nồi. */
const TOSSED = [
  dishMarkup('Cà rốt', null),
  dishMarkup('Cà chua', null),
  dishMarkup('Nấm rơm', null),
  MEAT,
  HERB,
];

const KITCHEN = `<defs>
<pattern id="rr-tile" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#FFE9DC"/><path d="M0 0H80M0 0V80" stroke="#FFD3C2" stroke-width="5"/></pattern>
<linearGradient id="rr-sky" x2="0" y2="1"><stop stop-color="#BFE6F5"/><stop offset="1" stop-color="#FFF3D6"/></linearGradient>
<linearGradient id="rr-clay" x2="1"><stop stop-color="#DE9272"/><stop offset=".55" stop-color="#C9775A"/><stop offset="1" stop-color="#A95C44"/></linearGradient>
</defs>
<rect width="1600" height="660" fill="#FFDCCB"/><rect y="330" width="1600" height="300" fill="url(#rr-tile)"/><rect y="322" width="1600" height="14" fill="#F2AE98"/>
<g stroke="#5A3E36" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<g><rect x="905" y="60" width="210" height="210" rx="24" fill="#fff"/><rect x="923" y="78" width="174" height="174" rx="12" fill="url(#rr-sky)"/><path d="M923 215Q965 180 1010 212T1097 200V240Q1097 252 1085 252H935Q923 252 923 240Z" fill="#A8D8B9" stroke="none"/><circle cx="1060" cy="118" r="20" fill="#FFD166" stroke="none"/><path d="M1010 78V252M923 165H1097" fill="none"/><path d="M890 56H1130Q1126 112 1098 108 1082 130 1060 108 1036 130 1010 108 984 130 960 108 938 130 922 108 894 112 890 56Z" fill="#FF9CAE"/></g>
<g><rect x="360" y="216" width="260" height="16" rx="8" fill="#C98F6B"/><path d="M390 216V176Q390 162 404 162H446Q460 162 460 176V216Z" fill="#A8D8B9"/><rect x="398" y="146" width="54" height="18" rx="8" fill="#fff"/><path d="M480 190H550Q548 216 530 216H500Q482 216 480 190Z" fill="#fff"/><path d="M570 216V150Q570 140 586 140T602 150V216Z" fill="#FFD166"/></g>
<g><rect x="1180" y="216" width="270" height="16" rx="8" fill="#C98F6B"/><path d="M1205 180H1285Q1282 216 1262 216H1228Q1208 216 1205 180Z" fill="#C3A6FF"/><path d="M1310 216 1318 170H1366L1374 216Z" fill="#E59A7B"/><path d="M1342 170Q1310 150 1318 118 1342 128 1342 170 1342 120 1370 112 1376 148 1342 170Z" fill="#8CCBA0"/></g>
<g fill="none" transform="translate(0 46)"><path d="M180 70V110M250 70V110M110 70H320"/><path d="M180 110V180" stroke-width="11"/><circle cx="180" cy="205" r="30" fill="#E9EEF2"/><path d="M250 110V170" stroke-width="11"/><path d="M226 170H274V226Q274 238 262 238H238Q226 238 226 226Z" fill="#E9EEF2"/></g>
</g>
<g id="guy1" stroke="#5A3E36" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" visibility="hidden"></g>
<g id="chef" stroke="#5A3E36" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"></g>
<g stroke="#5A3E36" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><rect x="-10" y="616" width="1620" height="60" fill="#D99E78"/><rect x="-10" y="610" width="1620" height="18" fill="#F6CBA6"/>
<g><path d="M470 610Q462 560 515 556T585 610Z" fill="#8CCBA0"/><path d="M500 606Q508 576 528 570M545 606Q545 588 536 572" fill="none"/><path d="M1040 610V570Q1040 556 1054 556H1090Q1104 556 1104 570V610Z" fill="#fff"/><path d="M1052 582H1092" /></g>
</g>
<g id="potg" stroke="#5A3E36" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<rect x="762" y="604" width="196" height="14" rx="7" fill="#6B5A63"/>
<g id="flame" stroke="none"><path d="M800 606Q792 594 806 582 816 596 810 606ZM832 606Q824 594 838 582 848 596 842 606ZM872 606Q864 594 878 582 888 596 882 606ZM904 606Q896 594 910 582 920 596 914 606Z" fill="#FF9A5A"/></g>
<g id="pot"><ellipse cx="860" cy="475" rx="94" ry="23" fill="#8B4A37"/><ellipse id="water" cx="860" cy="479" rx="83" ry="16" stroke="none"/>
<g id="ladle"></g>
<path d="M772 505Q742 498 744 520T778 536M948 505Q978 498 976 520T942 536" fill="none" stroke-width="18"/><path d="M772 505Q742 498 744 520T778 536M948 505Q978 498 976 520T942 536" fill="none" stroke="#C9775A" stroke-width="8"/>
<path d="M766 476Q750 586 802 598H918Q970 586 954 476Q930 499 860 499T766 476Z" fill="url(#rr-clay)"/><path d="M782 512Q776 556 796 576" fill="none" stroke="#F3B79B" stroke-width="9"/><path d="M768 492Q800 514 860 514T952 492" fill="none" stroke-width="4"/>
</g></g>
<g id="arms" stroke-linecap="round" stroke-linejoin="round"></g><g id="toss"></g>`;

export const sceneMarkup = KITCHEN.replace(/(<g id="chef"[^>]*>)/, `$1${CHEF_BODY}`)
  .replace(/(<g id="guy1"[^>]*>)/, `$1${broomGuyMarkup}`)
  .replace(
    '<g id="toss">',
    `<g id="toss">${TOSSED.map((art) => `<g visibility="hidden">${art}</g>`).join('')}`,
  );

/** Bốn Anh Chổi ló ra khi có cầu vồng, nằm trên lớp nước. */
export const friendsMarkup = `<g id="guys" ${INK}>${`<g visibility="hidden">${broomGuyMarkup}</g>`.repeat(4)}</g>`;

/** Một mắt long lanh, là một lượt quay. */
export const EYE_MARKUP =
  '<path d="M2 15Q17-5 32 15 17 30 2 15Z" fill="#fff" stroke="#5A3E36" stroke-width="2.5"/><circle cx="17" cy="14" r="8" fill="#7E5140"/><circle cx="20" cy="11" r="3" fill="#fff"/><circle cx="14" cy="18" r="1.6" fill="#fff"/>';
