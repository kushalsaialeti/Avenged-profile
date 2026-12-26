// Small scalable covers for projects without a custom CMS image.
export function ProjectGraphic({ slug }: { slug: string }) {
  const voice = slug === "agentchintu";
  if (voice || slug === "sushifyyyy")
    return (
      <svg
        className="soundSketch"
        viewBox="0 0 600 360"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        {Array.from({ length: 36 }, (_, i) => {
          const points = Array.from({ length: 101 }, (_, j) => {
            const x = j * 6,
              amp =
                (28 + 89 * Math.sin(j * 0.056) ** 2) *
                Math.sin((j * Math.PI) / 100);
            return (
              x +
              "," +
              (
                180 +
                amp * Math.cos(j * 0.1 + i * 0.074) +
                32 * Math.sin(j * 0.16 + i * 0.12)
              ).toFixed(1)
            );
          });
          return (
            <polyline
              key={i}
              points={points.join(" ")}
              fill="none"
              stroke="currentColor"
              strokeWidth=".95"
              opacity={0.26 + (0.64 * i) / 36}
            />
          );
        })}
      </svg>
    );
  return (
    <div className="indexSketch" aria-hidden="true">
      {Array.from({ length: 11 }, (_, i) => (
        <i
          key={i}
          style={{
            transform:
              "translate(" +
              (i - 5) * 11 +
              "%," +
              (i - 5) * -4 +
              "%) rotate(" +
              (i - 5) * 5 +
              "deg)",
          }}
        />
      ))}
    </div>
  );
}
