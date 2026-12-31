import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Clock3,
  Copy,
  Highlighter,
  Lightbulb,
  List,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Search,
  X,
} from 'lucide-react';

const sectionMarkerPattern = /^SECTION\s+(\d+(?:\.\d+)+)$/i;
const topicMarkerPattern = /^TOPIC\s+\d+(?:\.\d+)?$/i;
const calloutPattern = /^(Exam Tip|Key Facts?|HOW TO USE)\s*:\s*(.*)$/i;
const namedHeadingPattern = /^(Overview|Background(?:\s*\/\s*Causes)?|Causes|Results?(?:\s*\/\s*[^:]+)?|Key Provisions|Key Inventions(?:\s*&\s*Events)?|Major Ethnic Groups by Population|Industrial Highlights)\b/i;
const headingContinuationPattern = /(?:\b(?:of|on|the|and|to|for|with|in|from|about|physical)\b|[,&:]|(?:र|को|का|की|मा|बाट|तथा))$/iu;
const storagePrefix = 'loksewa-study-reader';

function joinWrappedLines(first, second) {
  if (/[a-z]-$/.test(first) && /^[a-z]/.test(second)) {
    return `${first.slice(0, -1)}${second}`;
  }

  return `${first} ${second}`;
}

function splitStudyPoints(text) {
  const points = [];
  let pointStart = 0;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const isSentenceMark = character === '।' || character === '!' || character === '?';
    const isEnglishPeriod = character === '.';

    if (!isSentenceMark && !isEnglishPeriod) {
      continue;
    }

    let nextCharacterIndex = index + 1;
    while (/\s/.test(text[nextCharacterIndex] ?? '')) {
      nextCharacterIndex += 1;
    }

    if (nextCharacterIndex >= text.length) {
      continue;
    }

    if (isEnglishPeriod) {
      const nextCharacter = text[nextCharacterIndex];
      const isDecimalPoint = /\d/.test(text[index - 1] ?? '') && /\d/.test(nextCharacter);
      const currentPoint = text.slice(pointStart, index + 1).trim();
      const isAbbreviation = /\b(?:e\.g|i\.e|u\.s|u\.k|mr|mrs|ms|dr|prof|etc|approx|no|mt|st|ft|vs|fig|vol|gen|col|lt|sgt|jr|sr|dept|est)\.$/i.test(currentPoint);
      const isInitialism = /(?:^|[\s(])(?:[A-Za-z]\.){1,}$/.test(currentPoint)
        || /^[A-Za-z]\./.test(text.slice(nextCharacterIndex, nextCharacterIndex + 2));
      const beginsNewSentence = /[A-Z\u0900-\u097F]/.test(nextCharacter);

      if (isDecimalPoint || isAbbreviation || !beginsNewSentence) {
        continue;
      }
    }

    const point = text.slice(pointStart, index + 1).trim();
    if (point) {
      points.push(point);
    }
    pointStart = nextCharacterIndex;
    index = nextCharacterIndex - 1;
  }

  const remainingPoint = text.slice(pointStart).trim();
  if (remainingPoint) {
    points.push(remainingPoint);
  }

  return points;
}

function classifyHeading(line, pendingSection = null) {
  if (pendingSection) {
    return { level: 2, label: pendingSection, title: line };
  }

  const chapterHeading = line.match(/^Chapter\s+(\d+(?:\.\d+)?)(?:\s*[—–-]\s*|\s+)(.+?)(:)?$/i);
  if (chapterHeading) {
    return {
      level: 2,
      label: chapterHeading[1],
      title: chapterHeading[2],
      continues: Boolean(chapterHeading[3]),
    };
  }

  const nestedNumberedHeading = line.match(/^((?:[\p{N}]{1,2}\.){2,3}[\p{N}]{1,2})\s+(.+)$/iu);
  if (nestedNumberedHeading && line.length <= 120) {
    return {
      level: 2,
      label: nestedNumberedHeading[1],
      title: nestedNumberedHeading[2],
      continues: headingContinuationPattern.test(nestedNumberedHeading[2]),
    };
  }

  const numberedHeading = line.match(/^((?:[\p{N}]+(?:\.[\p{N}]+)*[a-z]?)\.)\s+(.+)$/iu);
  if (numberedHeading && line.length <= 100 && !/[.!?]$/.test(line)) {
    const isSubheading = /[a-z]\.$/i.test(numberedHeading[1]) || /^[०-९]/u.test(numberedHeading[1]);

    return {
      level: isSubheading ? 3 : 2,
      label: numberedHeading[1].slice(0, -1),
      title: numberedHeading[2],
    };
  }

  const letterHeading = line.match(/^([A-D])\.\s+(.+)$/);
  if (letterHeading && line.length <= 110) {
    return { level: 3, label: letterHeading[1], title: letterHeading[2] };
  }

  if (namedHeadingPattern.test(line) && line.length <= 90 && !/[.!?]$/.test(line)) {
    return { level: 3, label: null, title: line };
  }

  if (
    line.length <= 80 &&
    line.split('/').length === 2 &&
    /^[\p{L}\p{M}][\p{L}\p{M}\s&,'’–—-]{1,35}\s+\/\s+[A-Z][A-Za-z\s&/-]{1,35}$/u.test(line)
  ) {
    return { level: 3, label: null, title: line };
  }

  if (
    line.length <= 75 &&
    !line.includes('/') &&
    !/[,:;.!?]/.test(line) &&
    /^[\p{L}\p{M}][\p{L}\p{M}\s&,'’–—-]{1,55}\s+\([^)]{2,45}\)$/u.test(line)
  ) {
    return { level: 3, label: null, title: line };
  }

  if (
    line.length <= 75 &&
    /[A-Z]/.test(line) &&
    line === line.toLocaleUpperCase() &&
    !/[.!?:]$/.test(line)
  ) {
    return { level: 3, label: null, title: line };
  }

  return null;
}

function parseStudyContent(text) {
  const blocks = [];
  let paragraph = '';
  let tableRows = [];
  let pendingSection = null;
  let continuation = null;

  const flushParagraph = () => {
    if (paragraph) {
      blocks.push({ type: 'paragraph', text: paragraph });
      paragraph = '';
    }
  };

  const flushTable = () => {
    if (tableRows.length > 0) {
      blocks.push({ type: 'table', rows: tableRows });
      tableRows = [];
    }
  };

  const endContinuation = () => {
    continuation = null;
  };

  const appendContinuation = (line) => {
    if (continuation?.type === 'callout') {
      continuation.block.text = joinWrappedLines(continuation.block.text, line);
      return true;
    }

    if (continuation?.type === 'list') {
      const lastItemIndex = continuation.block.items.length - 1;
      continuation.block.items[lastItemIndex] = joinWrappedLines(
        continuation.block.items[lastItemIndex],
        line
      );
      return true;
    }

    if (continuation?.type === 'ranked-list') {
      const lastItemIndex = continuation.block.items.length - 1;
      continuation.block.items[lastItemIndex].text = joinWrappedLines(
        continuation.block.items[lastItemIndex].text,
        line
      );
      return true;
    }

    return false;
  };

  const lines = text.replace(/\r/g, '').split('\n');

  for (let index = 0; index < lines.length; index += 1) {
    let line = lines[index].replace(/\t/g, ' ').trim();

    if (!line) {
      flushParagraph();
      flushTable();
      endContinuation();
      continue;
    }

    if (topicMarkerPattern.test(line)) {
      flushParagraph();
      flushTable();
      endContinuation();
      continue;
    }

    const sectionMarker = line.match(sectionMarkerPattern);
    if (sectionMarker) {
      flushParagraph();
      flushTable();
      pendingSection = sectionMarker[1];
      endContinuation();
      continue;
    }

    const inlineBulletIndex = line.search(/[•●▪]\s*/);
    if (inlineBulletIndex > 0) {
      const title = line.slice(0, inlineBulletIndex).trim();
      const heading = classifyHeading(title, pendingSection);

      if (heading) {
        flushParagraph();
        flushTable();
        blocks.push({ type: 'heading', ...heading });
        pendingSection = null;
        endContinuation();
        line = line.slice(inlineBulletIndex).trim();
      }
    }

    const rankedRow = line.match(/^([\p{N}]{1,2})\s+([\p{L}])/u);
    const standaloneRank = line.match(/^([\p{N}]{1,2})$/u);
    if (rankedRow || standaloneRank) {
      flushParagraph();
      flushTable();
      let rankedList = blocks[blocks.length - 1];

      if (rankedList?.type !== 'ranked-list' || continuation?.block !== rankedList) {
        rankedList = { type: 'ranked-list', items: [] };
        blocks.push(rankedList);
      }

      const rank = (rankedRow ?? standaloneRank)[1];
      let itemText = rankedRow ? line.slice(rank.length).trim() : '';
      if (standaloneRank && lines[index + 1]?.trim()) {
        itemText = lines[index + 1].trim();
        index += 1;
      }
      rankedList.items.push({ rank, text: itemText });
      continuation = { type: 'ranked-list', block: rankedList };
      continue;
    }

    const isNumberedHeading =
      /^(?:Chapter\s+\d|[\p{N}]{1,2}(?:\.[\p{N}]{1,2}){0,3}[a-z]?\.)\s+/iu.test(line);
    const isLetterHeading = /^[A-D]\.\s+/.test(line);
    if (
      continuation?.type === 'ranked-list' &&
      !calloutPattern.test(line) &&
      !isNumberedHeading &&
      !isLetterHeading &&
      !namedHeadingPattern.test(line) &&
      !/^[•●▪◦]/.test(line) &&
      !line.includes('|')
    ) {
      appendContinuation(line);
      continue;
    }

    const heading = classifyHeading(line, pendingSection);
    if (heading) {
      const hasSectionMarker = Boolean(pendingSection);
      flushParagraph();
      flushTable();
      blocks.push({ type: 'heading', ...heading });
      pendingSection = null;
      endContinuation();

      const nextLine = lines[index + 1]?.trim();
      if (
        nextLine &&
        (heading.continues ||
          headingContinuationPattern.test(heading.title) ||
          (hasSectionMarker &&
            nextLine.length <= 35 &&
            (/^[a-z]/.test(nextLine) || /^[A-Z][a-z]+$/.test(nextLine))))
      ) {
        let continuedTitle = heading.title;
        while (
          index + 1 < lines.length &&
          lines[index + 1].trim() &&
          !/^[•●▪]/.test(lines[index + 1].trim()) &&
          !/[.!?:]$/.test(continuedTitle)
        ) {
          const followingLine = lines[index + 1].trim();
          const isTitleContinuation =
            /^[A-Z][a-zA-Z]*(?:\s|$)/.test(followingLine) ||
            (hasSectionMarker && /^[a-z\p{L}]/u.test(followingLine));
          if (!isTitleContinuation) {
            break;
          }
          continuedTitle = joinWrappedLines(continuedTitle, followingLine);
          index += 1;
          if (!headingContinuationPattern.test(continuedTitle)) {
            break;
          }
        }
        blocks[blocks.length - 1].title = continuedTitle;
      }
      continue;
    }

    const callout = line.match(calloutPattern);
    if (callout) {
      flushParagraph();
      flushTable();
      const block = {
        type: 'callout',
        label: callout[1].toLowerCase().startsWith('exam')
          ? 'Exam tip'
          : callout[1].toLowerCase().startsWith('key')
            ? 'Key facts'
            : 'Study guide',
        text: callout[2],
      };
      blocks.push(block);
      continuation = { type: 'callout', block };
      continue;
    }

    const bullet = line.match(/^[•●▪◦]\s*(.*)$/);
    if (bullet) {
      flushParagraph();
      flushTable();
      let listBlock = blocks[blocks.length - 1];

      if (listBlock?.type !== 'list' || continuation?.block !== listBlock) {
        listBlock = { type: 'list', items: [] };
        blocks.push(listBlock);
      }

      listBlock.items.push(bullet[1]);
      continuation = { type: 'list', block: listBlock };
      continue;
    }

    if (line.includes('|')) {
      flushParagraph();
      endContinuation();
      tableRows.push(line.split('|').map((cell) => cell.trim()).filter(Boolean));
      continue;
    }

    if (appendContinuation(line)) {
      continue;
    }

    flushTable();
    endContinuation();
    paragraph = paragraph ? joinWrappedLines(paragraph, line) : line;
  }

  flushParagraph();
  flushTable();

  return blocks;
}

function groupStudyBlocks(blocks) {
  const introduction = [];
  const groups = [];
  let currentGroup = null;

  blocks.forEach((block) => {
    if (block.type === 'heading' && block.level === 2) {
      if (currentGroup) {
        groups.push(currentGroup);
      }

      currentGroup = {
        id: `study-section-${groups.length + 1}`,
        label: block.label,
        title: block.title,
        blocks: [],
      };
      return;
    }

    if (currentGroup) {
      currentGroup.blocks.push(block);
    } else {
      introduction.push(block);
    }
  });

  if (currentGroup) {
    groups.push(currentGroup);
  }

  return { introduction, groups };
}

function isRankedTable(table, rankedList) {
  return (
    table?.type === 'table' &&
    table.rows.length === 1 &&
    /^(rank|no\.?)$/i.test(table.rows[0][0] ?? '') &&
    rankedList?.type === 'ranked-list'
  );
}

function splitRankedTableRow(item, columnCount) {
  const numericValues = Array.from(
    item.text.matchAll(/\d[\d,]*(?:\.\d+)?%?/g)
  );
  const cells = [item.rank];

  if (numericValues.length === 0) {
    cells.push(item.text);
  } else {
    cells.push(item.text.slice(0, numericValues[0].index).trim());
    numericValues.forEach((value, index) => {
      cells.push(value[0]);
      if (index === numericValues.length - 1) {
        const trailingText = item.text.slice(value.index + value[0].length).trim();
        if (trailingText) {
          cells.push(trailingText);
        }
      }
    });
  }

  while (cells.length < columnCount) {
    cells.push('');
  }

  if (cells.length > columnCount) {
    cells.splice(columnCount - 1, cells.length - columnCount + 1, cells.slice(columnCount - 1).join(' '));
  }

  return cells;
}

function blocksToPlainText(blocks) {
  return blocks
    .map((block) => {
      if (block.type === 'heading') {
        return [block.label, block.title].filter(Boolean).join(' ');
      }

      if (block.type === 'list') {
        return block.items.join('\n');
      }

      if (block.type === 'ranked-list') {
        return block.items.map((item) => `${item.rank}. ${item.text}`).join('\n');
      }

      if (block.type === 'callout') {
        return `${block.label}: ${block.text}`;
      }

      if (block.type === 'table') {
        return block.rows.map((row) => row.join(' | ')).join('\n');
      }

      return block.text;
    })
    .filter(Boolean)
    .join('\n\n');
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getHighlightSegments(text, query, savedHighlights) {
  const source = String(text ?? '');
  if (!source) {
    return [];
  }

  const ranges = [];
  const searchTerm = query.trim();
  const terms = [
    ...(searchTerm ? [{ value: searchTerm, kind: 'search' }] : []),
    ...savedHighlights.map((value) => ({ value: value.trim(), kind: 'saved' })),
  ];

  terms.forEach(({ value, kind }) => {
    if (value.length < 2) {
      return;
    }

    const pattern = new RegExp(escapeRegExp(value), 'gi');
    let match = pattern.exec(source);

    while (match !== null) {
      ranges.push({ start: match.index, end: match.index + match[0].length, kind });
      if (match.index === pattern.lastIndex) {
        pattern.lastIndex += 1;
      }
      match = pattern.exec(source);
    }
  });

  if (ranges.length === 0) {
    return [{ text: source, kind: null }];
  }

  ranges.sort((first, second) => first.start - second.start || second.end - first.end);

  const mergedRanges = [];
  ranges.forEach((range) => {
    const previous = mergedRanges[mergedRanges.length - 1];
    if (!previous || range.start >= previous.end) {
      mergedRanges.push({ ...range });
    } else if (range.end > previous.end) {
      previous.end = range.end;
    }
  });

  const segments = [];
  let cursor = 0;
  mergedRanges.forEach((range) => {
    if (range.start > cursor) {
      segments.push({ text: source.slice(cursor, range.start), kind: null });
    }
    segments.push({ text: source.slice(range.start, range.end), kind: range.kind });
    cursor = range.end;
  });

  if (cursor < source.length) {
    segments.push({ text: source.slice(cursor), kind: null });
  }

  return segments;
}

function renderHighlightedText(text, query, savedHighlights) {
  return getHighlightSegments(text, query, savedHighlights).map((segment, index) => {
    if (segment.kind === 'search') {
      return (
        <mark key={`search-${index}`} className="study-reader-search-hit">
          {segment.text}
        </mark>
      );
    }

    if (segment.kind === 'saved') {
      return (
        <mark key={`saved-${index}`} className="study-reader-user-mark">
          {segment.text}
        </mark>
      );
    }

    return <React.Fragment key={`text-${index}`}>{segment.text}</React.Fragment>;
  });
}

function renderLocalizedText(text, highlight) {
  return text.split(/([\u0900-\u097F]+)/u).map((part, index) => (
    /[\u0900-\u097F]/u.test(part)
      ? <span key={`ne-${index}`} lang="ne">{highlight(part)}</span>
      : <React.Fragment key={`text-${index}`}>{highlight(part)}</React.Fragment>
  ));
}

function renderBlocks(blocks, highlight = (text) => text) {
  return blocks.map((block, index) => {
    if (block.type === 'heading') {
      return (
        <h4 key={`heading-${index}`} className="study-reader-subheading">
          {block.label && (
            <span className="study-reader-subheading-label">{renderLocalizedText(block.label, highlight)}</span>
          )}
          {renderLocalizedText(block.title, highlight)}
        </h4>
      );
    }

    if (block.type === 'list') {
      return (
        <ul key={`list-${index}`} className="study-reader-list">
          {block.items.map((item, itemIndex) => (
            <li key={`${itemIndex}-${item.slice(0, 20)}`}>{renderLocalizedText(item, highlight)}</li>
          ))}
        </ul>
      );
    }

    if (block.type === 'ranked-list') {
      if (isRankedTable(blocks[index - 1], block)) {
        return null;
      }

      return (
        <ol key={`ranked-list-${index}`} className="study-reader-ranked-list">
          {block.items.map((item, itemIndex) => (
            <li key={`${item.rank}-${itemIndex}`}>
              <span>{item.rank}</span>
              <p>{renderLocalizedText(item.text, highlight)}</p>
            </li>
          ))}
        </ol>
      );
    }

    if (block.type === 'callout') {
      const isTip = block.label === 'Exam tip';

      return (
        <aside
          key={`callout-${index}`}
          className={`study-reader-callout ${isTip ? 'study-reader-callout-tip' : ''}`}
        >
          <span className="study-reader-callout-icon" aria-hidden="true">
            <Lightbulb size={18} />
          </span>
          <div>
            <p className="study-reader-callout-label">{renderLocalizedText(block.label, highlight)}</p>
            <ul className="study-reader-callout-points">
              {splitStudyPoints(block.text).map((point, pointIndex) => (
                <li key={pointIndex}>{renderLocalizedText(point, highlight)}</li>
              ))}
            </ul>
          </div>
        </aside>
      );
    }

    if (block.type === 'table') {
      const rankedList = blocks[index + 1];
      const hasRankedRows = isRankedTable(block, rankedList);
      const headers = block.rows[0] ?? [];
      const rows = hasRankedRows
        ? rankedList.items.map((item) => splitRankedTableRow(item, headers.length))
        : block.rows.slice(1);

      return (
        <div key={`table-${index}`} className="study-reader-table-wrap">
          <table className="study-reader-table">
            {headers.length > 0 && (
              <thead>
                <tr>
                  {headers.map((cell, cellIndex) => (
                    <th key={`header-${cellIndex}`} scope="col">{renderLocalizedText(cell, highlight)}</th>
                  ))}
                </tr>
              </thead>
            )}
            {rows.length > 0 && (
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={`row-${rowIndex}`}>
                    {row.map((cell, cellIndex) => (
                      <td key={`cell-${cellIndex}`}>{renderLocalizedText(cell, highlight)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      );
    }

    return (
      <ul key={`paragraph-${index}`} className="study-reader-prose-points">
        {splitStudyPoints(block.text).map((point, pointIndex) => {
          const label = point.match(/^([^:]{3,40}:)\s*(.*)$/);

          return (
            <li key={pointIndex}>
              {label ? (
                <>
                  <strong>{renderLocalizedText(label[1], highlight)}</strong>
                  {label[2] && <> {renderLocalizedText(label[2], highlight)}</>}
                </>
              ) : renderLocalizedText(point, highlight)}
            </li>
          );
        })}
      </ul>
    );
  });
}

function readStoredJson(key, fallback) {
  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function writeStoredJson(key, value) {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be unavailable (private mode or quota); features still work in memory.
  }
}

async function writeToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy textarea copy approach.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const didCopy = document.execCommand('copy');
    document.body.removeChild(textarea);
    return didCopy;
  } catch {
    return false;
  }
}

export default function StudyNoteContent({ content, noteKey = 'default' }) {
  const readerRef = useRef(null);
  const searchInputRef = useRef(null);
  const copyTimerRef = useRef(null);
  const lastScrollTargetRef = useRef('');
  const [fontSize, setFontSize] = useState(17);
  const [readingProgress, setReadingProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [closedSections, setClosedSections] = useState({});
  const [bookmarkedSections, setBookmarkedSections] = useState({});
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [savedHighlights, setSavedHighlights] = useState([]);
  const [pendingHighlight, setPendingHighlight] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMatchIndex, setSearchMatchIndex] = useState(0);
  const [searchMatchCount, setSearchMatchCount] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState('');
  const [focusMode, setFocusMode] = useState(false);
  const [copiedSectionId, setCopiedSectionId] = useState('');

  const bookmarkStorageKey = `${storagePrefix}:bookmarks:${noteKey}`;
  const highlightStorageKey = `${storagePrefix}:highlights:${noteKey}`;
  const blocks = useMemo(() => parseStudyContent(content), [content]);
  const { introduction, groups } = useMemo(() => groupStudyBlocks(blocks), [blocks]);
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 190));
  const searchTerm = searchQuery.trim();
  const bookmarkCount = groups.filter((group) => bookmarkedSections[group.id]).length;
  const visibleGroups = bookmarkedOnly && !searchTerm
    ? groups.filter((group) => bookmarkedSections[group.id])
    : groups;
  const allExpanded = visibleGroups.every((group) => closedSections[group.id] !== true);
  const highlight = useCallback(
    (text) => renderHighlightedText(text, searchTerm, savedHighlights),
    [searchTerm, savedHighlights]
  );

  useEffect(() => {
    setBookmarkedSections(readStoredJson(bookmarkStorageKey, {}));
    setSavedHighlights(readStoredJson(highlightStorageKey, []));
    setClosedSections({});
    setSearchQuery('');
    setSearchOpen(false);
    setSearchMatchIndex(0);
    setSearchMatchCount(0);
    setBookmarkedOnly(false);
    setPendingHighlight('');
    setActiveSectionId('');
    setFocusMode(false);
    lastScrollTargetRef.current = '';
  }, [bookmarkStorageKey, highlightStorageKey]);

  useEffect(() => {
    const updateScrollState = () => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress = scrollableHeight > 0
        ? Math.round((window.scrollY / scrollableHeight) * 100)
        : 0;

      setReadingProgress(Math.max(0, Math.min(100, nextProgress)));
      setShowBackToTop(window.scrollY > 480);

      const sections = readerRef.current?.querySelectorAll('.study-reader-section');
      if (sections && sections.length > 0) {
        let currentSection = '';
        const activationLine = Math.min(220, window.innerHeight * 0.35);
        sections.forEach((section) => {
          if (section.getBoundingClientRect().top <= activationLine) {
            currentSection = section.id;
          }
        });
        setActiveSectionId((current) => (current === currentSection ? current : currentSection));
      } else {
        setActiveSectionId('');
      }
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      lastScrollTargetRef.current = '';
      return;
    }

    const lowered = searchTerm.toLocaleLowerCase();
    const matchingIds = groups
      .filter((group) => {
        const groupText = `${group.label ?? ''} ${group.title} ${blocksToPlainText(group.blocks)}`;
        return groupText.toLocaleLowerCase().includes(lowered);
      })
      .map((group) => group.id);

    setClosedSections((sections) => {
      let didChange = false;
      const next = { ...sections };
      matchingIds.forEach((id) => {
        if (next[id]) {
          next[id] = false;
          didChange = true;
        }
      });
      return didChange ? next : sections;
    });
  }, [searchTerm, groups]);

  useEffect(() => {
    const matches = readerRef.current
      ? Array.from(readerRef.current.querySelectorAll('mark.study-reader-search-hit'))
      : [];

    if (!searchTerm) {
      setSearchMatchCount((count) => (count === 0 ? count : 0));
      return;
    }

    matches.forEach((match, index) => {
      match.classList.toggle('is-active-match', index === searchMatchIndex);
    });
    setSearchMatchCount((count) => (count === matches.length ? count : matches.length));

    const target = matches[searchMatchIndex];
    const targetKey = `${searchTerm}|${searchMatchIndex}|${matches.length}`;
    if (target && lastScrollTargetRef.current !== targetKey) {
      lastScrollTargetRef.current = targetKey;
      target.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  });

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => () => {
    window.clearTimeout(copyTimerRef.current);
  }, []);

  const toggleAllSections = () => {
    const shouldClose = allExpanded;
    setClosedSections((sections) => ({
      ...sections,
      ...Object.fromEntries(visibleGroups.map((group) => [group.id, shouldClose])),
    }));
  };

  const toggleBookmark = (sectionId) => {
    setBookmarkedSections((current) => {
      const next = { ...current };
      if (next[sectionId]) {
        delete next[sectionId];
      } else {
        next[sectionId] = true;
      }
      writeStoredJson(bookmarkStorageKey, next);
      return next;
    });
  };

  const copySection = async (group) => {
    const sectionText = [
      group.label ? `${group.label} ${group.title}` : group.title,
      blocksToPlainText(group.blocks),
    ]
      .filter(Boolean)
      .join('\n\n');

    const didCopy = await writeToClipboard(sectionText);
    if (!didCopy) {
      return;
    }

    setCopiedSectionId(group.id);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedSectionId(''), 1600);
  };

  const captureSelection = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !readerRef.current) {
      return;
    }

    const anchorNode = selection.anchorNode;
    if (anchorNode && !readerRef.current.contains(anchorNode)) {
      return;
    }

    const selectedText = selection.toString().replace(/\s+/g, ' ').trim();
    if (selectedText.length >= 2 && selectedText.length <= 400) {
      setPendingHighlight(selectedText);
    }
  };

  const addHighlight = () => {
    const snippet = pendingHighlight.replace(/\s+/g, ' ').trim();
    if (snippet.length < 2) {
      return;
    }

    setSavedHighlights((current) => {
      if (current.some((item) => item.toLocaleLowerCase() === snippet.toLocaleLowerCase())) {
        return current;
      }

      const next = [...current, snippet];
      writeStoredJson(highlightStorageKey, next);
      return next;
    });

    window.getSelection()?.removeAllRanges();
    setPendingHighlight('');
  };

  const clearHighlights = () => {
    setSavedHighlights([]);
    writeStoredJson(highlightStorageKey, []);
  };

  const handleOutlineClick = (group) => {
    if (closedSections[group.id]) {
      setClosedSections((sections) => ({ ...sections, [group.id]: false }));
    }
  };

  const changeSearchQuery = (value) => {
    setSearchQuery(value);
    setSearchMatchIndex(0);
    lastScrollTargetRef.current = '';
  };

  const goToMatch = (direction) => {
    if (searchMatchCount <= 0) {
      return;
    }

    lastScrollTargetRef.current = '';
    setSearchMatchIndex((index) => (index + direction + searchMatchCount) % searchMatchCount);
  };

  const isSearching = searchTerm.length > 0;

  return (
    <>
      <div
        ref={readerRef}
        className={`study-reader ${focusMode ? 'is-focus-mode' : ''}`}
        onMouseUp={captureSelection}
        onKeyUp={captureSelection}
      >
        <header className="study-reader-header">
          <div className="study-reader-heading">
            <span className="study-reader-book-icon" aria-hidden="true">
              <BookOpen size={22} />
            </span>
            <div>
              <p className="study-reader-eyebrow">NaSu · General Knowledge</p>
              <h3>Read, review, remember</h3>
            </div>
          </div>
          <div className="study-reader-stats">
            <span><List size={15} /> {groups.length || 1} sections</span>
            <span><Clock3 size={15} /> {readingMinutes} min read</span>
          </div>
        </header>

        <div className="study-reader-toolbar" aria-label="Reading controls">
          <div className="study-reader-toolbar-row">
            <div className="study-reader-progress" aria-live="polite">
              <div className="study-reader-progress-track" aria-hidden="true">
                <span style={{ width: `${readingProgress}%` }} />
              </div>
              <span>{readingProgress}% read</span>
            </div>
            <div className="study-reader-controls">
              <button
                type="button"
                onClick={() => setSearchOpen((open) => !open)}
                className={`study-reader-control-button ${searchOpen ? 'is-active' : ''}`}
                aria-expanded={searchOpen}
                aria-controls="study-reader-search-panel"
              >
                <Search size={15} />
                Search
              </button>
              <button
                type="button"
                onClick={() => setFocusMode((active) => !active)}
                className={`study-reader-control-button ${focusMode ? 'is-active' : ''}`}
                aria-pressed={focusMode}
                title={focusMode ? 'Exit focus mode' : 'Hide extra panels for distraction-free reading'}
              >
                {focusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                {focusMode ? 'Exit focus' : 'Focus'}
              </button>
              {groups.length > 0 && (
                <button type="button" onClick={toggleAllSections} className="study-reader-control-button">
                  {allExpanded
                    ? <ChevronDown size={15} />
                    : <ChevronDown size={15} className="rotate-180" />}
                  {allExpanded ? 'Collapse all' : 'Expand all'}
                </button>
              )}
              {groups.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBookmarkedOnly((active) => !active)}
                  className={`study-reader-control-button ${bookmarkedOnly ? 'is-active' : ''}`}
                  aria-pressed={bookmarkedOnly}
                  title="Show only bookmarked sections"
                >
                  <Bookmark size={15} />
                  Saved{bookmarkCount > 0 ? ` (${bookmarkCount})` : ''}
                </button>
              )}
              <button
                type="button"
                onClick={addHighlight}
                disabled={!pendingHighlight}
                className="study-reader-control-button study-reader-highlight-button"
                title="Select text in the notes, then click to save a highlight"
              >
                <Highlighter size={15} />
                Highlight
              </button>
              {savedHighlights.length > 0 && (
                <button
                  type="button"
                  onClick={clearHighlights}
                  className="study-reader-icon-button study-reader-clear-highlights"
                  aria-label="Clear saved highlights"
                  title="Clear saved highlights"
                >
                  <X size={15} />
                </button>
              )}
              <div className="study-reader-font-controls" aria-label="Text size">
                <button
                  type="button"
                  onClick={() => setFontSize((size) => Math.max(15, size - 1))}
                  disabled={fontSize <= 15}
                  aria-label="Decrease text size"
                >
                  <Minus size={15} />
                </button>
                <span>Aa</span>
                <button
                  type="button"
                  onClick={() => setFontSize((size) => Math.min(22, size + 1))}
                  disabled={fontSize >= 22}
                  aria-label="Increase text size"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>
          </div>

          {searchOpen && (
            <div id="study-reader-search-panel" className="study-reader-search">
              <Search size={15} aria-hidden="true" className="study-reader-search-icon" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(event) => changeSearchQuery(event.target.value)}
                placeholder="Search these notes..."
                aria-label="Search within these notes"
              />
              <span className="study-reader-search-count" role="status" aria-live="polite">
                {searchTerm
                  ? (searchMatchCount > 0
                    ? `${searchMatchIndex + 1} / ${searchMatchCount}`
                    : 'No matches')
                  : 'Type to find text'}
              </span>
              <button
                type="button"
                onClick={() => goToMatch(-1)}
                disabled={searchMatchCount === 0}
                aria-label="Previous match"
                title="Previous match"
              >
                <ChevronUp size={16} />
              </button>
              <button
                type="button"
                onClick={() => goToMatch(1)}
                disabled={searchMatchCount === 0}
                aria-label="Next match"
                title="Next match"
              >
                <ChevronDown size={16} />
              </button>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    changeSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  title="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="study-reader-body">
          {groups.length > 1 && (
            <nav aria-label="Jump to a note section" className="study-reader-outline">
              <p className="study-reader-outline-title">Jump to a section</p>
              <div className="study-reader-outline-items">
                {visibleGroups.map((group) => {
                  const isActive = activeSectionId === group.id;

                  return (
                    <a
                      key={group.id}
                      href={`#${group.id}`}
                      onClick={() => handleOutlineClick(group)}
                      className={`study-reader-outline-link ${isActive ? 'is-active' : ''}`}
                      aria-current={isActive ? 'location' : undefined}
                    >
                      {group.label && <span>{group.label}</span>}
                      {group.title}
                      {bookmarkedSections[group.id] && (
                        <Bookmark size={13} aria-label="Bookmarked" className="study-reader-outline-bookmark" />
                      )}
                    </a>
                  );
                })}
              </div>
            </nav>
          )}

          {!bookmarkedOnly && introduction.length > 0 && (
            <section className="study-reader-introduction" style={{ fontSize: `${fontSize}px` }}>
              <p className="study-reader-introduction-label">Introduction</p>
              {renderBlocks(introduction, highlight)}
            </section>
          )}

          <div className="study-reader-sections">
            {visibleGroups.map((group) => {
              const isOpen = closedSections[group.id] !== true;
              const isBookmarked = Boolean(bookmarkedSections[group.id]);

              return (
                <section
                  id={group.id}
                  key={group.id}
                  className={`study-reader-section ${isBookmarked ? 'is-bookmarked' : ''}`}
                >
                  <div className="study-reader-section-header">
                    <button
                      type="button"
                      className="study-reader-section-toggle"
                      aria-expanded={isOpen}
                      aria-controls={`${group.id}-content`}
                      onClick={() => {
                        setClosedSections((sections) => ({
                          ...sections,
                          [group.id]: isOpen,
                        }));
                      }}
                    >
                      <span className="study-reader-section-title">
                        {group.label && <span className="study-reader-section-label">{group.label}</span>}
                        {group.title}
                      </span>
                      <ChevronDown size={20} className={isOpen ? '' : '-rotate-90'} />
                    </button>
                    <div className="study-reader-section-actions">
                      <button
                        type="button"
                        onClick={() => toggleBookmark(group.id)}
                        className={`study-reader-icon-button ${isBookmarked ? 'is-active' : ''}`}
                        aria-pressed={isBookmarked}
                        aria-label={isBookmarked ? `Remove bookmark from ${group.title}` : `Bookmark ${group.title}`}
                        title={isBookmarked ? 'Remove bookmark' : 'Bookmark this section'}
                      >
                        {isBookmarked ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => copySection(group)}
                        className="study-reader-icon-button"
                        aria-label={`Copy text of ${group.title}`}
                        title={copiedSectionId === group.id ? 'Copied!' : 'Copy section text'}
                      >
                        {copiedSectionId === group.id
                          ? <Check size={17} aria-hidden="true" />
                          : <Copy size={17} aria-hidden="true" />}
                      </button>
                    </div>
                  </div>
                  <div
                    id={`${group.id}-content`}
                    hidden={!isOpen}
                    className="study-reader-section-content"
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {isOpen && renderBlocks(group.blocks, highlight)}
                  </div>
                </section>
              );
            })}
          </div>

          {bookmarkedOnly && !isSearching && visibleGroups.length === 0 && (
            <p className="study-reader-empty">
              No bookmarked sections yet. Click the bookmark icon on any section to save it here.
            </p>
          )}

          {isSearching && searchMatchCount === 0 && (
            <p className="study-reader-empty" role="status">
              No matches found for “{searchTerm}” in these notes.
            </p>
          )}

          {groups.length === 0 && introduction.length === 0 && (
            <p className="study-reader-empty">There is no note content to display yet.</p>
          )}
        </div>
      </div>

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="study-reader-back-to-top"
          aria-label="Back to top"
        >
          <ArrowUp size={17} />
          <span>Top</span>
        </button>
      )}
    </>
  );
}
