import { creditPackages, formatPerVideo, formatPrice } from "@/config/packages";
import { videoSpec } from "@/config/product";

/** Pixelise pack table rendered from the central pricing config so articles never drift from /pricing. */
export function PixelisePackTable() {
  return (
    <div className="table-wrap">
      <table>
        <caption className="sr-only">Pixelise one-time video packs</caption>
        <thead>
          <tr>
            <th scope="col">Pixelise pack</th>
            <th scope="col">Price (one-time)</th>
            <th scope="col">Videos</th>
            <th scope="col">Per video</th>
          </tr>
        </thead>
        <tbody>
          {creditPackages.map((p) => (
            <tr key={p.id}>
              <th scope="row">{p.name}</th>
              <td>{formatPrice(p.pricePaise)}</td>
              <td>{p.credits} × {videoSpec.durationSeconds} s</td>
              <td>{formatPerVideo(p)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
