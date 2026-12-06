import { useMemo, useState } from 'react'
import { encode, train, WORD_START } from './bpe'
import './App.css'

const SAMPLE_CORPUS = `ev evler evde evlerde evimiz evlerimiz
kitap kitaplar kitapta kitaplarda kitabımız kitaplarımız
okul okullar okulda okullarda okulumuz okullarımız
göz gözler gözlük gözlükler gözlükçü gözlükçüler
araba arabalar arabada arabalarda arabamız arabalarımız
güzel güzeller güzelce güzelleşmek güzelleştirmek
çalış çalışmak çalışkan çalışkanlar çalışanlar çalıştırmak
ev kitap okul göz araba çalışmak güzel evde kitapta okulda`

const palette = 6

export default function App() {
  const [corpus, setCorpus] = useState(SAMPLE_CORPUS)
  const [input, setInput] = useState('Evlerimizde kitaplarımızı okuyoruz')
  const [step, setStep] = useState<number | null>(null)

  const model = useMemo(() => train(corpus, 200), [corpus])
  const k = Math.min(step ?? model.merges.length, model.merges.length)
  const words = useMemo(() => encode(input, model, k), [input, model, k])
  const tokenCount = words.reduce((n, w) => n + w.length, 0)
  const charCount = words.reduce((n, w) => n + w.reduce((m, t) => m + Array.from(t.text).length, 0), 0)
  const lastMerge = k > 0 ? model.merges[k - 1] : null

  const flat = words.flat()
  return (
    <main>
      <header>
        <h1>BPE Tokenizer Görselleştirici</h1>
        <p>
          Bir tokenizer'ın sözlüğü nasıl öğrendiğini adım adım izleyin. Kaydırıcıyı oynatın: en sık geçen
          harf çiftleri tek tek birleşir ve cümleniz daha az, daha büyük parçaya bölünür.
        </p>
      </header>

      <section aria-labelledby="h-input">
        <h2 id="h-input">1. Tokenlaştırılacak metin</h2>
        <label className="sr-only" htmlFor="input">Metin</label>
        <input id="input" value={input} onChange={(e) => setInput(e.target.value)} />
      </section>

      <section aria-labelledby="h-slider">
        <h2 id="h-slider">2. Kaç birleşme uygulansın?</h2>
        <div className="slider-row">
          <input
            type="range"
            aria-label="Uygulanan birleşme sayısı"
            min={0}
            max={model.merges.length}
            value={k}
            onChange={(e) => setStep(Number(e.target.value))}
          />
          <output>{k} / {model.merges.length}</output>
        </div>
        <p className="hint" aria-live="polite">
          {lastMerge ? (
            <>
              Son birleşme: <code>{show(lastMerge.left)}</code> + <code>{show(lastMerge.right)}</code> →{' '}
              <code>{show(lastMerge.merged)}</code> ({lastMerge.count} kez geçiyor)
            </>
          ) : (
            'Henüz birleşme yok: her karakter ayrı bir token.'
          )}
        </p>
      </section>

      <section aria-labelledby="h-out">
        <h2 id="h-out">3. Sonuç</h2>
        <div className="stats">
          <span><strong>{tokenCount}</strong> token</span>
          <span><strong>{charCount}</strong> karakter</span>
          <span><strong>{tokenCount ? (charCount / tokenCount).toFixed(2) : '–'}</strong> karakter/token</span>
        </div>
        <ul className="tokens" aria-label="Tokenlar">
          {flat.map((t, i) => (
            <li key={i} className={`c${i % palette}${t.id === 0 ? ' unk' : ''}`}>
              <span className="txt">{show(t.text)}</span>
              <span className="id">{t.id}</span>
            </li>
          ))}
        </ul>
        <p className="hint">
          <code>{WORD_START}</code> kelimenin başlangıcını gösterir. Kırmızı çerçeveli token, eğitim
          metninde hiç görülmemiş bir karakterdir (<code>&lt;unk&gt;</code>, id 0).
        </p>
      </section>

      <div className="two">
        <section aria-labelledby="h-corpus">
          <h2 id="h-corpus">Eğitim metni</h2>
          <p className="hint">Değiştirin: öğrenilen birleşmeler hemen değişir.</p>
          <label className="sr-only" htmlFor="corpus">Eğitim metni</label>
          <textarea id="corpus" rows={10} value={corpus} onChange={(e) => { setCorpus(e.target.value); setStep(null) }} />
        </section>

        <section aria-labelledby="h-merges">
          <h2 id="h-merges">Öğrenilen birleşmeler</h2>
          <ol className="merges">
            {model.merges.map((m, i) => (
              <li key={i} className={i === k - 1 ? 'active' : i >= k ? 'future' : ''}>
                <code>{show(m.left)}</code> + <code>{show(m.right)}</code> → <code>{show(m.merged)}</code>
                <span className="n">{m.count}×</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <footer>
        Sade bir BPE: karakter düzeyinde, küçük harfe çevirerek (Türkçe İ/ı kuralıyla). Gerçek modeller
        bayt düzeyinde ve çok daha büyük metinlerle çalışır.
      </footer>
    </main>
  )
}

function show(s: string) {
  return s.replace(WORD_START, '▁')
}
