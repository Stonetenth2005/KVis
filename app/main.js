const net = require("net");

// You can use print statements as follows for debugging, they'll be visible when running tests.
console.log("Logs from your program will appear here!");

const responseParser = (data) => {
  // RESP array: *N\r\n$len\r\narg\r\n... -> returns the command name, uppercased
  const parts = data.toString().split("\r\n");
  if (parts[0][0] !== "*") return parts[0].trim().toUpperCase(); // inline command fallback
  return (parts[2] || "").toUpperCase(); // parts[1] is the $len line
}

function encodeBulkString(data) {
  // Handle null values per RESP2 spec
  if (data === null || data === undefined) {
    return Buffer.from('$-1\r\n');
  }

  // Convert strings to a UTF-8 Buffer (or keep existing Buffer as-is)
  const payload = Buffer.isBuffer(data) ? data : Buffer.from(String(data), 'utf8');
  const header = Buffer.from(`$${payload.length}\r\n`, 'utf8');
  const footer = Buffer.from('\r\n', 'utf8');

  // Concatenate into a single binary-safe Buffer
  return Buffer.concat([header, payload, footer]);
}

//Main server

const store = new Map();

const server = net.createServer((connection) => {
  // Handle connection
  connection.on("data", (data) => {
    const command = responseParser(data);
    if (command === "PING") {
      connection.write('+PONG\r\n');
    }
    else if(command === "ECHO") {
      const message = data.toString().trim().split("\r\n")[4];
      connection.write(encodeBulkString(message));
    }
    else if(command === "SET") {
      const parts = data.toString().trim().split("\r\n");
      const key = parts[4];
      const value = parts[6];
      // Optional: SET key value PX <milliseconds>
      let expiresAt = null;
      if (parts[8] && parts[8].toUpperCase() === "PX") {
        expiresAt = Date.now() + parseInt(parts[10], 10);
      }
      store.set(key, { value, expiresAt });
      connection.write('+OK\r\n');
    }
    else if(command === "GET") {
      const parts = data.toString().trim().split("\r\n");
      const key = parts[4];
      const entry = store.get(key);
      // Lazy expiry: drop the key if its PX deadline has passed
      if (entry && entry.expiresAt !== null && Date.now() >= entry.expiresAt) {
        store.delete(key);
        connection.write(encodeBulkString(null));
      } else {
        connection.write(encodeBulkString(entry ? entry.value : null));
      }
    }
  });
});

server.listen(6379, "127.0.0.1");
