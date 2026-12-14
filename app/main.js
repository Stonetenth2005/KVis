const net = require("net");

// You can use print statements as follows for debugging, they'll be visible when running tests.
console.log("Logs from your program will appear here!");

const responseParser = (data) => {
  const command = data.toString().trim().toUpperCase();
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

// Uncomment the code below to pass the first stage
const server = net.createServer((connection) => {
  // Handle connection
  connection.on("data", (data) => {
    const command = responseParser(data);
    if (command === "PING") {
      connection.write('+PONG\r\n');
    }
    else if(command === "ECHO") {
      const message = data.toString().trim().split(' ')[1];
      connection.write(encodeBulkString(message));
    }
  });
});


server.listen(6379, "127.0.0.1");
