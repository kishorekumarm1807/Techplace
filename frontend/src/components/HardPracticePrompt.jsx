import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';

/**
 * Reusable optional Hard-problem prompt & revisit selector used consistently
 * across Recommendations, Coding/DSA Tracker, and Aptitude Tracker.
 */
export default function HardPracticePrompt({
  scope, // 'coding' | 'aptitude'
  recommendation,
  onSelectChoice, // (item, 'practice_hard' | 'continue') => void
  onFocusItem, // optional callback to jump/filter tracker to that item
  savingChoice = false,
}) {
  if (!recommendation) return null;

  const isCoding = scope === 'coding';
  const unitLabel = isCoding ? 'Category' : 'Topic';
  const completedItem = recommendation.completedItem || recommendation.topic || recommendation.title;
  const hardSolved = recommendation.hardSolved ?? 0;
  const hardTarget = recommendation.hardTarget ?? 2;
  const nextItem = recommendation.nextItem;
  const optionalItems = (recommendation.optionalHardAvailableItems || []).filter(
    (it) => it.item !== completedItem || (!recommendation.needsHardDecision && !recommendation.practicingOptionalHard)
  );

  return (
    <div className="space-y-3">
      {/* First-time core completion prompt */}
      {recommendation.needsHardDecision && (
        <div className="p-4 sm:p-5 rounded-lg bg-[#16211F] border border-[#0F9F8F]/50 space-y-3">
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-semibold text-[#E5F5F1]">
              {recommendation.promptHeadline || `Great job! Your core practice target for ${completedItem} is complete.`}
            </p>
            <p className="text-xs text-[#A7B8B3]">
              {recommendation.promptQuestion || 'Would you like to try the optional Hard problems before moving forward?'}
            </p>
            <p className="text-[11px] font-mono pt-0.5 flex flex-wrap items-center gap-2">
              <span className="text-[#22C55E]">Easy 3/3</span>
              <span className="text-[#344540]">&bull;</span>
              <span className="text-[#F59E0B]">Medium 3/3</span>
              <span className="text-[#344540]">&bull;</span>
              <span className="text-[#EF4444]">Optional Hard: {hardSolved}/{hardTarget}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={savingChoice}
              onClick={() => onSelectChoice(completedItem, 'practice_hard')}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span>Practise Hard Problems</span>
            </button>

            <button
              type="button"
              disabled={savingChoice}
              onClick={() => onSelectChoice(completedItem, 'continue')}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#1C2927] hover:bg-[#243532] border border-[#344540] text-[#E5F5F1] text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span>{nextItem ? `Continue to ${nextItem}` : `Continue to Next ${unitLabel}`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Active optional Hard practice notice with non-blocking continue */}
      {recommendation.practicingOptionalHard && (
        <div className="p-3.5 rounded-lg bg-[#16211F] border border-[#344540] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-semibold text-[#E5F5F1] block">
              Optional Hard Practice: {completedItem}{' '}
              <span className="font-mono text-[#EF4444]">({hardSolved}/{hardTarget} completed)</span>
            </span>
            <span className="text-[#A7B8B3]">
              Hard practice is optional and will not block your roadmap.
            </span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {onFocusItem && (
              <button
                type="button"
                onClick={() => onFocusItem(completedItem)}
                className="px-3 py-1.5 rounded-lg bg-[#0F9F8F] hover:bg-[#0D887B] text-[#E5F5F1] font-semibold cursor-pointer transition-colors"
              >
                Open {unitLabel}
              </button>
            )}
            <button
              type="button"
              disabled={savingChoice}
              onClick={() => onSelectChoice(completedItem, 'continue')}
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-[#1C2927] hover:bg-[#243532] border border-[#344540] text-[#E5F5F1] font-semibold cursor-pointer disabled:opacity-50 transition-colors"
            >
              <span>{nextItem ? `Continue to ${nextItem}` : `Continue to Next ${unitLabel}`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Return to Optional Hard Practice for previously continued categories/topics */}
      {optionalItems.length > 0 && (
        <div className="pt-2.5 border-t border-[#344540] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[11px] text-[#A7B8B3] flex items-center space-x-1.5">
            <RotateCcw className="w-3.5 h-3.5 text-[#5EEAD4]" />
            <span>Optional Hard practice available to revisit:</span>
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {optionalItems.slice(0, 4).map((it) => (
              <button
                key={it.item}
                type="button"
                disabled={savingChoice}
                onClick={() => onSelectChoice(it.item, 'practice_hard')}
                className="px-2.5 py-1 rounded-md bg-[#16211F] hover:bg-[#1C2927] border border-[#344540] hover:border-[#EF4444]/60 text-[11px] text-[#EF4444] font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                {it.item} ({it.hardSolved}/{it.hardTarget} Hard)
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
