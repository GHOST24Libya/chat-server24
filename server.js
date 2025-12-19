const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: process.env.PORT || 3000 });

let users = [];

wss.on("connection", ws => {

  ws.on("message", msg => {
    const data = JSON.parse(msg);

    if (data.type === "join") {
      ws.username = data.name;
      users.push(data.name);
      broadcast({ type: "users", users });
    }

    if (data.type === "message" || data.type === "typing") {
      broadcast(data);
    }
  });

  ws.on("close", () => {
    users = users.filter(u => u !== ws.username);
    broadcast({ type: "users", users });
  });
});

function broadcast(data) {
  wss.clients.forEach(c => {
    if (c.readyState === WebSocket.OPEN) {
      c.send(JSON.stringify(data));
    }
  });
}

console.log("Server running...");
