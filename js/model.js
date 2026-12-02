/* =========================================================
   MODEL LAYER — js/model.js
   Quản lý dữ liệu 30 ngày, phiên bản giáo trình (ver1, ver2...),
   trạng thái ẩn/hiện giáo trình & từng bài học, tiến độ thẻ,
   Import/Export Excel & đồng bộ Google Sheets + BroadcastChannel.
   ========================================================= */

const DEFAULT_SHEET_URL = "https://docs.google.com/spreadsheets/d/1t2xjzWm6fDpfxomkxNkVK0AQgZYcVaRLkn-HdawUz3E/edit?usp=sharing";

const DEFAULT_VERSIONS = [
  {
    "id": "ver-30-days-v1",
    "title": "30 ngày ver1",
    "description": "Checklist Học Bảng Chữ Cái Tiếng Nhật - Lộ Trình 30 Ngày (Google Sheet gốc)",
    "sourceUrl": "https://docs.google.com/spreadsheets/d/1t2xjzWm6fDpfxomkxNkVK0AQgZYcVaRLkn-HdawUz3E/edit?usp=sharing",
    "hidden": false,
    "days": [
      {
        "day": 1,
        "week": "Tuần 1",
        "title": "Hiragana: Hàng A (あ い う え お) & Hàng Ka (か き く け こ)",
        "topic": "Hiragana: Hàng A (あ い う え お) & Hàng Ka (か き く け こ)",
        "review": "Làm quen 5 nguyên âm tiếng Nhật (a, i, u, e, o)",
        "practice": "Viết mỗi chữ 15 lần vừa viết vừa đọc to; làm quiz 2 hàng trên Kana Pro",
        "video": "Dũng Mori - Học bảng chữ cái Hiragana hàng A Ka",
        "notes": "Chú ý chữ う (u) môi không chu tròn như tiếng Việt; phân biệt nét viết お và あ",
        "completed": false,
        "hidden": false,
        "cards": [
          {
            "id": "d1-c1",
            "type": "kana",
            "front": "あ",
            "romaji": "a",
            "vi": "Nguyên âm A, đọc giống 'a' trong tiếng Việt.",
            "en": "Vowel 'a', pronounced like 'a' in 'father'.",
            "hint": "Giống chữ A cách điệu có nét cong tròn ở dưới; phân biệt với お. (EN: Stylized 'a' with a loop; distinguish from お.)"
          },
          {
            "id": "d1-c2",
            "type": "kana",
            "front": "い",
            "romaji": "i",
            "vi": "Nguyên âm I, đọc gọn như 'i' tiếng Việt.",
            "en": "Vowel 'i', pronounced like 'ee' in 'see'.",
            "hint": "Hai nét cong đứng cạnh nhau, nét trái dài hơn như hai con lươn. (EN: Two curved strokes side by side like two eels — 'ee'.)"
          },
          {
            "id": "d1-c3",
            "type": "kana",
            "front": "う",
            "romaji": "u",
            "vi": "Nguyên âm U, thả lỏng môi không chu tròn.",
            "en": "Vowel 'u', pronounced with relaxed, unrounded lips.",
            "hint": "Nhìn như người cúi gập kêu 'u'; nhớ giữ môi dẹt. (EN: Person bending over saying 'oo'; keep lips unrounded.)"
          },
          {
            "id": "d1-c4",
            "type": "kana",
            "front": "え",
            "romaji": "e",
            "vi": "Nguyên âm E, đọc lai giữa 'e' và 'ê'.",
            "en": "Vowel 'e', pronounced like 'e' in 'pet'.",
            "hint": "Nét gạch nhỏ trên đầu và thân giống chữ Z cách điệu. (EN: Short top stroke over a stylized 'Z' shape.)"
          },
          {
            "id": "d1-c5",
            "type": "kana",
            "front": "お",
            "romaji": "o",
            "vi": "Nguyên âm O, đọc rõ và tròn âm như 'ô/o'.",
            "en": "Vowel 'o', pronounced like 'o' in 'more'.",
            "hint": "Khác あ ở nét phẩy nhỏ riêng biệt phía trên bên phải. (EN: Unlike あ, it has a separate small stroke on the top right.)"
          },
          {
            "id": "d1-c6",
            "type": "kana",
            "front": "か",
            "romaji": "ka",
            "vi": "Âm Ka, đọc nhẹ và không bật hơi mạnh.",
            "en": "Syllable 'ka', pronounced like 'ca' in 'car'.",
            "hint": "Gồm chữ 力 (lực) thêm một dấu phẩy nhỏ ở bên phải. (EN: Blade cutting with a small stroke on the right — 'cut'.)"
          },
          {
            "id": "d1-c7",
            "type": "kana",
            "front": "き",
            "romaji": "ki",
            "vi": "Âm Ki, đọc gọn như 'ki'.",
            "en": "Syllable 'ki', pronounced like 'key'.",
            "hint": "Trông giống chiếc chìa khóa cổ có hai răng ngang. (EN: Resembles an old-fashioned skeleton 'key'.)"
          },
          {
            "id": "d1-c8",
            "type": "kana",
            "front": "く",
            "romaji": "ku",
            "vi": "Âm Ku, môi thả lỏng không chu tròn.",
            "en": "Syllable 'ku', like 'coo' with unrounded lips.",
            "hint": "Một nét gập góc như mỏ chim cu đang mở. (EN: A single angled stroke like a cuckoo's beak.)"
          },
          {
            "id": "d1-c9",
            "type": "kana",
            "front": "け",
            "romaji": "ke",
            "vi": "Âm Ke, đọc gọn như 'kê/ke'.",
            "en": "Syllable 'ke', pronounced like 'ke' in 'kettle'.",
            "hint": "Nét thẳng bên trái và dấu cộng cong bên phải như thùng gỗ (keg). (EN: Vertical stroke + curved cross, like a 'keg'.)"
          },
          {
            "id": "d1-c10",
            "type": "kana",
            "front": "こ",
            "romaji": "ko",
            "vi": "Âm Ko, đọc là 'kô/ko'.",
            "en": "Syllable 'ko', pronounced like 'co' in 'coin'.",
            "hint": "Hai nét cong nằm ngang song song như hai đồng xu. (EN: Two horizontal curved strokes like two 'co'ins.)"
          },
          {
            "id": "d1-v1",
            "type": "vocab",
            "front": "あい",
            "romaji": "ai",
            "vi": "Tình yêu, tình thương",
            "en": "Love, affection",
            "hint": "Ghép từ 2 nguyên âm đầu tiên: あ + い. (EN: First two Hiragana vowels: a + i.)"
          },
          {
            "id": "d1-v2",
            "type": "vocab",
            "front": "あお",
            "romaji": "ao",
            "vi": "Màu xanh dương",
            "en": "Blue (noun)",
            "hint": "Đọc nghe giống 'ao' nước xanh: あ + お. (EN: Combines 'a' + 'o' — think of a blue pond.)"
          },
          {
            "id": "d1-v3",
            "type": "vocab",
            "front": "あか",
            "romaji": "aka",
            "vi": "Màu đỏ",
            "en": "Red (noun)",
            "hint": "Chữ đầu hàng A (あ) + chữ đầu hàng Ka (か). (EN: First character of A-row + Ka-row.)"
          },
          {
            "id": "d1-v4",
            "type": "vocab",
            "front": "いえ",
            "romaji": "ie",
            "vi": "Ngôi nhà, mái ấm",
            "en": "House, home",
            "hint": "Ghép từ い + え. (EN: Combines vowels 'i' + 'e'.)"
          },
          {
            "id": "d1-v5",
            "type": "vocab",
            "front": "うえ",
            "romaji": "ue",
            "vi": "Phía trên, bên trên",
            "en": "Up, above, on top",
            "hint": "Từ chỉ vị trí cao hơn: う + え. (EN: Spatial word made of 'u' + 'e'.)"
          },
          {
            "id": "d1-v6",
            "type": "vocab",
            "front": "えき",
            "romaji": "eki",
            "vi": "Nhà ga tàu điện/tàu hỏa",
            "en": "Train station",
            "hint": "Biển báo phổ biến nhất ở Nhật: え + き. (EN: Most common sign in Japan: 'e' + 'ki'.)"
          },
          {
            "id": "d1-v7",
            "type": "vocab",
            "front": "いけ",
            "romaji": "ike",
            "vi": "Cái ao, hồ nhỏ",
            "en": "Pond",
            "hint": "Đảo nhẹ âm với えき (nhà ga) — đây là い + け. (EN: Don't confuse with えき; starts with 'i' + 'ke'.)"
          },
          {
            "id": "d1-v8",
            "type": "vocab",
            "front": "かお",
            "romaji": "kao",
            "vi": "Khuôn mặt",
            "en": "Face",
            "hint": "Ghép từ か + お. (EN: Combines 'ka' + 'o'.)"
          },
          {
            "id": "d1-v9",
            "type": "vocab",
            "front": "こえ",
            "romaji": "koe",
            "vi": "Giọng nói, tiếng nói",
            "en": "Voice",
            "hint": "Chữ cuối hàng Ka (こ) + え. (EN: Combines 'ko' + 'e'.)"
          },
          {
            "id": "d1-v10",
            "type": "vocab",
            "front": "あき",
            "romaji": "aki",
            "vi": "Mùa thu",
            "en": "Autumn, fall",
            "hint": "Mùa lá đỏ nổi tiếng ở Nhật: あ + き. (EN: Season of red maple leaves: 'a' + 'ki'.)"
          },
          {
            "id": "d1-v11",
            "type": "vocab",
            "front": "かき",
            "romaji": "kaki",
            "vi": "Quả hồng (hoặc con hàu tùy ngữ điệu)",
            "en": "Persimmon (or oyster depending on pitch)",
            "hint": "Trái cây đặc trưng mùa thu (あき): か + き. (EN: Classic autumn fruit: 'ka' + 'ki'.)"
          },
          {
            "id": "d1-v12",
            "type": "vocab",
            "front": "いいえ",
            "romaji": "iie",
            "vi": "Không (phủ định lịch sự)",
            "en": "No (polite)",
            "hint": "Giống いえ (nhà) nhưng kéo dài hai chữ い ở đầu. (EN: Like いえ 'house', with double 'i'.)"
          },
          {
            "id": "d1-v13",
            "type": "vocab",
            "front": "あう",
            "romaji": "au",
            "vi": "Gặp gỡ, hẹn gặp",
            "en": "To meet",
            "hint": "Động từ nguyên mẫu ghép từ あ + う. (EN: Basic verb: 'a' + 'u'.)"
          },
          {
            "id": "d1-v14",
            "type": "vocab",
            "front": "いく",
            "romaji": "iku",
            "vi": "Đi, di chuyển đến nơi nào đó",
            "en": "To go",
            "hint": "Động từ di chuyển thiết yếu: い + く. (EN: Core movement verb: 'i' + 'ku'.)"
          },
          {
            "id": "d1-v15",
            "type": "vocab",
            "front": "かう",
            "romaji": "kau",
            "vi": "Mua sắm",
            "en": "To buy",
            "hint": "Chỉ khác あう (gặp) ở chữ đầu tiên か. (EN: Differs from あう only in first letter 'ka'.)"
          },
          {
            "id": "d1-d1",
            "type": "dialogue",
            "front": "すみません、えきはどこですか。",
            "romaji": "Sumimasen, eki wa doko desu ka?",
            "vi": "Xin lỗi cho tôi hỏi, nhà ga ở đâu ạ?",
            "en": "Excuse me, where is the train station?",
            "hint": "Người Nhật luôn mở lời với người lạ bằng すみません. Trọng tâm: えき (nhà ga), か (hỏi)."
          },
          {
            "id": "d1-d2",
            "type": "dialogue",
            "front": "あおいビルのまえをまっすぐいくと、みぎにありますよ。",
            "romaji": "Aoi biru no mae o massugu iku to, migi ni arimasu yo.",
            "vi": "Bạn đi thẳng qua trước tòa nhà màu xanh dương, nhà ga ở bên phải nhé.",
            "en": "Go straight past the blue building and it's on your right.",
            "hint": "Trọng tâm: あおい (xanh dương), いく (đi), あります (có/ở)."
          },
          {
            "id": "d1-d3",
            "type": "dialogue",
            "front": "ここからとおいですか。",
            "romaji": "Koko kara tooi desu ka?",
            "vi": "Từ đây có xa không ạ?",
            "en": "Is it far from here?",
            "hint": "Trọng tâm: ここ (ở đây), か (trợ từ hỏi), おい trong とおい (xa)."
          },
          {
            "id": "d1-d4",
            "type": "dialogue",
            "front": "いいえ、あるいてごふんくらいですよ。",
            "romaji": "Iie, aruite go-fun kurai desu yo.",
            "vi": "Không đâu, đi bộ khoảng 5 phút thôi ạ.",
            "en": "No, it's only about a 5-minute walk.",
            "hint": "Người Nhật thường chỉ khoảng cách theo số phút đi bộ. Trọng tâm: いいえ (không)."
          },
          {
            "id": "d1-d5",
            "type": "dialogue",
            "front": "ありがとうございます！たすかりました。",
            "romaji": "Arigatou gozaimasu! Tasukarimashita.",
            "vi": "Cảm ơn anh/chị rất nhiều! Anh/chị đã giúp tôi nhiều lắm ạ.",
            "en": "Thank you very much! That was a huge help.",
            "hint": "Thêm たすかりました khi nhận được sự giúp đỡ thực tế ngoài đời sẽ rất tự nhiên và bản xứ."
          },
          {
            "id": "d1-d6",
            "type": "dialogue",
            "front": "いいえ、きをつけてくださいね。",
            "romaji": "Iie, ki o tsukete kudasai ne.",
            "vi": "Không có gì đâu ạ, đi đường cẩn thận nhé!",
            "en": "Not at all, please take care on your way!",
            "hint": "Đáp lại lời cảm ơn ngoài đời hay dùng いいえ kèm lời chúc thay vì câu sách giáo khoa dōitashimashite."
          }
        ],
        "dialogue": {
          "title": "Hỏi đường ra nhà ga trên phố ở Nhật Bản",
          "contextEn": "Asking a local passerby for directions to the train station in Japan.",
          "recycled": [],
          "lines": [
            {
              "speaker": "A",
              "jp": "すみません、[[えき]]はどこです[[か]]。",
              "romaji": "Sumimasen, eki wa doko desu ka?",
              "vi": "Xin lỗi cho tôi hỏi, nhà ga ở đâu ạ?",
              "en": "Excuse me, where is the train station?"
            },
            {
              "speaker": "B",
              "jp": "[[あおい]]ビルのまえをまっすぐ[[いく]]と、みぎにありますよ。",
              "romaji": "Aoi biru no mae o massugu iku to, migi ni arimasu yo.",
              "vi": "Bạn đi thẳng qua trước tòa nhà màu xanh dương, nhà ga nằm ở bên phải nhé.",
              "en": "If you go straight past the blue building, it's on your right."
            },
            {
              "speaker": "A",
              "jp": "[[ここ]]からとおいです[[か]]。",
              "romaji": "Koko kara tooi desu ka?",
              "vi": "Từ đây có xa không ạ?",
              "en": "Is it far from here?"
            },
            {
              "speaker": "B",
              "jp": "[[いいえ]]、あるいてごふんくらいですよ。",
              "romaji": "Iie, aruite go-fun kurai desu yo.",
              "vi": "Không đâu, đi bộ khoảng 5 phút thôi ạ.",
              "en": "No, it's only about a 5-minute walk."
            },
            {
              "speaker": "A",
              "jp": "ありがとうござ[[い]]ます！たす[[か]]りました。",
              "romaji": "Arigatou gozaimasu! Tasukarimashita.",
              "vi": "Cảm ơn anh/chị rất nhiều! Anh/chị đã giúp tôi nhiều lắm ạ.",
              "en": "Thank you very much! That was a huge help."
            },
            {
              "speaker": "B",
              "jp": "[[いいえ]]、[[き]]をつけてくださいね。",
              "romaji": "Iie, ki o tsukete kudasai ne.",
              "vi": "Không có gì đâu ạ, đi đường cẩn thận nhé!",
              "en": "Not at all, please take care on your way!"
            }
          ],
          "culturalNotes": [
            "Người Nhật hầu như luôn mở lời nhờ người lạ bằng すみません (sumimasen) thay vì gọi thẳng, và hay thêm たすかりました ('tôi thật sự được giúp đỡ') sau lời cảm ơn.",
            "Khi chỉ đường, người bản xứ thường ước lượng bằng số phút đi bộ (あるいて〜ふん) thay vì mét, và đáp lại lời cảm ơn bằng いいえ kèm lời chúc きをつけてくださいね."
          ]
        }
      },
      {
        "day": 2,
        "week": "Tuần 1",
        "title": "Hiragana: Hàng Sa (さ し す せ そ) & Hàng Ta (た ち つ て と)",
        "topic": "Hiragana: Hàng Sa (さ し す せ そ) & Hàng Ta (た ち つ て と)",
        "review": "Che bảng viết lại hàng A, Ka; tráo flashcard ngẫu nhiên",
        "practice": "Viết tập; tập ghép từ đơn giản (あさ, いす, した, くつ); quiz trên Kana Pro",
        "video": "Dũng Mori - Học bảng chữ cái Hiragana hàng Sa Ta",
        "notes": "Lưu ý 3 âm đặc biệt: し (shi), ち (chi), つ (tsu) không đọc là si, ti, tu",
        "completed": false,
        "hidden": false,
        "cards": [
          {
            "id": "d2-c1",
            "type": "kana",
            "front": "さ",
            "romaji": "sa",
            "vi": "Âm Sa, đọc nhẹ như 'xa/sa'.",
            "en": "Syllable 'sa', like 'sa' in 'salsa'.",
            "hint": "Giống chữ き nhưng chỉ có 1 gạch ngang phía trên. (EN: Like き, but with only one horizontal bar.)"
          },
          {
            "id": "d2-c2",
            "type": "kana",
            "front": "し",
            "romaji": "shi",
            "vi": "Âm Shi (đặc biệt, KHÔNG đọc là 'si').",
            "en": "Syllable 'shi', like 'she'.",
            "hint": "Cong như chiếc lưỡi câu hoặc mái tóc dài của cô gái ('she')."
          },
          {
            "id": "d2-c3",
            "type": "kana",
            "front": "す",
            "romaji": "su",
            "vi": "Âm Su, thả lỏng môi.",
            "en": "Syllable 'su', unrounded lips.",
            "hint": "Có vòng xoáy ở giữa như chiếc xích đu (swing)."
          },
          {
            "id": "d2-c4",
            "type": "kana",
            "front": "せ",
            "romaji": "se",
            "vi": "Âm Se.",
            "en": "Syllable 'se', like 'se' in 'set'.",
            "hint": "Bắt nguồn từ chữ 世 (Thế — thế giới)."
          },
          {
            "id": "d2-c5",
            "type": "kana",
            "front": "そ",
            "romaji": "so",
            "vi": "Âm So.",
            "en": "Syllable 'so', like 'so' in 'soda'.",
            "hint": "Nét ziczac như mũi khâu vải (sew)."
          },
          {
            "id": "d2-c6",
            "type": "kana",
            "front": "た",
            "romaji": "ta",
            "vi": "Âm Ta.",
            "en": "Syllable 'ta', like 'ta' in 'taco'.",
            "hint": "Nhìn rõ hai chữ cái 't' và 'a' nằm cạnh nhau! (EN: Literally looks like 't' + 'a'.)"
          },
          {
            "id": "d2-c7",
            "type": "kana",
            "front": "ち",
            "romaji": "chi",
            "vi": "Âm Chi (đặc biệt, KHÔNG đọc là 'ti').",
            "en": "Syllable 'chi', like 'chee' in 'cheese'.",
            "hint": "Trông giống số 5 (chú ý dễ nhầm mặt gương với さ)."
          },
          {
            "id": "d2-c8",
            "type": "kana",
            "front": "つ",
            "romaji": "tsu",
            "vi": "Âm Tsu (đặc biệt, KHÔNG đọc là 'tu').",
            "en": "Syllable 'tsu', like 'tsunami'.",
            "hint": "Một nét cong cuộn lên như con sóng thần (tsunami)."
          },
          {
            "id": "d2-c9",
            "type": "kana",
            "front": "て",
            "romaji": "te",
            "vi": "Âm Te.",
            "en": "Syllable 'te', like 'te' in 'ten'.",
            "hint": "Trông giống bàn tay đang xòe hoặc đuôi con chó (tail)."
          },
          {
            "id": "d2-c10",
            "type": "kana",
            "front": "と",
            "romaji": "to",
            "vi": "Âm To.",
            "en": "Syllable 'to', like 'to' in 'toe'.",
            "hint": "Giống ngón chân bị dằm đâm (toe with a thorn)."
          },
          {
            "id": "d2-v1",
            "type": "vocab",
            "front": "あさ",
            "romaji": "asa",
            "vi": "Buổi sáng",
            "en": "Morning",
            "hint": "Ghép あ (Ngày 1) + さ (Ngày 2)."
          },
          {
            "id": "d2-v2",
            "type": "vocab",
            "front": "いす",
            "romaji": "isu",
            "vi": "Cái ghế",
            "en": "Chair",
            "hint": "Ghép い (Ngày 1) + す (Ngày 2)."
          },
          {
            "id": "d2-v3",
            "type": "vocab",
            "front": "した",
            "romaji": "shita",
            "vi": "Phía dưới, bên dưới",
            "en": "Down, under, below",
            "hint": "Trái nghĩa với うえ (Ngày 1): し + た."
          },
          {
            "id": "d2-v4",
            "type": "vocab",
            "front": "くつ",
            "romaji": "kutsu",
            "vi": "Đôi giày",
            "en": "Shoes",
            "hint": "Ghép く (Ngày 1) + つ (Ngày 2)."
          },
          {
            "id": "d2-v5",
            "type": "vocab",
            "front": "すし",
            "romaji": "sushi",
            "vi": "Món Sushi",
            "en": "Sushi",
            "hint": "Quá quen thuộc! す + し."
          },
          {
            "id": "d2-v6",
            "type": "vocab",
            "front": "ちかい",
            "romaji": "chikai",
            "vi": "Gần (khoảng cách)",
            "en": "Near, close",
            "hint": "Trái nghĩa với とおい (xa — Ngày 1): ち + か + い."
          },
          {
            "id": "d2-d1",
            "type": "dialogue",
            "front": "いらっしゃいませ。なんめいさまですか。",
            "romaji": "Irasshaimase. Nan-mei-sama desu ka?",
            "vi": "Xin chào quý khách. Đoàn mình đi mấy người ạ?",
            "en": "Welcome! How many people in your party?",
            "hint": "Câu chào tiêu chuẩn khi bước vào bất kỳ quán ăn nào tại Nhật."
          },
          {
            "id": "d2-d2",
            "type": "dialogue",
            "front": "ひとりです。このいすにすわってもいいですか。",
            "romaji": "Hitori desu. Kono isu ni suwatte mo ii desu ka?",
            "vi": "Tôi đi một mình ạ. Tôi ngồi ghế này được không?",
            "en": "Just one. May I sit in this chair?",
            "hint": "Lồng ghép từ Ngày 2: いす (ghế), すわって (ngồi)."
          },
          {
            "id": "d2-d3",
            "type": "dialogue",
            "front": "はい、どうぞ。おちゅうもんはおきまりですか。",
            "romaji": "Hai, douzo. Ochuumon wa okimari desu ka?",
            "vi": "Vâng, xin mời quý khách. Quý khách đã chọn món chưa ạ?",
            "en": "Yes, please. Are you ready to order?",
            "hint": "Nhân viên quán Nhật dùng kính ngữ lịch sự おきまりですか."
          },
          {
            "id": "d2-d4",
            "type": "dialogue",
            "front": "あさのすしセットをひとつおねがいします。",
            "romaji": "Asa no sushi setto o hitotsu onegaishimasu.",
            "vi": "Cho tôi một phần set sushi buổi sáng nhé.",
            "en": "I'll have one morning sushi set, please.",
            "hint": "Lồng ghép từ Ngày 2: あさ (sáng), すし (sushi)."
          }
        ],
        "dialogue": {
          "title": "Gọi món tại quán ăn nhỏ gần nhà ga vào buổi sáng",
          "contextEn": "Ordering food at a local diner near the train station in the morning (recycling Day 1 words).",
          "recycled": [
            "えき (nhà ga)",
            "いく (đi)",
            "かう (mua)",
            "いいえ (không)"
          ],
          "lines": [
            {
              "speaker": "A",
              "jp": "いらっしゃいませ。なんめいさまですか。",
              "romaji": "Irasshaimase. Nan-mei-sama desu ka?",
              "vi": "Xin chào quý khách. Quý khách đi mấy người ạ?",
              "en": "Welcome! How many in your party?"
            },
            {
              "speaker": "B",
              "jp": "ひとりです。まどのちかくの[[いす]]でもいいですか。",
              "romaji": "Hitori desu. Mado no chikaku no isu demo ii desu ka?",
              "vi": "Tôi đi một mình. Tôi ngồi chiếc ghế gần cửa sổ được không ạ?",
              "en": "Just one. Is the chair by the window okay?"
            },
            {
              "speaker": "A",
              "jp": "はい、どうぞ。[[えき]]から[[ちかい]]ので、[[あさ]]はいそがしいんですよ。",
              "romaji": "Hai, douzo. Eki kara chikai node, asa wa isogashii n desu yo.",
              "vi": "Vâng, xin mời ạ. Vì gần nhà ga nên buổi sáng quán hơi đông một chút.",
              "en": "Yes, please. Since we're close to the station, mornings get busy."
            },
            {
              "speaker": "B",
              "jp": "そうなんですね。[[すし]]のランチセットをひとつおねがいします。",
              "romaji": "Sou nan desu ne. Sushi no ranchi setto o hitotsu onegaishimasu.",
              "vi": "Vậy ạ. Cho tôi một phần set sushi nhé.",
              "en": "I see. I'll have one sushi set, please."
            },
            {
              "speaker": "A",
              "jp": "かしこまりました。おのみものはいかがですか。",
              "romaji": "Kashikomarimashita. Onomimono wa ikaga desu ka?",
              "vi": "Tôi đã rõ ạ. Quý khách có dùng thêm đồ uống không ạ?",
              "en": "Certainly. Would you like anything to drink?"
            },
            {
              "speaker": "B",
              "jp": "[[いいえ]]、おみずだけでだいじょうぶです。",
              "romaji": "Iie, omizu dake de daijoubu desu.",
              "vi": "Không ạ, chỉ nước lọc là được rồi ạ.",
              "en": "No thank you, just water is fine."
            }
          ],
          "culturalNotes": [
            "Khi bước vào quán ăn Nhật, bạn không cần đáp lại câu いらっしゃいませ (irasshaimase) — chỉ cần gật nhẹ đầu hoặc giơ số ngón tay báo số lượng người.",
            "Khi từ chối khéo lời mời gọi thêm món/đồ uống, người Nhật rất hay nói いいえ、だいじょうぶです (Không, thế là ổn rồi ạ) — mềm mại và lịch sự hơn là chỉ nói いいえ."
          ]
        }
      },
      {
        "day": 3,
        "week": "Tuần 1",
        "title": "Hiragana: Hàng Na (な に ぬ ね の) & Hàng Ha (は ひ ふ へ ほ)",
        "topic": "Hiragana: Hàng Na (な に ぬ ね の) & Hàng Ha (は ひ ふ へ ほ)",
        "review": "Ôn viết + đọc phản xạ 20 chữ (hàng A đến Ta)",
        "practice": "Viết tập; ghép từ (はな, いぬ, ねこ, ひと); quiz nhận diện trên Kana Pro",
        "video": "Dũng Mori - Học bảng chữ cái Hiragana hàng Na Ha",
        "notes": "Chữ ふ (fu) thổi nhẹ hơi giữa 2 môi (giữa f và h); chú ý nét vòng của ぬ và ね",
        "completed": false,
        "hidden": false,
        "cards": [
          {
            "id": "d3-c1",
            "type": "kana",
            "front": "な",
            "romaji": "na",
            "vi": "Âm Na.",
            "en": "Syllable 'na', like 'na' in 'nap'.",
            "hint": "Gồm dấu cộng nhỏ bên trái và nét nút thắt (knot) bên dưới."
          },
          {
            "id": "d3-c2",
            "type": "kana",
            "front": "に",
            "romaji": "ni",
            "vi": "Âm Ni.",
            "en": "Syllable 'ni', like 'knee'.",
            "hint": "Một nét đứng bên trái + chữ こ bên phải, giống đầu gối (knee)."
          },
          {
            "id": "d3-c3",
            "type": "kana",
            "front": "ぬ",
            "romaji": "nu",
            "vi": "Âm Nu.",
            "en": "Syllable 'nu', like 'noo' in 'noodles'.",
            "hint": "Nhiều nét xoắn có vòng tròn nhỏ ở đuôi như sợi mì (noodles). Chú ý phân biệt với め."
          },
          {
            "id": "d3-c4",
            "type": "kana",
            "front": "ね",
            "romaji": "ne",
            "vi": "Âm Ne.",
            "en": "Syllable 'ne', like 'ne' in 'net'.",
            "hint": "Có nét thẳng bên trái và vòng xoắn ở đuôi như đuôi mèo (neko)."
          },
          {
            "id": "d3-c5",
            "type": "kana",
            "front": "の",
            "romaji": "no",
            "vi": "Âm No (trợ từ sở hữu rất phổ biến).",
            "en": "Syllable 'no', also possessive particle.",
            "hint": "Một nét xoáy tròn như biển báo cấm ('NO' sign)."
          },
          {
            "id": "d3-c6",
            "type": "kana",
            "front": "は",
            "romaji": "ha",
            "vi": "Âm Ha (khi làm trợ từ đọc là 'wa').",
            "en": "Syllable 'ha' (read 'wa' as topic particle).",
            "hint": "Nét thẳng bên trái + chữ ほ bỏ gạch đầu. Ghi nhớ trợ từ は đọc là wa."
          },
          {
            "id": "d3-c7",
            "type": "kana",
            "front": "ひ",
            "romaji": "hi",
            "vi": "Âm Hi.",
            "en": "Syllable 'hi', like 'he'.",
            "hint": "Cong như nụ cười toe toét kêu 'hi hi'."
          },
          {
            "id": "d3-c8",
            "type": "kana",
            "front": "ふ",
            "romaji": "fu",
            "vi": "Âm Fu (thổi hơi nhẹ giữa 2 môi, lai giữa f và h).",
            "en": "Syllable 'fu', soft bilabial puff between f and h.",
            "hint": "Trông giống đỉnh núi Phú Sĩ (Mt. Fuji) với mây hai bên."
          },
          {
            "id": "d3-c9",
            "type": "kana",
            "front": "へ",
            "romaji": "he",
            "vi": "Âm He (chỉ 1 nét gập đơn giản).",
            "en": "Syllable 'he', like 'he' in 'hen'.",
            "hint": "Giống hệt Katakana ヘ — hình ngọn đồi/mũi tên hướng lên thiên đường (heaven)."
          },
          {
            "id": "d3-c10",
            "type": "kana",
            "front": "ほ",
            "romaji": "ho",
            "vi": "Âm Ho.",
            "en": "Syllable 'ho', like 'ho' in 'hope'.",
            "hint": "Giống chữ は nhưng có 2 gạch ngang và nét dọc không xuyên qua đỉnh."
          },
          {
            "id": "d3-v1",
            "type": "vocab",
            "front": "はな",
            "romaji": "hana",
            "vi": "Bông hoa (hoặc cái mũi tùy ngữ điệu)",
            "en": "Flower (or nose)",
            "hint": "Ghép は + な."
          },
          {
            "id": "d3-v2",
            "type": "vocab",
            "front": "いぬ",
            "romaji": "inu",
            "vi": "Con chó",
            "en": "Dog",
            "hint": "Ghép い (Ngày 1) + ぬ (Ngày 3)."
          },
          {
            "id": "d3-v3",
            "type": "vocab",
            "front": "ねこ",
            "romaji": "neko",
            "vi": "Con mèo",
            "en": "Cat",
            "hint": "Ghép ね (Ngày 3) + こ (Ngày 1)."
          },
          {
            "id": "d3-v4",
            "type": "vocab",
            "front": "ひと",
            "romaji": "hito",
            "vi": "Người, con người",
            "en": "Person",
            "hint": "Ghép ひ (Ngày 3) + と (Ngày 2)."
          },
          {
            "id": "d3-v5",
            "type": "vocab",
            "front": "なつ",
            "romaji": "natsu",
            "vi": "Mùa hè",
            "en": "Summer",
            "hint": "Cùng chủ đề mùa với あき (mùa thu — Ngày 1): な + つ."
          },
          {
            "id": "d3-v6",
            "type": "vocab",
            "front": "ほし",
            "romaji": "hoshi",
            "vi": "Ngôi sao",
            "en": "Star",
            "hint": "Ghép ほ (Ngày 3) + し (Ngày 2)."
          },
          {
            "id": "d3-d1",
            "type": "dialogue",
            "front": "おはようございます！かわいいいぬですね。",
            "romaji": "Ohayou gozaimasu! Kawaii inu desu ne.",
            "vi": "Chào buổi sáng ạ! Chú cún dễ thương quá!",
            "en": "Good morning! What a cute dog!",
            "hint": "Lời chào hàng xóm buổi sáng chuẩn Nhật + khen thú cưng (いぬ)."
          },
          {
            "id": "d3-d2",
            "type": "dialogue",
            "front": "ありがとうございます。まいあさ、いけのまわりをさんぽしています。",
            "romaji": "Arigatou gozaimasu. Maiasa, ike no mawari o sanpo shite imasu.",
            "vi": "Cảm ơn bạn nhé. Sáng nào tôi cũng dắt bé đi dạo quanh cái ao.",
            "en": "Thank you! Every morning we walk around the pond.",
            "hint": "Ôn lại từ Ngày 1 & 2: いけ (cái ao), あさ (buổi sáng)."
          },
          {
            "id": "d3-d3",
            "type": "dialogue",
            "front": "いま、あかいはながきれいですね。",
            "romaji": "Ima, akai hana ga kirei desu ne.",
            "vi": "Dạo này hoa màu đỏ nở đẹp quá nhỉ.",
            "en": "The red flowers are so pretty right now.",
            "hint": "Lồng ghép あかい (đỏ — Ngày 1) + はな (hoa — Ngày 3)."
          },
          {
            "id": "d3-d4",
            "type": "dialogue",
            "front": "はい、あきのかぜもきもちいいですね。またね！",
            "romaji": "Hai, aki no kaze mo kimochi ii desu ne. Mata ne!",
            "vi": "Đúng rồi, gió mùa thu cũng dễ chịu nữa. Hẹn gặp lại nhé!",
            "en": "Yes, the autumn breeze feels nice too. See you around!",
            "hint": "Ôn lại あき (mùa thu — Ngày 1) + câu chào thân thiện またね."
          }
        ],
        "dialogue": {
          "title": "Trò chuyện buổi sáng với hàng xóm khi đi dạo quanh công viên",
          "contextEn": "Morning small talk with a neighbor walking a dog near the park pond (recycling Day 1 & 2 words).",
          "recycled": [
            "いけ (cái ao)",
            "あか/あかい (đỏ)",
            "あき (mùa thu)",
            "あさ (buổi sáng)",
            "ねこ (mèo)"
          ],
          "lines": [
            {
              "speaker": "A",
              "jp": "おはようございます！かわいい[[いぬ]]ですね。",
              "romaji": "Ohayou gozaimasu! Kawaii inu desu ne.",
              "vi": "Chào buổi sáng ạ! Chú cún dễ thương quá!",
              "en": "Good morning! What a cute dog!"
            },
            {
              "speaker": "B",
              "jp": "ありがとうございます。まい[[あさ]]、[[いけ]]のまわりをさんぽしています。",
              "romaji": "Arigatou gozaimasu. Maiasa, ike no mawari o sanpo shite imasu.",
              "vi": "Cảm ơn bạn nhé. Sáng nào tôi cũng dắt bé đi dạo quanh cái ao.",
              "en": "Thank you! Every morning we take a walk around the pond."
            },
            {
              "speaker": "A",
              "jp": "そうなんですね。うちには[[ねこ]]がいますよ。",
              "romaji": "Sou nan desu ne. Uchi ni wa neko ga imasu yo.",
              "vi": "Vậy ạ. Nhà tôi thì có nuôi một bé mèo đấy.",
              "en": "Oh nice! I have a cat at home."
            },
            {
              "speaker": "B",
              "jp": "いいですね！いま、[[あか]]い[[はな]]もきれいですね。",
              "romaji": "Ii desu ne! Ima, akai hana mo kirei desu ne.",
              "vi": "Thích quá nhỉ! Dạo này hoa đỏ nở cũng đẹp lắm.",
              "en": "How lovely! The red flowers are really pretty right now too."
            },
            {
              "speaker": "A",
              "jp": "はい、[[あき]]はすごしやすいですね。いってきます！",
              "romaji": "Hai, aki wa sugoshii yasui desu ne. Ittekimasu!",
              "vi": "Vâng, mùa thu thời tiết dễ chịu thật đấy. Tôi xin phép đi trước nhé!",
              "en": "Yes, autumn is so pleasant. I'm heading off!"
            },
            {
              "speaker": "B",
              "jp": "いってらっしゃい！きをつけてくださいね。",
              "romaji": "Itterasshai! Ki o tsukete kudasai ne.",
              "vi": "Đi cẩn thận nhé! Hẹn gặp lại!",
              "en": "Have a good day! Take care!"
            }
          ],
          "culturalNotes": [
            "Người Nhật cực kỳ thích mở đầu chuyện trò xã giao (aisatsu) bằng thời tiết, mùa trong năm (あき, なつ) hoặc hoa cỏ xung quanh (はな).",
            "Cặp câu chào rời khỏi nhà/khu phố rất đặc trưng văn hóa Nhật: người đi nói いってきます (Ittekimasu) và người ở lại đáp いってらっしゃい (Itterasshai)."
          ]
        }
      },
      {
        "day": 4,
        "week": "Tuần 1",
        "title": "Ôn tập chuyên sâu 30 chữ đầu tiên (Hàng A -> Ha)",
        "topic": "Ôn tập chuyên sâu 30 chữ đầu tiên (Hàng A -> Ha)",
        "review": "Tổng ôn toàn bộ 30 chữ đã học không nhìn Romaji",
        "practice": "Nghe audio tự chép chính tả từ vựng ngắn trên NHK World; lọc ra các chữ hay nhầm",
        "video": "JapanesePod101 - Learn Hiragana in 1 Hour (Xem phần A đến Ha)",
        "notes": "Ngày đệm giúp củng cố trí nhớ; chú ý cặp dễ nhầm: さ/き, ぬ/ね, は/ほ",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 5,
        "week": "Tuần 1",
        "title": "Hiragana: Hàng Ma (ま み む め も) & Hàng Ya (や ゆ よ)",
        "topic": "Hiragana: Hàng Ma (ま み む め も) & Hàng Ya (や ゆ よ)",
        "review": "Tráo flashcard 30 chữ (A -> Ha) tốc độ nhanh",
        "practice": "Viết tập; ghép từ (やま, みみ, ゆき, め); làm quiz chọn hàng Ma, Ya",
        "video": "Dũng Mori - Học bảng chữ cái Hiragana hàng Ma Ya",
        "notes": "Hàng Ya chỉ có 3 chữ; phân biệt kỹ nét kết thúc của め (không có vòng) và ぬ (có vòng)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 6,
        "week": "Tuần 1",
        "title": "Hiragana: Hàng Ra (ら り る れ ろ) & Hàng Wa/N (わ を ん)",
        "topic": "Hiragana: Hàng Ra (ら り る れ ろ) & Hàng Wa/N (わ を ん)",
        "review": "Ôn tập hàng Na, Ha, Ma, Ya bằng cách viết từ trí nhớ",
        "practice": "Viết tập; ghép từ (さくら, ほん, かわ, よる); quiz chọn hàng Ra, Wa, N",
        "video": "Dũng Mori - Học bảng chữ cái Hiragana hàng Ra Wa N",
        "notes": "Âm R tiếng Nhật đọc lai giữa L và R (đầu lưỡi chạm nhẹ lợi); を đọc là o (chỉ làm trợ từ)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 7,
        "week": "Tuần 1",
        "title": "Tổng ôn 46 chữ Hiragana cơ bản",
        "topic": "Tổng ôn 46 chữ Hiragana cơ bản",
        "review": "Tự kẻ bảng trống và điền đủ 46 chữ Hiragana",
        "practice": "Làm bài test full 46 chữ trên Kana Pro (mục tiêu đúng > 90%); đọc từ không Romaji",
        "video": "Nhật ngữ Riki - Tổng ôn 46 chữ Hiragana cơ bản",
        "notes": "Phân biệt nhóm chữ giống nhau: わ/れ/ね, る/ろ, は/ほ/ま",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 8,
        "week": "Tuần 2",
        "title": "Biến âm Hiragana: Âm đục (Dakuon) hàng Ga (が~ご) & Za (ざ~ぞ)",
        "topic": "Biến âm Hiragana: Âm đục (Dakuon) hàng Ga (が~ご) & Za (ざ~ぞ)",
        "review": "Đọc lướt bảng 46 chữ Hiragana trong 1 phút",
        "practice": "Viết lại và luyện phát âm thêm dấu ten-ten (゛); ghép từ (かぜ, ごはん, ちず)",
        "video": "Dũng Mori - Cách đọc âm đục âm bán đục tiếng Nhật",
        "notes": "Quy tắc: K -> G, S -> Z; lưu ý じ đọc là ji (nhấn nhẹ)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 9,
        "week": "Tuần 2",
        "title": "Biến âm Hiragana: Hàng Da (だ~ど), Ba (ば~ぼ) & Âm bán đục Pa (ぱ~ぽ)",
        "topic": "Biến âm Hiragana: Hàng Da (だ~ど), Ba (ば~ぼ) & Âm bán đục Pa (ぱ~ぽ)",
        "review": "Ôn đọc viết hàng Ga, Za",
        "practice": "Phân biệt âm bật hơi Pa (゜) và âm đục Ba (゛); làm quiz Dakuon/Handakuon",
        "video": "Học tiếng Nhật Cosmos - Quy tắc biến âm Hiragana",
        "notes": "ぢ (ji) và づ (zu) ít dùng, phát âm gần như trùng với じ và ず; H + ゛-> B, H + ゜-> P",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 10,
        "week": "Tuần 2",
        "title": "Âm ghép (Yoon) phần 1: きゃ/しゃ/ちゃ/にゃ (+ biến thể đục)",
        "topic": "Âm ghép (Yoon) phần 1: きゃ/しゃ/ちゃ/にゃ (+ biến thể đục)",
        "review": "Ôn toàn bộ âm đục và âm bán đục",
        "practice": "Tập viết chữ や/ゆ/よ kích thước nhỏ bằng 1/2 chữ thường; đọc từ (いしゃ, おちゃ, ぎゅうにゅう)",
        "video": "Dũng Mori - Học âm ghép trong tiếng Nhật",
        "notes": "Ghép hàng cột i với ゃ/ゅ/ょ nhỏ thành 1 âm tiết duy nhất (VD: き + ゃ = kya)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 11,
        "week": "Tuần 2",
        "title": "Âm ghép (Yoon) phần 2: ひゃ/みゃ/りゃ (+ biến thể đục/bán đục)",
        "topic": "Âm ghép (Yoon) phần 2: ひゃ/みゃ/りゃ (+ biến thể đục/bán đục)",
        "review": "Ôn đọc viết nhóm âm ghép phần 1",
        "practice": "Viết từ vựng (ひゃく, びょういん, りょこう); làm quiz toàn bộ phần âm ghép",
        "video": "Nhật ngữ Riki - Luyện đọc âm ghép Hiragana",
        "notes": "Chú ý độ lớn khi viết để không nhầm びよういん (tiệm tóc) với びょういん (bệnh viện)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 12,
        "week": "Tuần 2",
        "title": "Trường âm (Choon) trong Hiragana",
        "topic": "Trường âm (Choon) trong Hiragana",
        "review": "Ôn nhanh âm ghép qua flashcard từ vựng",
        "practice": "Tập đọc phân biệt từ có và không có trường âm (おばさん vs おばあさん, おじさん vs おじいさん)",
        "video": "Dũng Mori - Quy tắc trường âm tiếng Nhật",
        "notes": "Kéo dài gấp đôi độ dài nguyên âm: cột e thường thêm い (えいが), cột o thường thêm う (ありがとう)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 13,
        "week": "Tuần 2",
        "title": "Âm ngắt (Sokuon - chữ っ nhỏ)",
        "topic": "Âm ngắt (Sokuon - chữ っ nhỏ)",
        "review": "Ôn quy tắc trường âm và đọc ví dụ",
        "practice": "Luyện nhịp vỗ tay cho âm ngắt (きって, ざっし, がっこう); nghe phân biệt trên web",
        "video": "Học tiếng Nhật Cosmos - Cách đọc âm ngắt tsu nhỏ",
        "notes": "Chữ っ nhỏ tạo ra 1 phách dừng trước phụ âm sau (không đọc thành chữ tsu)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 14,
        "week": "Tuần 2",
        "title": "Tổng ôn toàn bộ Hiragana (Cơ bản + Biến âm)",
        "topic": "Tổng ôn toàn bộ Hiragana (Cơ bản + Biến âm)",
        "review": "Kiểm tra chéo tất cả quy tắc tuần 2",
        "practice": "Đọc 5 câu hội thoại cơ bản viết hoàn toàn bằng Hiragana; test tổng hợp Kana Pro",
        "video": "JapanesePod101 - Hiragana Reading Practice for Beginners",
        "notes": "Đánh dấu những chữ còn ngập ngừng quá 2 giây để ôn dặm trong tuần 3",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 15,
        "week": "Tuần 3",
        "title": "Katakana: Hàng A (ア イ ウ エ オ) & Hàng Ka (カ キ ク ケ コ)",
        "topic": "Katakana: Hàng A (ア イ ウ エ オ) & Hàng Ka (カ キ ク ケ コ)",
        "review": "Đọc nhanh 10 từ vựng Hiragana ngẫu nhiên",
        "practice": "So sánh nét thẳng của Katakana với Hiragana; tập viết & quiz trên Kana Pro",
        "video": "Dũng Mori - Học bảng chữ cái Katakana hàng A Ka",
        "notes": "カ giống hệt か nhưng bỏ nét chấm; イ giống người đứng; ウ giống chữ う nhưng nét cứng",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 16,
        "week": "Tuần 3",
        "title": "Katakana: Hàng Sa (サ シ ス セ ソ) & Hàng Ta (タ チ ツ テ ト)",
        "topic": "Katakana: Hàng Sa (サ シ ス セ ソ) & Hàng Ta (タ チ ツ テ ト)",
        "review": "Che bảng viết lại hàng A, Ka Katakana",
        "practice": "Viết tập; tập đọc từ mượn (アイス, テスト, タクシー); làm quiz 4 hàng đầu",
        "video": "Dũng Mori - Học bảng chữ cái Katakana hàng Sa Ta",
        "notes": "Bắt đầu chú ý kỹ hướng nét phẩy của シ (shi - đi từ dưới lên) và ツ (tsu - đi từ trên xuống)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 17,
        "week": "Tuần 3",
        "title": "Katakana: Hàng Na (ナ ニ ヌ ネ ノ) & Hàng Ha (ハ ヒ フ ヘ ホ)",
        "topic": "Katakana: Hàng Na (ナ ニ ヌ ネ ノ) & Hàng Ha (ハ ヒ フ ヘ ホ)",
        "review": "Ôn phản xạ 20 chữ Katakana đầu",
        "practice": "Viết tập; đọc từ mượn (ノート, ナイフ, コーヒー); quiz trên Kana Pro",
        "video": "Dũng Mori - Học bảng chữ cái Katakana hàng Na Ha",
        "notes": "ヘ (he) giống hệt Hiragana へ; ニ là số 2 (nhị); ハ giống mái nhà",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 18,
        "week": "Tuần 3",
        "title": "Ôn tập 30 chữ Katakana đầu & Gỡ rối cặp dễ nhầm",
        "topic": "Ôn tập 30 chữ Katakana đầu & Gỡ rối cặp dễ nhầm",
        "review": "Tự viết 30 chữ Katakana từ trí nhớ",
        "practice": "Luyện viết đối chiếu cặp dễ nhầm: シ/ツ, ク/タ, コ/ユ, セ/ヒ; nghe chép từ mượn",
        "video": "Nhật ngữ Riki - Mẹo phân biệt các chữ Katakana giống nhau",
        "notes": "Mẹo nhớ シ (shi): 2 nét chấm xếp dọc thẳng hàng bên trái; ツ (tsu): 2 nét chấm xếp ngang bên trên",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 19,
        "week": "Tuần 3",
        "title": "Katakana: Hàng Ma (マ ミ ム メ モ) & Hàng Ya (ヤ ユ ヨ)",
        "topic": "Katakana: Hàng Ma (マ ミ ム メ モ) & Hàng Ya (ヤ ユ ヨ)",
        "review": "Flashcard 30 chữ Katakana đầu tiên",
        "practice": "Viết tập; đọc từ (カメラ, ミルク, メモ, ニュース); quiz hàng Ma, Ya",
        "video": "Dũng Mori - Học bảng chữ cái Katakana hàng Ma Ya",
        "notes": "ヤ giống chữ や bỏ nét chấm; モ giống chữ も nhưng không có móc cong",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 20,
        "week": "Tuần 3",
        "title": "Katakana: Hàng Ra (ラ リ ル レ ロ) & Hàng Wa/N (ワ ヲ ン)",
        "topic": "Katakana: Hàng Ra (ラ リ ル レ ロ) & Hàng Wa/N (ワ ヲ ン)",
        "review": "Ôn hàng Na, Ha, Ma, Ya Katakana",
        "practice": "Viết tập; đọc từ (ラーメン, レストラン, ワイン, ペン); quiz hàng Ra, Wa, N",
        "video": "Dũng Mori - Học bảng chữ cái Katakana hàng Ra Wa N",
        "notes": "リ giống り; ロ hình vuông giống chữ Khẩu; phân biệt kỹ ソ (so - từ trên xuống) và ン (n - từ dưới lên)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 21,
        "week": "Tuần 3",
        "title": "Tổng ôn 46 chữ Katakana cơ bản",
        "topic": "Tổng ôn 46 chữ Katakana cơ bản",
        "review": "Tự kẻ bảng trống và điền đủ 46 chữ Katakana",
        "practice": "Làm bài test 46 chữ Katakana trên Kana Pro; luyện bài chuyên biệt phân biệt シ/ツ/ソ/ン",
        "video": "JapanesePod101 - Learn Katakana in 1 Hour",
        "notes": "Mẹo kinh điển: シ và ン có 1 nét dài hất TỪ DƯỚI LÊN (như chữ し và ん viết liền); ツ và ソ gạch TỪ TRÊN XUỐNG",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 22,
        "week": "Tuần 4",
        "title": "Biến âm Katakana: Âm đục & Âm bán đục (ガ~ポ)",
        "topic": "Biến âm Katakana: Âm đục & Âm bán đục (ガ~ポ)",
        "review": "Đọc nhanh 46 chữ Katakana cơ bản",
        "practice": "Tập đọc từ mượn quen thuộc (パソコン, テレビ, バス, パン, ベトナム); quiz Dakuon Katakana",
        "video": "Học tiếng Nhật Cosmos - Biến âm trong Katakana",
        "notes": "Quy tắc thêm dấu ten-ten (゛) và maru (゜) hoàn toàn giống Hiragana",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 23,
        "week": "Tuần 4",
        "title": "Âm ghép Katakana cơ bản & Âm ghép mở rộng (ファ, ティ, ウィ...)",
        "topic": "Âm ghép Katakana cơ bản & Âm ghép mở rộng (ファ, ティ, ウィ...)",
        "review": "Ôn âm đục/bán đục Katakana",
        "practice": "Đọc thực hành các từ ngoại lai (パーティー, ファミリー, ウィンドウ, チェック, ジュース)",
        "video": "Dũng Mori - Âm ghép đặc biệt trong Katakana",
        "notes": "Katakana có thêm các âm ghép với chữ ァ/ィ/ゥ/ェ/ォ nhỏ để mô phỏng âm tiếng Anh (VD: ファ = fa, ティ = ti)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 24,
        "week": "Tuần 4",
        "title": "Trường âm Katakana (dấu gạch ngang ー) & Âm ngắt (ッ)",
        "topic": "Trường âm Katakana (dấu gạch ngang ー) & Âm ngắt (ッ)",
        "review": "Ôn âm ghép Katakana",
        "practice": "Luyện đọc các từ chứa trường âm và âm ngắt (コーヒー, スーパー, ベッド, カップ, サッカー)",
        "video": "Nhật ngữ Riki - Cách đọc trường âm và âm ngắt Katakana",
        "notes": "Trường âm Katakana cực dễ: chỉ cần kéo dài nguyên âm ngay trước dấu gạch ngang ー (viết dọc thành ｜)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 25,
        "week": "Tuần 4",
        "title": "Thực hành đọc 30 từ mượn thực tế (Menu, Công nghệ, Tên nước)",
        "topic": "Thực hành đọc 30 từ mượn thực tế (Menu, Công nghệ, Tên nước)",
        "review": "Ôn nhanh quy tắc trường âm & âm ngắt Katakana",
        "practice": "Tìm thực đơn quán ăn Nhật hoặc danh sách tên nước bằng Katakana để tự đoán nghĩa",
        "video": "JapanesePod101 - Katakana Reading Practice",
        "notes": "Tập đọc to thành tiếng để tai tự nhận ra từ tiếng Anh gốc (VD: アイスクリーム -> Ice cream)",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 26,
        "week": "Tuần 4",
        "title": "Luyện phản xạ trộn lẫn: Hiragana cơ bản + Katakana cơ bản",
        "topic": "Luyện phản xạ trộn lẫn: Hiragana cơ bản + Katakana cơ bản",
        "review": "Tráo bộ flashcard tổng hợp 92 chữ cơ bản",
        "practice": "Chọn chế độ trộn cả 2 bảng trên LearnKana / Kana Pro; bấm giờ hoàn thành",
        "video": "Kana Pro / LearnKana (Thực hành trực tiếp không cần video)",
        "notes": "Bắt đầu rèn khả năng chuyển đổi tức thì giữa chữ mềm và chữ cứng",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 27,
        "week": "Tuần 4",
        "title": "Luyện phản xạ trộn lẫn toàn bộ biến âm 2 bảng",
        "topic": "Luyện phản xạ trộn lẫn toàn bộ biến âm 2 bảng",
        "review": "Ôn tập các chữ từng đánh dấu hay nhầm",
        "practice": "Đọc các câu ngắn pha trộn Hiragana + Katakana (VD: わたしはコーヒーがすきです)",
        "video": "JapanesePod101 - Read Japanese Sentences for Beginners",
        "notes": "Chú ý cách ngắt cụm từ vì tiếng Nhật không có dấu cách giữa các chữ",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 28,
        "week": "Tuần 4",
        "title": "Nghe chép chính tả từ vựng & câu chào hỏi cơ bản",
        "topic": "Nghe chép chính tả từ vựng & câu chào hỏi cơ bản",
        "review": "Ôn lại 10 mẫu câu chào hỏi (おはよう, こんにちは, ありがとう...)",
        "practice": "Nghe audio phát âm (không nhìn màn hình) rồi tự chép lại bằng Hiragana/Katakana",
        "video": "NHK World Tiếng Nhật dễ hiểu - Bài 1 & 2 (Phần hội thoại)",
        "notes": "Kiểm tra khả năng liên kết giữa âm thanh nghe được và mặt chữ viết ra",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 29,
        "week": "Tuần 4",
        "title": "Thi thử tổng hợp toàn bộ bảng chữ cái",
        "topic": "Thi thử tổng hợp toàn bộ bảng chữ cái",
        "review": "Rà soát nhanh bảng tổng hợp 2 bộ chữ",
        "practice": "Làm bài test toàn diện (Full Hiragana + Full Katakana + Biến âm) trên Kana Pro",
        "video": "Dũng Mori - Kiểm tra phản xạ bảng chữ cái tiếng Nhật",
        "notes": "Mục tiêu đạt chuẩn: tốc độ phản xạ dưới 1 giây/chữ và độ chính xác trên 95%",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      },
      {
        "day": 30,
        "week": "Tuần 4",
        "title": "Tổng kết tháng 1 & Chuẩn bị bước vào N5",
        "topic": "Tổng kết tháng 1 & Chuẩn bị bước vào N5",
        "review": "Kiểm tra lại danh sách các chữ hay nhầm nhất",
        "practice": "Đọc thử mục lục & bài 1 giáo trình Minna no Nihongo (bản không có Romaji)",
        "video": "Dũng Mori - Lộ trình học tiếng Nhật N5 cho người mới",
        "notes": "Hoàn thành mục tiêu tháng 1! Sẵn sàng học ngữ pháp, từ vựng N5 và làm quen bộ thủ Kanji",
        "completed": false,
        "hidden": false,
        "cards": [],
        "dialogue": null
      }
    ]
  },
  {
    "id": "ver-30-days-v2",
    "title": "30 ngày ver2 (Đang soạn)",
    "description": "Lộ trình nâng cao N5 Thực chiến — đang ở chế độ tạm ẩn để biên soạn",
    "sourceUrl": "",
    "hidden": true,
    "days": [
      {
        "day": 1,
        "week": "Tuần 1",
        "title": "N5 Thực chiến: Chào hỏi & Tự giới thiệu (じこしょうかい)",
        "topic": "Mẫu câu はじめまして, ～からきました, よろしくおねがいします",
        "review": "Ôn bảng Hiragana & Katakana cơ bản",
        "practice": "Viết đoạn giới thiệu bản thân 4 câu bằng Hiragana",
        "video": "Minna no Nihongo Bài 1 — Tự giới thiệu",
        "notes": "Cúi đầu nhẹ (ojigi) khi nói よろしくおねがいします",
        "completed": false,
        "hidden": false,
        "cards": [
          {
            "id": "v2-d1-1",
            "type": "dialogue",
            "front": "はじめまして。",
            "romaji": "Hajimemashite.",
            "vi": "Rất hân hạnh được gặp bạn (lần đầu).",
            "en": "Nice to meet you (for the first time).",
            "hint": "Luôn mở đầu phần tự giới thiệu bằng câu này."
          },
          {
            "id": "v2-d1-2",
            "type": "dialogue",
            "front": "ベトナムからきました。",
            "romaji": "Betonamu kara kimashita.",
            "vi": "Tôi đến từ Việt Nam.",
            "en": "I came from Vietnam.",
            "hint": "ベトナム viết bằng Katakana."
          }
        ],
        "dialogue": null
      },
      {
        "day": 2,
        "week": "Tuần 1",
        "title": "N5 Thực chiến: Mua sắm tại Konbini (コンビニ)",
        "topic": "Số đếm, hỏi giá いくらですか, túi nilon ふくろ",
        "review": "Ôn mẫu câu giới thiệu Ngày 1",
        "practice": "Tập nghe nhân viên Konbini hỏi ふくろはいりますか",
        "video": "Hội thoại mua đồ tại 7-Eleven / Lawson Nhật Bản",
        "notes": "Nếu không lấy túi nói いいえ、だいじょうぶです",
        "completed": false,
        "hidden": true,
        "cards": [],
        "dialogue": null
      }
    ]
  }
];

class CurriculumModel {
  constructor() {
    this.STORAGE_KEY = "nihongo_daily_mvc_v2_state";
    this.CHANNEL_NAME = "nihongo_daily_sync";
    this.state = this.loadState();
    this.normalizeVisibility();
  }

  createInitialState() {
    return {
      activeVersionId: "ver-30-days-v1",
      adminSelectedVersionId: "ver-30-days-v1",
      activeDayNumber: 1,
      activeTab: "flashcards",
      adminTab: "visibility",
      adminStudioDay: 1,
      adminDayFilter: "all",
      flashcardFilter: "all",
      flashcardIndex: 0,
      isCardFlipped: false,
      masteredCardIds: [],
      quizMode: "visual",
      versions: JSON.parse(JSON.stringify(DEFAULT_VERSIONS))
    };
  }

  loadState() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return this.createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.versions) || !parsed.versions.length) {
        return this.createInitialState();
      }
      return { ...this.createInitialState(), ...parsed };
    } catch (err) {
      console.warn("Không thể đọc localStorage, khởi tạo dữ liệu mặc định:", err);
      return this.createInitialState();
    }
  }

  reloadFromStorage() {
    this.state = this.loadState();
    this.normalizeVisibility();
  }

  /**
   * Chuẩn hóa dữ liệu để mọi version và mọi day đều có trường `hidden`
   */
  normalizeVisibility() {
    this.state.versions = (this.state.versions || []).map((version) => ({
      ...version,
      hidden: Boolean(version.hidden),
      days: (version.days || []).map((day, idx) => ({
        ...day,
        day: Number(day.day || idx + 1),
        hidden: Boolean(day.hidden),
        completed: Boolean(day.completed),
        cards: Array.isArray(day.cards) ? day.cards : []
      }))
    }));
  }

  saveAndBroadcast(broadcast = true) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error("Lỗi lưu localStorage:", e);
    }
    if (broadcast && "BroadcastChannel" in window) {
      try {
        const ch = new BroadcastChannel(this.CHANNEL_NAME);
        ch.postMessage({ type: "DATA_UPDATED", timestamp: Date.now() });
        ch.close();
      } catch (e) {
        // Bỏ qua nếu môi trường hạn chế BroadcastChannel
      }
    }
  }

  /* ---------- Visibility & Getters ---------- */
  getVersions({ includeHidden = false } = {}) {
    const list = this.state.versions || [];
    return includeHidden ? list : list.filter((v) => !v.hidden);
  }

  getDays(version, { includeHidden = false } = {}) {
    if (!version || !Array.isArray(version.days)) return [];
    return includeHidden ? version.days : version.days.filter((d) => !d.hidden);
  }

  getActiveVersion({ includeHidden = false } = {}) {
    const available = this.getVersions({ includeHidden });
    if (!available.length) return null;

    const targetId = includeHidden
      ? this.state.adminSelectedVersionId || this.state.activeVersionId
      : this.state.activeVersionId;

    const found = available.find((v) => v.id === targetId);
    if (found) return found;

    if (!includeHidden) {
      this.state.activeVersionId = available[0].id;
    } else {
      this.state.adminSelectedVersionId = available[0].id;
    }
    return available[0];
  }

  getActiveDay({ includeHidden = false } = {}) {
    const version = this.getActiveVersion({ includeHidden });
    const days = this.getDays(version, { includeHidden });
    if (!days.length) return null;

    const found = days.find((d) => Number(d.day) === Number(this.state.activeDayNumber));
    if (found) return found;

    this.state.activeDayNumber = days[0].day;
    return days[0];
  }

  isDayIncomplete(day) {
    const cardCount = Array.isArray(day && day.cards) ? day.cards.length : 0;
    return cardCount === 0;
  }

  /* ---------- Student Actions ---------- */
  setActiveVersion(versionId) {
    this.state.activeVersionId = versionId;
    const v = this.getActiveVersion({ includeHidden: false });
    const openDays = this.getDays(v, { includeHidden: false });
    this.state.activeDayNumber = openDays.length ? openDays[0].day : 1;
    this.state.flashcardIndex = 0;
    this.state.isCardFlipped = false;
    this.saveAndBroadcast(false);
  }

  setActiveDay(dayNumber) {
    this.state.activeDayNumber = Number(dayNumber);
    this.state.flashcardIndex = 0;
    this.state.isCardFlipped = false;
    this.saveAndBroadcast(false);
  }

  setActiveTab(tab) {
    this.state.activeTab = tab;
    this.saveAndBroadcast(false);
  }

  setFlashcardFilter(filter) {
    this.state.flashcardFilter = filter;
    this.state.flashcardIndex = 0;
    this.state.isCardFlipped = false;
  }

  toggleDayCompleted(versionId, dayNumber) {
    const v = (this.state.versions || []).find((x) => x.id === versionId);
    if (!v) return false;
    const d = (v.days || []).find((x) => Number(x.day) === Number(dayNumber));
    if (!d) return false;
    d.completed = !d.completed;
    this.saveAndBroadcast(true);
    return d.completed;
  }

  toggleMasteredCard(cardId) {
    const set = new Set(this.state.masteredCardIds || []);
    if (set.has(cardId)) set.delete(cardId);
    else set.add(cardId);
    this.state.masteredCardIds = Array.from(set);
    this.saveAndBroadcast(false);
    return set.has(cardId);
  }

  isCardMastered(cardId) {
    return (this.state.masteredCardIds || []).includes(cardId);
  }

  /* ---------- Admin Visibility & Version Management ---------- */
  setAdminVersion(versionId) {
    this.state.adminSelectedVersionId = versionId;
    const v = this.getActiveVersion({ includeHidden: true });
    if (v && v.days.length) {
      this.state.adminStudioDay = v.days[0].day;
    }
    this.saveAndBroadcast(false);
  }

  setAdminTab(tab) {
    this.state.adminTab = tab;
    this.saveAndBroadcast(false);
  }

  toggleVersionHidden(versionId) {
    const target = (this.state.versions || []).find((v) => v.id === versionId);
    if (!target) return false;
    target.hidden = !target.hidden;
    this.saveAndBroadcast(true);
    return target.hidden;
  }

  toggleDayHidden(versionId, dayNumber) {
    const version = (this.state.versions || []).find((v) => v.id === versionId);
    if (!version) return false;
    const day = (version.days || []).find((d) => Number(d.day) === Number(dayNumber));
    if (!day) return false;
    day.hidden = !day.hidden;
    this.saveAndBroadcast(true);
    return day.hidden;
  }

  hideIncompleteDays(versionId) {
    const version = (this.state.versions || []).find((v) => v.id === versionId);
    if (!version) return 0;
    let count = 0;
    version.days.forEach((day) => {
      if (this.isDayIncomplete(day)) {
        day.hidden = true;
        count++;
      }
    });
    this.saveAndBroadcast(true);
    return count;
  }

  showAllDays(versionId) {
    const version = (this.state.versions || []).find((v) => v.id === versionId);
    if (!version) return;
    version.days.forEach((day) => {
      day.hidden = false;
    });
    this.saveAndBroadcast(true);
  }

  hideAllDays(versionId) {
    const version = (this.state.versions || []).find((v) => v.id === versionId);
    if (!version) return;
    version.days.forEach((day) => {
      day.hidden = true;
    });
    this.saveAndBroadcast(true);
  }

  createVersion(title, { hidden = true, description = "" } = {}) {
    const cleanTitle = (title || "").trim() || `Lộ trình mới ${this.state.versions.length + 1}`;
    const newVer = {
      id: "ver-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      title: cleanTitle,
      description: description || "Giáo trình tạo từ Admin Studio",
      sourceUrl: "",
      hidden: Boolean(hidden),
      days: [
        {
          day: 1,
          week: "Tuần 1",
          title: "Bài 1: Khởi động",
          topic: "Nội dung bài 1",
          review: "",
          practice: "",
          video: "",
          notes: "",
          completed: false,
          hidden: false,
          cards: [],
          dialogue: null
        }
      ]
    };
    this.state.versions.push(newVer);
    this.state.adminSelectedVersionId = newVer.id;
    this.state.adminStudioDay = 1;
    this.saveAndBroadcast(true);
    return newVer;
  }

  renameVersion(versionId, newTitle) {
    const v = (this.state.versions || []).find((x) => x.id === versionId);
    if (!v || !newTitle.trim()) return false;
    v.title = newTitle.trim();
    this.saveAndBroadcast(true);
    return true;
  }

  duplicateVersion(versionId) {
    const v = (this.state.versions || []).find((x) => x.id === versionId);
    if (!v) return null;
    const copy = JSON.parse(JSON.stringify(v));
    copy.id = "ver-" + Date.now();
    copy.title = `${v.title} (Bản sao)`;
    copy.hidden = true;
    this.state.versions.push(copy);
    this.state.adminSelectedVersionId = copy.id;
    this.saveAndBroadcast(true);
    return copy;
  }

  deleteVersion(versionId) {
    if (this.state.versions.length <= 1) return false;
    this.state.versions = this.state.versions.filter((v) => v.id !== versionId);
    if (this.state.activeVersionId === versionId) {
      const open = this.getVersions({ includeHidden: false });
      this.state.activeVersionId = open.length ? open[0].id : this.state.versions[0].id;
    }
    if (this.state.adminSelectedVersionId === versionId) {
      this.state.adminSelectedVersionId = this.state.versions[0].id;
    }
    this.saveAndBroadcast(true);
    return true;
  }

  /* ---------- Day & Card Studio CRUD ---------- */
  updateDayMeta(versionId, dayNumber, patch) {
    const v = (this.state.versions || []).find((x) => x.id === versionId);
    if (!v) return false;
    const d = (v.days || []).find((x) => Number(x.day) === Number(dayNumber));
    if (!d) return false;
    Object.assign(d, patch);
    if (patch.topic && !patch.title) d.title = patch.topic;
    this.saveAndBroadcast(true);
    return true;
  }

  addDayToVersion(versionId, { title = "", week = "Tuần mới", hidden = true } = {}) {
    const v = (this.state.versions || []).find((x) => x.id === versionId);
    if (!v) return null;
    const nextNum = v.days.length ? Math.max(...v.days.map((d) => Number(d.day))) + 1 : 1;
    const newDay = {
      day: nextNum,
      week,
      title: title.trim() || `Nội dung Ngày ${nextNum}`,
      topic: title.trim() || `Nội dung Ngày ${nextNum}`,
      review: "",
      practice: "",
      video: "",
      notes: "",
      completed: false,
      hidden: Boolean(hidden),
      cards: [],
      dialogue: null
    };
    v.days.push(newDay);
    this.state.adminStudioDay = nextNum;
    this.saveAndBroadcast(true);
    return newDay;
  }

  addCardToDay(versionId, dayNumber, cardData) {
    const v = (this.state.versions || []).find((x) => x.id === versionId);
    if (!v) return false;
    const d = (v.days || []).find((x) => Number(x.day) === Number(dayNumber));
    if (!d) return false;
    d.cards = d.cards || [];
    d.cards.push({
      id: "c-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      type: cardData.type || "vocab",
      front: (cardData.front || "").trim(),
      romaji: (cardData.romaji || "").trim(),
      vi: (cardData.vi || "").trim(),
      en: (cardData.en || "").trim(),
      hint: (cardData.hint || "").trim()
    });
    this.saveAndBroadcast(true);
    return true;
  }

  deleteCardFromDay(versionId, dayNumber, cardId) {
    const v = (this.state.versions || []).find((x) => x.id === versionId);
    if (!v) return false;
    const d = (v.days || []).find((x) => Number(x.day) === Number(dayNumber));
    if (!d) return false;
    d.cards = (d.cards || []).filter((c) => c.id !== cardId);
    this.saveAndBroadcast(true);
    return true;
  }

  /**
   * Tự động trích xuất từ/chữ tiếng Nhật trong phần topic/practice/notes của ngày học thành bộ thẻ mẫu
   */
  autoGenerateStarterCardsForDay(versionId, dayNumber) {
    const v = (this.state.versions || []).find((x) => x.id === versionId);
    if (!v) return 0;
    const d = (v.days || []).find((x) => Number(x.day) === Number(dayNumber));
    if (!d) return 0;

    const combined = `${d.topic || ""} ${d.practice || ""} ${d.notes || ""}`;
    const matches = combined.match(/[\u3040-\u309F\u30A0-\u30FFー]+/g) || [];
    const existingFronts = new Set((d.cards || []).map((c) => c.front));
    const uniqueTokens = Array.from(new Set(matches)).filter(
      (tok) => tok.length >= 1 && !existingFronts.has(tok) && tok !== "゛" && tok !== "゜" && tok !== "ー"
    );

    let added = 0;
    uniqueTokens.slice(0, 14).forEach((tok) => {
      d.cards.push({
        id: "auto-" + Date.now() + "-" + added + "-" + Math.floor(Math.random() * 1000),
        type: tok.length === 1 ? "kana" : "vocab",
        front: tok,
        romaji: "Nghe phát âm / tự điền Romaji",
        vi: `Mẫu từ vựng trích từ Ngày ${d.day}`,
        en: `Extracted practice item from Day ${d.day}`,
        hint: d.notes || "Luyện đọc to kết hợp nút phát âm giọng Nhật."
      });
      added++;
    });

    if (added > 0) this.saveAndBroadcast(true);
    return added;
  }

  /* ---------- Import Parsers (Excel / CSV / Google Sheets / Paste) ---------- */
  extractGoogleSheetId(url) {
    if (!url) return null;
    const match = String(url).match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : null;
  }

  parseRowsToDays(rawRows, { autoGenCards = true } = {}) {
    if (!Array.isArray(rawRows) || !rawRows.length) return [];

    // Hỗ trợ cả array-of-objects (từ SheetJS) và array-of-arrays (CSV/TSV)
    let objects = [];
    if (Array.isArray(rawRows[0])) {
      const headers = rawRows[0].map((h) => String(h || "").trim());
      objects = rawRows.slice(1).map((row) => {
        const obj = {};
        headers.forEach((h, i) => {
          obj[h] = row[i] !== undefined ? String(row[i]).trim() : "";
        });
        return obj;
      });
    } else {
      objects = rawRows;
    }

    const pickField = (obj, keywords) => {
      const keys = Object.keys(obj);
      for (const kw of keywords) {
        const foundKey = keys.find((k) => k.toLowerCase().includes(kw.toLowerCase()));
        if (foundKey && obj[foundKey] !== undefined && String(obj[foundKey]).trim() !== "") {
          return String(obj[foundKey]).trim();
        }
      }
      return "";
    };

    const days = [];
    objects.forEach((row, idx) => {
      const dayRaw = pickField(row, ["ngày", "day", "stt", "bài"]);
      const topic = pickField(row, ["nội dung học mới", "nội dung", "topic", "title", "chủ đề", "bài học"]);
      if (!dayRaw && !topic) return;

      const dayMatch = String(dayRaw).match(/\d+/);
      const dayNum = dayMatch ? Number(dayMatch[0]) : idx + 1;
      const week = pickField(row, ["tuần", "week"]) || `Tuần ${Math.ceil(dayNum / 7)}`;
      const review = pickField(row, ["ôn bài cũ", "ôn tập", "review"]);
      const practice = pickField(row, ["thực hành", "bài tập", "practice"]);
      const video = pickField(row, ["video", "youtube"]);
      const notes = pickField(row, ["ghi chú", "mẹo", "note", "tip"]);
      const status = pickField(row, ["trạng thái", "status"]).toLowerCase();
      const visibilityRaw = pickField(row, ["hiển thị", "visibility", "hidden"]).toLowerCase();
      const isHidden =
        visibilityRaw.includes("ẩn") ||
        visibilityRaw.includes("hidden") ||
        visibilityRaw === "false";

      const dayObj = {
        day: dayNum,
        week,
        title: topic || `Ngày ${dayNum}`,
        topic: topic || `Ngày ${dayNum}`,
        review,
        practice,
        video,
        notes,
        completed: status.includes("xong") || status.includes("hoàn thành") || status === "done",
        hidden: isHidden,
        cards: [],
        dialogue: null
      };

      if (autoGenCards) {
        const combined = `${topic} ${practice} ${notes}`;
        const matches = combined.match(/[\u3040-\u309F\u30A0-\u30FFー]+/g) || [];
        const unique = Array.from(new Set(matches)).filter((t) => t !== "゛" && t !== "゜" && t !== "ー");
        dayObj.cards = unique.slice(0, 12).map((tok, cIdx) => ({
          id: `imp-${Date.now()}-${dayNum}-${cIdx}`,
          type: tok.length === 1 ? "kana" : "vocab",
          front: tok,
          romaji: "",
          vi: `Từ/chữ trọng tâm Ngày ${dayNum}`,
          en: `Key item from Day ${dayNum}`,
          hint: notes || ""
        }));
      }

      days.push(dayObj);
    });

    return days;
  }

  parseDelimitedText(text) {
    const lines = String(text || "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .split("\n")
      .filter((l) => l.trim() !== "");
    if (!lines.length) return [];

    const delimiter = lines[0].includes("\t") ? "\t" : ",";
    return lines.map((line) => {
      if (delimiter === "\t") return line.split("\t");
      // CSV quoted parser
      const result = [];
      let cur = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            cur += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === "," && !inQuotes) {
          result.push(cur);
          cur = "";
        } else {
          cur += ch;
        }
      }
      result.push(cur);
      return result;
    });
  }

  computeImportStats(days) {
    const list = Array.isArray(days) ? days : [];
    let cards = 0;
    let dialogues = 0;
    let dialogueLines = 0;
    list.forEach((d) => {
      cards += Array.isArray(d.cards) ? d.cards.length : 0;
      if (d.dialogue && Array.isArray(d.dialogue.lines) && d.dialogue.lines.length) {
        dialogues += 1;
        dialogueLines += d.dialogue.lines.length;
      }
    });
    return { days: list.length, cards, dialogues, dialogueLines };
  }

  _normalizeSheetKey(name) {
    return String(name || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .replace(/[^a-zA-Z0-9]/g, "")
      .toLowerCase();
  }

  _pickRowField(obj, keywords) {
    if (!obj || typeof obj !== "object") return "";
    const keys = Object.keys(obj);
    for (const kw of keywords) {
      const target = kw.toLowerCase();
      const foundKey = keys.find((k) => k.toLowerCase().includes(target));
      if (foundKey && obj[foundKey] !== undefined && obj[foundKey] !== null && String(obj[foundKey]).trim() !== "") {
        return String(obj[foundKey]).trim();
      }
    }
    return "";
  }

  parseMultiSheetWorkbook(workbook, sheetToJsonFn) {
    if (!workbook || !Array.isArray(workbook.SheetNames) || typeof sheetToJsonFn !== "function") {
      return { isMultiSheet: false, days: [], stats: null };
    }

    const findSheetName = (candidates) =>
      workbook.SheetNames.find((name) => {
        const norm = this._normalizeSheetKey(name);
        return candidates.some((c) => norm === c || norm.includes(c));
      });

    const loTrinhSheet = findSheetName(["lotrinh", "curriculum", "roadmap"]);
    const flashcardsSheet = findSheetName(["flashcards", "flashcard", "thehoc"]);
    const hoiThoaiSheet = findSheetName(["hoithoai", "dialogue", "dialogues"]);

    // Chỉ kích hoạt chế độ 3 sheet khi tìm thấy LoTrinh đi kèm ít nhất Flashcards hoặc HoiThoai
    if (!loTrinhSheet || (!flashcardsSheet && !hoiThoaiSheet)) {
      return { isMultiSheet: false, days: [], stats: null };
    }

    const loTrinhRows = sheetToJsonFn(workbook.Sheets[loTrinhSheet]) || [];
    const days = this.parseRowsToDays(loTrinhRows, { autoGenCards: false });
    if (!days.length) {
      return { isMultiSheet: false, days: [], stats: null };
    }

    const dayMap = new Map();
    days.forEach((d) => dayMap.set(Number(d.day), d));

    // 1. Nạp sheet Flashcards
    if (flashcardsSheet) {
      const fcRows = sheetToJsonFn(workbook.Sheets[flashcardsSheet]) || [];
      fcRows.forEach((row, idx) => {
        const dayRaw = this._pickRowField(row, ["ngày", "day"]);
        const front = this._pickRowField(row, ["mặt trước", "front", "tiếng nhật", "jp", "kana"]);
        if (!dayRaw || !front) return;
        const m = String(dayRaw).match(/\d+/);
        if (!m) return;
        const dayNum = Number(m[0]);
        const dayObj = dayMap.get(dayNum);
        if (!dayObj) return;

        const rawType = this._pickRowField(row, ["loại", "type"]).toLowerCase();
        const type = ["kana", "vocab", "dialogue"].includes(rawType)
          ? rawType
          : front.length === 1
          ? "kana"
          : "vocab";

        dayObj.cards.push({
          id: `d${dayNum}-c${dayObj.cards.length + 1}`,
          type,
          front,
          romaji: this._pickRowField(row, ["romaji", "phiên âm"]),
          vi: this._pickRowField(row, ["nghĩa vi", "tiếng việt", "vi", "meaning_vi"]),
          en: this._pickRowField(row, ["nghĩa en", "tiếng anh", "en", "meaning_en"]),
          hint: this._pickRowField(row, ["gợi ý", "hint", "mẹo"])
        });
      });
    }

    // 2. Nạp sheet HoiThoai
    if (hoiThoaiSheet) {
      const htRows = sheetToJsonFn(workbook.Sheets[hoiThoaiSheet]) || [];
      htRows.forEach((row) => {
        const dayRaw = this._pickRowField(row, ["ngày", "day"]);
        if (!dayRaw) return;
        const m = String(dayRaw).match(/\d+/);
        if (!m) return;
        const dayNum = Number(m[0]);
        const dayObj = dayMap.get(dayNum);
        if (!dayObj) return;

        const title = this._pickRowField(row, ["tiêu đề hội thoại", "tiêu đề", "dialogue title", "title"]);
        const contextEn = this._pickRowField(row, ["ngữ cảnh en", "ngữ cảnh", "context"]);
        const recycledRaw = this._pickRowField(row, ["từ tái sử dụng", "tái sử dụng", "recycled"]);
        const notesRaw = this._pickRowField(row, ["ghi chú văn hóa", "văn hóa", "cultural"]);
        const speaker = this._pickRowField(row, ["người nói", "speaker"]);
        const jp = this._pickRowField(row, ["tiếng nhật", "jp", "câu thoại"]);
        const romaji = this._pickRowField(row, ["romaji", "phiên âm"]);
        const vi = this._pickRowField(row, ["nghĩa vi", "tiếng việt", "vi"]);
        const en = this._pickRowField(row, ["nghĩa en", "tiếng anh", "en"]);

        if (!jp && !title) return;

        if (!dayObj.dialogue) {
          dayObj.dialogue = {
            title: title || `Hội thoại thực tế Ngày ${dayNum}`,
            contextEn: contextEn || "",
            recycled: [],
            lines: [],
            culturalNotes: []
          };
        } else {
          if (title && dayObj.dialogue.title === `Hội thoại thực tế Ngày ${dayNum}`) {
            dayObj.dialogue.title = title;
          }
          if (contextEn && !dayObj.dialogue.contextEn) {
            dayObj.dialogue.contextEn = contextEn;
          }
        }

        if (recycledRaw) {
          const sep = recycledRaw.includes(";") ? ";" : ",";
          recycledRaw
            .split(sep)
            .map((s) => s.trim())
            .filter(Boolean)
            .forEach((item) => {
              if (!dayObj.dialogue.recycled.includes(item)) {
                dayObj.dialogue.recycled.push(item);
              }
            });
        }

        if (notesRaw) {
          notesRaw
            .split("|")
            .map((s) => s.trim())
            .filter(Boolean)
            .forEach((note) => {
              if (!dayObj.dialogue.culturalNotes.includes(note)) {
                dayObj.dialogue.culturalNotes.push(note);
              }
            });
        }

        if (jp) {
          dayObj.dialogue.lines.push({
            speaker: speaker || (dayObj.dialogue.lines.length % 2 === 0 ? "A" : "B"),
            jp,
            romaji,
            vi,
            en
          });
        }
      });
    }

    return {
      isMultiSheet: true,
      days,
      stats: this.computeImportStats(days)
    };
  }

  parseJsonCurriculum(jsonText) {
    let parsed;
    try {
      parsed = JSON.parse(String(jsonText || ""));
    } catch (e) {
      throw new Error("Tệp JSON không đúng cú pháp. Vui lòng kiểm tra lại định dạng tệp.");
    }

    let rawDays = null;
    let title = "";
    let description = "";

    if (Array.isArray(parsed)) {
      rawDays = parsed;
    } else if (parsed && Array.isArray(parsed.days)) {
      rawDays = parsed.days;
      title = parsed.title ? String(parsed.title).trim() : "";
      description = parsed.description ? String(parsed.description).trim() : "";
    } else if (parsed && Array.isArray(parsed.versions) && parsed.versions.length && Array.isArray(parsed.versions[0].days)) {
      const firstVer = parsed.versions[0];
      rawDays = firstVer.days;
      title = firstVer.title ? String(firstVer.title).trim() : "";
      description = firstVer.description ? String(firstVer.description).trim() : "";
    }

    if (!Array.isArray(rawDays) || !rawDays.length) {
      throw new Error("Không tìm thấy danh sách ngày học (mảng 'days') trong tệp JSON.");
    }

    const days = rawDays
      .map((item, idx) => {
        if (!item || typeof item !== "object") return null;
        const dayNum = Number(item.day) || idx + 1;
        const topic = String(item.topic || item.title || `Ngày ${dayNum}`).trim();
        const cards = Array.isArray(item.cards)
          ? item.cards
              .filter((c) => c && String(c.front || "").trim())
              .map((c, cIdx) => ({
                id: String(c.id || `d${dayNum}-c${cIdx + 1}`),
                type: ["kana", "vocab", "dialogue"].includes(c.type) ? c.type : "vocab",
                front: String(c.front || "").trim(),
                romaji: String(c.romaji || "").trim(),
                vi: String(c.vi || "").trim(),
                en: String(c.en || "").trim(),
                hint: String(c.hint || "").trim()
              }))
          : [];

        let dialogue = null;
        if (item.dialogue && Array.isArray(item.dialogue.lines) && item.dialogue.lines.length) {
          dialogue = {
            title: String(item.dialogue.title || `Hội thoại thực tế Ngày ${dayNum}`).trim(),
            contextEn: String(item.dialogue.contextEn || "").trim(),
            recycled: Array.isArray(item.dialogue.recycled)
              ? item.dialogue.recycled.map((r) => String(r || "").trim()).filter(Boolean)
              : [],
            lines: item.dialogue.lines
              .filter((l) => l && String(l.jp || "").trim())
              .map((l, lIdx) => ({
                speaker: String(l.speaker || (lIdx % 2 === 0 ? "A" : "B")).trim(),
                jp: String(l.jp || "").trim(),
                romaji: String(l.romaji || "").trim(),
                vi: String(l.vi || "").trim(),
                en: String(l.en || "").trim()
              })),
            culturalNotes: Array.isArray(item.dialogue.culturalNotes)
              ? item.dialogue.culturalNotes.map((n) => String(n || "").trim()).filter(Boolean)
              : []
          };
          if (!dialogue.lines.length) dialogue = null;
        }

        return {
          day: dayNum,
          week: String(item.week || `Tuần ${Math.ceil(dayNum / 7)}`).trim(),
          title: String(item.title || topic).trim(),
          topic,
          review: String(item.review || "").trim(),
          practice: String(item.practice || "").trim(),
          video: String(item.video || "").trim(),
          notes: String(item.notes || "").trim(),
          completed: Boolean(item.completed),
          hidden: Boolean(item.hidden),
          cards,
          dialogue
        };
      })
      .filter(Boolean)
      .sort((a, b) => Number(a.day) - Number(b.day));

    return {
      title,
      description,
      days,
      stats: this.computeImportStats(days)
    };
  }

  commitImportedDays({ days, mode = "new", title = "", description = "", sourceUrl = "", startHidden = false }) {
    if (!Array.isArray(days) || !days.length) return null;

    if (mode === "new") {
      const newVer = {
        id: "ver-" + Date.now(),
        title: (title || "").trim() || `30 ngày ver${this.state.versions.length + 1}`,
        description: (description || "").trim() || (sourceUrl ? "Đồng bộ từ Google Sheets" : "Nhập từ tệp Excel / CSV / JSON"),
        sourceUrl: sourceUrl || "",
        hidden: Boolean(startHidden),
        days
      };
      this.state.versions.push(newVer);
      this.state.adminSelectedVersionId = newVer.id;
      this.state.adminStudioDay = days[0].day;
      this.saveAndBroadcast(true);
      return newVer;
    }

    // Merge / append into current admin version
    const target = this.getActiveVersion({ includeHidden: true });
    if (!target) return null;

    days.forEach((impDay) => {
      const existing = target.days.find((d) => Number(d.day) === Number(impDay.day));
      if (existing) {
        existing.week = impDay.week || existing.week;
        existing.title = impDay.title || existing.title;
        existing.topic = impDay.topic || existing.topic;
        existing.review = impDay.review || existing.review;
        existing.practice = impDay.practice || existing.practice;
        existing.video = impDay.video || existing.video;
        existing.notes = impDay.notes || existing.notes;
        if (impDay.cards && impDay.cards.length && (!existing.cards.length || impDay.cards.some((c) => c.romaji))) {
          existing.cards = impDay.cards;
        }
        if (impDay.dialogue && Array.isArray(impDay.dialogue.lines) && impDay.dialogue.lines.length) {
          existing.dialogue = impDay.dialogue;
        }
      } else {
        target.days.push(impDay);
      }
    });
    target.days.sort((a, b) => Number(a.day) - Number(b.day));
    if (sourceUrl) target.sourceUrl = sourceUrl;
    this.saveAndBroadcast(true);
    return target;
  }

  resetToFactoryDefault() {
    this.state = this.createInitialState();
    this.saveAndBroadcast(true);
  }
}
