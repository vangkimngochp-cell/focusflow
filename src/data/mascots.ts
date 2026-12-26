import type { MascotId } from '../types';

export interface MascotPresetImage {
  label: string;
  src: string;
  objectPosition?: string;
}

export interface MascotQuote {
  id: string;
  mascotId: MascotId;
  text: string;
  price: number; // 0 = unlocked by default, >0 = buyable in Settings Shop
  context?: 'default' | 'studying' | 'night' | 'exam-near' | 'ticket-active';
}

export interface MascotMeta {
  id: MascotId;
  name: string;
  role: string;
  accent: string;
  presets: MascotPresetImage[];
}

export const ELLEN_ADULT_PORTRAIT = './mascots/ellen-adult-portrait.webp';
export const ELLEN_ADULT_RECORD = './mascots/ellen-adult-record.webp';

export const MASCOTS: Record<MascotId, MascotMeta> = {
  furina: {
    id: 'furina',
    name: 'Furina',
    role: 'Tổng quan & Đếm ngược kỳ thi',
    accent: '#38bdf8',
    presets: [
      { label: 'Cười cổ vũ (Paimon Set 28)', src: './mascots/furina-sticker-3.webp' },
      { label: 'Ngạc nhiên (Paimon Set 28)', src: './mascots/furina-sticker-1.webp' },
      { label: 'Mếu dễ thương (Paimon Set 28)', src: './mascots/furina-sticker-2.webp' },
      { label: 'Chibi Chương trình Đặc biệt', src: './mascots/furina-chibi.webp', objectPosition: 'center 15%' },
    ],
  },
  ellen: {
    id: 'ellen',
    name: 'Ellen Joe',
    role: 'Học tập, Pomodoro & Học Sâu',
    accent: '#fb7185',
    presets: [
      { label: 'Soi bài tập (Ridu Stroll 2)', src: './mascots/ellen-chibi-2.webp' },
      { label: 'Ngủ gật Zzz (Ridu Stroll 1)', src: './mascots/ellen-chibi-1.webp' },
      { label: 'Icon Cá Mập', src: './mascots/ellen-icon.webp' },
    ],
  },
  tsaritsa: {
    id: 'tsaritsa',
    name: 'Băng Thần (Anastasya)',
    role: 'Giấc ngủ & Báo thức đầu giường',
    accent: '#67e8f9',
    presets: [
      { label: 'Chibi Băng Thần 1', src: './mascots/tsaritsa-chibi-1.webp', objectPosition: 'center 15%' },
      { label: 'Chibi Băng Thần 2', src: './mascots/tsaritsa-chibi-2.webp', objectPosition: 'center 15%' },
      { label: 'Chibi Băng Thần 3', src: './mascots/tsaritsa-chibi-3.webp', objectPosition: 'center 15%' },
    ],
  },
  einstein: {
    id: 'einstein',
    name: 'Einstein Lè Lưỡi',
    role: 'Thói quen & Cảnh báo hết giờ chơi',
    accent: '#34d399',
    presets: [
      { label: 'Ảnh 1951 Kinh Điển', src: './mascots/einstein-tongue.jpg', objectPosition: 'center 25%' },
    ],
  },
};

export const MASCOT_QUOTES: MascotQuote[] = [
  // --- FURINA ---
  {
    id: 'furina-base-1',
    mascotId: 'furina',
    text: 'Sân khấu kỳ thi đang chờ ngôi sao tỏa sáng! Hôm nay cày Nguyên Thạch thôi nào~',
    price: 0,
    context: 'default',
  },
  {
    id: 'furina-base-2',
    mascotId: 'furina',
    text: 'Chỉ còn ít ngày nữa thôi! Tập trung hết công suất rồi thưởng bánh ngọt nhé!',
    price: 0,
    context: 'exam-near',
  },
  {
    id: 'furina-base-3',
    mascotId: 'furina',
    text: 'Đang dùng Vé Chơi kìa~ Xả hơi cho đã rồi quay lại tỏa sáng tiếp nha!',
    price: 0,
    context: 'ticket-active',
  },
  {
    id: 'furina-shop-1',
    mascotId: 'furina',
    text: 'Với tư cách minh tinh Fontaine, ta tuyên bố điểm thi lần này của ngươi phải 9+ trở lên!',
    price: 40,
  },
  {
    id: 'furina-shop-2',
    mascotId: 'furina',
    text: 'Học xong 1 tiếng ta thưởng tràng pháo tay vang dội cả Nhà Hát Epiclese luôn!',
    price: 40,
  },
  {
    id: 'furina-shop-3',
    mascotId: 'furina',
    text: 'Đừng nhìn điện thoại nữa! Ánh spotlight chỉ dành cho người đang lật trang vở thôi!',
    price: 40,
  },
  {
    id: 'furina-shop-4',
    mascotId: 'furina',
    text: 'Cứ tích 160 Nguyên Thạch đi, biết đâu hôm nay nổ Vé Chơi Net 2 tiếng thì sao~',
    price: 40,
  },

  // --- ELLEN JOE ---
  {
    id: 'ellen-base-1',
    mascotId: 'ellen',
    text: 'Làm xong sớm rồi đi ngủ sớm... Bật Học Sâu lên đi, tớ canh giờ cho.',
    price: 0,
    context: 'default',
  },
  {
    id: 'ellen-base-2',
    mascotId: 'ellen',
    text: 'Đang tập trung rồi đấy. Đừng thoát app lướt mạng, không thì đừng hòng có vé chơi net.',
    price: 0,
    context: 'studying',
  },
  {
    id: 'ellen-base-3',
    mascotId: 'ellen',
    text: 'Khuya rồi... cố nốt phiên này thôi rồi qua tab Băng Thần đi ngủ nhé.',
    price: 0,
    context: 'night',
  },
  {
    id: 'ellen-shop-1',
    mascotId: 'ellen',
    text: 'Ngậm thêm cây kẹo mút cho đỡ buồn ngủ đi. Cày đủ 90 phút là có bonus +4 ✨ đấy.',
    price: 40,
  },
  {
    id: 'ellen-shop-2',
    mascotId: 'ellen',
    text: 'Phiền phức thật đấy... nhưng nếu cậu đỗ nguyện vọng 1, tớ sẽ khen cậu một câu.',
    price: 40,
  },
  {
    id: 'ellen-shop-3',
    mascotId: 'ellen',
    text: 'Cẩn thận kéo cá mập cắt đứt thông báo mạng xã hội bây giờ. Tập trung vào đề đi!',
    price: 40,
  },
  {
    id: 'ellen-shop-4',
    mascotId: 'ellen',
    text: 'Học xong nhớ vào Cầu Nguyện. Coi chừng lệch rate gặp tớ phiên bản Zzz nhé~',
    price: 40,
  },

  // --- BĂNG THẦN (TSARITSA / ANASTASYA) ---
  {
    id: 'tsaritsa-base-1',
    mascotId: 'tsaritsa',
    text: 'Để màn đêm băng giá xoa dịu tâm trí. Một giấc ngủ sâu là vũ khí sắc bén nhất ngày mai.',
    price: 0,
    context: 'default',
  },
  {
    id: 'tsaritsa-base-2',
    mascotId: 'tsaritsa',
    text: 'Đã khuya rồi. Đặt điện thoại sang Chế độ Đầu giường và khép mắt lại đi nào.',
    price: 0,
    context: 'night',
  },
  {
    id: 'tsaritsa-shop-1',
    mascotId: 'tsaritsa',
    text: 'Ngủ đủ 5 chu kỳ 90 phút, sáng mai thức dậy đầu óc sẽ trong trẻo như tuyết đầu mùa.',
    price: 40,
  },
  {
    id: 'tsaritsa-shop-2',
    mascotId: 'tsaritsa',
    text: 'Tắt ánh sáng xanh đi. Ta sẽ canh báo thức đầu giường cho đến khi bình minh lên.',
    price: 40,
  },
  {
    id: 'tsaritsa-shop-3',
    mascotId: 'tsaritsa',
    text: 'Đừng thức trắng cày đề nữa — não bộ cần giấc ngủ REM để đóng băng kiến thức vào trí nhớ.',
    price: 40,
  },
  {
    id: 'tsaritsa-shop-4',
    mascotId: 'tsaritsa',
    text: 'Sương giá Snezhnaya ban cho ngươi giấc mơ êm đềm. Ngủ ngon nhé, chiến binh.',
    price: 40,
  },

  // --- ALBERT EINSTEIN ---
  {
    id: 'einstein-base-1',
    mascotId: 'einstein',
    text: 'Lè lưỡi nhắc nhẹ: Kỷ luật lặp lại mỗi ngày mạnh hơn cả công thức E = mc² đó nha!',
    price: 0,
    context: 'default',
  },
  {
    id: 'einstein-base-2',
    mascotId: 'einstein',
    text: 'Trễ rồi mà vẫn chưa tick hết thói quen hôm nay à? Nhanh tay ăn +10 ✨ nào!',
    price: 0,
    context: 'night',
  },
  {
    id: 'einstein-shop-1',
    mascotId: 'einstein',
    text: 'Thiên tài là 1% cảm hứng và 99% giữ chuỗi streak 🔥 không đứt ngày nào!',
    price: 40,
  },
  {
    id: 'einstein-shop-2',
    mascotId: 'einstein',
    text: 'Uống ngụm nước lọc đi! Não thiếu nước thì giải phương trình sao nổi hả trò?',
    price: 40,
  },
  {
    id: 'einstein-shop-3',
    mascotId: 'einstein',
    text: 'Lãi kép của thói quen là kỳ quan thứ 8 của thế giới — mỗi tick +10 ✨ là thấy ngay!',
    price: 40,
  },
  {
    id: 'einstein-shop-4',
    mascotId: 'einstein',
    text: 'Chơi xong nhớ quay lại bàn học liền, không là ta lại thò lưỡi hiện full màn hình đó!',
    price: 40,
  },
];

export const DEFAULT_UNLOCKED_QUOTE_IDS = MASCOT_QUOTES.filter((q) => q.price === 0).map((q) => q.id);
