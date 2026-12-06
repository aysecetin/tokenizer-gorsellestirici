# BPE Tokenizer Visualizer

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

The tests cover merge order, determinism, unknown characters, id consistency and Turkish `I`/`ı` lowercasing.

---

## Türkçe

**Bir tokenizer'ın sözlüğünü nasıl öğrendiğini adım adım izleyin.** Bir cümle yazın, kaydırıcıyı oynatın: sıfır birleşmede cümle tek tek harflere ayrılır, en sık geçen harf çiftleri birleştikçe giderek daha büyük kelime parçalarına dönüşür.

[Medium'daki tokenizer yazı serimin](https://medium.com/@aysecetin) interaktif eşlikçisi olarak yaptım.

- **Eğitimi kaydırın:** Kaydırıcı, öğrenilen ilk *k* birleşmeyi uygular ve son birleşmeyi gösterir.
- **Sonucu modelin gözüyle okuyun:** Her token sözlük id'siyle görünür. Token sayısı, karakter sayısı ve karakter/token oranı da var.
- **Eğitim metnini değiştirin:** Birleşmeler anında yeniden öğrenilir.
- **Bilinmeyen karakterler:** Eğitimde görülmemiş karakter `<unk>` (id 0) olur ve kırmızı çerçeve alır.

Bu bilinçli olarak sade bir BPE'dir: bayt değil karakter düzeyinde çalışır ve küçük bir Türkçe metinle eğitilir. Gerçek modeller bayt düzeyinde, çok büyük metinlerle eğitilir. Çalıştırmak için yukarıdaki komutlar yeterli.
