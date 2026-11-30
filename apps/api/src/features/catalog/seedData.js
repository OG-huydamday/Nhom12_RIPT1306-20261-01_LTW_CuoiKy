// Dữ liệu minh họa cho môi trường phát triển và demo.
// Chỉ số đánh giá không seed ở đây: P1 tạo Review thật rồi mới có điểm.

const ing = (name, quantity, unit) => ({ name, quantity, unit });
const toTaste = (name) => ({ name, quantityType: 'to-taste' });
const steps = (...texts) => texts.map((text, index) => ({ order: index + 1, text }));

export const seedCategories = [
  { name: 'Món chính', slug: 'mon-chinh', icon: '🍛' },
  { name: 'Canh - Súp', slug: 'canh-sup', icon: '🍲' },
  { name: 'Món chay', slug: 'mon-chay', icon: '🥬' },
  { name: 'Món nhanh', slug: 'mon-nhanh', icon: '⚡' },
  { name: 'Tráng miệng', slug: 'trang-mieng', icon: '🍮' },
  { name: 'Đồ uống', slug: 'do-uong', icon: '🍹' },
];

const eggTomato = {
  title: 'Trứng chiên cà chua',
  summary: 'Món trứng đơn giản cho bữa tối.',
  image: '/images/trung-chien-ca-chua.jpg',
  categorySlug: 'mon-chinh',
  prepMinutes: 5,
  cookMinutes: 10,
  difficulty: 'Dễ',
  servings: 2,
  ingredients: [
    ing('Trứng', 2, 'quả'), ing('Cà chua', 2, 'quả'), ing('Hành lá', 1, 'nhánh'),
    ing('Dầu ăn', 1, 'muỗng canh'), toTaste('Muối'),
  ],
  steps: steps(
    'Đánh trứng với chút muối, thái cà chua thành miếng vừa ăn.',
    'Phi thơm dầu, xào cà chua đến khi mềm rồi đổ trứng vào.',
    'Đảo nhẹ đến khi trứng chín, rắc hành lá và tắt bếp.',
  ),
  tags: ['trứng', 'nhanh', 'quanh năm'],
};

const waterSpinach = {
  title: 'Rau muống xào tỏi',
  summary: 'Rau muống xào lửa lớn, giòn và thơm mùi tỏi.',
  image: '/images/rau-muong-xao-toi.jpg',
  categorySlug: 'mon-nhanh',
  prepMinutes: 5,
  cookMinutes: 5,
  difficulty: 'Dễ',
  servings: 2,
  ingredients: [
    ing('Rau muống', 300, 'g'), ing('Tỏi', 3, 'tép'), ing('Dầu ăn', 1, 'muỗng canh'), toTaste('Muối'),
  ],
  steps: steps(
    'Nhặt rau muống, rửa sạch và để ráo nước. Băm nhỏ tỏi.',
    'Phi thơm tỏi, cho rau vào xào lửa lớn khoảng 2 phút.',
    'Nêm muối vừa ăn, đảo đều rồi dọn ra đĩa ngay.',
  ),
  tags: ['rau', 'nhanh', 'mùa nóng'],
};

const fishSoup = {
  title: 'Canh chua cá',
  summary: 'Canh chua thanh vị me, ăn nóng với cơm trắng.',
  image: '/images/canh-chua-ca.jpg',
  categorySlug: 'canh-sup',
  prepMinutes: 15,
  cookMinutes: 20,
  difficulty: 'Vừa',
  servings: 4,
  ingredients: [
    ing('Cá lóc', 400, 'g'), ing('Cà chua', 2, 'quả'), ing('Dứa', 100, 'g'),
    ing('Me', 1, 'muỗng canh'), ing('Nước', 1, 'l'), toTaste('Muối'),
  ],
  steps: steps(
    'Làm sạch cá, cắt khúc và ướp với chút muối.',
    'Đun nước với me, cho dứa và cà chua vào nấu sôi.',
    'Thả cá vào nấu chín, nêm nếm lại rồi tắt bếp.',
  ),
  tags: ['canh', 'cá', 'mùa nóng'],
};

export const seedRecipes = [
  // Món công khai
  {
    seedKey: 'trung-chien-ca-chua',
    moderationStatus: 'approved',
    publishedVersion: 1,
    published: eggTomato,
  },
  {
    seedKey: 'rau-muong-xao-toi',
    moderationStatus: 'approved',
    publishedVersion: 1,
    published: waterSpinach,
  },
  {
    seedKey: 'canh-bi-do-thit-bam',
    moderationStatus: 'approved',
    publishedVersion: 1,
    published: {
      title: 'Canh bí đỏ thịt bằm',
      summary: 'Canh ngọt dịu từ bí đỏ, hợp bữa cơm gia đình.',
      image: '/images/canh-bi-do-thit-bam.jpg',
      categorySlug: 'canh-sup',
      prepMinutes: 10,
      cookMinutes: 20,
      difficulty: 'Dễ',
      servings: 3,
      ingredients: [
        ing('Bí đỏ', 300, 'g'), ing('Thịt heo bằm', 150, 'g'), ing('Hành tím', 1, 'củ'),
        ing('Nước', 800, 'ml'), ing('Hạt nêm', 1, 'muỗng cà phê'),
      ],
      steps: steps(
        'Gọt vỏ bí đỏ, cắt miếng vừa ăn. Băm nhỏ hành tím.',
        'Phi hành, xào thịt bằm cho săn lại.',
        'Đổ nước vào, cho bí đỏ vào nấu mềm khoảng 15 phút rồi nêm hạt nêm.',
      ),
      tags: ['canh', 'bí đỏ', 'mùa mưa'],
    },
  },
  {
    seedKey: 'ga-kho-gung',
    moderationStatus: 'approved',
    publishedVersion: 1,
    sampleRating: { sum: 44, count: 9 },
    published: {
      title: 'Gà kho gừng',
      summary: 'Gà kho đậm đà với gừng, ăn kèm cơm nóng.',
      image: '/images/ga-kho-gung.jpg',
      categorySlug: 'mon-chinh',
      prepMinutes: 15,
      cookMinutes: 35,
      difficulty: 'Vừa',
      servings: 4,
      ingredients: [
        ing('Thịt gà', 500, 'g'), ing('Gừng', 30, 'g'), ing('Hành tím', 2, 'củ'),
        ing('Nước mắm', 2, 'muỗng canh'), ing('Đường', 1, 'muỗng canh'), toTaste('Tiêu'),
      ],
      steps: steps(
        'Chặt gà thành miếng, ướp với nước mắm, đường và hành tím băm trong 15 phút.',
        'Thái gừng sợi, phi thơm rồi cho gà vào xào săn.',
        'Thêm chút nước, kho lửa nhỏ đến khi nước sốt sệt lại.',
      ),
      tags: ['gà', 'kho', 'mùa mưa'],
    },
  },
  {
    seedKey: 'dau-hu-sot-ca-chua',
    moderationStatus: 'approved',
    publishedVersion: 1,
    sampleRating: { sum: 19, count: 4 },
    published: {
      title: 'Đậu hũ sốt cà chua',
      summary: 'Món chay dễ làm, đậu hũ chiên vàng sốt cà chua.',
      image: '/images/dau-hu-sot-ca-chua.jpg',
      categorySlug: 'mon-chay',
      prepMinutes: 10,
      cookMinutes: 15,
      difficulty: 'Dễ',
      servings: 2,
      ingredients: [
        ing('Đậu hũ', 2, 'miếng'), ing('Cà chua', 2, 'quả'), ing('Hành lá', 1, 'nhánh'),
        ing('Nước tương', 1, 'muỗng canh'), ing('Dầu ăn', 1, 'muỗng canh'),
      ],
      steps: steps(
        'Cắt đậu hũ miếng vuông, chiên vàng các mặt.',
        'Xào cà chua với nước tương cho ra sốt.',
        'Cho đậu hũ vào đảo đều, rắc hành lá.',
      ),
      tags: ['chay', 'đậu hũ', 'quanh năm'],
    },
  },
  {
    seedKey: 'che-chuoi-nuoc-cot-dua',
    moderationStatus: 'approved',
    publishedVersion: 1,
    published: {
      title: 'Chè chuối nước cốt dừa',
      summary: 'Chè chuối ngọt béo, ăn nóng hoặc lạnh đều ngon.',
      image: '/images/che-chuoi-nuoc-cot-dua.jpg',
      categorySlug: 'trang-mieng',
      prepMinutes: 10,
      cookMinutes: 25,
      difficulty: 'Vừa',
      servings: 4,
      ingredients: [
        ing('Chuối', 4, 'quả'), ing('Nước cốt dừa', 200, 'ml'), ing('Đường', 3, 'muỗng canh'),
        ing('Muối', 1, 'muỗng cà phê'),
      ],
      steps: steps(
        'Bóc vỏ chuối, cắt khúc.',
        'Nấu chuối với nước và đường đến khi mềm.',
        'Pha nước cốt dừa với muối, rưới lên chè khi dọn ra.',
      ),
      tags: ['chè', 'tráng miệng', 'mùa nóng'],
    },
  },
  {
    seedKey: 'bun-thit-nuong-sa',
    moderationStatus: 'approved',
    publishedVersion: 1,
    sampleRating: { sum: 39, count: 8 },
    published: {
      title: 'Bún thịt nướng sả',
      summary: 'Thịt vai ướp sả thơm lừng ăn cùng bún tươi, dưa leo giòn và nước mắm chua ngọt.',
      image: '/images/bun-thit-nuong.jpg',
      categorySlug: 'mon-chinh',
      prepMinutes: 25,
      cookMinutes: 15,
      difficulty: 'Vừa',
      servings: 2,
      ingredients: [
        ing('Thịt vai heo', 300, 'g'), ing('Bún tươi', 350, 'g'), ing('Sả', 2, 'nhánh'),
        ing('Dưa leo', 1, 'quả'), ing('Nước mắm', 2, 'muỗng canh'), ing('Đường', 1, 'muỗng canh'),
        ing('Chanh', 1, 'quả'), ing('Dầu ăn', 1, 'muỗng canh'),
      ],
      steps: steps(
        'Thái mỏng thịt ngang thớ. Băm sả, trộn với thịt, một nửa nước mắm, một nửa đường và dầu rồi ướp 20 phút.',
        'Thái dưa leo. Pha phần nước mắm và đường còn lại với nước cốt chanh cùng 4 muỗng canh nước ấm.',
        'Làm nóng chảo, áp chảo thịt từng mẻ đến khi chín xém vàng thơm.',
        'Chia bún và dưa leo vào tô, xếp thịt lên trên và rưới nước mắm ngay trước khi ăn.',
      ),
      tags: ['bún', 'thịt nướng', 'quanh năm'],
    },
  },
  {
    seedKey: 'pho-bo-tai-chin',
    moderationStatus: 'approved',
    publishedVersion: 1,
    sampleRating: { sum: 58, count: 12 },
    published: {
      title: 'Phở bò tái chín',
      summary: 'Tô phở nóng hổi với nước dùng thơm gừng hồi, thịt bò mềm ngọt cho bữa sáng đậm vị.',
      image: '/images/pho-bo.jpg',
      categorySlug: 'mon-chinh',
      prepMinutes: 10,
      cookMinutes: 20,
      difficulty: 'Vừa',
      servings: 2,
      ingredients: [
        ing('Bánh phở tươi', 350, 'g'), ing('Thịt bò thái mỏng', 180, 'g'), ing('Nước dùng bò', 1, 'l'),
        ing('Gừng', 20, 'g'), ing('Hành tây', 0.5, 'củ'), toTaste('Hoa hồi'),
        ing('Nước mắm', 1, 'muỗng canh'), ing('Hành lá', 2, 'nhánh'),
      ],
      steps: steps(
        'Áp mặt cắt hành tây và gừng lên chảo khô cho thơm, rang nhanh hoa hồi khoảng 30 giây.',
        'Cho gia vị thơm vào nước dùng, đun sôi rồi hạ lửa 15 phút, vớt bỏ xác gia vị và nêm nước mắm.',
        'Trụng bánh phở, để ráo rồi chia vào tô. Nhúng thịt bò vào nước dùng đang sôi cho vừa chín tới.',
        'Xếp bò lên phở, thêm hành lá thái nhỏ và chan nước dùng nóng.',
      ),
      tags: ['phở', 'bò', 'mùa mưa'],
    },
  },
  {
    seedKey: 'salad-rau-cu',
    moderationStatus: 'approved',
    publishedVersion: 1,
    published: {
      title: 'Salad rau củ giòn mát',
      summary: 'Đĩa rau củ tươi nhiều màu kết hợp sốt dầu ô liu chanh nhẹ nhàng cho bữa trưa thanh đạm.',
      image: '/salad.jpg',
      categorySlug: 'mon-chay',
      prepMinutes: 10,
      cookMinutes: 0,
      difficulty: 'Dễ',
      servings: 2,
      ingredients: [
        ing('Xà lách', 150, 'g'), ing('Cà chua bi', 100, 'g'), ing('Dưa leo', 1, 'quả'),
        ing('Bơ sáp', 0.5, 'quả'), ing('Dầu ô liu', 1, 'muỗng canh'), ing('Chanh', 0.5, 'quả'),
        toTaste('Muối'),
      ],
      steps: steps(
        'Rửa sạch xà lách và cà chua bi, để thật ráo nước. Thái lát dưa leo và bơ.',
        'Khuấy đều dầu ô liu, nước cốt chanh và chút muối làm phần sốt trộn.',
        'Xếp rau củ ra đĩa, rưới sốt ngay trước khi dùng để giữ độ giòn.',
      ),
      tags: ['salad', 'chay', 'nhanh', 'mùa nóng'],
    },
  },
  {
    seedKey: 'sinh-to-xoai-cam',
    moderationStatus: 'approved',
    publishedVersion: 1,
    sampleRating: { sum: 24, count: 5 },
    published: {
      title: 'Sinh tố xoài cam',
      summary: 'Xoài chín tạo độ sánh mịn, cam tươi thêm vị chua nhẹ mát lành cho ngày mới.',
      image: '/images/sinh-to-xoai-cam.jpg',
      categorySlug: 'do-uong',
      prepMinutes: 10,
      cookMinutes: 0,
      difficulty: 'Dễ',
      servings: 2,
      ingredients: [
        ing('Xoài chín', 250, 'g'), ing('Cam', 2, 'quả'), ing('Sữa chua không đường', 100, 'g'),
        ing('Đá viên', 60, 'g'),
      ],
      steps: steps(
        'Gọt vỏ xoài, cắt miếng nhỏ. Vắt cam lấy nước, bỏ hạt.',
        'Xay nhuyễn xoài, nước cam và sữa chua; thêm đá viên xay nhanh tới độ sánh mong muốn.',
        'Rót ra ly và thưởng thức ngay khi còn lạnh.',
      ),
      tags: ['sinh tố', 'đồ uống', 'mùa nóng'],
    },
  },
  {
    seedKey: 'creme-brulee',
    moderationStatus: 'approved',
    publishedVersion: 1,
    published: {
      title: 'Kem trứng nướng caramel',
      summary: 'Lớp kem béo mịn mượt mà dưới mặt đường caramel giòn tan.',
      image: '/images/creme-brulee.jpg',
      categorySlug: 'trang-mieng',
      prepMinutes: 25,
      cookMinutes: 35,
      difficulty: 'Vừa',
      servings: 4,
      ingredients: [
        ing('Kem tươi', 300, 'ml'), ing('Lòng đỏ trứng', 3, 'quả'), ing('Đường', 55, 'g'),
        ing('Vani', 0.5, 'muỗng cà phê'),
      ],
      steps: steps(
        'Làm nóng lò ở 150°C. Đun ấm kem tươi với vani, đánh nhẹ lòng đỏ trứng với 40 g đường.',
        'Rót kem ấm từ từ vào trứng, lọc qua rây và chia vào bốn khuôn sứ.',
        'Đặt khuôn vào khay nước nóng, nướng cách thủy 30–35 phút đến khi mép se lại.',
        'Để nguội rồi làm lạnh tối thiểu 3 giờ; rắc phần đường còn lại và khò vàng mặt trước khi ăn.',
      ),
      tags: ['tráng miệng', 'bánh', 'quanh năm'],
    },
  },

  // Món admin đã ẩn: không xuất hiện công khai
  {
    seedKey: 'com-chien-trung',
    moderationStatus: 'approved',
    publishedVersion: 1,
    visibility: 'hidden',
    published: {
      title: 'Cơm chiên trứng',
      summary: 'Cơm nguội chiên với trứng và hành lá.',
      categorySlug: 'mon-nhanh',
      prepMinutes: 5,
      cookMinutes: 10,
      difficulty: 'Dễ',
      servings: 2,
      ingredients: [
        ing('Cơm nguội', 2, 'chén'), ing('Trứng', 2, 'quả'), ing('Hành lá', 1, 'nhánh'),
        ing('Dầu ăn', 1, 'muỗng canh'), ing('Nước tương', 1, 'muỗng cà phê'),
      ],
      steps: steps(
        'Đánh trứng, phi hành, chiên trứng vừa chín.',
        'Cho cơm vào đảo tơi, nêm nước tương.',
      ),
      tags: ['cơm', 'nhanh'],
    },
  },

  // Món tác giả đã xóa: không xuất hiện công khai
  {
    seedKey: 'rau-cai-xao-da-xoa',
    moderationStatus: 'approved',
    publishedVersion: 1,
    deleted: true,
    published: { ...waterSpinach, title: 'Rau cải xào (đã xóa)' },
  },

  // Đã công khai và đang có bản sửa chờ duyệt: khách vẫn thấy bản published
  {
    seedKey: 'canh-chua-ca',
    moderationStatus: 'pending',
    publishedVersion: 1,
    draftVersion: 2,
    published: fishSoup,
    draft: { ...fishSoup, title: 'Canh chua cá lóc', servings: 5 },
  },

  // Món mới đang chờ duyệt: chưa có bản published
  {
    seedKey: 'nam-xao-sa-ot',
    moderationStatus: 'pending',
    draftVersion: 1,
    draft: {
      title: 'Nấm xào sả ớt',
      summary: 'Nấm xào cay thơm mùi sả, dùng cho bữa cơm chay.',
      categorySlug: 'mon-chay',
      prepMinutes: 10,
      cookMinutes: 10,
      difficulty: 'Dễ',
      servings: 2,
      ingredients: [
        ing('Nấm rơm', 250, 'g'), ing('Sả', 2, 'nhánh'), ing('Ớt', 1, 'quả'), ing('Dầu ăn', 1, 'muỗng canh'),
      ],
      steps: steps('Rửa nấm, cắt đôi. Băm sả và ớt.', 'Phi thơm sả ớt, cho nấm vào xào đến khi chín.'),
      tags: ['chay', 'nấm'],
    },
  },

  // Bản nháp bị từ chối và chưa đủ nội dung: dùng để thử luồng sửa và gửi lại
  {
    seedKey: 'goi-cuon-bi-tu-choi',
    moderationStatus: 'rejected',
    draftVersion: 1,
    rejectReason: 'Thiếu nguyên liệu và các bước làm, vui lòng bổ sung rồi gửi lại.',
    draft: { title: 'Gỏi cuốn', summary: 'Gỏi cuốn tôm thịt chấm nước mắm.' },
  },
];
