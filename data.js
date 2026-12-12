// Dữ liệu bài tập + giáo án
(function () {
  const { GEAR: Q } = window.RIG;

  const GROUPS = {
    chest: { n: 'Ngực', c: '#ff7a1a' }, back: { n: 'Lưng', c: '#3fa7ff' }, shoulders: { n: 'Vai', c: '#b98cff' },
    biceps: { n: 'Tay trước', c: '#ffcc33' }, triceps: { n: 'Tay sau', c: '#ff5e8a' }, legs: { n: 'Đùi trước', c: '#2ee6a6' },
    glutes: { n: 'Mông & đùi sau', c: '#ff9b52' }, calves: { n: 'Bắp chân', c: '#5ee0ff' }, abs: { n: 'Bụng', c: '#f2f26b' },
    cardio: { n: 'Cardio', c: '#ff4d4d' }
  };
  const EQUIP = {
    bw: 'Không dụng cụ', db: 'Tạ đơn', bb: 'Tạ đòn', bench: 'Ghế tập', cable: 'Cáp', machine: 'Máy', bar: 'Xà', band: 'Dây kháng lực', kb: 'Tạ ấm'
  };
  const HOME = new Set(['bw', 'db', 'band', 'kb', 'bar']);
  const MUSCLES = {
    chest: 'Ngực', shoulders: 'Vai', biceps: 'Tay trước', triceps: 'Tay sau', forearms: 'Cẳng tay', abs: 'Bụng',
    obliques: 'Liên sườn', quads: 'Đùi trước', hamstrings: 'Đùi sau', glutes: 'Mông', calves: 'Bắp chân',
    traps: 'Cầu vai', lats: 'Xô (lưng rộng)', lowerback: 'Lưng dưới'
  };
  const LEVEL = ['', 'Dễ', 'Trung bình', 'Khó'];

  // Tư thế dùng lại
  const STAND = { hip: [120, 115], t: 180, lf: [122, 190, 1] };
  const PUSH_A = { hip: [120, 161], t: 111, lf: [50, 182, 1], ft: 15, ah: [176, 190, -1] };
  const PUSH_B = { hip: [124, 177], t: 97 };

  const EX = [
    // ===== NGỰC =====
    { id: 'bench_press', n: 'Đẩy ngực tạ đòn', en: 'Barbell Bench Press', g: 'chest', e: 'bb', lv: 2, c: 1,
      m: ['chest'], m2: ['triceps', 'shoulders'], per: 2.6,
      sg: Q.bench(45, 178, 135), dg: ['bb:16'],
      f: [{ hip: [140, 128], t: -90, lf: [165, 190, 1], ah: [84, 76, -1] }, { ah: [88, 108, -1] }],
      s: ['Nằm trên ghế, mắt ngay dưới thanh đòn, bàn chân đặt chắc trên sàn.', 'Nắm tạ rộng hơn vai một chút, siết bả vai ra sau – xuống dưới.', 'Hạ thanh đòn chậm chạm giữa ngực, khuỷu tay khép ~45° so với thân.', 'Đẩy tạ thẳng lên đến khi tay gần duỗi hết.'],
      x: ['Nảy tạ vào ngực', 'Nhấc mông khỏi ghế', 'Dang khuỷu tay 90° gây đau vai'],
      tip: 'Hít vào khi hạ, thở ra khi đẩy. Tập nặng nên có người đứng hỗ trợ.' },
    { id: 'db_bench', n: 'Đẩy ngực tạ đơn', en: 'Dumbbell Bench Press', g: 'chest', e: 'db', lv: 1, c: 1,
      m: ['chest'], m2: ['triceps', 'shoulders'], per: 2.6,
      sg: Q.bench(45, 178, 135), dg: ['db'],
      f: [{ hip: [140, 128], t: -90, lf: [165, 190, 1], ah: [84, 76, -1] }, { ah: [90, 112, -1] }],
      s: ['Ngồi lên ghế, đặt tạ trên đùi rồi nằm xuống, đưa tạ lên ngang ngực.', 'Siết bả vai, lòng bàn tay hướng về phía chân.', 'Đẩy hai tạ lên trên ngực, hơi chụm vào nhau ở điểm cao nhất.', 'Hạ chậm đến khi tạ ngang ngực, cảm nhận ngực giãn.'],
      x: ['Hạ quá sâu khi vai yếu', 'Để hai tạ đập vào nhau'],
      tip: 'Tạ đơn giúp hai bên ngực phát triển cân đối và an toàn hơn khi tập một mình.' },
    { id: 'incline_db', n: 'Đẩy ngực dốc tạ đơn', en: 'Incline Dumbbell Press', g: 'chest', e: 'db', lv: 2, c: 1,
      m: ['chest', 'shoulders'], m2: ['triceps'], per: 2.6,
      sg: Q.incline(150, 147, 96, 93, 120, 165, 146), dg: ['db'],
      f: [{ hip: [140, 140], t: -135, lf: [182, 190, 1], ah: [104, 48, -1] }, { ah: [108, 88, -1] }],
      s: ['Chỉnh ghế dốc 30–45°, lưng và đầu áp sát ghế.', 'Giữ tạ ngang ngực trên, khuỷu hơi khép.', 'Đẩy tạ thẳng lên phía trên vai.', 'Hạ chậm về ngang ngực trên.'],
      x: ['Ghế dốc quá cao (thành bài vai)', 'Ưỡn lưng nhấc mông'],
      tip: 'Tập trung phần ngực trên – giúp ngực đầy đặn hơn.' },
    { id: 'push_up', n: 'Hít đất', en: 'Push-up', g: 'chest', e: 'bw', lv: 1, c: 1,
      m: ['chest'], m2: ['triceps', 'shoulders', 'abs'], per: 2,
      f: [PUSH_A, PUSH_B],
      s: ['Chống hai tay rộng hơn vai, người thẳng từ đầu đến gót.', 'Siết bụng và mông, không võng lưng.', 'Hạ ngực xuống gần sàn, khuỷu tay khép ~45°.', 'Đẩy mạnh về vị trí đầu.'],
      x: ['Võng lưng / chổng mông', 'Chỉ cúi đầu mà ngực không xuống'],
      tip: 'Chưa làm được? Chống tay lên ghế (hít đất nghiêng) hoặc chống gối.' },
    { id: 'incline_pushup', n: 'Hít đất nghiêng (tay trên ghế)', en: 'Incline Push-up', g: 'chest', e: 'bw', lv: 1, c: 0,
      m: ['chest'], m2: ['triceps', 'shoulders'], per: 2,
      sg: Q.box(150, 150, 55),
      f: [{ hip: [115, 139], t: 127, lf: [55, 184, 1], ft: 15, ah: [176, 150, -1] }, { hip: [120, 147], t: 120 }],
      s: ['Chống tay lên ghế/bàn chắc chắn, rộng hơn vai.', 'Người thẳng, siết bụng.', 'Hạ ngực về mép ghế rồi đẩy lên.'],
      x: ['Ghế trơn trượt', 'Võng hông'],
      tip: 'Bài khởi đầu tốt cho người mới. Ghế càng thấp càng khó.' },
    { id: 'dips', n: 'Nhúng xà kép', en: 'Chest Dips', g: 'chest', e: 'bar', lv: 3, c: 1,
      m: ['chest', 'triceps'], m2: ['shoulders'], per: 2.4,
      sg: Q.pullbar(85, 175, 112),
      f: [{ hip: [103, 114], t: 165, ah: [120, 112, -1], l: [15, -35] }, { hip: [107, 141] }],
      s: ['Chống tay trên xà kép, tay duỗi thẳng, co chân ra sau.', 'Nghiêng người về trước nhẹ để dồn lực vào ngực.', 'Hạ người đến khi bắp tay song song sàn.', 'Đẩy lên đến khi tay gần duỗi.'],
      x: ['Hạ quá sâu gây đau vai', 'Nhún vai lên tai'],
      tip: 'Người thẳng đứng thì tập tay sau nhiều hơn.' },
    { id: 'cable_fly', n: 'Ép ngực cáp', en: 'Cable Fly', g: 'chest', e: 'cable', lv: 2, c: 0,
      m: ['chest'], m2: ['shoulders'], per: 2.6,
      sg: Q.tower(20), dg: ['cable:20,25'],
      f: [{ hip: [118, 116], t: 170, lf: [125, 190, 1], a: [-95, -70] }, { a: [55, 72] }],
      s: ['Đứng giữa hai cột cáp, ròng rọc ở trên cao, bước một chân lên trước.', 'Hơi nghiêng người, khuỷu tay cong nhẹ cố định.', 'Kéo hai tay theo hình vòng cung về trước ngực.', 'Ép ngực 1 giây rồi mở tay về chậm.'],
      x: ['Gập duỗi khuỷu (thành đẩy)', 'Dùng tạ quá nặng'],
      tip: 'Tập cuối buổi để "bơm" ngực, tập trung cảm nhận cơ.' },

    // ===== LƯNG =====
    { id: 'pull_up', n: 'Hít xà đơn', en: 'Pull-up', g: 'back', e: 'bar', lv: 3, c: 1,
      m: ['lats'], m2: ['biceps', 'traps', 'forearms'], per: 2.6,
      sg: Q.pullbar(95, 165, 30),
      f: [{ hip: [128, 140], t: 180, ah: [130, 30, -1], l: [5, -25] }, { hip: [126, 108] }],
      s: ['Nắm xà rộng hơn vai, lòng bàn tay hướng ra trước.', 'Treo người, siết bụng, kéo bả vai xuống.', 'Kéo người lên đến khi cằm qua xà.', 'Hạ chậm đến khi tay gần duỗi thẳng.'],
      x: ['Đu người lấy đà', 'Chỉ kéo nửa chừng'],
      tip: 'Chưa kéo được? Dùng dây kháng lực hỗ trợ hoặc chỉ tập pha hạ chậm.' },
    { id: 'lat_pulldown', n: 'Kéo xô máy', en: 'Lat Pulldown', g: 'back', e: 'cable', lv: 1, c: 1,
      m: ['lats'], m2: ['biceps', 'traps'], per: 2.6,
      sg: Q.tower(115) + Q.bench(70, 132, 156) + Q.pad(150, 141, 7), dg: ['cable:115,-6', 'hbar'],
      f: [{ hip: [110, 152], t: 190, l: [90, 0], ah: [115, 44, -1] }, { ah: [114, 88, -1] }],
      s: ['Ngồi, chèn đùi dưới đệm, nắm thanh rộng hơn vai.', 'Ngả người ra sau nhẹ, ưỡn ngực.', 'Kéo thanh xuống ngực trên, khuỷu tay hướng xuống sàn.', 'Thả lên chậm đến khi tay duỗi.'],
      x: ['Kéo ra sau gáy', 'Ngả người quá nhiều lấy đà'],
      tip: 'Hãy nghĩ "kéo khuỷu tay xuống túi quần" để cảm nhận xô.' },
    { id: 'seated_row', n: 'Kéo cáp ngồi', en: 'Seated Cable Row', g: 'back', e: 'cable', lv: 1, c: 1,
      m: ['lats', 'traps'], m2: ['biceps', 'lowerback'], per: 2.6,
      sg: Q.bench(50, 125, 170) + Q.post(205, 150), dg: ['cable:205,158'],
      f: [{ hip: [90, 165], t: 160, lf: [160, 165, 1], ah: [160, 118, -1] }, { t: 185, ah: [104, 128, -1] }],
      s: ['Ngồi, chân đạp lên bàn đạp, gối hơi cong.', 'Lưng thẳng, ngực mở.', 'Kéo tay cầm về bụng, ép hai bả vai lại.', 'Duỗi tay về trước chậm, giữ lưng thẳng.'],
      x: ['Gù lưng khi duỗi', 'Ngả người quá xa ra sau'],
      tip: 'Dừng 1 giây khi ép bả vai để tăng hiệu quả.' },
    { id: 'barbell_row', n: 'Chèo tạ đòn', en: 'Barbell Row', g: 'back', e: 'bb', lv: 2, c: 1,
      m: ['lats', 'traps'], m2: ['biceps', 'lowerback'], per: 2.4,
      dg: ['bb:15'],
      f: [{ hip: [108, 124], t: 110, lf: [128, 190, 1], ah: [160, 155, -1] }, { ah: [147, 126, -1] }],
      s: ['Đứng rộng bằng hông, gối hơi chùng, gập người ~45°.', 'Lưng thẳng, tạ thả thẳng dưới vai.', 'Kéo tạ về rốn, khuỷu tay sát thân.', 'Hạ chậm về vị trí đầu.'],
      x: ['Cong lưng', 'Giật người lên để kéo'],
      tip: 'Giữ cổ thẳng hàng với lưng, mắt nhìn sàn phía trước.' },
    { id: 'db_row', n: 'Chèo tạ đơn 1 tay', en: 'One-arm Dumbbell Row', g: 'back', e: 'db', lv: 1, c: 1,
      m: ['lats'], m2: ['biceps', 'traps'], per: 2.4,
      sg: Q.bench(140, 215, 150), dg: ['db1'],
      f: [{ hip: [95, 122], t: 100, lf: [100, 190, 1], lf2: [78, 190, 1], ah: [150, 163, -1], ah2: [172, 150, -1] }, { ah: [138, 125, -1] }],
      s: ['Một tay chống ghế, lưng thẳng song song sàn.', 'Tay còn lại cầm tạ thả thẳng xuống.', 'Kéo tạ về hông, khuỷu sát thân.', 'Hạ chậm, cảm nhận lưng giãn. Đổi bên.'],
      x: ['Xoay người khi kéo', 'Kéo bằng tay thay vì lưng'],
      tip: 'Tập tại nhà rất tốt: chỉ cần tạ đơn và ghế.' },
    { id: 'band_row', n: 'Kéo dây kháng lực', en: 'Band Row', g: 'back', e: 'band', lv: 1, c: 0,
      m: ['lats', 'traps'], m2: ['biceps'], per: 2.2,
      sg: Q.post(220, 95), dg: ['band:218,100'],
      f: [{ hip: [118, 115], t: 175, lf: [120, 190, 1], ah: [170, 80, -1] }, { ah: [130, 96, -1] }],
      s: ['Móc dây vào cột/cửa ngang ngực, lùi lại cho dây căng.', 'Đứng thẳng, gối hơi chùng.', 'Kéo hai tay về bụng, ép bả vai.', 'Duỗi tay chậm về trước.'],
      x: ['Dây quá chùng', 'Nhún vai khi kéo'],
      tip: 'Thay thế máy kéo cáp khi tập tại nhà.' },
    { id: 'deadlift', n: 'Deadlift (kéo tạ đòn)', en: 'Deadlift', g: 'back', e: 'bb', lv: 3, c: 1,
      m: ['lowerback', 'glutes', 'hamstrings'], m2: ['traps', 'quads', 'forearms'], per: 3,
      dg: ['bb:21'], hl: ['torso', 'th'],
      f: [{ hip: [100, 148], t: 120, lf: [135, 190, 1], ah: [142, 168, -1] }, { hip: [133, 115], t: 180, ah: [135, 111, -1] }],
      s: ['Đứng giữa bàn chân ngay dưới thanh đòn, rộng bằng hông.', 'Gập hông, nắm tạ, lưng thẳng, ngực mở.', 'Đạp sàn, đẩy hông về trước để đứng thẳng, tạ sát chân.', 'Hạ tạ bằng cách đẩy hông ra sau.'],
      x: ['Cong lưng dưới', 'Tạ xa người', 'Ngả người ra sau ở đỉnh'],
      tip: 'Bài nặng nhất – khởi động kỹ, ưu tiên kỹ thuật trước mức tạ.' },
    { id: 'superman', n: 'Superman (nằm sấp)', en: 'Superman', g: 'back', e: 'bw', lv: 1, c: 0,
      m: ['lowerback'], m2: ['glutes'], per: 2.4,
      sg: Q.mat(20, 230),
      f: [{ hip: [105, 183], t: 90, a: [90, 90], l: [-90, -90] }, { t: 100, a: [110, 110], l: [-102, -102] }],
      s: ['Nằm sấp, tay duỗi về trước.', 'Đồng thời nâng tay, ngực và chân khỏi sàn.', 'Giữ 1–2 giây, hạ xuống chậm.'],
      x: ['Ngửa cổ quá mức', 'Giật mạnh'],
      tip: 'Tăng sức bền lưng dưới, giảm đau lưng do ngồi nhiều.' },

    // ===== VAI =====
    { id: 'ohp', n: 'Đẩy vai tạ đòn đứng', en: 'Overhead Press', g: 'shoulders', e: 'bb', lv: 2, c: 1,
      m: ['shoulders'], m2: ['triceps', 'traps'], per: 2.6,
      dg: ['bb:13'],
      f: [{ ...STAND, ah: [131, 62, -1] }, { ah: [123, 6, -1] }],
      s: ['Đứng rộng bằng hông, tạ đặt trên ngực trên.', 'Siết bụng và mông.', 'Đẩy tạ thẳng lên quá đầu, đầu hơi lùi ra cho tạ đi qua.', 'Hạ chậm về ngực trên.'],
      x: ['Ưỡn lưng quá nhiều', 'Đẩy tạ ra trước mặt'],
      tip: 'Hít sâu, gồng bụng trước mỗi lần đẩy.' },
    { id: 'db_press', n: 'Đẩy vai tạ đơn ngồi', en: 'Seated Dumbbell Press', g: 'shoulders', e: 'db', lv: 1, c: 1,
      m: ['shoulders'], m2: ['triceps'], per: 2.6,
      sg: Q.bench(80, 150, 150) + `<rect x="94" y="80" width="8" height="72" rx="3" fill="#3a4859"/>`, dg: ['db'],
      f: [{ hip: [112, 148], t: 180, lf: [160, 190, 1], ah: [124, 90, -1] }, { ah: [116, 38, -1] }],
      s: ['Ngồi ghế có tựa lưng, tạ ngang tai.', 'Lưng áp ghế, siết bụng.', 'Đẩy tạ lên trên đầu, gần chạm nhau.', 'Hạ chậm về ngang tai.'],
      x: ['Hạ tạ quá thấp', 'Ưỡn lưng rời ghế'],
      tip: 'Có thể đứng tập nếu không có ghế.' },
    { id: 'lateral_raise', n: 'Nâng tạ sang ngang', en: 'Lateral Raise', g: 'shoulders', e: 'db', lv: 1, c: 0,
      m: ['shoulders'], m2: ['traps'], per: 2.4, gr: 1,
      dg: ['db'],
      f: [{ front: 1, hip: [120, 115], t: 180, a: [12, 6], l: [3, 3] }, { a: [86, 80] }],
      s: ['Đứng thẳng, hai tay cầm tạ bên hông.', 'Khuỷu hơi cong, nâng tạ sang ngang đến ngang vai.', 'Dừng 1 giây, hạ chậm.'],
      x: ['Nhún vai khi nâng', 'Vung người lấy đà', 'Nâng cao quá vai'],
      tip: 'Tạ nhẹ, kỹ thuật chuẩn mới hiệu quả – vai tròn đầy.' },
    { id: 'face_pull', n: 'Kéo cáp ngang mặt', en: 'Face Pull', g: 'shoulders', e: 'cable', lv: 1, c: 0,
      m: ['shoulders', 'traps'], m2: ['lats'], per: 2.4,
      sg: Q.tower(225), dg: ['cable:225,50'],
      f: [{ hip: [118, 115], t: 185, lf: [118, 190, 1], ah: [166, 60, 1] }, { ah: [128, 40, 1] }],
      s: ['Ròng rọc ngang mặt, dùng tay cầm dây thừng.', 'Kéo dây về phía mặt, tách hai tay ra hai bên tai.', 'Khuỷu tay cao, ép bả vai.', 'Duỗi về chậm.'],
      x: ['Kéo xuống cổ', 'Ngả người ra sau'],
      tip: 'Tốt cho vai sau và tư thế, nên tập thường xuyên.' },
    { id: 'pike_pushup', n: 'Hít đất pike', en: 'Pike Push-up', g: 'shoulders', e: 'bw', lv: 2, c: 1,
      m: ['shoulders'], m2: ['triceps', 'chest'], per: 2.4,
      f: [{ hip: [107, 125], t: 50, lf: [70, 190, 1], ft: 30, ah: [192, 190, 1] }, { hip: [114, 130], t: 68 }],
      s: ['Chống tay và chân, đẩy hông lên cao thành chữ V ngược.', 'Gập khuỷu, hạ đỉnh đầu về sàn giữa hai tay.', 'Đẩy mạnh về vị trí đầu.'],
      x: ['Hông thấp (thành hít đất thường)', 'Khuỷu bè quá rộng'],
      tip: 'Kê chân lên ghế để tăng độ khó.' },

    // ===== TAY TRƯỚC =====
    { id: 'barbell_curl', n: 'Cuốn tạ đòn', en: 'Barbell Curl', g: 'biceps', e: 'bb', lv: 1, c: 0,
      m: ['biceps'], m2: ['forearms'], per: 2.4, hl: ['ua', 'fa'],
      dg: ['bb:13'],
      f: [{ ...STAND, a: [5, 8] }, { a: [3, 150] }],
      s: ['Đứng thẳng, nắm tạ ngửa tay rộng bằng vai.', 'Khuỷu tay ép sát hông, cố định.', 'Cuốn tạ lên ngang ngực.', 'Hạ chậm đến khi tay duỗi.'],
      x: ['Đung đưa người', 'Khuỷu tay đưa ra trước'],
      tip: 'Hạ chậm 2–3 giây giúp tay to nhanh hơn.' },
    { id: 'db_curl', n: 'Cuốn tạ đơn', en: 'Dumbbell Curl', g: 'biceps', e: 'db', lv: 1, c: 0,
      m: ['biceps'], m2: ['forearms'], per: 2.4, hl: ['ua', 'fa'],
      dg: ['db'],
      f: [{ ...STAND, a: [5, 8] }, { a: [3, 150] }],
      s: ['Đứng thẳng, hai tay cầm tạ, lòng bàn tay hướng ra trước.', 'Giữ khuỷu sát thân, cuốn tạ lên vai.', 'Siết bắp tay 1 giây, hạ chậm.'],
      x: ['Vung tạ', 'Nhấc khuỷu lên'],
      tip: 'Có thể tập luân phiên từng tay.' },
    { id: 'hammer_curl', n: 'Cuốn búa', en: 'Hammer Curl', g: 'biceps', e: 'db', lv: 1, c: 0,
      m: ['biceps', 'forearms'], per: 2.4, hl: ['ua', 'fa'],
      dg: ['db'],
      f: [{ ...STAND, a: [4, 6] }, { a: [2, 140] }],
      s: ['Cầm tạ, lòng bàn tay hướng vào nhau (như cầm búa).', 'Cuốn tạ lên, giữ cổ tay thẳng.', 'Hạ chậm.'],
      x: ['Xoay cổ tay', 'Vung người'],
      tip: 'Làm dày bắp tay và cẳng tay.' },
    { id: 'band_curl', n: 'Cuốn tay dây kháng lực', en: 'Band Curl', g: 'biceps', e: 'band', lv: 1, c: 0,
      m: ['biceps'], m2: ['forearms'], per: 2.2, hl: ['ua', 'fa'],
      dg: ['bandF'],
      f: [{ ...STAND, a: [5, 8] }, { a: [3, 150] }],
      s: ['Dẫm lên giữa dây, nắm hai đầu dây.', 'Khuỷu sát thân, cuốn tay lên.', 'Hạ chậm, giữ dây căng.'],
      x: ['Thả dây bật về nhanh'],
      tip: 'Dẫm rộng chân hơn để dây căng hơn.' },

    // ===== TAY SAU =====
    { id: 'cable_pushdown', n: 'Đẩy cáp tay sau', en: 'Triceps Pushdown', g: 'triceps', e: 'cable', lv: 1, c: 0,
      m: ['triceps'], per: 2.2, hl: ['ua', 'fa'],
      sg: Q.tower(152), dg: ['cable:152,-6', 'hbar'],
      f: [{ hip: [118, 115], t: 172, lf: [120, 190, 1], a: [8, 118] }, { a: [5, 6] }],
      s: ['Đứng trước máy cáp, nắm thanh, khuỷu ép sát hông.', 'Đẩy thanh xuống đến khi tay duỗi thẳng.', 'Siết tay sau, thả lên chậm đến ngang ngực.'],
      x: ['Khuỷu tay di chuyển', 'Dùng người đè xuống'],
      tip: 'Giữ cổ tay thẳng, tập trung phần sau cánh tay.' },
    { id: 'overhead_ext', n: 'Duỗi tay sau qua đầu', en: 'Overhead Triceps Extension', g: 'triceps', e: 'db', lv: 1, c: 0,
      m: ['triceps'], per: 2.6, hl: ['ua', 'fa'],
      dg: ['db1'],
      f: [{ ...STAND, a: [-178, -28] }, { a: [-178, -182] }],
      s: ['Hai tay giữ một quả tạ đơn trên đầu.', 'Khuỷu tay hướng lên trần, hạ tạ ra sau gáy.', 'Duỗi tay đẩy tạ lên.'],
      x: ['Khuỷu bè rộng', 'Ưỡn lưng'],
      tip: 'Có thể ngồi tập để giữ lưng vững.' },
    { id: 'bench_dip', n: 'Nhúng ghế', en: 'Bench Dip', g: 'triceps', e: 'bw', lv: 1, c: 0,
      m: ['triceps'], m2: ['chest', 'shoulders'], per: 2.2, hl: ['ua', 'fa'],
      sg: Q.bench(25, 88, 140),
      f: [{ hip: [92, 150], t: 180, ah: [80, 140, -1], lf: [155, 190, 1] }, { hip: [92, 176] }],
      s: ['Chống hai tay ra sau lên mép ghế, chân duỗi về trước.', 'Hạ người bằng cách gập khuỷu đến ~90°.', 'Đẩy lên bằng tay sau.'],
      x: ['Hạ quá sâu gây đau vai', 'Đẩy bằng chân'],
      tip: 'Co gối để dễ hơn, duỗi thẳng chân để khó hơn.' },
    { id: 'diamond_pushup', n: 'Hít đất kim cương', en: 'Diamond Push-up', g: 'triceps', e: 'bw', lv: 2, c: 0,
      m: ['triceps'], m2: ['chest'], per: 2, hl: ['ua', 'fa'],
      f: [PUSH_A, PUSH_B],
      s: ['Đặt hai bàn tay sát nhau dưới ngực, ngón cái và trỏ tạo hình kim cương.', 'Người thẳng, siết bụng.', 'Hạ ngực chạm tay, khuỷu sát thân, đẩy lên.'],
      x: ['Khuỷu bè ra', 'Võng lưng'],
      tip: 'Bài tay sau mạnh nhất không cần dụng cụ.' },

    // ===== ĐÙI TRƯỚC =====
    { id: 'back_squat', n: 'Squat tạ đòn', en: 'Barbell Back Squat', g: 'legs', e: 'bb', lv: 2, c: 1,
      m: ['quads', 'glutes'], m2: ['hamstrings', 'lowerback'], per: 2.8,
      dg: ['bbS:17'],
      f: [{ hip: [118, 115], t: 180, lf: [125, 190, 1], ah: [-4, 4, -1, 's'] }, { hip: [92, 160], t: 135 }],
      s: ['Đặt thanh đòn lên vai sau (không đặt lên cổ), chân rộng bằng vai.', 'Hít sâu, gồng bụng, ngực mở.', 'Đẩy hông ra sau và gập gối, hạ đến khi đùi song song sàn.', 'Đạp mạnh qua gót để đứng lên.'],
      x: ['Gối đổ vào trong', 'Nhón gót', 'Cong lưng ở đáy'],
      tip: 'Vua của các bài chân – tập trong khung squat có thanh chắn an toàn.' },
    { id: 'goblet_squat', n: 'Squat tạ đơn trước ngực', en: 'Goblet Squat', g: 'legs', e: 'db', lv: 1, c: 1,
      m: ['quads', 'glutes'], m2: ['abs'], per: 2.6,
      dg: ['db1'],
      f: [{ hip: [118, 115], t: 180, lf: [125, 190, 1], ah: [14, 16, -1, 's'] }, { hip: [96, 160], t: 148 }],
      s: ['Ôm một quả tạ đơn sát ngực.', 'Chân rộng hơn vai, mũi chân hơi mở.', 'Ngồi xuống sâu, khuỷu tay nằm giữa hai gối.', 'Đứng lên, siết mông.'],
      x: ['Gù lưng', 'Gót chân nhấc lên'],
      tip: 'Cách tốt nhất để học squat đúng kỹ thuật.' },
    { id: 'bw_squat', n: 'Squat không tạ', en: 'Bodyweight Squat', g: 'legs', e: 'bw', lv: 1, c: 1,
      m: ['quads', 'glutes'], m2: ['hamstrings'], per: 2.4,
      f: [{ hip: [118, 115], t: 180, lf: [125, 190, 1], a: [78, 84] }, { hip: [92, 160], t: 135, a: [95, 95] }],
      s: ['Đứng rộng bằng vai, tay đưa ra trước.', 'Đẩy hông ra sau, hạ người như ngồi ghế.', 'Đùi song song sàn rồi đứng lên.'],
      x: ['Gối vượt quá xa mũi chân và đổ vào trong'],
      tip: 'Làm 15–20 lần mỗi hiệp, chậm và có kiểm soát.' },
    { id: 'lunge', n: 'Chùng chân (lunge)', en: 'Lunge', g: 'legs', e: 'bw', lv: 1, c: 1,
      m: ['quads', 'glutes'], m2: ['hamstrings', 'calves'], per: 2.6,
      f: [{ hip: [115, 130], t: 180, a: [2, 2], lf: [160, 190, 1], lf2: [70, 190, 1], ft2: 40 }, { hip: [112, 152] }],
      s: ['Bước một chân dài về trước.', 'Hạ người thẳng xuống đến khi gối sau gần chạm sàn.', 'Gối trước vuông góc, đẩy lên. Đổi chân.'],
      x: ['Gối trước đổ vào trong', 'Thân nghiêng về trước'],
      tip: 'Cầm thêm tạ đơn hai tay khi đã quen.' },
    { id: 'bulgarian', n: 'Bulgarian split squat', en: 'Bulgarian Split Squat', g: 'legs', e: 'db', lv: 2, c: 1,
      m: ['quads', 'glutes'], m2: ['hamstrings'], per: 2.6,
      sg: Q.bench(15, 62, 150), dg: ['db'],
      f: [{ hip: [105, 125], t: 180, a: [2, 2], lf: [140, 190, 1], lf2: [52, 146, 1], ft2: 180 }, { hip: [100, 158] }],
      s: ['Đặt mu bàn chân sau lên ghế, chân trước bước xa.', 'Hạ người thẳng xuống đến khi đùi trước song song sàn.', 'Đạp chân trước đứng lên. Đổi chân.'],
      x: ['Chân trước quá gần ghế', 'Mất thăng bằng do vội'],
      tip: 'Bài chân tại nhà hiệu quả nhất với tạ đơn.' },
    { id: 'leg_press', n: 'Đạp đùi máy', en: 'Leg Press', g: 'legs', e: 'machine', lv: 1, c: 1,
      m: ['quads', 'glutes'], m2: ['hamstrings'], per: 2.6,
      sg: `<line x1="95" y1="172" x2="40" y2="117" stroke="#3a4859" stroke-width="10" stroke-linecap="round"/><line x1="70" y1="176" x2="200" y2="46" stroke="#222b36" stroke-width="5"/>` + Q.post(80, 172), dg: ['sled'],
      f: [{ hip: [85, 165], t: -135, lf: [116, 128, 1], ft: 135, ah: [12, -6, -1, 'h'] }, { lf: [138, 106, 1] }],
      s: ['Ngồi tựa lưng, đặt chân rộng bằng vai giữa bàn đạp.', 'Mở khoá an toàn, hạ bàn đạp đến khi gối ~90°.', 'Đạp lên nhưng không khoá thẳng gối.'],
      x: ['Khoá gối ở đỉnh', 'Hạ quá sâu làm mông rời ghế'],
      tip: 'An toàn để tập nặng cho chân khi chưa vững squat.' },
    { id: 'leg_ext', n: 'Duỗi đùi máy', en: 'Leg Extension', g: 'legs', e: 'machine', lv: 1, c: 0,
      m: ['quads'], per: 2.2,
      sg: Q.bench(70, 135, 146) + `<rect x="80" y="86" width="9" height="62" rx="3" fill="#3a4859"/>`, dg: ['pad:4,4'],
      f: [{ hip: [104, 140], t: 188, l: [88, 2], ah: [6, 4, -1, 'h'] }, { l: [88, 84] }],
      s: ['Ngồi, đệm đặt ở cổ chân, gối thẳng trục máy.', 'Duỗi thẳng chân, siết đùi trước 1 giây.', 'Hạ chậm.'],
      x: ['Đá chân lấy đà', 'Mông nhấc khỏi ghế'],
      tip: 'Bài cô lập tốt sau squat/đạp đùi.' },

    // ===== MÔNG & ĐÙI SAU =====
    { id: 'rdl', n: 'Romanian deadlift tạ đơn', en: 'Romanian Deadlift', g: 'glutes', e: 'db', lv: 2, c: 1,
      m: ['hamstrings', 'glutes'], m2: ['lowerback'], per: 2.8, hl: ['th', 'torso'],
      dg: ['db'],
      f: [{ hip: [120, 115], t: 180, lf: [123, 190, 1], a: [2, 2] }, { hip: [102, 120], t: 102, a: [0, 0] }],
      s: ['Đứng thẳng, cầm tạ trước đùi, gối hơi chùng.', 'Đẩy hông ra sau, tạ trượt dọc chân xuống giữa ống chân.', 'Cảm thấy đùi sau căng thì đẩy hông về trước đứng lên.'],
      x: ['Cong lưng', 'Gập gối nhiều (thành squat)'],
      tip: 'Chuyển động ở hông, lưng luôn thẳng.' },
    { id: 'hip_thrust', n: 'Hip thrust', en: 'Hip Thrust', g: 'glutes', e: 'bb', lv: 2, c: 1,
      m: ['glutes'], m2: ['hamstrings'], per: 2.4, hl: ['th'],
      sg: Q.bench(15, 72, 146), dg: ['bbH:14'],
      f: [{ hip: [114.4, 177.3], t: -130, lf: [162, 190, 1], ah: [0, -8, -1, 'h'] }, { hip: [128, 140], t: -90 }],
      s: ['Tựa lưng trên mép ghế, tạ đặt ngang hông (có đệm).', 'Bàn chân đặt chắc, rộng bằng hông.', 'Đẩy hông lên đến khi thân thẳng từ vai đến gối.', 'Siết mông 1 giây rồi hạ.'],
      x: ['Ưỡn lưng thay vì đẩy hông', 'Chân quá xa'],
      tip: 'Bài tập mông số 1. Không có tạ đòn? Đặt tạ đơn lên hông.' },
    { id: 'glute_bridge', n: 'Cầu mông', en: 'Glute Bridge', g: 'glutes', e: 'bw', lv: 1, c: 0,
      m: ['glutes'], m2: ['hamstrings', 'lowerback'], per: 2.2, hl: ['th'],
      sg: Q.mat(30, 200),
      f: [{ hip: [118, 182], t: -90, lf: [152, 190, 1], a: [90, 90] }, { hip: [114.5, 162], t: -70 }],
      s: ['Nằm ngửa, co gối, bàn chân đặt sàn.', 'Siết mông nâng hông lên đến khi thân thẳng.', 'Giữ 1–2 giây, hạ chậm.'],
      x: ['Đẩy bằng lưng', 'Gót chân nhấc lên'],
      tip: 'Nâng một chân để tăng độ khó.' },
    { id: 'leg_curl', n: 'Cuốn đùi sau máy', en: 'Lying Leg Curl', g: 'glutes', e: 'machine', lv: 1, c: 0,
      m: ['hamstrings'], m2: ['calves'], per: 2.4, hl: ['th'],
      sg: Q.bench(60, 175, 148), dg: ['pad:0,-6'],
      f: [{ hip: [120, 140], t: 90, l: [-90, -90], ah: [186, 162, -1] }, { l: [-92, -170] }],
      s: ['Nằm sấp, đệm đặt trên gót chân.', 'Cuốn gót về phía mông.', 'Hạ chậm, không để tạ rơi.'],
      x: ['Nhấc hông khỏi ghế', 'Giật nhanh'],
      tip: 'Đùi sau khoẻ giúp bảo vệ khớp gối.' },
    { id: 'kb_swing', n: 'Swing tạ ấm', en: 'Kettlebell Swing', g: 'glutes', e: 'kb', lv: 2, c: 1,
      m: ['glutes', 'hamstrings'], m2: ['lowerback', 'shoulders'], per: 1.4, hl: ['th', 'torso'],
      dg: ['kb'],
      f: [{ hip: [100, 125], t: 115, lf: [125, 190, 1], a: [-15, -15] }, { hip: [122, 115], t: 180, a: [90, 90] }],
      s: ['Chân rộng hơn vai, hai tay cầm tạ ấm.', 'Gập hông đưa tạ ra sau giữa hai chân.', 'Bật hông mạnh về trước, tạ bay lên ngang ngực.', 'Để tạ rơi về và lặp lại liên tục.'],
      x: ['Nâng tạ bằng tay', 'Squat thay vì gập hông'],
      tip: 'Đốt mỡ rất tốt – lực đến từ hông, tay chỉ giữ tạ.' },

    // ===== BẮP CHÂN =====
    { id: 'calf_raise', n: 'Nhón bắp chân', en: 'Calf Raise', g: 'calves', e: 'bw', lv: 1, c: 0,
      m: ['calves'], per: 1.8,
      f: [{ hip: [120, 115], t: 180, a: [2, 2], lf: [122, 190, 1], ft: 90 }, { hip: [120, 107], lf: [122, 182, 1], ft: 48 }],
      s: ['Đứng thẳng (có thể đứng trên bậc thang).', 'Nhón gót lên cao nhất có thể.', 'Giữ 1 giây, hạ gót chậm xuống thấp.'],
      x: ['Nảy nhanh không kiểm soát'],
      tip: 'Cầm tạ đơn hoặc tập một chân để tăng độ khó.' },

    // ===== BỤNG =====
    { id: 'crunch', n: 'Gập bụng', en: 'Crunch', g: 'abs', e: 'bw', lv: 1, c: 0,
      m: ['abs'], per: 2,
      sg: Q.mat(20, 200),
      f: [{ hip: [118, 182], t: -90, lf: [152, 190, 1], a: [100, 104] }, { t: -122, a: [118, 118] }],
      s: ['Nằm ngửa, co gối, tay để ngang ngực hoặc sau đầu.', 'Siết bụng nâng vai khỏi sàn.', 'Hạ chậm, không thả lỏng hoàn toàn.'],
      x: ['Kéo cổ bằng tay', 'Dùng đà'],
      tip: 'Thở ra khi gập lên.' },
    { id: 'plank', n: 'Plank', en: 'Plank', g: 'abs', e: 'bw', lv: 1, c: 0, tm: 1,
      m: ['abs'], m2: ['shoulders', 'glutes'], per: 3,
      sg: Q.mat(30, 225),
      f: [{ hip: [123.8, 168.5], t: 100.4, lf: [50, 182, 1], ft: 15, a: [0, 90] }, { hip: [124, 166.5], t: 101.5 }],
      s: ['Chống khuỷu tay ngay dưới vai, mũi chân chạm sàn.', 'Người thẳng một đường, siết bụng và mông.', 'Giữ nguyên, thở đều.'],
      x: ['Võng hông', 'Nín thở'],
      tip: 'Bắt đầu 20–30 giây, tăng dần đến 60 giây.' },
    { id: 'leg_raise', n: 'Nâng chân nằm', en: 'Lying Leg Raise', g: 'abs', e: 'bw', lv: 2, c: 0,
      m: ['abs'], m2: ['obliques'], per: 2.6, hl: ['torso', 'th'],
      sg: Q.mat(20, 230),
      f: [{ hip: [118, 182], t: -90, l: [88, 88], a: [90, 90] }, { l: [172, 174] }],
      s: ['Nằm ngửa, tay đặt dọc thân.', 'Giữ chân thẳng, nâng lên đến khi vuông góc sàn.', 'Hạ chậm, gót gần chạm sàn thì nâng tiếp.'],
      x: ['Lưng dưới ưỡn khỏi sàn'],
      tip: 'Tập trung bụng dưới. Co gối nếu thấy đau lưng.' },
    { id: 'hanging_knee_raise', n: 'Treo người nâng gối', en: 'Hanging Knee Raise', g: 'abs', e: 'bar', lv: 2, c: 0,
      m: ['abs'], m2: ['forearms'], per: 2.4, hl: ['torso', 'th'],
      sg: Q.pullbar(95, 165, 30),
      f: [{ hip: [128, 140], t: 180, ah: [130, 30, -1], l: [3, -3] }, { l: [100, 10] }],
      s: ['Treo người trên xà, tay rộng bằng vai.', 'Siết bụng, co gối lên ngang hông hoặc cao hơn.', 'Hạ chậm, không đu người.'],
      x: ['Đung đưa lấy đà'],
      tip: 'Duỗi thẳng chân khi nâng để tăng độ khó.' },

    // ===== CARDIO =====
    { id: 'jumping_jack', n: 'Bật nhảy dang tay chân', en: 'Jumping Jack', g: 'cardio', e: 'bw', lv: 1, c: 0, tm: 1,
      m: ['calves', 'shoulders'], m2: ['quads', 'glutes'], per: 0.9, gr: 1,
      f: [{ front: 1, hip: [120, 115], t: 180, a: [10, 6], l: [3, 3] }, { a: [160, 172], l: [17, 17] }],
      s: ['Đứng thẳng, chân khép, tay thả.', 'Bật nhảy dang chân, đồng thời vung tay lên đầu.', 'Bật về vị trí đầu, lặp liên tục.'],
      x: ['Tiếp đất bằng gót'],
      tip: 'Khởi động hoặc tập cardio nhẹ nhàng tại nhà.' },
    { id: 'burpee', n: 'Burpee', en: 'Burpee', g: 'cardio', e: 'bw', lv: 3, c: 0, tm: 1,
      m: ['quads', 'chest', 'abs'], m2: ['shoulders', 'glutes'], per: 3.4,
      f: [
        { hip: [120, 115], t: 180, ah: [122, 111, -1], lf: [122, 190, 1], ft: 90 },
        { hip: [112, 162], t: 120, ah: [172, 190, -1] },
        { hip: [120, 161], t: 111, ah: [174, 190, -1], lf: [50, 184, 1], ft: 20 },
        { hip: [112, 162], t: 120, ah: [172, 190, -1], lf: [122, 190, 1], ft: 90 },
        { hip: [120, 98], t: 180, ah: [126, -4, -1], lf: [122, 172, 1], ft: 60 }
      ],
      s: ['Từ tư thế đứng, ngồi xuống chống tay.', 'Bật chân ra sau thành tư thế hít đất.', 'Bật chân về, đứng dậy và nhảy lên, vỗ tay trên đầu.'],
      x: ['Võng lưng khi bật chân ra sau'],
      tip: 'Bài đốt calo hàng đầu – giữ nhịp đều thay vì làm quá nhanh.' },
    { id: 'mountain_climber', n: 'Leo núi', en: 'Mountain Climber', g: 'cardio', e: 'bw', lv: 2, c: 0, tm: 1,
      m: ['abs', 'quads'], m2: ['shoulders'], per: 0.8,
      f: [{ hip: [120, 161], t: 111, ah: [176, 190, -1], lf: [55, 182, 1], lf2: [130, 186, 1], ft: 15, ft2: 40 }, { lf: [130, 186, 1], lf2: [55, 182, 1], ft: 40, ft2: 15 }],
      s: ['Vào tư thế hít đất, tay thẳng.', 'Kéo gối về phía ngực, luân phiên hai chân thật nhanh.', 'Giữ hông thấp, bụng siết.'],
      x: ['Chổng mông cao'],
      tip: 'Vừa tập bụng vừa tăng nhịp tim.' },
    { id: 'high_knees', n: 'Chạy nâng cao đùi', en: 'High Knees', g: 'cardio', e: 'bw', lv: 1, c: 0, tm: 1,
      m: ['quads', 'calves'], m2: ['abs'], per: 0.7,
      f: [{ hip: [120, 113], t: 182, l: [85, 0], l2: [-4, 4], a: [-35, 60], a2: [40, 135], ft: 90 }, { hip: [120, 116], l: [-4, 4], l2: [85, 0], a: [40, 135], a2: [-35, 60] }],
      s: ['Chạy tại chỗ.', 'Nâng gối cao ngang hông, đánh tay theo nhịp.', 'Tiếp đất bằng mũi chân, giữ thân thẳng.'],
      x: ['Ngả người ra sau'],
      tip: 'Tập 20–40 giây, nghỉ ngắn, lặp lại.' },
    { id: 'jump_squat', n: 'Bật nhảy squat', en: 'Jump Squat', g: 'cardio', e: 'bw', lv: 2, c: 0,
      m: ['quads', 'glutes'], m2: ['calves'], per: 1.5, hl: ['th'],
      f: [{ hip: [94, 160], t: 135, lf: [125, 190, 1], a: [-30, -30] }, { hip: [124, 96], t: 180, lf: [126, 172, 1], a: [170, 170], ft: 55 }],
      s: ['Squat xuống, tay đưa ra sau.', 'Bật mạnh lên cao, vung tay lên.', 'Tiếp đất nhẹ bằng mũi chân và hạ ngay vào squat.'],
      x: ['Tiếp đất cứng gối'],
      tip: 'Tăng sức bật và đốt mỡ.' },

    // ===== BỔ SUNG: ưu tiên nữ =====
    { id: 'sumo_squat', n: 'Squat sumo tạ đơn', en: 'Sumo Squat', g: 'glutes', e: 'db', lv: 1, c: 1,
      m: ['glutes', 'quads'], m2: ['hamstrings'], per: 2.6,
      dg: ['db1'],
      f: [{ front: 1, hip: [120, 116], t: 180, lf: [150, 190, 1], ah: [4, 50, 1, 's'] }, { hip: [120, 150] }],
      s: ['Đứng chân rộng gấp rưỡi vai, mũi chân mở ra ngoài ~45°.', 'Hai tay cầm một quả tạ đơn thả giữa hai chân.', 'Ngồi thẳng xuống, gối mở theo hướng mũi chân.', 'Đạp gót đứng lên, siết mông ở đỉnh.'],
      x: ['Gối đổ vào trong', 'Gập lưng về trước'],
      tip: 'Tác động mạnh vào mông và đùi trong.' },
    { id: 'donkey_kick', n: 'Đá chân sau (donkey kick)', en: 'Donkey Kick', g: 'glutes', e: 'bw', lv: 1, c: 0,
      m: ['glutes'], m2: ['hamstrings'], per: 2,
      sg: Q.mat(40, 220),
      f: [{ hip: [100, 152], t: 104, ah: [158, 190, -1], l: [0, -90], l2: [0, -90], ft: 0, ft2: 0 }, { l: [-115, -180], ft: -170 }],
      s: ['Quỳ chống bốn điểm: tay dưới vai, gối dưới hông.', 'Giữ gối gập 90°, đạp gót chân lên trần nhà.', 'Siết mông ở điểm cao nhất, hạ chậm. Đổi chân.'],
      x: ['Ưỡn lưng dưới', 'Xoay hông'],
      tip: 'Đeo dây kháng lực ở đùi để tăng độ khó.' },
    { id: 'side_leg_raise', n: 'Nằm nghiêng nâng chân', en: 'Side-lying Leg Raise', g: 'glutes', e: 'bw', lv: 1, c: 0,
      m: ['glutes'], m2: ['obliques'], per: 2,
      sg: Q.mat(20, 220),
      f: [{ hip: [112, 183], t: -90, l: [88, 88], l2: [90, 90], a: [95, 95], a2: [-150, -40] }, { l: [128, 128] }],
      s: ['Nằm nghiêng, chân thẳng chồng lên nhau, tay đỡ đầu.', 'Nâng chân trên lên cao ~45°, mũi chân hướng về trước.', 'Hạ chậm, không chạm chân dưới. Đổi bên.'],
      x: ['Ngả hông ra sau', 'Vung chân nhanh'],
      tip: 'Săn chắc mông bên (cơ mông nhỡ), giúp vòng 3 tròn hơn.' },
    { id: 'cable_kickback', n: 'Đá chân sau với cáp', en: 'Cable Glute Kickback', g: 'glutes', e: 'cable', lv: 1, c: 0,
      m: ['glutes'], m2: ['hamstrings'], per: 2.2,
      sg: Q.tower(180), dg: ['cableF:180,182'],
      f: [{ hip: [118, 115], t: 168, ah: [172, 95, -1], l: [4, 0], lf2: [116, 190, 1] }, { l: [-42, -32] }],
      s: ['Đeo đai cổ chân nối với ròng rọc thấp, tay vịn máy.', 'Người hơi nghiêng trước, siết bụng.', 'Đá chân thẳng ra sau bằng lực mông.', 'Về chậm, không thả rơi.'],
      x: ['Ưỡn lưng khi đá', 'Đá quá cao'],
      tip: 'Dừng 1 giây ở điểm cao nhất để mông làm việc tối đa.' },
    { id: 'step_up', n: 'Bước lên bục', en: 'Step-up', g: 'legs', e: 'bw', lv: 1, c: 1,
      m: ['quads', 'glutes'], m2: ['calves'], per: 2.6,
      sg: Q.box(130, 150, 60),
      f: [{ hip: [112, 125], t: 175, a: [2, 2], lf: [150, 147, 1], lf2: [105, 190, 1] }, { hip: [146, 78], lf2: [138, 147, 1] }],
      s: ['Đứng trước bục/ghế chắc chắn cao ngang gối.', 'Đặt cả bàn chân lên bục, đạp gót để đứng lên.', 'Bước xuống có kiểm soát. Đổi chân.'],
      x: ['Đẩy bằng chân dưới', 'Bục quá cao'],
      tip: 'Cầm thêm tạ đơn để tăng độ khó.' },

    // ===== BỔ SUNG theo yêu cầu =====
    { id: 'decline_crunch', n: 'Gập bụng ghế dốc', en: 'Decline Crunch', g: 'abs', e: 'bench', lv: 2, c: 0,
      m: ['abs'], m2: ['obliques'], per: 2.2,
      sg: `<line x1="152" y1="127" x2="68" y2="157" stroke="#3a4859" stroke-width="9" stroke-linecap="round"/><rect x="104" y="143" width="7" height="50" fill="#283240"/><rect x="164" y="128" width="6" height="64" fill="#283240"/><circle cx="184" cy="128" r="6" fill="#3a4859"/><circle cx="178" cy="150" r="6" fill="#3a4859"/>`,
      f: [{ hip: [138, 120], t: -70, lf: [181, 140, 1], ft: 160, ah: [10, 2, 1, 's'] }, { t: -138 }],
      s: ['Nằm trên ghế dốc, đầu thấp hơn hông, móc chân dưới đệm.', 'Tay khoanh trước ngực hoặc để nhẹ sau đầu.', 'Siết bụng cuộn người lên đến khi lưng gần thẳng đứng.', 'Hạ chậm, không thả rơi lưng xuống ghế.'],
      x: ['Kéo cổ bằng tay', 'Dùng đà quăng người'],
      tip: 'Ghế càng dốc càng khó. Ôm thêm bánh tạ trước ngực để tăng tải.' },
    { id: 'good_morning', n: 'Good morning tạ đòn', en: 'Barbell Good Morning', g: 'glutes', e: 'bb', lv: 2, c: 1,
      m: ['hamstrings', 'glutes'], m2: ['lowerback'], per: 2.8,
      sg: `<rect x="40" y="-12" width="6" height="205" rx="2" fill="#222b36"/><rect x="200" y="-12" width="6" height="205" rx="2" fill="#222b36"/>`, dg: ['bbS:17'],
      f: [{ hip: [119, 119], t: 180, lf: [123, 190, 1], ah: [-4, 4, -1, 's'] }, { hip: [97, 131], t: 102 }],
      s: ['Đặt tạ đòn trên vai sau (có thể dùng máy Smith), chân rộng bằng hông, gối hơi chùng.', 'Giữ lưng thẳng, đẩy hông ra sau và gập thân về trước đến gần song song sàn.', 'Cảm nhận đùi sau căng, siết mông đẩy hông về trước để đứng thẳng.'],
      x: ['Cong lưng', 'Gập gối nhiều (thành squat)', 'Tạ quá nặng'],
      tip: 'Tập mông và đùi sau mà ít làm to đùi trước. Bắt đầu với tạ nhẹ.' },
    { id: 'stiff_deadlift', n: 'Stiff-leg deadlift tạ đòn', en: 'Stiff-leg Deadlift', g: 'glutes', e: 'bb', lv: 2, c: 1,
      m: ['hamstrings', 'glutes'], m2: ['lowerback', 'forearms'], per: 3,
      dg: ['bb:17'],
      f: [{ hip: [124, 118], t: 180, lf: [126, 190, 1], a: [2, 2] }, { hip: [101, 129], t: 101, a: [0, 0] }],
      s: ['Đứng rộng bằng hông, cầm tạ đòn trước đùi, gối gần như thẳng (chỉ hơi mở khoá).', 'Đẩy hông ra sau, hạ tạ sát chân xuống gần sàn, lưng luôn thẳng.', 'Siết mông và đùi sau kéo người đứng lên.'],
      x: ['Cong lưng khi hạ thấp', 'Khoá cứng gối hoàn toàn', 'Tạ xa người'],
      tip: 'Giãn đùi sau sâu hơn Romanian deadlift – hạ đến mức lưng còn giữ thẳng được.' },

    // ===== BỔ SUNG: ưu tiên nam =====
    { id: 'skull_crusher', n: 'Nằm duỗi tay sau tạ đòn', en: 'Skull Crusher', g: 'triceps', e: 'bb', lv: 2, c: 0,
      m: ['triceps'], per: 2.4,
      sg: Q.bench(45, 178, 135), dg: ['bb:12'],
      f: [{ hip: [140, 128], t: -90, lf: [165, 190, 1], a: [190, 185] }, { a: [195, 272] }],
      s: ['Nằm trên ghế, tay cầm tạ thẳng phía trên vai.', 'Giữ bắp tay cố định, gập khuỷu hạ tạ về trán.', 'Duỗi tay đẩy tạ về vị trí đầu.'],
      x: ['Khuỷu tay bè ra', 'Di chuyển bắp tay'],
      tip: 'Dùng thanh EZ để đỡ đau cổ tay.' }
  ];
  // Đối tượng phù hợp: m = ưu tiên nam, f = ưu tiên nữ, còn lại cả hai
  const SX = {
    m: ['bench_press', 'dips', 'cable_fly', 'barbell_row', 'deadlift', 'ohp', 'barbell_curl', 'hammer_curl', 'diamond_pushup', 'skull_crusher', 'back_squat'],
    f: ['good_morning', 'stiff_deadlift', 'incline_pushup', 'hip_thrust', 'glute_bridge', 'kb_swing', 'sumo_squat', 'donkey_kick', 'side_leg_raise', 'cable_kickback', 'band_curl', 'jumping_jack']
  };
  EX.forEach(e => { e.sx = SX.m.includes(e.id) ? 'm' : SX.f.includes(e.id) ? 'f' : 'u'; });

  // ===== Giáo án =====
  const TEMPL_M = {
    beg: {
      gym: [
        { n: 'Toàn thân A', ex: ['back_squat', 'bench_press', 'seated_row', 'lateral_raise', 'plank'] },
        { n: 'Toàn thân B', ex: ['deadlift', 'ohp', 'lat_pulldown', 'leg_curl', 'crunch'] },
        { n: 'Toàn thân C', ex: ['leg_press', 'incline_db', 'db_row', 'barbell_curl', 'cable_pushdown'] }
      ],
      home: [
        { n: 'Toàn thân A', ex: ['bw_squat', 'push_up', 'db_row', 'glute_bridge', 'plank'] },
        { n: 'Toàn thân B', ex: ['lunge', 'pike_pushup', 'superman', 'db_curl', 'crunch'] },
        { n: 'Toàn thân C', ex: ['goblet_squat', 'incline_pushup', 'band_row', 'bench_dip', 'leg_raise'] }
      ]
    },
    int: {
      gym: [
        { n: 'Đẩy (Ngực – Vai – Tay sau)', ex: ['bench_press', 'incline_db', 'ohp', 'cable_fly', 'lateral_raise', 'cable_pushdown', 'skull_crusher'] },
        { n: 'Kéo (Lưng – Tay trước)', ex: ['deadlift', 'pull_up', 'barbell_row', 'lat_pulldown', 'face_pull', 'barbell_curl', 'hammer_curl'] },
        { n: 'Chân – Bụng', ex: ['back_squat', 'rdl', 'leg_press', 'leg_ext', 'leg_curl', 'calf_raise', 'hanging_knee_raise'] }
      ],
      home: [
        { n: 'Đẩy (Ngực – Vai – Tay sau)', ex: ['push_up', 'db_press', 'pike_pushup', 'lateral_raise', 'diamond_pushup', 'bench_dip'] },
        { n: 'Kéo (Lưng – Tay trước)', ex: ['pull_up', 'db_row', 'band_row', 'superman', 'db_curl', 'hammer_curl'] },
        { n: 'Chân – Bụng', ex: ['bulgarian', 'goblet_squat', 'rdl', 'glute_bridge', 'calf_raise', 'leg_raise'] }
      ]
    }
  };
  const TEMPL_F = {
    beg: {
      gym: [
        { n: 'Toàn thân A', ex: ['hip_thrust', 'goblet_squat', 'lat_pulldown', 'db_press', 'plank'] },
        { n: 'Toàn thân B', ex: ['rdl', 'leg_press', 'seated_row', 'cable_kickback', 'crunch'] },
        { n: 'Toàn thân C', ex: ['bulgarian', 'step_up', 'incline_db', 'lateral_raise', 'side_leg_raise'] }
      ],
      home: [
        { n: 'Toàn thân A', ex: ['sumo_squat', 'glute_bridge', 'incline_pushup', 'band_row', 'plank'] },
        { n: 'Toàn thân B', ex: ['lunge', 'donkey_kick', 'db_row', 'lateral_raise', 'crunch'] },
        { n: 'Toàn thân C', ex: ['step_up', 'side_leg_raise', 'rdl', 'band_curl', 'leg_raise'] }
      ]
    },
    int: {
      gym: [
        { n: 'Mông – Đùi sau', ex: ['hip_thrust', 'rdl', 'bulgarian', 'cable_kickback', 'leg_curl', 'side_leg_raise'] },
        { n: 'Thân trên – Bụng', ex: ['lat_pulldown', 'seated_row', 'db_press', 'lateral_raise', 'face_pull', 'cable_pushdown', 'plank'] },
        { n: 'Đùi – Bắp chân', ex: ['goblet_squat', 'leg_press', 'step_up', 'leg_ext', 'calf_raise', 'hanging_knee_raise'] }
      ],
      home: [
        { n: 'Mông – Đùi sau', ex: ['glute_bridge', 'bulgarian', 'rdl', 'donkey_kick', 'side_leg_raise', 'kb_swing'] },
        { n: 'Thân trên – Bụng', ex: ['push_up', 'db_row', 'db_press', 'lateral_raise', 'band_row', 'overhead_ext', 'crunch'] },
        { n: 'Đùi – Bắp chân', ex: ['sumo_squat', 'lunge', 'step_up', 'goblet_squat', 'calf_raise', 'leg_raise'] }
      ]
    }
  };
  const TEMPL = { m: TEMPL_M, f: TEMPL_F };
  const GOALS = {
    hyp: { n: 'Tăng cơ', note: 'Tăng tạ khi làm được hết số lần ở mức cao nhất với kỹ thuật chuẩn. Ăn dư ~300 kcal/ngày, 1,6–2 g đạm/kg cân nặng.' },
    str: { n: 'Sức mạnh', note: 'Bài chính 5×5 nặng, nghỉ 2–3 phút. Hoàn thành đủ 5×5 thì buổi sau tăng 2,5 kg.' },
    cut: { n: 'Giảm mỡ', note: 'Nghỉ ngắn, cuối buổi có vòng cardio. Ăn thâm hụt ~400 kcal/ngày, giữ đạm cao để không mất cơ.' }
  };
  const LEVELS = {
    beg: { n: 'Mới tập', sched: '3 buổi/tuần, xoay vòng A → B → C (VD: Thứ 2 – Thứ 4 – Thứ 6). Nghỉ ít nhất 1 ngày giữa 2 buổi.' },
    int: { n: 'Trung bình', sched: 'Đẩy – Kéo – Chân: 3 buổi/tuần, hoặc 6 buổi/tuần lặp 2 vòng (VD: T2 Đẩy, T3 Kéo, T4 Chân, T5 Đẩy…).' }
  };
  const PLACES = { gym: 'Phòng gym', home: 'Tại nhà' };
  const SEXES = { m: 'Nam', f: 'Nữ' };
  const FINISHER = ['burpee', 'mountain_climber', 'jumping_jack'];

  function scheme(goal, ex) {
    if (ex.tm) return { sets: 3, reps: goal === 'cut' ? '40' : '30', rest: goal === 'cut' ? 30 : 60, time: 1 };
    if (goal === 'str') return ex.c ? { sets: 5, reps: '5', rest: 180 } : { sets: 3, reps: '8-10', rest: 90 };
    if (goal === 'cut') return { sets: 3, reps: '12-15', rest: 45 };
    return ex.c ? { sets: 4, reps: '8-10', rest: 120 } : { sets: 3, reps: '10-12', rest: 75 };
  }

  // ===== Gợi ý theo vùng muốn tập =====
  const FOCUS = {
    glutes_legs: { n: 'Mông & đùi', i: '🍑', m: ['glutes', 'quads', 'hamstrings'], k: 6 },
    glutes: { n: 'Mông', i: '🍑', m: ['glutes'], k: 5 },
    legs: { n: 'Đùi & bắp chân', i: '🦵', m: ['quads', 'hamstrings', 'calves'], k: 6 },
    chest: { n: 'Ngực', i: '💪', m: ['chest'], k: 5 },
    back: { n: 'Lưng', i: '🔙', m: ['lats', 'traps', 'lowerback'], k: 5 },
    shoulders: { n: 'Vai', i: '🏋️', m: ['shoulders'], k: 5 },
    arms: { n: 'Tay', i: '💪', m: ['biceps', 'triceps', 'forearms'], k: 6 },
    abs: { n: 'Bụng & eo', i: '🔥', m: ['abs', 'obliques'], k: 5 },
    upper: { n: 'Thân trên', i: '🧍', m: ['chest', 'lats', 'shoulders', 'biceps', 'triceps'], k: 6 },
    full: { n: 'Toàn thân', i: '⭐', m: ['quads', 'glutes', 'chest', 'lats', 'shoulders', 'abs'], k: 6 },
    fatloss: { n: 'Giảm mỡ', i: '⚡', m: ['quads', 'glutes', 'abs', 'chest'], k: 6, cardio: 1 }
  };
  // Chọn bài: khớp cơ chính (3đ) / phụ (1đ), ưu tiên bài đa khớp, hợp giới tính & nơi tập, đa dạng cơ
  function suggest(fk, sex, place, excl, kk) {
    const F = Object.assign({}, typeof fk === 'string' ? FOCUS[fk] : fk), want = new Set(F.m);
    if (kk) F.k = kk;
    const X = excl || new Set();
    const ok = e => place !== 'home' || HOME.has(e.e);
    const sc = e => {
      if (F.cardio && e.g === 'cardio') return 10;
      const prim = (e.m || []).filter(x => want.has(x)).length;
      if (!prim) return 0;
      let s = prim * 3 - ((e.m || []).length - prim) * 1.5;
      (e.m2 || []).forEach(x => { if (want.has(x)) s += 0.5; });
      if (e.c) s += 1.5;
      if (e.g === 'cardio') s -= 5;
      if (e.sx === sex) s += 3.5; else if (e.sx !== 'u') s -= 2.5;
      return s;
    };
    let ranked = EX.filter(ok).map(e => [e, sc(e)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    ranked = ranked.filter(x => !X.has(x[0].id)).concat(ranked.filter(x => X.has(x[0].id))); // bài đã dùng xếp cuối
    const cap = Math.max(2, Math.ceil(F.k / F.m.length)), out = [], used = {};
    for (const [e] of ranked) { // giới hạn số bài cho mỗi cơ để buổi tập đa dạng
      const key = F.cardio && e.g === 'cardio' ? 'cardio' : (e.m || []).filter(x => want.has(x)).sort((a, b) => (used[a] || 0) - (used[b] || 0))[0];
      if ((used[key] || 0) >= (key === 'cardio' ? 2 : cap)) continue;
      used[key] = (used[key] || 0) + 1; out.push(e);
      if (out.length >= F.k) break;
    }
    for (const [e] of ranked) { if (out.length >= F.k) break; if (!out.includes(e) && !(F.cardio && e.g === 'cardio')) out.push(e); }
    return out.sort((a, b) => (b.c || 0) - (a.c || 0) || (a.tm || 0) - (b.tm || 0));
  }

  // ===== Đề xuất giáo án tuần theo nhóm cơ =====
  const SCHED = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };
  function planGen(fks, n, sex, place, goal) {
    const mk = (name, ids) => ({ name, items: ids.map(id => { const sc = scheme(goal, EX.find(e => e.id === id)); return { ex: id, sets: sc.sets, reps: sc.reps }; }) });
    const day = (list, excl, k = 6) => { // ghép nhiều nhóm cơ vào 1 buổi
      if (list.length === 1 && typeof list[0] === 'string') k = Math.min(k, FOCUS[list[0]].k);
      const per = Math.ceil(k / list.length), ids = [];
      list.forEach(fk => suggest(fk, sex, place, new Set([...excl, ...ids]), per).forEach(e => { if (ids.length < k && !ids.includes(e.id) && ids.length < per * (list.indexOf(fk) + 1)) ids.push(e.id); }));
      return ids;
    };
    const names = fks.map(k => FOCUS[k].n), out = [];
    // A: mỗi buổi 1 nhóm, lặp lại thì đổi bài
    const usedBy = {}, A = [];
    for (let i = 0; i < n; i++) { const fk = fks[i % fks.length], ex = usedBy[fk] || new Set(), ids = day([fk], ex); ids.forEach(x => ex.add(x)); usedBy[fk] = ex; A.push(mk(FOCUS[fk].n + (i >= fks.length ? ' (biến thể)' : ''), ids)); }
    out.push({ t: fks.length > 1 ? 'Chia buổi theo nhóm cơ' : 'Tập trung ' + names[0], d: fks.length > 1 ? 'Mỗi buổi tập sâu một nhóm cơ, các nhóm luân phiên nên cơ có thời gian hồi phục.' : 'Mọi buổi đều tập nhóm cơ này, bài được thay đổi giữa các buổi để kích thích cơ toàn diện.', days: A });
    // B: mỗi buổi gồm tất cả nhóm đã chọn, luân phiên A/B
    if (fks.length > 1) {
      const d0 = day(fks, new Set()), d1 = day(fks, new Set(d0));
      out.push({ t: 'Kết hợp trong mỗi buổi', d: 'Buổi nào cũng tập đủ các nhóm đã chọn, luân phiên 2 buổi A/B với bài khác nhau. Hợp khi muốn mỗi nhóm được tập nhiều lần/tuần.', days: Array.from({ length: n }, (_, i) => mk(names.join(' + ') + (i % 2 ? ' · B' : ' · A'), i % 2 ? d1 : d0)) });
    }
    // C: nhóm đã chọn + 1 buổi toàn thân cân bằng
    if (n >= 3 && !fks.includes('full')) {
      const C = A.slice(0, n - 1).map(x => x), used = new Set(C.flatMap(x => x.items.map(i => i.ex)));
      const sel = new Set(fks.flatMap(k => FOCUS[k].m));
      const rest = ['lats', 'chest', 'shoulders', 'quads', 'glutes', 'hamstrings', 'abs'].filter(m => !sel.has(m));
      C.push(mk('Toàn thân cân bằng', day([{ n: 'Cân bằng', m: rest.length >= 2 ? rest : FOCUS.full.m, k: 6 }], used)));
      out.push({ t: 'Ưu tiên nhóm cơ + 1 buổi toàn thân', d: 'Tập trung nhóm đã chọn, thêm 1 buổi toàn thân để vóc dáng cân đối, tránh lệch cơ.', days: C });
    }
    return out;
  }

  window.GYM = { FOCUS, suggest, planGen, SCHED, GROUPS, EQUIP, HOME, MUSCLES, LEVEL, EX, TEMPL, GOALS, LEVELS, PLACES, SEXES, FINISHER, scheme,
    byId: Object.fromEntries(EX.map(e => [e.id, e])) };
})();
