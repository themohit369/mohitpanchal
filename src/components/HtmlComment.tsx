import { useEffect, useRef } from 'react';

/**
 * Injects an actual HTML comment node (<!-- ... -->) into the DOM,
 * used to transparently document conflicts between Portfolio (A) and Resume (B).
 */
export function HtmlComment({ text }: { text: string }) {
  const anchorRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor || !anchor.parentNode) return;
    const commentNode = document.createComment(` ${text} `);
    anchor.parentNode.insertBefore(commentNode, anchor);
    return () => {
      if (commentNode.parentNode) {
        commentNode.parentNode.removeChild(commentNode);
      }
    };
  }, [text]);

  return <span ref={anchorRef} hidden aria-hidden="true" />;
}
