(()=>{
const GROUPS=[
 {name:"FRUITS ZIPPER",url:"https://www.youtube.com/@fruitszipper3040",color:"#f5afc8",tint:"#fce8f0"},
 {name:"CANDY TUNE",url:"https://www.youtube.com/@candy_tune",color:"#f5c56b",tint:"#fff4d9"},
 {name:"SWEET STEADY",url:"https://www.youtube.com/@SWEET_STEADY",color:"#a9dccb",tint:"#e5f5ef"},
 {name:"CUTIE STREET",url:"https://www.youtube.com/@cutie_street",color:"#b8c7f2",tint:"#e9edfc"},
 {name:"MORE STAR",url:"https://www.youtube.com/@MORE_STAR1212",color:"#d6b8ea",tint:"#f2e8f8"}
];
const VIDEOS=[
  {
    "id": "0g76elVK2jo",
    "group": "FRUITS ZIPPER",
    "title": "秘密のアティチュード",
    "thumbnail": "https://i.ytimg.com/vi/0g76elVK2jo/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=0g76elVK2jo"
  },
  {
    "id": "6_nWHrfAyFA",
    "group": "FRUITS ZIPPER",
    "title": "1,2,3,FOOOOUR",
    "thumbnail": "https://i.ytimg.com/vi/6_nWHrfAyFA/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=6_nWHrfAyFA"
  },
  {
    "id": "IQN7mEwkFpQ",
    "group": "FRUITS ZIPPER",
    "title": "センセーション",
    "thumbnail": "https://i.ytimg.com/vi/IQN7mEwkFpQ/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=IQN7mEwkFpQ"
  },
  {
    "id": "GGo__iXs4bA",
    "group": "FRUITS ZIPPER",
    "title": "ぱわーオブらぶ",
    "thumbnail": "https://i.ytimg.com/vi/GGo__iXs4bA/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=GGo__iXs4bA"
  },
  {
    "id": "ZqQzEQ629qg",
    "group": "FRUITS ZIPPER",
    "title": "ふるっぱれーど",
    "thumbnail": "https://i.ytimg.com/vi/ZqQzEQ629qg/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=ZqQzEQ629qg"
  },
  {
    "id": "T55SROZ5S78",
    "group": "FRUITS ZIPPER",
    "title": "君と目があったとき",
    "thumbnail": "https://i.ytimg.com/vi/T55SROZ5S78/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=T55SROZ5S78"
  },
  {
    "id": "FiTRogMY0Tc",
    "group": "FRUITS ZIPPER",
    "title": "はちゃめちゃわちゃライフ！",
    "thumbnail": "https://i.ytimg.com/vi/FiTRogMY0Tc/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=FiTRogMY0Tc"
  },
  {
    "id": "iDbeAAs1Goo",
    "group": "FRUITS ZIPPER",
    "title": "JAM",
    "thumbnail": "https://i.ytimg.com/vi/iDbeAAs1Goo/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=iDbeAAs1Goo"
  },
  {
    "id": "9Lt5ngpMj7I",
    "group": "FRUITS ZIPPER",
    "title": "ピポパポ",
    "thumbnail": "https://i.ytimg.com/vi/9Lt5ngpMj7I/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=9Lt5ngpMj7I"
  },
  {
    "id": "bPobFuXy1kM",
    "group": "FRUITS ZIPPER",
    "title": "さん",
    "thumbnail": "https://i.ytimg.com/vi/bPobFuXy1kM/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=bPobFuXy1kM"
  },
  {
    "id": "WY_y4FoTWKs",
    "group": "FRUITS ZIPPER",
    "title": "KawaiiってMagic",
    "thumbnail": "https://i.ytimg.com/vi/WY_y4FoTWKs/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=WY_y4FoTWKs"
  },
  {
    "id": "7WUlT8O2ow0",
    "group": "FRUITS ZIPPER",
    "title": "好き、お願い",
    "thumbnail": "https://i.ytimg.com/vi/7WUlT8O2ow0/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=7WUlT8O2ow0"
  },
  {
    "id": "IU3AvcU4mjs",
    "group": "FRUITS ZIPPER",
    "title": "かがみ",
    "thumbnail": "https://i.ytimg.com/vi/IU3AvcU4mjs/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=IU3AvcU4mjs"
  },
  {
    "id": "bRRPqGRguKo",
    "group": "FRUITS ZIPPER",
    "title": "フルーツバスケット",
    "thumbnail": "https://i.ytimg.com/vi/bRRPqGRguKo/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=bRRPqGRguKo"
  },
  {
    "id": "7Am9TCA3WrA",
    "group": "FRUITS ZIPPER",
    "title": "NEW KAWAII",
    "thumbnail": "https://i.ytimg.com/vi/7Am9TCA3WrA/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=7Am9TCA3WrA"
  },
  {
    "id": "Kz05MzprVXU",
    "group": "FRUITS ZIPPER",
    "title": "キミコイ",
    "thumbnail": "https://i.ytimg.com/vi/Kz05MzprVXU/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=Kz05MzprVXU"
  },
  {
    "id": "Mp7jBQmxEGM",
    "group": "FRUITS ZIPPER",
    "title": "ぴゅあいんざわーるど",
    "thumbnail": "https://i.ytimg.com/vi/Mp7jBQmxEGM/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=Mp7jBQmxEGM"
  },
  {
    "id": "XN1-RgGg3Lc",
    "group": "FRUITS ZIPPER",
    "title": "超めでたいソング〜こんなに幸せでいいのかな？〜",
    "thumbnail": "https://i.ytimg.com/vi/XN1-RgGg3Lc/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=XN1-RgGg3Lc"
  },
  {
    "id": "7vcu_XuznmQ",
    "group": "FRUITS ZIPPER",
    "title": "世界はキミからはじまる",
    "thumbnail": "https://i.ytimg.com/vi/7vcu_XuznmQ/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=7vcu_XuznmQ"
  },
  {
    "id": "5ri-oZDXJ8E",
    "group": "FRUITS ZIPPER",
    "title": "ハピチョコ",
    "thumbnail": "https://i.ytimg.com/vi/5ri-oZDXJ8E/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=5ri-oZDXJ8E"
  },
  {
    "id": "DLngQ5Mbrlo",
    "group": "FRUITS ZIPPER",
    "title": "RADIO GALAXY",
    "thumbnail": "https://i.ytimg.com/vi/DLngQ5Mbrlo/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=DLngQ5Mbrlo"
  },
  {
    "id": "NQUo3vITjgY",
    "group": "FRUITS ZIPPER",
    "title": "わたしの一番かわいいところ",
    "thumbnail": "https://i.ytimg.com/vi/NQUo3vITjgY/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=NQUo3vITjgY"
  },
  {
    "id": "mnf87lhGgqE",
    "group": "CANDY TUNE",
    "title": "総意♡So Free",
    "thumbnail": "https://i.ytimg.com/vi/mnf87lhGgqE/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=mnf87lhGgqE"
  },
  {
    "id": "LNivza5zh0Q",
    "group": "CANDY TUNE",
    "title": "スペシャル感謝祭",
    "thumbnail": "https://i.ytimg.com/vi/LNivza5zh0Q/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=LNivza5zh0Q"
  },
  {
    "id": "KTN8ekp2wfE",
    "group": "CANDY TUNE",
    "title": "すーぱー優勝ちゅーーん！",
    "thumbnail": "https://i.ytimg.com/vi/KTN8ekp2wfE/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=KTN8ekp2wfE"
  },
  {
    "id": "zijjev9sfqA",
    "group": "CANDY TUNE",
    "title": "HOT!SCOOP!",
    "thumbnail": "https://i.ytimg.com/vi/zijjev9sfqA/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=zijjev9sfqA"
  },
  {
    "id": "X9tqs8oPvYA",
    "group": "CANDY TUNE",
    "title": "HAPPY BOUNCE BIRTHDAY",
    "thumbnail": "https://i.ytimg.com/vi/X9tqs8oPvYA/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=X9tqs8oPvYA"
  },
  {
    "id": "Z4P36up1KBY",
    "group": "CANDY TUNE",
    "title": "アイしちゃってます♡",
    "thumbnail": "https://i.ytimg.com/vi/Z4P36up1KBY/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=Z4P36up1KBY"
  },
  {
    "id": "SxElCEDeFvc",
    "group": "CANDY TUNE",
    "title": "レベチかわいい！",
    "thumbnail": "https://i.ytimg.com/vi/SxElCEDeFvc/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=SxElCEDeFvc"
  },
  {
    "id": "5rumteGX1Vs",
    "group": "CANDY TUNE",
    "title": "エトセトLOVE YOU",
    "thumbnail": "https://i.ytimg.com/vi/5rumteGX1Vs/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=5rumteGX1Vs"
  },
  {
    "id": "sRQccRV9s5w",
    "group": "CANDY TUNE",
    "title": "推し♡好き♡しんどい",
    "thumbnail": "https://i.ytimg.com/vi/sRQccRV9s5w/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=sRQccRV9s5w"
  },
  {
    "id": "9HKbo1FstOE",
    "group": "CANDY TUNE",
    "title": "倍倍FIGHT!",
    "thumbnail": "https://i.ytimg.com/vi/9HKbo1FstOE/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=9HKbo1FstOE"
  },
  {
    "id": "Myh51E_5UTA",
    "group": "CANDY TUNE",
    "title": "君もゾンビですか ゾンビですね",
    "thumbnail": "https://i.ytimg.com/vi/Myh51E_5UTA/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=Myh51E_5UTA"
  },
  {
    "id": "M8HGJfeq364",
    "group": "CANDY TUNE",
    "title": "キス・ミー・パティシエ",
    "thumbnail": "https://i.ytimg.com/vi/M8HGJfeq364/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=M8HGJfeq364"
  },
  {
    "id": "5q5gX06W9C0",
    "group": "CANDY TUNE",
    "title": "いえなかったことば〜ありがとう〜",
    "thumbnail": "https://i.ytimg.com/vi/5q5gX06W9C0/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=5q5gX06W9C0"
  },
  {
    "id": "JSCsrCL3NGY",
    "group": "CANDY TUNE",
    "title": "備えあれば無問題",
    "thumbnail": "https://i.ytimg.com/vi/JSCsrCL3NGY/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=JSCsrCL3NGY"
  },
  {
    "id": "E0hvNxlKycI",
    "group": "CANDY TUNE",
    "title": "必殺あざとポーズ",
    "thumbnail": "https://i.ytimg.com/vi/E0hvNxlKycI/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=E0hvNxlKycI"
  },
  {
    "id": "FYzZdo3s1Ww",
    "group": "CANDY TUNE",
    "title": "hanamaru",
    "thumbnail": "https://i.ytimg.com/vi/FYzZdo3s1Ww/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=FYzZdo3s1Ww"
  },
  {
    "id": "Q5saio_ig6Y",
    "group": "SWEET STEADY",
    "title": "ちょーだいHAPPY！",
    "thumbnail": "https://i.ytimg.com/vi/Q5saio_ig6Y/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=Q5saio_ig6Y"
  },
  {
    "id": "gM6-rw_m0pY",
    "group": "SWEET STEADY",
    "title": "気味が悪いんだからねっ",
    "thumbnail": "https://i.ytimg.com/vi/gM6-rw_m0pY/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=gM6-rw_m0pY"
  },
  {
    "id": "0n7vtYrKhas",
    "group": "SWEET STEADY",
    "title": "とびきりドラマティカ",
    "thumbnail": "https://i.ytimg.com/vi/0n7vtYrKhas/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=0n7vtYrKhas"
  },
  {
    "id": "PzBxgcf_4ps",
    "group": "SWEET STEADY",
    "title": "Melodies",
    "thumbnail": "https://i.ytimg.com/vi/PzBxgcf_4ps/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=PzBxgcf_4ps"
  },
  {
    "id": "1546cwoU6Wg",
    "group": "SWEET STEADY",
    "title": "SWEET STEP",
    "thumbnail": "https://i.ytimg.com/vi/1546cwoU6Wg/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=1546cwoU6Wg"
  },
  {
    "id": "PXMessDoNeo",
    "group": "SWEET STEADY",
    "title": "カワイイコレクション",
    "thumbnail": "https://i.ytimg.com/vi/PXMessDoNeo/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=PXMessDoNeo"
  },
  {
    "id": "TUkDx3RjwqU",
    "group": "SWEET STEADY",
    "title": "YAKIMOCHI",
    "thumbnail": "https://i.ytimg.com/vi/TUkDx3RjwqU/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=TUkDx3RjwqU"
  },
  {
    "id": "O5Wf4tRUZ9k",
    "group": "SWEET STEADY",
    "title": "ぐっじょぶ！",
    "thumbnail": "https://i.ytimg.com/vi/O5Wf4tRUZ9k/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=O5Wf4tRUZ9k"
  },
  {
    "id": "SKTeO4dzpSs",
    "group": "SWEET STEADY",
    "title": "ダイヤモンドデイズ",
    "thumbnail": "https://i.ytimg.com/vi/SKTeO4dzpSs/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=SKTeO4dzpSs"
  },
  {
    "id": "RPWkuRQYWA0",
    "group": "SWEET STEADY",
    "title": "新世界クレッシェンド",
    "thumbnail": "https://i.ytimg.com/vi/RPWkuRQYWA0/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=RPWkuRQYWA0"
  },
  {
    "id": "FRAAHGDBppI",
    "group": "SWEET STEADY",
    "title": "ぱじゃまぱーてぃー！",
    "thumbnail": "https://i.ytimg.com/vi/FRAAHGDBppI/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=FRAAHGDBppI"
  },
  {
    "id": "fWsREw1tgg0",
    "group": "SWEET STEADY",
    "title": "始まりの合図",
    "thumbnail": "https://i.ytimg.com/vi/fWsREw1tgg0/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=fWsREw1tgg0"
  },
  {
    "id": "XwVtZ4xywkc",
    "group": "MORE STAR",
    "title": "もっと、キラッと",
    "thumbnail": "https://i.ytimg.com/vi/XwVtZ4xywkc/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=XwVtZ4xywkc"
  },
  {
    "id": "BE4oDfBxqkk",
    "group": "MORE STAR",
    "title": "ハグ！",
    "thumbnail": "https://i.ytimg.com/vi/BE4oDfBxqkk/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=BE4oDfBxqkk"
  },
  {
    "id": "yH-109SRQKs",
    "group": "MORE STAR",
    "title": "WITH KAWAII論",
    "thumbnail": "https://i.ytimg.com/vi/yH-109SRQKs/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=yH-109SRQKs"
  },
  {
    "id": "uBqr5peAiGo",
    "group": "MORE STAR",
    "title": "KAKUMEI",
    "thumbnail": "https://i.ytimg.com/vi/uBqr5peAiGo/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=uBqr5peAiGo"
  },
  {
    "id": "41Z8NRBW5Ys",
    "group": "MORE STAR",
    "title": "ANKI WITH ME",
    "thumbnail": "https://i.ytimg.com/vi/41Z8NRBW5Ys/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=41Z8NRBW5Ys"
  },
  {
    "id": "jZqTz1G8G04",
    "group": "CUTIE STREET",
    "title": "かわいいだけじゃだめですか？",
    "thumbnail": "https://i.ytimg.com/vi/jZqTz1G8G04/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=jZqTz1G8G04"
  },
  {
    "id": "AtDErGSpfYQ",
    "group": "CUTIE STREET",
    "title": "ひたむきシンデレラ！",
    "thumbnail": "https://i.ytimg.com/vi/AtDErGSpfYQ/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=AtDErGSpfYQ"
  },
  {
    "id": "0DkagMiDNf0",
    "group": "CUTIE STREET",
    "title": "ラブトレ",
    "thumbnail": "https://i.ytimg.com/vi/0DkagMiDNf0/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=0DkagMiDNf0"
  },
  {
    "id": "nB2qTzs2HTk",
    "group": "CUTIE STREET",
    "title": "ちきゅーめいくあっぷ計画",
    "thumbnail": "https://i.ytimg.com/vi/nB2qTzs2HTk/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=nB2qTzs2HTk"
  },
  {
    "id": "_gfwU-heIkA",
    "group": "CUTIE STREET",
    "title": "キューにストップできません！",
    "thumbnail": "https://i.ytimg.com/vi/_gfwU-heIkA/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=_gfwU-heIkA"
  },
  {
    "id": "4mPtFbzszCk",
    "group": "CUTIE STREET",
    "title": "かわいいさがしてくれますか？",
    "thumbnail": "https://i.ytimg.com/vi/4mPtFbzszCk/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=4mPtFbzszCk"
  },
  {
    "id": "65u0ucGOkiI",
    "group": "CUTIE STREET",
    "title": "ぷりきゅきゅ",
    "thumbnail": "https://i.ytimg.com/vi/65u0ucGOkiI/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=65u0ucGOkiI"
  },
  {
    "id": "xwAQL_BSfxo",
    "group": "CUTIE STREET",
    "title": "ゆめみるプリマドンナ",
    "thumbnail": "https://i.ytimg.com/vi/xwAQL_BSfxo/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=xwAQL_BSfxo"
  },
  {
    "id": "gf6ycMwbBSs",
    "group": "CUTIE STREET",
    "title": "ナイスだね",
    "thumbnail": "https://i.ytimg.com/vi/gf6ycMwbBSs/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=gf6ycMwbBSs"
  },
  {
    "id": "6PdFLmbZAjs",
    "group": "CUTIE STREET",
    "title": "I Amai Me Mind",
    "thumbnail": "https://i.ytimg.com/vi/6PdFLmbZAjs/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=6PdFLmbZAjs"
  },
  {
    "id": "_LbnAnoHOFQ",
    "group": "CUTIE STREET",
    "title": "Crush on you",
    "thumbnail": "https://i.ytimg.com/vi/_LbnAnoHOFQ/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=_LbnAnoHOFQ"
  },
  {
    "id": "sB1Mr-eXR3c",
    "group": "CUTIE STREET",
    "title": "かわいいだけじゃだめですか？ Korean ver.",
    "thumbnail": "https://i.ytimg.com/vi/sB1Mr-eXR3c/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=sB1Mr-eXR3c"
  },
  {
    "id": "xF8hmrm6DaA",
    "group": "CUTIE STREET",
    "title": "ぷりきゅきゅ Korean ver.",
    "thumbnail": "https://i.ytimg.com/vi/xF8hmrm6DaA/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=xF8hmrm6DaA"
  },
  {
    "id": "VQmdUnlNnds",
    "group": "CUTIE STREET",
    "title": "キュートなキューたい",
    "thumbnail": "https://i.ytimg.com/vi/VQmdUnlNnds/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=VQmdUnlNnds"
  },
  {
    "id": "eAFzQwArpFM",
    "group": "CUTIE STREET",
    "title": "Error404♡",
    "thumbnail": "https://i.ytimg.com/vi/eAFzQwArpFM/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=eAFzQwArpFM"
  },
  {
    "id": "z2oi4uftfLA",
    "group": "CUTIE STREET",
    "title": "モアベリサマー",
    "thumbnail": "https://i.ytimg.com/vi/z2oi4uftfLA/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=z2oi4uftfLA"
  },
  {
    "id": "4P1atWgZfAg",
    "group": "CUTIE STREET",
    "title": "ご褒美しよっ！",
    "thumbnail": "https://i.ytimg.com/vi/4P1atWgZfAg/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=4P1atWgZfAg"
  },
  {
    "id": "cehi0vYK9hQ",
    "group": "CUTIE STREET",
    "title": "PARTY TIME",
    "thumbnail": "https://i.ytimg.com/vi/cehi0vYK9hQ/hqdefault.jpg",
    "link": "https://www.youtube.com/watch?v=cehi0vYK9hQ"
  }
];
let selected=new Set(GROUPS.map(g=>g.name)),displayed=[];
const $=id=>document.getElementById(id);
/* Share calendar Oshi / birthday theme preferences through the same localStorage keys. */
const BIRTHDAY_THEME_KEY="kawaii-days-birthday-theme-v1";
const OSHI_THEME_KEY="kawaii-days-oshi-theme-v1";
const OSHI_MEMBER_KEY="kawaii-days-oshi-member-v1";
let birthdayThemeEnabled=true,oshiThemeEnabled=false,oshiMember="",anniversaryData=[];
try{birthdayThemeEnabled=localStorage.getItem(BIRTHDAY_THEME_KEY)!=="off";oshiThemeEnabled=localStorage.getItem(OSHI_THEME_KEY)==="on";oshiMember=localStorage.getItem(OSHI_MEMBER_KEY)||"";}catch(e){}
if(oshiThemeEnabled&&birthdayThemeEnabled)birthdayThemeEnabled=false;
const escapeThemeText=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function applySharedTheme(){
 const now=new Date();
 const todays=OSHI_MEMBERS.filter(a=>a.month===now.getMonth()+1&&a.day===now.getDate());
 const birthdayActive=birthdayThemeEnabled&&todays.length>0;
 const oshi=OSHI_MEMBERS.find(a=>a.group+"|"+a.name===oshiMember);
 const birthdayMember=birthdayActive?([...todays].sort((x,y)=>GROUPS.indexOf(x.group)-GROUPS.indexOf(y.group))[0]):null;
 const active=birthdayMember||(!birthdayActive&&oshiThemeEnabled?oshi:null);
 const valid=c=>/^#[0-9a-f]{6}$/i.test(c||"");
 const root=document.documentElement;
 ["--birthday-theme-color","--birthday-theme-tint","--theme-strong","--theme-tint","--theme-border","--selected-member-color","--selected-member-tint","--selected-member-border"].forEach(k=>root.style.removeProperty(k));
 if(active&&valid(active.color)){
  root.style.setProperty("--birthday-theme-color",active.color);root.style.setProperty("--birthday-theme-tint",active.color+"20");
  root.style.setProperty("--theme-strong",active.color);root.style.setProperty("--theme-tint",active.color+"20");root.style.setProperty("--theme-border",active.color+"80");
 }
 if(oshi&&valid(oshi.color)){
  root.style.setProperty("--selected-member-color",oshi.color);root.style.setProperty("--selected-member-tint",oshi.color+"20");root.style.setProperty("--selected-member-border",oshi.color+"80");
 }
 document.body.classList.toggle("birthday-theme",birthdayActive);
 document.body.classList.toggle("oshi-theme",!birthdayActive&&oshiThemeEnabled&&!!oshi);
 document.body.classList.toggle("member-theme-muted",!birthdayActive&&!oshiThemeEnabled&&!!oshi);
 const page=$("youtube-view");if(page){page.classList.toggle("birthday-theme",birthdayActive);page.classList.toggle("oshi-theme",!birthdayActive&&oshiThemeEnabled&&!!oshi);page.classList.toggle("member-theme-muted",!birthdayActive&&!oshiThemeEnabled&&!!oshi);}
 const ob=$("oshi-theme-toggle"),bb=$("birthday-theme-toggle"),sel=$("oshi-member-select");
 if(ob){ob.disabled=!oshi;ob.setAttribute("aria-pressed",String(oshiThemeEnabled));ob.classList.toggle("active",oshiThemeEnabled);ob.textContent=oshiThemeEnabled?"💗 오시 테마 ON":"💗 오시 테마 OFF";ob.title=oshi?oshi.group+" · "+oshi.name+" 테마":"먼저 대표 오시를 선택해 주세요";}
 if(bb){bb.setAttribute("aria-pressed",String(birthdayThemeEnabled));bb.classList.toggle("active",birthdayActive);bb.textContent=birthdayThemeEnabled?"🎂 생일 테마 ON":"🎂 생일 테마 OFF";bb.title=todays.length?"오늘 생일: "+todays.map(x=>x.name).join(", "):"생일 당일 멤버 상징색으로 사이트 테마를 바꿔요";}
 if(sel&&sel.value!==oshiMember)sel.value=oshiMember;
}
const OSHI_MEMBERS=[{"group":"FRUITS ZIPPER","name":"月足天音","color":"#E94B5A","year":1999},{"group":"FRUITS ZIPPER","name":"鎮西寿々歌","color":"#F39A38","year":1998},{"group":"FRUITS ZIPPER","name":"櫻井優衣","color":"#70C9A5","year":2000},{"group":"FRUITS ZIPPER","name":"仲川瑠夏","color":"#9A78C8","year":1997},{"group":"FRUITS ZIPPER","name":"真中まな","color":"#75C7E8","year":1999},{"group":"FRUITS ZIPPER","name":"松本かれん","color":"#F3AFCB","year":2002},{"group":"FRUITS ZIPPER","name":"早瀬ノエル","color":"#F2D34F","year":2003},{"group":"CANDY TUNE","name":"桐原美月","color":"#4386D8","year":2003},{"group":"CANDY TUNE","name":"福山梨乃","color":"#80D7E8","year":1997},{"group":"CANDY TUNE","name":"小川奈々子","color":"#80CDAA","year":1999},{"group":"CANDY TUNE","name":"南なつ","color":"#F39A48","year":2001},{"group":"CANDY TUNE","name":"立花琴未","color":"#E95D68","year":2002},{"group":"CANDY TUNE","name":"宮野静","color":"#A58ACB","year":2002},{"group":"CANDY TUNE","name":"村川緋杏","color":"#E99BC2","year":1999},{"group":"SWEET STEADY","name":"奥田彩友","color":"#3979C9","year":2001},{"group":"SWEET STEADY","name":"音井結衣","color":"#83D5E8","year":2001},{"group":"SWEET STEADY","name":"栗田なつか","color":"#EFA4C8","year":2002},{"group":"SWEET STEADY","name":"塩川莉世","color":"#9670C4","year":2000},{"group":"SWEET STEADY","name":"白石まゆみ","color":"#E75A62","year":2000},{"group":"SWEET STEADY","name":"庄司なぎさ","color":"#F1A04B","year":2000},{"group":"SWEET STEADY","name":"山内咲奈","color":"#EACB58","year":2004},{"group":"CUTIE STREET","name":"古澤里紗","color":"#E9CF45","year":2000},{"group":"CUTIE STREET","name":"佐野愛花","color":"#E75A62","year":2000},{"group":"CUTIE STREET","name":"板倉可奈","color":"#83CFA8","year":2001},{"group":"CUTIE STREET","name":"増田彩乃","color":"#477FC8","year":2003},{"group":"CUTIE STREET","name":"川本笑瑠","color":"#F29A4A","year":2002},{"group":"CUTIE STREET","name":"梅田みゆ","color":"#80CFE6","year":2004},{"group":"CUTIE STREET","name":"真鍋凪咲","color":"#9875C8","year":2004},{"group":"CUTIE STREET","name":"桜庭遥花","color":"#EFA6C7","year":2006},{"group":"MORE STAR","name":"新井心菜","color":"#F39A48","year":2008},{"group":"MORE STAR","name":"遠藤まりん","color":"#4B83D0","year":2007},{"group":"MORE STAR","name":"笹原なな花","color":"#E9CF45","year":2009},{"group":"MORE STAR","name":"高梨ゆな","color":"#86D4E5","year":2005},{"group":"MORE STAR","name":"中山こはく","color":"#AEB4BD","year":2008},{"group":"MORE STAR","name":"萩田そら","color":"#9673C8","year":2005},{"group":"MORE STAR","name":"森田あみ","color":"#EFA6C7","year":2008}];
function initSharedTheme(){
 const sel=$("oshi-member-select"),ob=$("oshi-theme-toggle"),bb=$("birthday-theme-toggle");
 if(!sel||!ob||!bb)return;
 // Build the picker from the same member records used by the calendar, bundled locally.
 // This avoids a failed/stale JSON request leaving the native select empty.
 const validMembers=OSHI_MEMBERS.filter(x=>GROUPS.some(g=>g.name===x.group));
 sel.replaceChildren(new Option("멤버 선택",""));
 GROUPS.forEach(group=>{
  const entries=validMembers.filter(x=>x.group===group.name).sort((a,b)=>a.year-b.year||a.month-b.month||a.day-b.day);
  if(!entries.length)return;
  const optgroup=document.createElement("optgroup");optgroup.label=group.name;
  entries.forEach(member=>optgroup.appendChild(new Option(member.name,member.group+"|"+member.name)));
  sel.appendChild(optgroup);
 });
 if(!validMembers.some(x=>x.group+"|"+x.name===oshiMember)){oshiMember="";try{localStorage.removeItem(OSHI_MEMBER_KEY);}catch(error){}}
 sel.value=oshiMember;
 sel.addEventListener("change",()=>{
  oshiMember=sel.value;
  try{localStorage.setItem(OSHI_MEMBER_KEY,oshiMember);}catch(error){}
  applySharedTheme();
 });
 ob.addEventListener("click",()=>{
  if(!oshiMember)return;
  oshiThemeEnabled=!oshiThemeEnabled;
  if(oshiThemeEnabled){birthdayThemeEnabled=false;try{localStorage.setItem(BIRTHDAY_THEME_KEY,"off");}catch(error){}}
  try{localStorage.setItem(OSHI_THEME_KEY,oshiThemeEnabled?"on":"off");}catch(error){}
  applySharedTheme();
 });
 bb.addEventListener("click",()=>{
  birthdayThemeEnabled=!birthdayThemeEnabled;
  if(birthdayThemeEnabled){oshiThemeEnabled=false;try{localStorage.setItem(OSHI_THEME_KEY,"off");}catch(error){}}
  try{localStorage.setItem(BIRTHDAY_THEME_KEY,birthdayThemeEnabled?"on":"off");}catch(error){}
  applySharedTheme();
 });
 applySharedTheme();
}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function getKoreaDateKey(){
 return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
}
function renderDailyPick(){
 const dateKey=getKoreaDateKey();
 // Cycle through the curated official-MV list once per Korean calendar day.
 const [year,month,day]=dateKey.split("-").map(Number);
 const dayNumber=Math.floor(Date.UTC(year,month-1,day)/86400000);
 const video=VIDEOS[((dayNumber%VIDEOS.length)+VIDEOS.length)%VIDEOS.length];
 const group=GROUPS.find(g=>g.name===video.group);
 $("daily-pick-date").textContent=dateKey.replaceAll("-",".");
 $("daily-pick").innerHTML='<article class="daily-pick-feature" style="--daily-color:'+group.color+';--daily-tint:'+group.tint+'"><button class="daily-pick-thumb" data-daily-play="'+video.id+'" aria-label="오늘의 추천 재생: '+esc(video.title)+'"><img src="'+video.thumbnail+'" alt="'+esc(video.title)+' 공식 뮤직비디오 썸네일" loading="eager"><span class="daily-pick-play">▶</span></button><div class="daily-pick-info"><span class="daily-pick-group">'+esc(video.group)+' · OFFICIAL MV</span><h3>'+esc(video.title)+'</h3><p>오늘은 이 뮤직비디오 어떠세요?</p><a href="'+video.link+'" target="_blank" rel="noopener">YouTube에서 보기 ↗</a></div></article>';
}
function renderGroups(){$("video-groups").innerHTML=GROUPS.map(g=>'<button class="video-group '+(selected.has(g.name)?"active":"")+'" data-group="'+g.name+'" style="--group-color:'+g.color+';--group-tint:'+g.tint+'">'+g.name+'</button>').join("");}
function renderChannels(){$("channels").innerHTML=GROUPS.map(g=>'<a class="channel-card" href="'+g.url+'" target="_blank" rel="noopener" style="--card-color:'+g.color+';--card-tint:'+g.tint+'"><span><strong>'+g.name+'</strong><br><span>공식 유튜브 채널</span></span><span class="channel-arrow">↗</span></a>').join("");}
function renderVideos(){
 displayed=shuffle(VIDEOS.filter(v=>selected.has(v.group)));
 $("feed-status").textContent=displayed.length+"개 공식 MV · 공식 채널 MV";
 if(!displayed.length){$("video-list").innerHTML='<div class="video-empty">선택한 그룹의 MV가 없어요.</div>';return;}
 $("video-list").innerHTML=displayed.map(v=>{const g=GROUPS.find(x=>x.name===v.group);return '<article class="official-video-card" style="--card-color:'+g.color+';--card-tint:'+g.tint+'"><button class="video-thumb" data-play="'+v.id+'" aria-label="뮤직비디오 재생: '+esc(v.title)+'"><img src="'+v.thumbnail+'" alt="" loading="lazy"><span class="play-mark">▶</span></button><div class="official-video-info"><span class="video-source">'+esc(v.group)+' · OFFICIAL MV</span><strong>'+esc(v.title)+'</strong><a href="'+v.link+'" target="_blank" rel="noopener">YouTube에서 보기 ↗</a></div></article>';}).join("");
}
$("video-groups").addEventListener("click",e=>{const b=e.target.closest("[data-group]");if(!b)return;const n=b.dataset.group;selected.has(n)?selected.delete(n):selected.add(n);renderGroups();renderVideos();});
$("daily-pick").addEventListener("click",e=>{const b=e.target.closest("[data-daily-play]");if(!b)return;const id=b.dataset.dailyPlay;const frame=document.createElement("iframe");frame.src="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1";frame.title="오늘의 추천 공식 뮤직비디오";frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";frame.allowFullscreen=true;b.replaceWith(frame);});
$("video-list").addEventListener("click",e=>{const b=e.target.closest("[data-play]");if(!b)return;const id=b.dataset.play;const frame=document.createElement("iframe");frame.src="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1";frame.title="Official music video";frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";frame.allowFullscreen=true;b.replaceWith(frame);});
$("refresh-videos").addEventListener("click",renderVideos);
$("random-video").addEventListener("click",()=>{const list=VIDEOS.filter(v=>selected.has(v.group));if(!list.length){alert("그룹을 하나 이상 선택해 주세요.");return;}const v=list[Math.floor(Math.random()*list.length)];window.open(v.link,"_blank","noopener");});
anniversaryData=OSHI_MEMBERS;renderGroups();renderChannels();renderVideos();renderDailyPick();initSharedTheme();

})();
