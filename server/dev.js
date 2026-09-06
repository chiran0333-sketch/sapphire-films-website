const { spawn } = require("child_process");

const commands = [
    {
        name: "backend",
        command: "node",
        args: ["server/server.js"]
    },
    {
        name: "frontend",
        command: "npx",
        args: ["vite", "--host", "127.0.0.1"]
    }
];

const children = commands.map(({ name, command, args }) => {
    const child = spawn(
        command,
        args,
        {
            shell: true,
            stdio: "pipe"
        }
    );

    child.stdout.on("data", data => {
        process.stdout.write(`[${name}] ${data}`);
    });

    child.stderr.on("data", data => {
        process.stderr.write(`[${name}] ${data}`);
    });

    child.on("exit", code => {
        if (code && code !== 0) {
            process.exitCode = code;
        }
    });

    return child;
});

function stopAll() {
    children.forEach(child => {
        if (!child.killed) {
            child.kill();
        }
    });
}

process.on("SIGINT", () => {
    stopAll();
    process.exit();
});

process.on("SIGTERM", () => {
    stopAll();
    process.exit();
});
