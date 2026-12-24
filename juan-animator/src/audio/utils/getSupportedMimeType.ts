export const getSupportedMimeType = (preferred: string): string => {
  if (typeof MediaRecorder === "undefined") return "";

  const candidates = [
    preferred,
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/aac",
  ];

  return (
    candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? ""
  );
};