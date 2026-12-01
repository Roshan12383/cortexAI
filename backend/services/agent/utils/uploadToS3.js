import fs from "fs/promises";
import path from "path";

const uploadDir = path.resolve("./uploads");

export const uploadToS3 = async (filename, buffer, contentType) => {
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, filename), buffer);
  return filename;
};
