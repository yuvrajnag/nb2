interface IconProps {
  size?: number;
  className?: string;
}

export function ArrowLeftIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M12.5 4.5L7 10L12.5 15.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M4.5 10H15.5M11 5.5L15.5 10L11 14.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M4.2 10.5L8.2 14.5L16 6.2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function PlusIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M10 4.2V15.8M4.2 10H15.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function MinusIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M4.5 10H15.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function CopyIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="7" y="7" width="9.5" height="9.5" rx="2.2" stroke="currentColor" strokeWidth="1.9" />
      <path d="M13 7V5.2C13 4.1 12.1 3.2 11 3.2H5.2C4.1 3.2 3.2 4.1 3.2 5.2V11C3.2 12.1 4.1 13 5.2 13H7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function UndoIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M7.2 5.5L3.5 9.2L7.2 12.9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 9.2H11.8C14.6 9.2 16.6 11 16.6 13.4C16.6 15.2 15.3 16.5 13.4 16.5H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ShuffleIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M3 6H6.2C7.8 6 9 7.2 10.2 9.4L11.2 11.2C12.2 13 13.3 14 14.8 14H17M17 14L14.5 11.5M17 14L14.5 16.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 14H6.2C7.4 14 8.3 13.3 9.1 12.1M11.6 7.8C12.5 6.5 13.5 6 14.8 6H17M17 6L14.5 3.5M17 6L14.5 8.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ExpandIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M3.5 8V3.5H8M12 3.5H16.5V8M16.5 12V16.5H12M8 16.5H3.5V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function RotateScreenIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="6.2" y="2.8" width="7.6" height="14.4" rx="1.8" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16.4 6.2C17.6 7.6 18.2 9.2 18.2 10.8C18.2 12.2 17.7 13.4 16.8 14.4M16.8 14.4V11.8M16.8 14.4H14.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TrophyIcon({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M7 4H17V10.2C17 13.1 14.8 15.4 12 15.4C9.2 15.4 7 13.1 7 10.2V4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M7 6.5H4.2C4.2 9.5 5.4 11.4 7.4 11.8M17 6.5H19.8C19.8 9.5 18.6 11.4 16.6 11.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 15.4V19.5M8.2 19.8H15.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CrownIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M3.5 17.5L5.2 7.8L9.8 12L12 5.8L14.2 12L18.8 7.8L20.5 17.5H3.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M4.8 20.5H19.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function StarIcon({ size = 16, filled = false, className }: IconProps & { filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} className={className} aria-hidden="true">
      <path
        d="M12 3.2L14.7 8.8L20.9 9.7L16.4 14L17.5 20.1L12 17.2L6.5 20.1L7.6 14L3.1 9.7L9.3 8.8L12 3.2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HeartIcon({ size = 18, filled = false, className }: IconProps & { filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} className={className} aria-hidden="true">
      <path
        d="M12 20.4C12 20.4 3.6 15.2 3.6 9.3C3.6 6.4 5.9 4.2 8.7 4.2C10.4 4.2 11.4 5.1 12 6.3C12.6 5.1 13.6 4.2 15.3 4.2C18.1 4.2 20.4 6.4 20.4 9.3C20.4 15.2 12 20.4 12 20.4Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VolumeIcon({ size = 15, muted = false, className }: IconProps & { muted?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M3.5 7.8H6.5L10.5 4.2V15.8L6.5 12.2H3.5V7.8Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      {muted ? (
        <path d="M13.5 7.5L17.2 12.5M17.2 7.5L13.5 12.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      ) : (
        <path d="M13.4 7.2C14.5 8 15 9 15 10C15 11 14.5 12 13.4 12.8M15.4 5.2C17.1 6.5 17.8 8.2 17.8 10C17.8 11.8 17.1 13.5 15.4 14.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function GridViewIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="3" width="5.8" height="5.8" rx="1.4" stroke="currentColor" strokeWidth="1.9" />
      <rect x="11.2" y="3" width="5.8" height="5.8" rx="1.4" stroke="currentColor" strokeWidth="1.9" />
      <rect x="3" y="11.2" width="5.8" height="5.8" rx="1.4" stroke="currentColor" strokeWidth="1.9" />
      <rect x="11.2" y="11.2" width="5.8" height="5.8" rx="1.4" stroke="currentColor" strokeWidth="1.9" />
    </svg>
  );
}

export function SwipeDeckIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="5.2" y="3.2" width="9.6" height="12.6" rx="2" stroke="currentColor" strokeWidth="1.9" />
      <path d="M3 6.2V13.8C3 15.4 4.3 16.8 6 16.8H12.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function TableIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="3.5" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 8H17M8.2 8V16.5M3 12.2H17" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function DownloadIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M10 3.5V12.5M10 12.5L6.5 9M10 12.5L13.5 9" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3.8 14.2V15.5C3.8 16.2 4.3 16.7 5 16.7H15C15.7 16.7 16.2 16.2 16.2 15.5V14.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function TrashIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M4.2 5.5H15.8M7.5 5.5V4C7.5 3.4 8 3 8.5 3H11.5C12 3 12.5 3.4 12.5 4V5.5M5.8 5.5L6.5 16C6.6 16.6 7 17 7.6 17H12.4C13 17 13.4 16.6 13.5 16L14.2 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function UploadImageIcon({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="15" rx="3" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="8.5" cy="9.5" r="1.6" fill="currentColor" />
      <path d="M4.5 17.2L9.5 12.2L13 15.5L16.2 12.4L19.8 16.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronUpIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M5 12.5L10 7.5L15 12.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronDownIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DuplicateIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="6.5" y="6.5" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M13.5 6.5V5C13.5 4.2 12.8 3.5 12 3.5H5C4.2 3.5 3.5 4.2 3.5 5V12C3.5 12.8 4.2 13.5 5 13.5H6.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function SearchIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.9" />
      <path d="M13.2 13.2L17 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
