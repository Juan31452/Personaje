export const createAudioFile = (blob: Blob): File => {
  const mime = blob.type || "audio/webm";

  const ext = mime.includes("mp4")
    ? "m4a"
    : mime.includes("ogg")
      ? "ogg"
      : "webm";

  return new File(
    [blob],
    `grabacion_${Date.now()}.${ext}`,
    { type: mime },
  );
};