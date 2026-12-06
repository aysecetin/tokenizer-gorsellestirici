// Basit BPE (Byte Pair Encoding). Karakter düzeyinde çalışır, kasıtlı olarak sade tutuldu.

export const WORD_START = '▁'
export const UNK = '<unk>'

export interface Merge {
  left: string
  right: string
  merged: string
  count: number // eğitim sırasında bu çiftin geçtiği toplam sayı
}

export interface Model {
  baseVocab: string[] // tek karakterlik başlangıç sözlüğü
  merges: Merge[]
}

export interface Token {
  text: string
  id: number
}

export function normalize(text: string): string {
  return text.toLocaleLowerCase('tr')
}

/** Metni kelimelere böler; her kelimenin başına "▁" ekler ve karakterlerine ayırır. */
export function splitWords(text: string): string[][] {
  return normalize(text)
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => [WORD_START, ...Array.from(w)])
}

function pairKey(a: string, b: string) {
  return a + '\u0000' + b
}

function mergeWord(word: string[], left: string, right: string): string[] {
  const out: string[] = []
  for (let i = 0; i < word.length; i++) {
    if (i < word.length - 1 && word[i] === left && word[i + 1] === right) {
      out.push(left + right)
      i++
    } else {
      out.push(word[i])
    }
  }
  return out
}

/** Korpus üzerinde en sık geçen çifti tekrar tekrar birleştirerek öğrenir. */
export function train(corpus: string, maxMerges: number): Model {
  // Aynı kelimeleri tekrar tekrar işlememek için kelime sıklıklarını tut.
  const freq = new Map<string, { word: string[]; n: number }>()
  for (const w of splitWords(corpus)) {
    const k = w.join('\u0001')
    const e = freq.get(k)
    if (e) e.n++
    else freq.set(k, { word: w, n: 1 })
  }

  const baseVocab = Array.from(
    new Set(Array.from(freq.values()).flatMap((e) => e.word)),
  ).sort((a, b) => a.localeCompare(b, 'tr'))

  const words = Array.from(freq.values())
  const merges: Merge[] = []

  for (let step = 0; step < maxMerges; step++) {
    const counts = new Map<string, { l: string; r: string; n: number }>()
    for (const { word, n } of words) {
      for (let i = 0; i < word.length - 1; i++) {
        const k = pairKey(word[i], word[i + 1])
        const c = counts.get(k)
        if (c) c.n += n
        else counts.set(k, { l: word[i], r: word[i + 1], n })
      }
    }
    let best: { l: string; r: string; n: number } | null = null
    for (const c of counts.values()) {
      // Eşitlikte sözlük sırası: sonuç her çalıştırmada aynı olsun.
      if (
        !best ||
        c.n > best.n ||
        (c.n === best.n && pairKey(c.l, c.r) < pairKey(best.l, best.r))
      )
        best = c
    }
    if (!best || best.n < 2) break // tek seferlik çiftleri öğrenmenin faydası yok

    merges.push({ left: best.l, right: best.r, merged: best.l + best.r, count: best.n })
    for (const e of words) e.word = mergeWord(e.word, best.l, best.r)
  }

  return { baseVocab, merges }
}

/** Sözlük: <unk>, tek karakterler, sonra birleşmeler (öğrenildikleri sırayla). */
export function buildVocab(model: Model, upTo = model.merges.length): Map<string, number> {
  const vocab = new Map<string, number>()
  vocab.set(UNK, 0)
  for (const c of model.baseVocab) vocab.set(c, vocab.size)
  for (const m of model.merges.slice(0, upTo)) vocab.set(m.merged, vocab.size)
  return vocab
}

/** Metni, ilk `upTo` birleşme uygulanmış hâliyle tokenlara çevirir. */
export function encode(text: string, model: Model, upTo = model.merges.length): Token[][] {
  const vocab = buildVocab(model, upTo)
  const merges = model.merges.slice(0, upTo)
  return splitWords(text).map((word) => {
    let w = word
    for (const m of merges) w = mergeWord(w, m.left, m.right)
    return w.map((t) => (vocab.has(t) ? { text: t, id: vocab.get(t)! } : { text: t, id: 0 }))
  })
}
