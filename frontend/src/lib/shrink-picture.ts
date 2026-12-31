const LONGEST = 600, MOST_BYTES = 1_000_000;

/** Turns any picture into a JPEG no larger than 600 pixels and 1 MB. Fails when it can't be opened. */
export async function shrinkPicture(file: Blob): Promise<Blob> {
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" }), scale = Math.min(1, LONGEST / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas"), brush = canvas.getContext("2d")!;
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  brush.fillStyle = "#fff"; // a JPEG can't be see-through
  brush.fillRect(0, 0, canvas.width, canvas.height);
  brush.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  for (const quality of [0.88, 0.7, 0.5]) {
    const small = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (small && small.size <= MOST_BYTES) return small;
  }
  throw new Error("The picture is still too large.");
}
