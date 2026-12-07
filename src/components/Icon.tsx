import type { SVGProps } from 'react'

const PATHS: Record<string, string> = {
  shield: 'M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z M9 12l2 2 4-4',
  clock: 'M12 7v5l3 2 M12 21a9 9 0 100-18 9 9 0 000 18z',
  seat: 'M7 4v9a2 2 0 002 2h7l2 5 M7 15l-1 5 M10 9h6',
  bus: 'M5 17V6a3 3 0 013-3h8a3 3 0 013 3v11 M5 12h14 M7 17v2 M17 17v2 M8 15h.01 M16 15h.01 M4 17h16',
  box: 'M3 7l9-4 9 4-9 4-9-4z M3 7v10l9 4 9-4V7 M12 11v10',
  pin: 'M12 21s-7-6.1-7-11a7 7 0 1114 0c0 4.9-7 11-7 11z M12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3z',
  users: 'M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1 M9.5 10a3 3 0 100-6 3 3 0 000 6z M21 19v-1a4 4 0 00-3-3.9 M15 4.1a3 3 0 010 5.8',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
  mail: 'M4 6h16v12H4z M4 7l8 6 8-6',
  menu: 'M4 7h16 M4 12h16 M4 17h16',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  check: 'M5 12l5 5L20 7',
  alert: 'M12 21a9 9 0 100-18 9 9 0 000 18z M12 8v5 M12 16h.01',
  plus: 'M12 5v14 M5 12h14',
  close: 'M6 6l12 12 M18 6L6 18',
  ban: 'M12 21a9 9 0 100-18 9 9 0 000 18z M5.6 5.6l12.8 12.8',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z M4 19a2 2 0 012-2h13 M9 7h6',
  facebook: 'M14 8h2V4.5h-2.5A3.5 3.5 0 0010 8v2.5H8V14h2v7h3.5v-7H16l.5-3.5h-3V8.5A.5.5 0 0114 8z',
  instagram: 'M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4z M12 16a4 4 0 100-8 4 4 0 000 8z M17.5 6.5h.01',
  tiktok: 'M14 3v11.5a3.5 3.5 0 11-3.5-3.5 M14 3c.5 2.6 2.4 4.4 5 4.6',
  youtube: 'M3 8.5A3.5 3.5 0 016.5 5h11A3.5 3.5 0 0121 8.5v7a3.5 3.5 0 01-3.5 3.5h-11A3.5 3.5 0 013 15.5v-7z M10 9.5v5l4.5-2.5-4.5-2.5z',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4',
  swap: 'M7 4L4 7l3 3 M4 7h16 M17 20l3-3-3-3 M20 17H4',
  card: 'M3 6h18v12H3z M3 10h18 M7 15h3',
  headset: 'M4 14v-2a8 8 0 0116 0v2 M4 14h3v5H4z M17 14h3v5h-3z',
  route: 'M6 19a2 2 0 100-4 2 2 0 000 4z M18 9a2 2 0 100-4 2 2 0 000 4z M8 17h6a3 3 0 000-6h-4a3 3 0 010-6h6',
}

export function Icon({ name, ...props }: { name: string } & SVGProps<SVGSVGElement>) {
  const d = PATHS[name] ?? PATHS.star
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      width={24}
      height={24}
      {...props}
    >
      {d.split(' M').map((seg, i) => (
        <path key={i} d={i === 0 ? seg : `M${seg}`} />
      ))}
    </svg>
  )
}

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width={20} height={20} {...props}>
      <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1112 21.8zm8.4-18.2A11.8 11.8 0 001.9 17.8L.2 24l6.3-1.7A11.8 11.8 0 0012 23.8 11.8 11.8 0 0020.4 3.6z" />
    </svg>
  )
}
