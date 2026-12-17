import { motion } from "motion/react";
import type { UploadsChartProps } from "../interfaces";
import { CALM } from "../utils/constants";
import { axisLabels, formatBucket, photoCountLabel, toUploadBuckets } from "../utils/functions";

export const UploadsChart = ({ rows }: UploadsChartProps) => {
  const { unit, buckets } = toUploadBuckets(rows);
  if (buckets.length === 0) return <p className="text-muted-foreground">Todavía no hay fotos.</p>;

  const max = Math.max(...buckets.map((bucket) => bucket.uploads));
  const peak = buckets.findIndex((bucket) => bucket.uploads === max);
  const labels = axisLabels(buckets, unit);

  return (
    <figure>
      <figcaption className="mb-8 text-sm text-muted-foreground">
        Fotos subidas por {unit === "hour" ? "hora" : "día"}. El pico: {photoCountLabel(max)} el{" "}
        {formatBucket(buckets[peak].start, unit)}.
      </figcaption>
      {/* Each bar sits centred in an equal slot, so the labels below line up with it. */}
      <div aria-hidden="true" className="flex h-44 items-end border-b border-border">
        {buckets.map((bucket, index) => (
          <div key={bucket.start.getTime()} className="group relative flex h-full flex-1 items-end justify-center px-px">
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ ...CALM, duration: 0.6, delay: index * 0.02 }}
              className="w-full max-w-6 origin-bottom rounded-t bg-primary group-hover:bg-foreground"
              style={{ height: `${(bucket.uploads / max) * 100}%` }}
            />
            {index === peak && (
              <span className="absolute bottom-full mb-1 text-xs tabular-nums text-foreground">{max}</span>
            )}
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs text-background group-hover:block">
              {formatBucket(bucket.start, unit)}: {photoCountLabel(bucket.uploads)}
            </span>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1 flex text-xs text-muted-foreground">
        {labels.map((label, index) => (
          <div key={buckets[index].start.getTime()} className="relative h-4 flex-1">
            {label && <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{label}</span>}
          </div>
        ))}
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
