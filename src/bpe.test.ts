import { describe, expect, it } from 'vitest'
import { buildVocab, encode, train } from './bpe'

const corpus = 'evler evde evlerde ev kitap kitaplar kitaplarda kitap ev evler'

describe('bpe', () => {
  it('en sık çifti ilk birleştirir', () => {
    const m = train(corpus, 3)
    expect(m.merges[0].count).toBeGreaterThanOrEqual(m.merges[1].count)
  })

  it('sonuç deterministik', () => {
    expect(train(corpus, 10)).toEqual(train(corpus, 10))
  })

  it('0 birleşmede her karakter ayrı token', () => {
    const m = train(corpus, 10)
    const t = encode('ev', m, 0)[0].map((x) => x.text)
    expect(t).toEqual(['▁', 'e', 'v'])
  })

  it('tam birleşmede sık kelime tek parçaya yaklaşır', () => {
    const m = train(corpus, 50)
    const few = encode('evler', m)[0].length
    const many = encode('evler', m, 0)[0].length
    expect(few).toBeLessThan(many)
  })

  it('bilinmeyen karakter <unk> (id 0) olur', () => {
    const m = train(corpus, 10)
    expect(encode('ev9', m)[0].at(-1)).toEqual({ text: '9', id: 0 })
  })

  it('id\'ler sözlükle tutarlı', () => {
    const m = train(corpus, 10)
    const v = buildVocab(m)
    for (const tok of encode('evlerde', m).flat()) expect(v.get(tok.text)).toBe(tok.id)
  })

  it('tek geçen çiftleri öğrenmez, kendiliğinden durur', () => {
    expect(train('ab', 100).merges).toHaveLength(0)
  })

  it('Türkçe büyük İ/I küçültmesi', () => {
    const m = train('IŞIK', 0)
    expect(m.baseVocab).toContain('ı')
  })
})
