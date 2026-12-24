// Exported from the Figma file. Colours follow the text colour unless the design fixes them.
function Icon({ size = 24, viewBox = `0 0 ${size} ${size}`, stroke = 2, children, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export const SearchIcon = () => (
  <Icon stroke={1.5}>
    <circle cx="11.5" cy="11.5" r="7.5" />
    <path d="M17 17L20 20" />
  </Icon>
)

export const TrashIcon = () => (
  <Icon>
    <path d="M3 6H21" />
    <path d="M19 6V20C19 21.1 18.1 22 17 22H7C5.9 22 5 21.1 5 20V6M8 6V4C8 2.9 8.9 2 10 2H14C15.1 2 16 2.9 16 4V6" />
    <path d="M10 11V17M14 11V17" />
  </Icon>
)

export const EditIcon = () => (
  <Icon>
    <path d="M11 4H4C2.9 4 2 4.9 2 6V20C2 21.1 2.9 22 4 22H18C19.1 22 20 21.1 20 20V13" />
    <path d="M18.5 2.5C19.33 1.67 20.67 1.67 21.5 2.5C22.33 3.33 22.33 4.67 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z" />
  </Icon>
)

export const BackIcon = () => (
  <Icon>
    <path d="M19 12H5M12 19L5 12L12 5" />
  </Icon>
)

export const PlusIcon = () => (
  <Icon size={33} stroke={2}>
    <path d="M16.5 7V26M7 16.5H26" />
  </Icon>
)

export const CloseIcon = () => (
  <Icon stroke={1.5}>
    <path d="M7 7L17 17M17 7L7 17" />
  </Icon>
)

export const ChevronIcon = (props) => (
  <Icon size={20} viewBox="0 0 24 24" {...props}>
    <path d="M6 9L12 15L18 9" />
  </Icon>
)

export const CheckIcon = () => (
  <Icon size={20} stroke={1.25}>
    <path d="M5.83 10.83L9.17 13.33L14.17 6.67" />
  </Icon>
)

export const ClockIcon = () => (
  <Icon size={18} stroke={1.125}>
    <circle cx="9" cy="9" r="6" />
    <path d="M9 5.25V9L10.88 11.25" />
  </Icon>
)

export const CalendarIcon = () => (
  <Icon size={18} stroke={1.125}>
    <rect x="2.25" y="3.75" width="13.5" height="11.25" rx="1.5" />
    <path d="M2.25 7.5H15.75M5.25 3V4.5M12.75 3V4.5M4.5 9.75H6M8.25 9.75H9.75M12 9.75H13.5M4.5 12H6M8.25 12H9.75M12 12H13.5" />
  </Icon>
)

export const CompleteBadge = () => (
  <Icon size={28} stroke={1.5} className="shrink-0 bg-[#99adff] text-[#1c3082]">
    <rect x="5" y="5" width="18" height="18" rx="3" />
    <path d="M9 15L13 18L19 10" />
  </Icon>
)

export const PendingBadge = () => (
  <Icon size={28} stroke={1.5} className="shrink-0 bg-[#ffb1b5] text-danger">
    <rect x="5" y="5" width="18" height="18" rx="3" />
    <path d="M9 9L19 19M19 9L9 19" />
  </Icon>
)

export const Zigzag = ({ className }) => (
  <svg viewBox="-19 53 141 83" fill="currentColor" className={className} aria-hidden="true">
    <path d="M98.2078 130.968L79.9436 111.767L58.2069 132.444L42.0104 115.417L20.2737 136.093L3.73249 118.704L-14.0192 135.59L-18.1544 131.242L3.94454 110.221L20.4857 127.611L42.2224 106.934L58.419 123.961L80.1557 103.285L98.4199 122.486L117.258 104.566L121.394 108.913L98.2078 130.968ZM97.925 113.985L79.6608 94.7845L57.9241 115.461L41.7276 98.4339L19.9909 119.11L3.44971 101.721L-14.3019 118.607L-18.4372 114.259L3.66176 93.2384L20.2029 110.628L41.9396 89.9513L58.1362 106.978L79.8729 86.3019L98.1371 105.503L116.976 87.5831L121.111 91.9304L97.925 113.985ZM97.6422 97.0024L79.378 77.8016L57.6413 98.4781L41.4448 81.451L19.7081 102.127L3.16692 84.7381L-14.5847 101.624L-18.72 97.2765L3.37897 76.2554L19.9201 93.6448L41.6568 72.9683L57.8534 89.9954L79.5901 69.319L97.8543 88.5197L116.693 70.6001L120.828 74.9475L97.6422 97.0024ZM97.3595 80.0194L79.0953 60.8187L57.3586 81.4951L41.162 64.468L19.4253 85.1445L2.88414 67.7551L-14.8675 84.6409L-19.0028 80.2935L3.09619 59.2725L19.6374 76.6619L41.3741 55.9854L57.5706 73.0125L79.3073 52.336L97.5715 71.5368L116.41 53.6172L120.545 57.9645L97.3595 80.0194Z" />
  </svg>
)
