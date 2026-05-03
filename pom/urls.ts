import path from "path";

export const INDEX_FILE_URL =
  "file:///" + path.join(__dirname, "..", "server", "index.html").replace(/\\/g, "/");
