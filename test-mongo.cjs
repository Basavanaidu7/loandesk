
const tls = require("tls");

const hosts = [
  "ac-uegr8ru-shard-00-00.s9etbt8.mongodb.net",
  "ac-uegr8ru-shard-00-01.s9etbt8.mongodb.net",
  "ac-uegr8ru-shard-00-02.s9etbt8.mongodb.net"
];

async function testHost(host) {
  return new Promise((resolve) => {
    const socket = tls.connect({
      host,
      port: 27017,
      servername: host,
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
      timeout: 15000
    });

    socket.on("secureConnect", () => {
      console.log("TLS SUCCESS:", host);
      console.log("Protocol:", socket.getProtocol());
      socket.end();
      resolve();
    });

    socket.on("error", (err) => {
      console.log("TLS FAILED:", host);
      console.log(err.code, err.message);
      resolve();
    });

    socket.on("timeout", () => {
      console.log("TIMEOUT:", host);
      socket.destroy();
      resolve();
    });
  });
}

(async () => {
  for (const host of hosts) {
    await testHost(host);
  }
})();
