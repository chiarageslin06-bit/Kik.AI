import React from 'react';
import { parseChatMarkdown, type InlineSegment } from '../lib/chatFormatting';

interface ChatMessageContentProps {
  text: string;
}

function renderSegments(segments: InlineSegment[], keyPrefix: string) {
  return segments.map((seg, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (seg.type === 'bold') {
      return (
        <strong key={key} className="font-semibold text-[#2D1E17]">
          {seg.text}
        </strong>
      );
    }
    if (seg.type === 'italic') {
      return (
        <em key={key} className="italic text-[#5C4D44]">
          {seg.text}
        </em>
      );
    }
    return <React.Fragment key={key}>{seg.text}</React.Fragment>;
  });
}

export const ChatMessageContent: React.FC<ChatMessageContentProps> = ({ text }) => {
  const blocks = parseChatMarkdown(text);

  return (
    <div className="space-y-2.5 text-[14.5px] leading-[1.6] text-[#2D1E17]">
      {blocks.map((block, bIdx) => {
        if (block.type === 'list') {
          return (
            <ul key={`b-${bIdx}`} className="space-y-1.5 pl-4 list-disc marker:text-[#234B7A]">
              {block.items.map((item, iIdx) => (
                <li key={`i-${bIdx}-${iIdx}`} className="pl-1">
                  {renderSegments(item, `li-${bIdx}-${iIdx}`)}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={`b-${bIdx}`}>
            {renderSegments(block.segments, `p-${bIdx}`)}
          </p>
        );
      })}
    </div>
  );
};
