/** The break between two sections: the name of the next one, on rings of water. */
export function SectionCard({ title }: { title: string }) {
  return (
    <div className="section-card">
      <svg viewBox="-200 -150 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <g fill="none" stroke="currentColor">
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse key={i} cx="0" cy="24" rx={46 + i * 34} ry={17 + i * 13} opacity={0.6 - i * 0.055} />
          ))}
        </g>
      </svg>
      <p>{title}</p>
    </div>
  )
}
