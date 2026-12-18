// Kompresja zdjęcia w przeglądarce przed wysłaniem (SPEC.md, sekcja 6).
// Tylko zmniejszenie rozdzielczości i ponowne zapisanie jako JPEG.
// Bez retuszu, filtrów i kadrowania. Ponowne kodowanie usuwa też metadane EXIF
// (w tym lokalizację GPS z telefonu).

const MAX_SIDE = 1600;
const QUALITY = 0.8;

export async function compressImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Kompresja nie powiodła się"))),
      "image/jpeg",
      QUALITY,
    ),
  );
  return new File([blob], "nagrobek.jpg", { type: "image/jpeg" });
}
