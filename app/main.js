const net = require("net");

// You can use print statements as follows for debugging, they'll be visible when running tests.
console.log("Logs from your program will appear here!");

const responseParser = (data) => {
  const command = data.toString().trim().toUpperCase();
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
      connection.write(`+${message}\r\n`);
    }
  });


server.listen(6379, "127.0.0.1");
