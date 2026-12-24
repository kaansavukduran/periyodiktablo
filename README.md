# Periyodik Tablo

[İlk dersi aç](https://kaansavukduran.github.io/periyodiktablo/#/temel/atom-nedir) · [118 elementi keşfet](https://kaansavukduran.github.io/periyodiktablo/#/tablo) · [Ezber çalış](https://kaansavukduran.github.io/periyodiktablo/#/tablo/calis) · [Molekül kur](https://kaansavukduran.github.io/periyodiktablo/#/sandbox/molekul)

**Kimyanın Temeli** bölümünde hidrojenle başla. Elektronu çıkar ve yükteki değişime bak. Protonu değiştirince hangi element oluşuyor? Her dersin sonunda üç soruyu yanıtla. Dersler menüsünden 12 üniteye ve 60 derse ulaşabilirsin.

**Periyodik Tablo** bölümünde bir elementi seç. Renkler element sınıflarını, satırlar periyotları ve sütunlar grupları gösterir. Çalış sekmesinde önce beşer beşer ilk 20 elementi öğren. Simge, ad, atom numarası ve konum soruları ayrı izlenir. Bir beceri üç ayrı planlı tekrarda doğru yanıtlanınca öğrenilmiş sayılır. Aralıklar 1, 3, 7, 14 ve 30 gündür.

**Sandbox** içinde su yapmak için H, O, H ekle. O ile birinci H'yi, sonra O ile ikinci H'yi seç. 3B incele ile modeli döndür. Formül ekranında `H2O`, `H2O2` ve `2H2O` yazıp sayılara dokun. Sülfat için `SO4^2-` yaz. Deney bölümünde basınç ile kaynama noktası arasındaki ilişkiyi incele.

## Kayıt ve sınırlar

İlerleme ve molekül kayıtları bu tarayıcıda tutulur. Yardım menüsünden JSON yedeği taşıyabilirsin. İki cihaz arasında otomatik eşitleme yoktur. İlk çevrimiçi yüklemede önbellek tamamlandıktan sonra aynı tarayıcıda çevrimdışı kullanılabilir.

Atomlar, bağlar ve tanecik hareketleri öğretim için basitleştirilmiştir. Katalogdaki 33 modelin 3B geometrisi idealleştirilmiştir. WebGL açılamadığında 2B görünüm korunur. Çizilen her yapı kararlı olmayabilir. 12 tepkime hazır örneklerden oluşur. Gerçek deney koşulları, tepkime hızı, rastgele karışımların ürünleri ve güvenli laboratuvar uygulamaları bu modellerden çıkarılamaz.

## Geliştirme

Node.js 24 kullanılır.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Üretim önizlemesi çalışırken ayrı bir terminalde tarayıcı testi çalıştırılabilir.

```sh
npx playwright install chromium
SITE=http://127.0.0.1:4173/ OFFLINE=1 npm run check:browser
```

Yüklü bir Chromium kullanmak için `CHROMIUM` değişkenine çalıştırılabilir dosya yolunu ver. `SHOTS=1` seçeneği Linux'ta /tmp dizinine görüntü kaydeder. Derleme, göreli varlık adresleri ve hash tabanlı bağlantılar kullanır. main dalına gelen değişiklikler GitHub Actions testlerinden sonra Pages'e yayımlanır.

[Veriler, lisanslar ve bilimsel notlar](CREDITS.md)
