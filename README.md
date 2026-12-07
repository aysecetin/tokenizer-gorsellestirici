# BPE Tokenizer Visualizer

[![CI](https://github.com/aysecetin/tokenizer-gorsellestirici/actions/workflows/ci.yml/badge.svg)](https://github.com/aysecetin/tokenizer-gorsellestirici/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-8-brightgreen)

**Watch a tokenizer learn its vocabulary, one merge at a time.** Type a Turkish sentence, drag the slider, and see it fall apart into single characters at zero merges and grow into whole word pieces as the most frequent character pairs get merged.

**[Live demo](https://aysecetin.github.io/tokenizer-gorsellestirici/)** · *[Türkçe açıklama aşağıda](#türkçe)*

<p align="center"><img src="docs/screenshot.png" width="720" alt="The visualizer: a sentence split into colored tokens with their ids, a merge slider at 60 of 60, and the list of learned merges"></p>

Built as the interactive companion to my Medium series on how language models see Turkish ([profile](https://medium.com/@aysecetin)). Stack: React 19, TypeScript, Vite, Vitest. No runtime dependencies besides React.

## What you can do

- **Scrub through training.** The slider applies the first *k* learned merges. The line under it names the latest one, for example `l` + `e` → `le` (seen 9 times).
- **Read the result like a model would.** Every token is shown with its vocabulary id, plus token count, character count and characters per token, the number that tells you how well a tokenizer fits a language.
- **Change the training text.** Edit the corpus and the merges are relearned instantly. Feed it only English and Turkish suffixes stop forming; feed it more Turkish and `lar`, `imiz` and `de` appear.
- **See unknown characters.** A character never seen in training becomes `<unk>` (id 0) and gets a red outline. In the default sentence that is the `y` of `okuyoruz`.

## How the algorithm works

1. Lowercase the text with Turkish rules (`I` → `ı`, `İ` → `i`) and split it on whitespace.
2. Prefix each word with `▁` so a word start is distinct from a word-internal piece, then split into characters.
3. Count every adjacent pair across the corpus, weighted by word frequency.
4. Merge the most frequent pair into a new token and record it. Repeat.
5. To encode new text, replay the recorded merges in the order they were learned.

Ids are assigned as `<unk>` = 0, then the base characters, then merges in the order learned, so a token's id also tells you roughly when it was born.

The core lives in [`src/bpe.ts`](src/bpe.ts) and knows nothing about React. The interface in [`src/App.tsx`](src/App.tsx) only calls `train` and `encode`.

## Decisions and limitations

- **Character level, not byte level.** Real tokenizers (GPT-style) start from bytes, so they can encode any input. This one starts from characters, which keeps the picture readable but needs `<unk>`. The trade-off is deliberate: this is a teaching tool.
- **Training stops when no pair repeats.** A pair seen once teaches nothing about the language, so training ends early instead of memorising the corpus. With the sample text that is 60 merges.
- **Deterministic ties.** When two pairs are equally frequent, the lexicographically smaller wins, so the same corpus always gives the same vocabulary. There is a test for it.
- **Small corpus.** The sample is a few dozen Turkish words, enough to show suffix learning (`lar`, `imiz`, `de`) but nothing like real subword statistics. Merges are capped at 200 and relearned on every edit, which is instant at this size and would need a worker for a large corpus.
- **No pre-tokenisation rules.** Punctuation stays attached to words. Production tokenizers split it with a regex first.

## Run it

```bash
npm install
npm run dev      # development server
npm test         # BPE unit tests (8)
npm run build    # type-check and production build
```

Every push to `main` runs the tests and deploys the site to GitHub Pages ([`deploy.yml`](.github/workflows/deploy.yml)).

The tests cover merge order, determinism, unknown characters, id consistency and Turkish `I`/`ı` lowercasing.

---

## Türkçe

**Bir tokenizer'ın sözlüğünü nasıl öğrendiğini adım adım izleyin.** Bir Türkçe cümle yazın, kaydırıcıyı oynatın: sıfır birleşmede cümle tek tek harflere ayrılır, en sık geçen harf çiftleri birleştikçe giderek daha büyük kelime parçalarına dönüşür. Örneğin varsayılan cümle (`Evlerimizde kitaplarımızı okuyoruz`) 35 tokenla başlar, 60 birleşmeden sonra 14 tokena iner.

[Medium'daki tokenizer yazı serimin](https://medium.com/@aysecetin) interaktif eşlikçisi olarak yaptım. Yığın: React 19, TypeScript, Vite ve Vitest. React dışında çalışma zamanı bağımlılığı yok.

### Neler yapabilirsiniz

- **Eğitimi kaydırın.** Kaydırıcı, öğrenilen ilk *k* birleşmeyi uygular. Altındaki satır en son birleşmeyi ve eğitim metninde kaç kez geçtiğini gösterir, örneğin `l` + `e` → `le` (9 kez).
- **Sonucu modelin gözüyle okuyun.** Her token sözlük id'siyle birlikte görünür. Token sayısı, karakter sayısı ve karakter/token oranı da var. Bu oran, bir tokenizer'ın bir dile ne kadar uyduğunu gösteren sayıdır.
- **Eğitim metnini değiştirin.** Metni düzenleyince birleşmeler anında yeniden öğrenilir. Eğitim metnine daha çok Türkçe ekledikçe `lar`, `imiz`, `de` gibi ekler ve kökler oluşmaya başlar.
- **Bilinmeyen karakterleri görün.** Eğitimde hiç görülmemiş bir karakter `<unk>` (id 0) olur ve kırmızı çerçeve alır. Varsayılan cümlede bu, `okuyoruz` kelimesindeki `y` harfidir, çünkü örnek eğitim metninde `y` yoktur.

### Algoritma nasıl çalışıyor

1. Metin Türkçe kurallarıyla küçük harfe çevrilir (`I` → `ı`, `İ` → `i`) ve boşluklardan kelimelere bölünür.
2. Her kelimenin başına `▁` eklenir. Böylece kelime başı ile kelime ortasındaki parça birbirinden ayrılır. Sonra kelime karakterlerine bölünür.
3. Metindeki bitişik her çift, kelime sıklığıyla ağırlıklandırılarak sayılır.
4. En sık geçen çift yeni bir token olarak birleştirilir ve kaydedilir. Bu adım tekrarlanır.
5. Yeni bir metni kodlamak için kaydedilen birleşmeler, öğrenildikleri sırayla uygulanır.

Id'ler şöyle verilir: `<unk>` = 0, ardından tek karakterler, ardından birleşmeler öğrenilme sırasıyla. Yani bir tokenın id'si, kabaca ne zaman doğduğunu da söyler.

Çekirdek [`src/bpe.ts`](src/bpe.ts) dosyasındadır ve React'ten habersizdir. [`src/App.tsx`](src/App.tsx) yalnızca `train` ve `encode` fonksiyonlarını çağırır.

### Kararlar ve sınırlar

- **Bayt değil, karakter düzeyi.** Gerçek tokenizer'lar (GPT tarzı) baytlardan başlar, bu yüzden her girdiyi kodlayabilir. Burada karakterlerden başlıyorum: görüntü okunaklı kalıyor ama `<unk>` gerekiyor. Bu bilinçli bir tercih, çünkü amaç öğretmek.
- **Hiçbir çift tekrar etmediğinde eğitim durur.** Bir kez görülen çift dil hakkında bir şey öğretmez. Eğitim, metni ezberlemek yerine erken biter. Örnek metinle bu 60 birleşmedir.
- **Eşitlikte deterministik sonuç.** İki çift eşit sıklıktaysa sözlük sırasına göre küçük olan kazanır. Aynı metin her seferinde aynı sözlüğü verir. Bunun için bir test var.
- **Küçük eğitim metni.** Örnek metin birkaç düzine Türkçe kelimeden oluşur. Ek öğrenmeyi (`lar`, `imiz`, `de`) göstermeye yeter ama gerçek alt kelime istatistiğine yaklaşmaz. Birleşme sayısı 200 ile sınırlı ve her düzenlemede baştan öğrenilir. Bu boyutta anlık, büyük bir metinde bir worker gerekir.
- **Ön tokenizasyon kuralı yok.** Noktalama kelimeye bitişik kalır. Üretimdeki tokenizer'lar önce bir düzenli ifadeyle bunları ayırır.

### Çalıştırma

```bash
npm install
npm run dev      # geliştirme sunucusu
npm test         # BPE birim testleri (8)
npm run build    # tip denetimi ve üretim derlemesi
```

`main`'e her gönderimde testler çalışır ve site GitHub Pages'e yayınlanır ([`deploy.yml`](.github/workflows/deploy.yml)).

Testler birleşme sırasını, deterministikliği, bilinmeyen karakterleri, id tutarlılığını ve Türkçe `I`/`ı` küçültmesini kapsar.
