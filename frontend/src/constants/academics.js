export const FIXED_TARGET_ROLE = 'Software Development Engineer';

export const DEGREE_OPTIONS = [
  'B.E.',
  'B.Tech',
  'B.Sc',
  'BCA',
  'M.E.',
  'M.Tech',
  'MCA',
  'MBA',
  'Other',
];

export const DEPARTMENT_OPTIONS = [
  'CSE',
  'IT',
  'AI & DS',
  'ECE',
  'EEE',
  'Mechanical',
  'Civil',
  'Cyber Security',
  'Other',
];

export const STUDY_YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Graduate',
];

export const GRADUATION_YEAR_OPTIONS = [
  '2025',
  '2026',
  '2027',
  '2028',
  '2029',
  '2030',
];

export const DIFFICULTY_STYLES = {
  Easy: {
    hex: '#22C55E',
    text: 'text-[#22C55E]',
    bg: 'bg-[#22C55E]/15',
    border: 'border-[#22C55E]/35',
    bar: 'bg-[#22C55E]',
    badge: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/35',
  },
  Medium: {
    hex: '#F59E0B',
    text: 'text-[#F59E0B]',
    bg: 'bg-[#F59E0B]/15',
    border: 'border-[#F59E0B]/35',
    bar: 'bg-[#F59E0B]',
    badge: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35',
  },
  Hard: {
    hex: '#EF4444',
    text: 'text-[#EF4444]',
    bg: 'bg-[#EF4444]/15',
    border: 'border-[#EF4444]/35',
    bar: 'bg-[#EF4444]',
    badge: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35',
  },
};

export function getDifficultyStyle(difficulty) {
  const norm = String(difficulty || '').trim().toLowerCase();
  if (norm === 'easy') return DIFFICULTY_STYLES.Easy;
  if (norm === 'hard') return DIFFICULTY_STYLES.Hard;
  if (norm === 'medium' || norm === 'med') return DIFFICULTY_STYLES.Medium;
  return {
    hex: '#5EEAD4',
    text: 'text-[#5EEAD4]',
    bg: 'bg-[#0F9F8F]/15',
    border: 'border-[#5EEAD4]/35',
    bar: 'bg-[#0F9F8F]',
    badge: 'bg-[#0F9F8F]/15 text-[#5EEAD4] border-[#5EEAD4]/35',
  };
}
