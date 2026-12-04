import { motion } from "motion/react";
import type { UploadsChartProps } from "../interfaces";
import { CALM } from "../utils/constants";
import { formatBucket, photoCountLabel, toUploadBuckets } from "../utils/functions";

export const UploadsChart = ({ rows }: UploadsChartProps) => {
  const { unit, buckets } = toUploadBuckets(rows);
  if (buckets.length === 0) return <p className="text-muted-foreground">Todavía no hay fotos.</p>;

  const max = Math.max(...buckets.map((bucket) => bucket.uploads));

  return (
    <figure>
      <figcaption className="mb-4 text-sm text-muted-foreground">
        Fotos subidas por {unit === "hour" ? "hora" : "día"}, máximo {max}
      </figcaption>
      <div aria-hidden="true" className="flex h-44 items-end justify-start gap-0.5 border-b border-border">
        {buckets.map((bucket, index) => (
          <div key={bucket.start.getTime()} className="group relative flex h-full max-w-6 flex-1 items-end">
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ ...CALM, duration: 0.6, delay: index * 0.02 }}
              className="w-full origin-bottom rounded-t bg-primary group-hover:bg-foreground"
              style={{ height: `${(bucket.uploads / max) * 100}%` }}
            />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs text-background group-hover:block">
              {formatBucket(bucket.start, unit)}: {photoCountLabel(bucket.uploads)}
            </span>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{formatBucket(buckets[0].start, unit)}</span>
        {buckets.length > 1 && <span>{formatBucket(buckets[buckets.length - 1].start, unit)}</span>}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-primary">Ver como tabla</summary>
        <table className="mt-2 w-full max-w-sm text-left">
          <thead>
            <tr>
              <th scope="col">{unit === "hour" ? "Hora" : "Día"}</th>
              <th scope="col" className="text-right">
                Fotos
              </th>
            </tr>
          </thead>
          <tbody>
            {buckets
              .filter((bucket) => bucket.uploads > 0)
              .map((bucket) => (
                <tr key={bucket.start.getTime()}>
                  <td>{formatBucket(bucket.start, unit)}</td>
                  <td className="text-right tabular-nums">{bucket.uploads}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
};
