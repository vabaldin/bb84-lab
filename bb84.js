"use strict";

const BB84 = (() => {
  function expectedQber(interception, noise) {
    const attackError = interception / 4;
    return attackError * (1 - noise) + (1 - attackError) * noise;
  }

  function simulate({ count, interception, noise, sampleFraction }, random = Math.random) {
    const bit = () => Number(random() < 0.5);
    const measure = (value, preparedBasis, measurementBasis) =>
      preparedBasis === measurementBasis ? value : bit();

    const sifted = [];
    const trace = [];
    for (let index = 0; index < count; index++) {
      const alice = bit();
      const aliceBasis = bit();
      const bobBasis = bit();
      const intercepted = random() < interception;
      const sentBasis = intercepted ? bit() : aliceBasis;
      const sentBit = intercepted ? measure(alice, aliceBasis, sentBasis) : alice;
      const flipped = random() < noise;
      const bob = measure(sentBit ^ Number(flipped), sentBasis, bobBasis);
      const kept = aliceBasis === bobBasis;
      const row = { index: index + 1, alice, aliceBasis, bob, bobBasis, intercepted, sentBasis, kept };
      if (trace.length < 16) trace.push(row);
      if (kept) sifted.push(row);
    }

    const sampleSize = Math.round(sifted.length * sampleFraction);
    let sampleErrors = 0;
    for (let i = 0; i < sampleSize; i++) {
      const j = i + Math.floor(random() * (sifted.length - i));
      [sifted[i], sifted[j]] = [sifted[j], sifted[i]];
      const { alice, bob } = sifted[i];
      sampleErrors += Number(alice !== bob);
    }

    return {
      trace,
      siftedCount: sifted.length,
      sampleSize,
      sampleErrors,
      sampleQber: sampleSize ? sampleErrors / sampleSize : null,
      remainingCount: sifted.length - sampleSize
    };
  }

  return { simulate, expectedQber };
})();

if (typeof module !== "undefined") module.exports = BB84;
