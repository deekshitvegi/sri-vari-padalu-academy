import { Fragment } from "react";

/**
 * Wraps each word in spans so scroll animations can move words one by one.
 * React renders the spans, so animation code never rewrites text React owns.
 * With `mask`, each word sits in a clipping box for rise-up reveals.
 */
export function SplitWords({ text, mask = true }: { text: string; mask?: boolean }) {
  const words = text.split(/\s+/).filter(Boolean);
  return <>{words.map((word, index) => <Fragment key={index}>
    {mask ? <span className="word-mask"><span className="word">{word}</span></span> : <span className="word">{word}</span>}
    {index < words.length - 1 ? " " : null}
  </Fragment>)}</>;
}
