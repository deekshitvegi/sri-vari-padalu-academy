import { Fragment } from "react";

/**
 * Wraps each word in spans so scroll animations can move words one by one.
 * React renders the spans, so animation code never rewrites text React owns.
 * With `mask`, each word sits in a clipping box for rise-up reveals.
 * With `chars`, each letter gets its own span for letter-by-letter scenes; the letters are hidden
 * from assistive technology and the plain text is given once instead.
 */
export function SplitWords({ text, mask = true, chars = false }: { text: string; mask?: boolean; chars?: boolean }) {
  const words = text.split(/\s+/).filter(Boolean);
  if (chars) return <><span className="sr-only">{text}</span><span className="split-chars" aria-hidden="true">{words.map((word, index) => <Fragment key={index}>
    <span className="word">{Array.from(word).map((letter, position) => <span className="char" key={position}>{letter}</span>)}</span>
    {index < words.length - 1 ? " " : null}
  </Fragment>)}</span></>;
  return <>{words.map((word, index) => <Fragment key={index}>
    {mask ? <span className="word-mask"><span className="word">{word}</span></span> : <span className="word">{word}</span>}
    {index < words.length - 1 ? " " : null}
  </Fragment>)}</>;
}
