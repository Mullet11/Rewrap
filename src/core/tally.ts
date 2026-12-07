export interface TallyEntry<K> {
  key: K;
  count: number;
  /** Urutan kejadian saat key ini mencapai jumlahnya yang sekarang. */
  reachedAt: number;
}

/**
 * Penghitung dengan aturan seri dari rencana: kalau jumlahnya sama, yang menang
 * adalah yang lebih dulu mencapai angka itu secara kronologis.
 */
export class Tally<K> {
  private readonly entriesByKey = new Map<K, TallyEntry<K>>();

  /** order harus naik mengikuti urutan pesan. */
  add(key: K, order: number): void {
    const entry = this.entriesByKey.get(key);
    if (entry) {
      entry.count += 1;
      entry.reachedAt = order;
    } else {
      this.entriesByKey.set(key, { key, count: 1, reachedAt: order });
    }
  }

  get(key: K): number {
    return this.entriesByKey.get(key)?.count ?? 0;
  }

  get size(): number {
    return this.entriesByKey.size;
  }

  /** Semua entri, terbanyak dulu. Seri diurutkan dari yang lebih dulu mencapai jumlahnya. */
  ranked(): TallyEntry<K>[] {
    return [...this.entriesByKey.values()].sort(
      (a, b) => b.count - a.count || a.reachedAt - b.reachedAt,
    );
  }

  top(): TallyEntry<K> | null {
    let best: TallyEntry<K> | null = null;
    for (const entry of this.entriesByKey.values()) {
      if (
        best === null ||
        entry.count > best.count ||
        (entry.count === best.count && entry.reachedAt < best.reachedAt)
      ) {
        best = entry;
      }
    }
    return best;
  }
}
