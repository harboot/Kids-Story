// A film tells an older script at its own pace: [film seconds, story seconds] pairs,
// straight lines in between (and the last pace after the last pair).
export function timeMap(pairs) {
  return t => {
    let i = 1;
    while (i < pairs.length - 1 && t > pairs[i][0]) i++;
    const [a, from] = pairs[i - 1], [b, to] = pairs[i];
    return from + (to - from) * Math.max(0, Math.min(1, (t - a) / (b - a)));
  };
}
