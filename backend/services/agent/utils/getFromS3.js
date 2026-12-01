export const getFromS3 = async (filename, expiresIn = 600) => {
  const gatewayUrl = process.env.GATEWAY_URL || "http://localhost:8000";
  return `${gatewayUrl}/api/agent/files/${filename}`;
};
