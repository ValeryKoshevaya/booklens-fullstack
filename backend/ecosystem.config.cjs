
module.exports = {
  apps: [
    {
      name: "booklens-backend",
      script: "server.js",
      instances: 1,
      env: {
        NODE_ENV: "production",
        PORT: 4000
      }
    }
  ]
};
