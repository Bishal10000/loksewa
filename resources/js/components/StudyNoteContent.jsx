import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Clock3,
  Lightbulb,
  List,
  Minus,
  Plus,
} from 'lucide-react';

const sectionMarkerPattern = /^SECTION\s+(\d+(?:\.\d+)+)$/i;
const topicMarkerPattern = /^TOPIC\s+\d+(?:\.\d+)?$/i;
const calloutPattern = /^(Exam Tip|Key Facts?|HOW TO USE)\s*:\s*(.*)$/i;
const namedHeadingPattern = /^(Overview|Background(?:\s*\/\s*Causes)?|Causes|Results?(?:\s*\/\s*[^:]+)?|Key Provisions|Key Inventions(?:\s*&\s*Events)?|Major Ethnic Groups by Population|Industrial Highlights)\b/i;
const headingContinuationPattern = /(?:\b(?:of|on|the|and|to|for|with|in|from|about|physical)\b|[,&:]|(?:र|को|का|की|मा|बाट|तथा))$/iu;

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
      const isAbbreviation = /\b(?:e\.g|i\.e|u\.s|u\.k|mr|mrs|ms|dr|prof|etc|approx|no)\.$/i.test(currentPoint);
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

function renderBlocks(blocks) {
  return blocks.map((block, index) => {
    if (block.type === 'heading') {
      return (
        <h4
          key={`heading-${index}`}
          className="study-reader-subheading"
        >
          {block.label && <span className="study-reader-subheading-label">{block.label}</span>}
          {block.title}
        </h4>
      );
    }

    if (block.type === 'list') {
      return (
        <ul key={`list-${index}`} className="study-reader-list">
          {block.items.map((item, itemIndex) => (
            <li key={`${itemIndex}-${item.slice(0, 20)}`}>{item}</li>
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
              <p>{item.text}</p>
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
            <p className="study-reader-callout-label">{block.label}</p>
            <ul className="study-reader-callout-points">
              {splitStudyPoints(block.text).map((point, pointIndex) => (
                <li key={pointIndex}>{point}</li>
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
                    <th key={`header-${cellIndex}`} scope="col">{cell}</th>
                  ))}
                </tr>
              </thead>
            )}
            {rows.length > 0 && (
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={`row-${rowIndex}`}>
                    {row.map((cell, cellIndex) => (
                      <td key={`cell-${cellIndex}`}>{cell}</td>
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
                  <strong>{label[1]}</strong>
                  {label[2] && ` ${label[2]}`}
                </>
              ) : point}
            </li>
          );
        })}
      </ul>
    );
  });
}

export default function StudyNoteContent({ content }) {
  const [fontSize, setFontSize] = useState(17);
  const [readingProgress, setReadingProgress] = useState(0);
  const [closedSections, setClosedSections] = useState({});
  const blocks = useMemo(() => parseStudyContent(content), [content]);
  const { introduction, groups } = useMemo(() => groupStudyBlocks(blocks), [blocks]);
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 190));
  const allExpanded = groups.every((group) => closedSections[group.id] !== true);

  useEffect(() => {
    const updateProgress = () => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress = scrollableHeight > 0
        ? Math.round((window.scrollY / scrollableHeight) * 100)
        : 0;

      setReadingProgress(Math.max(0, Math.min(100, nextProgress)));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  const toggleAllSections = () => {
    const shouldClose = allExpanded;
    setClosedSections(
      Object.fromEntries(groups.map((group) => [group.id, shouldClose]))
    );
  };

  return (
    <div className="study-reader">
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
        <div className="study-reader-progress" aria-live="polite">
          <div className="study-reader-progress-track" aria-hidden="true">
            <span style={{ width: `${readingProgress}%` }} />
          </div>
          <span>{readingProgress}% read</span>
        </div>
        <div className="study-reader-controls">
          {groups.length > 0 && (
            <button type="button" onClick={toggleAllSections} className="study-reader-control-button">
              {allExpanded ? <ChevronDown size={15} /> : <ChevronDown size={15} className="rotate-180" />}
              {allExpanded ? 'Collapse all' : 'Expand all'}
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

      <div className="study-reader-body">
        {groups.length > 1 && (
          <nav aria-label="Jump to a note section" className="study-reader-outline">
            <p className="study-reader-outline-title">Jump to a section</p>
            <div className="study-reader-outline-items">
              {groups.map((group) => (
                <a key={group.id} href={`#${group.id}`} className="study-reader-outline-link">
                  {group.label && <span>{group.label}</span>}
                  {group.title}
                </a>
              ))}
            </div>
          </nav>
        )}

        {introduction.length > 0 && (
          <section className="study-reader-introduction" style={{ fontSize: `${fontSize}px` }}>
            <p className="study-reader-introduction-label">Introduction</p>
            {renderBlocks(introduction)}
          </section>
        )}

        <div className="study-reader-sections">
          {groups.map((group) => {
            const isOpen = closedSections[group.id] !== true;

            return (
              <section id={group.id} key={group.id} className="study-reader-section">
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
                <div
                  id={`${group.id}-content`}
                  hidden={!isOpen}
                  className="study-reader-section-content"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {renderBlocks(group.blocks)}
                </div>
              </section>
            );
          })}
        </div>

        {groups.length === 0 && introduction.length === 0 && (
          <p className="study-reader-empty">There is no note content to display yet.</p>
        )}
      </div>
    </div>
  );
}
