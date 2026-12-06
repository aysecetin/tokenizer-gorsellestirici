# BPE Tokenizer Görselleştirici

Bir tokenizer'ın sözlüğü nasıl öğrendiğini adım adım gösteren küçük bir araç. Kaydırıcıyla birleşmeleri tek tek uygulayın, cümlenin tokenlara nasıl bölündüğünü görün.

React + TypeScript + Vite. BPE çekirdeği (`src/bpe.ts`) arayüzden bağımsızdır ve Vitest ile test edilir.

```bash
npm install
npm run dev     # geliştirme
npm test        # testler: npx vitest run
npm run build
```

Sade bir BPE'dir: karakter düzeyinde çalışır, Türkçe kurallarıyla küçük harfe çevirir. Gerçek modeller bayt düzeyinde ve çok büyük metinlerle eğitilir.
