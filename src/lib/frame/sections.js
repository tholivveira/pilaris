/** Numera, na ordem, os blocos marcados com `numbered`. */
export function numberSections(blocks) {
  let section = 0;
  return blocks.map((block) => {
    if (!block.numbered) return block;
    section += 1;
    return { ...block, heading: `${section}. ${block.heading}` };
  });
}